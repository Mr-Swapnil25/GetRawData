import { builtInSpecs, parseSpec, MAX_SPEC_BYTES } from './tasks';
import type { Assignment, Contributor, Draft, Task } from './model';

type Spec = ReturnType<typeof parseSpec>;
type Table = 'specs' | 'assignments' | 'profile' | 'drafts' | 'media';
let opening: Promise<IDBDatabase> | undefined;

function database() {
  if (!opening) {
    opening = new Promise<IDBDatabase>((resolve, reject) => {
      const req = indexedDB.open('getrawdata-fieldbook', 1);
      req.onupgradeneeded = () => {
        for (const name of ['specs', 'profile', 'assignments', 'drafts', 'media']) {
          req.result.createObjectStore(name);
        }
      };
      req.onerror = () => { opening = undefined; reject(req.error); };
      req.onsuccess = () => {
        req.result.onversionchange = () => { req.result.close(); opening = undefined; };
        resolve(req.result);
      };
    });
  }
  return opening;
}

function result<T>(req: IDBRequest<T>) {
  return new Promise<T>((resolve, reject) => {
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function run<T>(tables: Table[], mode: IDBTransactionMode, action: (tx: IDBTransaction) => Promise<T>) {
  const db = await database();
  const tx = db.transaction(tables, mode);
  const done = new Promise<void>((resolve, reject) => {
    tx.oncomplete = () => resolve();
    tx.onabort = () => reject(tx.error || new Error('Local save was interrupted.'));
    tx.onerror = () => reject(tx.error || new Error('Unable to access device storage.'));
  });
  try {
    const [value] = await Promise.all([action(tx), done]);
    return value;
  } catch (error) {
    try { tx.abort(); } catch { /* Transaction already ended. */ }
    throw error;
  }
}

export async function snapshot() {
  return run(['specs','assignments','profile','drafts'], 'readonly', async tx => {
    const [specs, assignments, profile, drafts] = await Promise.all([
      result<Spec[]>(tx.objectStore('specs').getAll()),
      result<Assignment[]>(tx.objectStore('assignments').getAll()),
      result<Contributor | undefined>(tx.objectStore('profile').get('current')),
      result<Draft[]>(tx.objectStore('drafts').getAll()),
    ]);
    const unique = new Map(builtInSpecs.map(s => [s.id, s]));
    specs.forEach(s => unique.set(s.id, s));
    return {tasks: [...unique.values()].flatMap(s => s.tasks), profile,
      assignments: assignments.sort((a,b) => b.acceptedAt-a.acceptedAt),
      drafts: drafts.sort((a,b) => b.createdAt-a.createdAt)};
  });
}

export const storeProfile = (value: Contributor) => run(['profile'], 'readwrite', async tx => {
  await result(tx.objectStore('profile').put(value,'current'));
});

export async function importFile(file: File) {
  if (file.size > MAX_SPEC_BYTES) throw new Error('File exceeds the import size limit.');
  const spec = parseSpec(await file.text());
  return run(['specs'], 'readwrite', async tx => {
    const store = tx.objectStore('specs');
    const existing: Spec | undefined = builtInSpecs.find(s => s.id === spec.id) ?? await result(store.get(spec.id));
    if (existing && existing.canonical !== spec.canonical) throw new Error('Revision conflict. Change the revision number to import edited content.');
    if (!existing) await result(store.add(spec, spec.id));
    return existing ? 'This revision is already in Projects.' : `Imported ${spec.tasks.length} task(s).`;
  });
}

function checkProfile(task: Task, person?: Contributor) {
  if (!person?.consent) throw new Error('Save a contributor profile and consent before continuing.');
  if (task.countries.length && !task.countries.includes(person.country)) throw new Error('This project is unavailable in your selected country.');
  return person;
}

export const accept = (task: Task) => run(['assignments','profile'], 'readwrite', async tx => {
  if (!navigator.onLine) throw new Error('Go online once to accept this local brief. Accepted tasks can be used offline.');
  const contributor = checkProfile(task, await result(tx.objectStore('profile').get('current')));
  const assignment: Assignment = {task, contributor, acceptedAt:Date.now()};
  await result(tx.objectStore('assignments').put(assignment,task.id));
});

export const beginDraft = (task: Task, qualification: boolean): Promise<Draft> =>
  run(['assignments','profile','drafts'], 'readwrite', async tx => {
    const assignment: Assignment | undefined = await result(tx.objectStore('assignments').get(task.id));
    if (!assignment || assignment.task.mode !== 'practice') throw new Error('An accepted video-only practice task is required.');
    const pinned = assignment.task;
    checkProfile(pinned, await result(tx.objectStore('profile').get('current')));
    if (qualification && !pinned.qualification) throw new Error('This task has no qualification step.');
    if (!qualification && pinned.qualification) {
      const drafts: Draft[] = await result(tx.objectStore('drafts').getAll());
      if (!drafts.some(d => d.task.id === pinned.id && d.qualification && d.state === 'saved')) {
        throw new Error('Save a qualification practice take first.');
      }
    }
    const draft: Draft = {id:crypto.randomUUID(), task:pinned, qualification, createdAt:Date.now(), state:'recording'};
    await result(tx.objectStore('drafts').add(draft,draft.id));
    return draft;
  });

export const saveDraft = (draft: Draft) => run(['drafts','media','profile'], 'readwrite', async tx => {
  const store = tx.objectStore('drafts');
  const previous: Draft | undefined = await result(store.get(draft.id));
  if (previous?.state !== 'recording') throw new Error('This take was discarded or interrupted.');
  checkProfile(previous.task, await result(tx.objectStore('profile').get('current')));
  const {blob,...metadata} = draft;
  if (!blob?.size || metadata.state !== 'saved') throw new Error('Recording contains no playable video.');
  await Promise.all([result(tx.objectStore('media').put(blob,draft.id)), result(store.put(metadata,draft.id))]);
});

export const interruptDraft = (id: string, reason: string) => run(['drafts'], 'readwrite', async tx => {
  const store = tx.objectStore('drafts');
  const draft: Draft | undefined = await result(store.get(id));
  if (draft?.state === 'recording') await result(store.put({...draft,state:'interrupted',reason},id));
});

export const media = (id: string) => run(['media'], 'readonly', tx => result<Blob | undefined>(tx.objectStore('media').get(id)));
export const removeDraft = (id: string) => run(['drafts','media'], 'readwrite', async tx => {
  await Promise.all([result(tx.objectStore('drafts').delete(id)),result(tx.objectStore('media').delete(id))]);
});
