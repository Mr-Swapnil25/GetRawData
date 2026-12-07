import React, { useRef, useState } from 'react';
import type { Assignment, Draft, Task } from './model';
import './fieldbook.css';

const iconPaths = {
  home: <><path d="m3 10 9-7 9 7v10H5V10"/><path d="M9 20v-6h6v6"/></>,
  projects: <><path d="M3 7V5h7l2 3h9v12H3z"/><path d="M3 10h18"/></>,
  recordings: <><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m10 9 5 3-5 3z"/></>,
  account: <><circle cx="12" cy="8" r="3.5"/><path d="M4 21v-2a8 6 0 0 1 16 0v2"/></>,
  arrow: <><path d="M4 12h15m-6-6 6 6-6 6"/></>,
  plus: <path d="M12 4v16M4 12h16"/>,
  back: <><path d="M20 12H5m6-6-6 6 6 6"/></>,
  chevron: <path d="m9 5 7 7-7 7"/>,
  down: <path d="m6 9 6 6 6-6"/>,
  search: <><circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/></>,
  import: <><path d="M12 3v11m-4-4 4 4 4-4M4 15v5h16v-5"/></>,
  camera: <><path d="M3 7h4l2-3h6l2 3h4v13H3z"/><circle cx="12" cy="13" r="3.5"/></>,
  clock: <><circle cx="12" cy="12" r="8.5"/><path d="M12 7v5l3 2"/></>,
  phone: <><rect x="3" y="6" width="18" height="12" rx="2"/><path d="M17 10v4"/></>,
  check: <path d="m4 12 5 5L20 6"/>,
  layers: <><path d="m3 8 9-5 9 5-9 5zM3 12l9 5 9-5M3 16l9 5 9-5"/></>,
  book: <><path d="M5 4h14v16H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2zm0 12h14M8 4v12"/></>,
  aperture: <><circle cx="12" cy="12" r="9"/><path d="m9 4 3 5m7-3-3 6m5 4h-7m1 5-3-6m-7 3 3-6m-5-4h7"/></>,
  grid: <><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M9 3v18m6-18v18M3 9h18M3 15h18"/></>,
  info: <><circle cx="12" cy="12" r="9"/><path d="M12 11v6m0-10v.4"/></>,
  close: <path d="m5 5 14 14M19 5 5 19"/>,
  play: <path d="m7 4 13 8-13 8z"/>,
  trash: <><path d="M3 7h18M6 7l1 13h10l1-13M9 7V4h6v3m-5 3v7m4-7v7"/></>,
  settings: <><path d="M3 7h6m5 0h7M3 17h11m5 0h2"/><circle cx="11.5" cy="7" r="2.5"/><circle cx="16.5" cy="17" r="2.5"/></>,
  wifi: <><path d="M2 8a15 15 0 0 1 20 0M5.5 12a10 10 0 0 1 13 0M9 16a5 5 0 0 1 6 0"/><circle cx="12" cy="19.5" r=".7"/></>,
  shield: <><path d="m12 2 8 4v6c0 5-4 8-8 10-4-2-8-5-8-10V6z"/><path d="m8 12 3 3 5-6"/></>,
  storage: <><path d="m3 15 3-10h12l3 10v4H3zM3 15h18m-5 2h2"/></>,
  file: <><path d="M5 3h9l5 5v13H5zM14 3v6h5M8 13h8m-8 4h6"/></>,
  list: <><path d="M8 6h13M8 12h13M8 18h13M3 6h.5M3 12h.5M3 18h.5"/></>,
  refresh: <><path d="M20 5v6h-6M4 19v-6h6"/><path d="M5 9a8 8 0 0 1 13-4l2 3M4 16l2 3a8 8 0 0 0 13-4"/></>,
  lock: <><rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3m-4 4v3"/></>,
};

export type IconName = keyof typeof iconPaths;

export function Icon({ name, size = 21, className = '' }: { name: string; size?: number; className?: string }) {
  return <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="1.55" strokeLinecap="round" strokeLinejoin="round"
    aria-hidden="true" focusable="false">{iconPaths[name as IconName]}</svg>;
}

function duration(ms: number) {
  const seconds = ms / 1000;
  if (seconds >= 60 && seconds % 60 === 0) return `${seconds / 60} min`;
  return `${Number(seconds.toFixed(2))} s`;
}

function durationRange(min: number, max: number) {
  if (min === max) return duration(min);
  if (max < 60_000) return `${Number((min / 1000).toFixed(2))}–${duration(max)}`;
  return `${duration(min)} – ${duration(max)}`;
}

const modeLabel = (task: Task) => task.mode === 'practice' ? 'Practice' : 'Strict profile';

function studyArtwork(task: Task) {
  if (task.specId !== 'fieldbook-practice') return null;
  if (task.key === 'precision-assembly') return 'operator' as const;
  if (task.key === 'textile-handling') return 'textile' as const;
  return null;
}

function dateLabel(stamp: number, weekday = false) {
  return new Intl.DateTimeFormat(undefined, {
    ...(weekday ? { weekday: 'long' as const } : {}), day: 'numeric', month: 'long',
  }).format(stamp);
}

function Artwork({ kind }: { kind: 'operator' | 'textile' }) {
  return <div className="fb-art">
    <span className="fb-registration fb-registration-a" aria-hidden="true" />
    <img src={`/assets/${kind}.webp`} alt={kind === 'textile'
      ? 'Ink study of an operator keeping both hands in view at a textile worktable'
      : 'Ink study of a head-mounted camera wearer fitting a collar around a shaft'} />
    <span className="fb-registration fb-registration-b" aria-hidden="true" />
  </div>;
}

function ProjectRow({ task, openTask }: { task: Task; openTask: (id: string) => void }) {
  return <button type="button" className="fb-project-row" onClick={() => openTask(task.id)}>
    <span className="fb-row-icon"><Icon name={task.mode === 'strict' ? 'layers' : 'aperture'} size={22} /></span>
    <span className="fb-row-copy"><strong>{task.title}</strong><span>{modeLabel(task)}<span aria-hidden="true"> · </span>{durationRange(task.minMs, task.maxMs)}</span></span>
    <Icon name="chevron" size={16} />
  </button>;
}

function DraftRow({ draft, openDraft }: { draft: Draft; openDraft: (id: string) => void }) {
  return <button type="button" className="fb-project-row" onClick={() => openDraft(draft.id)}>
    <span className="fb-row-icon"><Icon name={draft.state === 'saved' ? 'recordings' : 'info'} size={22} /></span>
    <span className="fb-row-copy"><strong>{draft.task.title}</strong><span>
      {draft.state === 'saved' ? (draft.qualification ? 'Qualification clip' : 'Saved draft') : 'Interrupted recording'}
      <span aria-hidden="true"> · </span>{dateLabel(draft.createdAt)}
    </span></span><Icon name="chevron" size={16} />
  </button>;
}

function SectionTitle({ children, action, onAction }: { children: React.ReactNode; action?: string; onAction?: () => void }) {
  return <div className="fb-section-title"><h2>{children}</h2>{action && onAction &&
    <button type="button" className="fb-text-action" onClick={onAction}>{action}<Icon name="arrow" size={15} /></button>}
  </div>;
}

interface HomeProps {
  tasks: Task[]; assignments: Assignment[]; drafts: Draft[];
  openTask: (id: string) => void; openDraft: (id: string) => void; goProjects: () => void; goRecordings: () => void;
}

export function Home({ tasks, assignments, drafts, openTask, openDraft, goProjects, goRecordings }: HomeProps) {
  const active = [...assignments].sort((a, b) => b.acceptedAt - a.acceptedAt)[0]?.task;
  const featured = active ?? tasks.find(task => task.mode === 'practice') ?? tasks[0];
  const recent = [...drafts].sort((a, b) => b.createdAt - a.createdAt).slice(0, 2);
  const others = tasks.filter(task => task.id !== featured?.id).slice(0, 2);
  const artwork = featured && studyArtwork(featured);
  return <div className="fb fb-home">
    <header className="fb-page-title">
      <p className="fb-eyebrow fb-date">{dateLabel(Date.now(), true)}</p>
      <h1>Field <em>notebook</em></h1>
    </header>
    {featured ? <article className="fb-feature">
      <div className="fb-feature-bar"><span className="fb-status"><i aria-hidden="true" />{active ? 'Active assignment' : `${modeLabel(featured)} project`}</span><span>Rev. {String(featured.revision).padStart(2, '0')}</span></div>
      {artwork && <Artwork kind={artwork} />}
      <div className="fb-feature-content">
        <p className="fb-eyebrow fb-category">{featured.category}</p>
        <h2>{featured.title}</h2>
        <div className="fb-feature-meta"><span><Icon name="clock" size={15} />{durationRange(featured.minMs, featured.maxMs)}</span>
          <span><Icon name="phone" size={16} />{{any: 'Any orientation', landscape: 'Landscape', portrait: 'Portrait'}[featured.profiles[0].orientation]}</span></div>
        <button className="fb-primary" type="button" onClick={() => openTask(featured.id)}>{active ? 'Resume project' : 'Open project brief'}<Icon name="arrow" size={18}/></button>
      </div>
    </article> : <div className="fb-empty"><Icon name="projects" size={26}/><h2>No projects yet</h2><p>Import a task file to add a project to this device.</p><button type="button" className="fb-text-action" onClick={goProjects}>Open Projects <Icon name="arrow" size={16}/></button></div>}
    {recent.length > 0 && <section className="fb-section">
      <SectionTitle action="View all" onAction={goRecordings}>Recent recordings</SectionTitle>
      <div className="fb-ruled">{recent.map(draft => <DraftRow key={draft.id} draft={draft} openDraft={openDraft}/>)}</div>
    </section>}
    {others.length > 0 && <section className="fb-section">
      <SectionTitle action="View all" onAction={goProjects}>More projects</SectionTitle>
      <div className="fb-ruled">{others.map(task => <ProjectRow key={task.id} task={task} openTask={openTask}/>)}</div>
    </section>}
  </div>;
}

interface ProjectsProps { tasks: Task[]; openTask: (id: string) => void; importFile: (file: File) => Promise<string> }

export function Projects({ tasks, openTask, importFile }: ProjectsProps) {
  const [query, setQuery] = useState('');
  const [mode, setMode] = useState<'all' | 'practice' | 'strict'>('all');
  const [notice, setNotice] = useState<{ text: string; error: boolean } | null>(null);
  const [busy, setBusy] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);
  const term = query.toLocaleLowerCase().trim();
  const filtered = tasks.filter(task => (mode === 'all' || task.mode === mode) &&
    [task.title, task.category, task.key, task.description].some(s => s.toLocaleLowerCase().includes(term)));

  async function importSelected(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    setBusy(true); setNotice(null);
    try {
      const result = await importFile(file);
      setNotice({ text: result, error: false });
      setQuery(''); setMode('all');
    } catch (error) {
      setNotice({ text: error instanceof Error ? error.message : 'Could not read the task file.', error: true });
    } finally { setBusy(false); }
  }

  return <div className="fb fb-projects">
    <header className="fb-page-title fb-title-actions"><h1>Projects</h1>
      <button type="button" className="fb-outline" onClick={() => fileInput.current?.click()} disabled={busy}>
        <Icon name="import" size={17}/>{busy ? 'Importing…' : 'Import JSON'}
      </button><input type="file" ref={fileInput} hidden accept=".json,application/json" onChange={importSelected}/>
    </header>
    {notice && <div className={`fb-notice ${notice.error ? 'fb-notice-error' : ''}`} role={notice.error ? 'alert' : 'status'}><Icon name={notice.error ? 'info' : 'check'} size={18}/><span>{notice.text}</span></div>}
    <label className="fb-search"><Icon name="search" size={18}/><input type="search" value={query} onChange={e => setQuery(e.target.value)} aria-label="Search projects and activities" placeholder="Search projects or activities"/></label>
    <div className="fb-filter" role="group" aria-label="Capture profile">
      {(['all', 'practice', 'strict'] as const).map(key => <button key={key} type="button" aria-pressed={key === mode} onClick={() => setMode(key)}>
        {key === 'all' ? 'All projects' : key === 'practice' ? 'Practice' : 'Strict profiles'}
      </button>)}
    </div>
    <div className="fb-result-count" aria-live="polite">{filtered.length} {filtered.length === 1 ? 'project' : 'projects'}</div>
    {filtered.length ? <div className="fb-ruled">{filtered.map(task => <ProjectRow key={task.id} task={task} openTask={openTask}/>)}</div> :
      <div className="fb-empty"><Icon name="search" size={26}/><h2>{tasks.length ? 'No matching projects' : 'No local projects'}</h2>
        <p>{tasks.length ? 'Try a different search or capture profile.' : 'Import a JSON task file to start your catalogue.'}</p>
        {tasks.length > 0 && <button type="button" className="fb-text-action" onClick={() => { setMode('all'); setQuery(''); }}>Clear filters <Icon name="arrow" size={16}/></button>}
      </div>}
  </div>;
}

interface BriefProps {
  task: Task; accepted: boolean; qualified: boolean; eligible: boolean; offline: boolean;
  onAccept: () => void; onRecord: (qualification: boolean) => void; back: () => void;
}

export function Brief({ task, accepted, qualified, eligible, offline, onAccept, onRecord, back }: BriefProps) {
  const [confirmedId, setConfirmedId] = useState<string | null>(null);
  const confirmed = confirmedId === task.id;
  const strict = task.mode === 'strict';
  const needsQualification = !!task.qualification && !qualified;
  const canRecord = accepted && eligible && !strict;
  const artwork = studyArtwork(task);
  return <article className="fb fb-brief">
    <button type="button" className="fb-back" onClick={back}><Icon name="back" size={17}/>Back</button>
    <header className="fb-page-title">
      <p className="fb-eyebrow fb-category">{task.category} <span aria-hidden="true">/</span> Rev. {task.revision}</p>
      <h1>{task.title}</h1>
      {task.description && <p className="fb-deck">{task.description}</p>}
    </header>
    {accepted && !strict && <div className="fb-resume">
      <p className="fb-acceptance"><Icon name="check" size={16}/>Accepted on this device · Rev. {task.revision}</p>
      {!eligible && <p className="fb-supporting">This project is unavailable for the current contributor profile.</p>}
      <button type="button" disabled={!canRecord} className="fb-primary" onClick={() => onRecord(needsQualification)}>
        {needsQualification ? 'Start qualification' : 'Open camera'}<Icon name="camera" size={18}/>
      </button>
    </div>}
    {artwork && <div className="fb-brief-art"><Artwork kind={artwork}/></div>}
    <section className="fb-section">
      <h2>Project brief</h2>
      <dl className="fb-data">
        <div><dt>Project type</dt><dd>{strict ? 'Strict capture specification' : 'Video-only practice'}</dd></div>
        <div><dt>Recording length</dt><dd>{durationRange(task.minMs, task.maxMs)}</dd></div>
        <div><dt>Qualification</dt><dd>{task.qualification ? durationRange(task.qualification.minMs, task.qualification.maxMs) + (qualified ? ' · Completed locally' : ' · Sample required') : 'No sample required'}</dd></div>
        <div><dt>Eligible countries</dt><dd>{task.countries.length ? task.countries.join(', ') : 'All countries'}</dd></div>
        <div><dt>Compensation</dt><dd>{task.compensation}</dd></div>
      </dl>
    </section>
    <section className="fb-section"><h2>Instructions</h2><ol className="fb-steps">{task.instructions.map((text, index) => <li key={index}>{text}</li>)}</ol></section>
    <section className="fb-section"><h2>Acceptance criteria</h2><ul className="fb-checks">{task.criteria.map((text, index) => <li key={index}><Icon name="check" size={16}/><span>{text}</span></li>)}</ul></section>
    <details className="fb-details"><summary>Capture requirements <Icon name="down" size={16}/></summary>
      <div className="fb-details-body">{task.profiles.map((profile, index) => <div className="fb-profile" key={index}>
        <strong>{index === 0 ? 'Preferred profile' : `Allowed fallback ${index}`}</strong>
        <p>{profile.width} × {profile.height} · {profile.fps} FPS target · {profile.orientation} · rear camera</p>
        <p>{profile.mimeTypes.join(', ')}</p>
      </div>)}<p>{task.sensorSummary}</p><p>Audio and location are off.</p></div>
    </details>
    {(!accepted || strict) && <section className="fb-commit">
      {strict ? <div className="fb-notice"><Icon name="lock" size={19}/><span><strong>Device cannot verify timing</strong> This valid task requires frame and motion measurements the browser cannot certify. Capture is disabled.</span></div> :
          <>{!eligible && <p className="fb-notice"><Icon name="info" size={18}/>Your profile country is outside this project’s eligible countries.</p>}
            {offline && <p className="fb-notice"><Icon name="info" size={18}/>Reconnect to accept a new project. Previously accepted tasks are available offline.</p>}
            <label className="fb-consent"><input type="checkbox" checked={confirmed} onChange={event => setConfirmedId(event.target.checked ? task.id : null)}/>
              <span>I accept this practice brief and its recording requirements.<small>Consent {task.consentVersion} · Project revision {task.revision}</small></span>
            </label>
            <button type="button" className="fb-primary" disabled={!confirmed || offline || !eligible} onClick={onAccept}>Accept project <Icon name="arrow" size={18}/></button>
          </>}
    </section>}
  </article>;
}
