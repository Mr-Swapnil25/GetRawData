import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Brief, Home, Icon, Projects } from './Fieldbook';
import Camera from './Camera';
import { Account, DraftDetail, Recordings } from './LocalScreens';
import * as local from './storage';
import type { Contributor } from './model';

type Page = 'home' | 'projects' | 'brief' | 'camera' | 'recordings' | 'draft' | 'account';
const tabs = ['home','projects','recordings','account'] as const;
type Snapshot = Awaited<ReturnType<typeof local.snapshot>>;
const messages = typeof BroadcastChannel === 'function' ? new BroadcastChannel('getrawdata-change') : null;

export default function FieldbookApp() {
  const query = useLocalSearchParams<{page?:Page;id?:string;purpose?:string;returnTo?:string}>();
  const page = query.page || 'home';
  const [state, setState] = useState<Snapshot>();
  const [error, setError] = useState('');
  const [online, setOnline] = useState(navigator.onLine);
  const serial = useRef(0);
  const refresh = useCallback(async () => {
    const current = ++serial.current;
    const next = await local.snapshot();
    if (current === serial.current) setState(next);
  }, []);
  const report = (reason: unknown) => setError(reason instanceof Error ? reason.message : String(reason));
  const go = (next:Page, args:Record<string,string> = {}, replace=false) => {
    setError('');
    const route={pathname:'/' as const,params:{page:next,...args}};
    if (replace) router.replace(route); else router.push(route);
  };
  async function changed() { await refresh(); messages?.postMessage('changed'); }
  useEffect(() => {
    const reload = () => { void refresh().catch(report); };
    const network = () => setOnline(navigator.onLine);
    reload();
    window.addEventListener('online',network); window.addEventListener('offline',network);
    window.addEventListener('focus',reload); messages?.addEventListener('message',reload);
    if (!__DEV__ && 'serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js').catch(() => setError('Offline launch is unavailable. Reopen the app online to retry.'));
    }
    return () => {
      window.removeEventListener('online',network); window.removeEventListener('offline',network);
      window.removeEventListener('focus',reload); messages?.removeEventListener('message',reload);
    };
  }, [refresh]);
  useEffect(() => { window.scrollTo(0,0); document.querySelector('main')?.scrollTo(0,0); },[page,query.id]);

  const task = state?.tasks.find(t => t.id === query.id) ?? state?.assignments.find(a => a.task.id === query.id)?.task;
  const draft = state?.drafts.find(d => d.id === query.id);
  const assigned = !!task && state?.assignments.some(a => a.task.id === task.id) === true;
  const qualified = !!task && state?.drafts.some(d => d.task.id === task.id && d.qualification && d.state === 'saved') === true;
  const eligible = !task?.countries.length || !state?.profile || task.countries.includes(state.profile.country);
  const permitted = !!state?.profile?.consent && eligible && assigned && task?.mode === 'practice';
  const isSample = query.purpose === 'qualification';
  const openTask = (id:string) => go('brief',{id});
  const openDraft = (id:string) => go('draft',{id});
  function content() {
    if (!state) return <section className="local-page"><h1>Opening fieldbook</h1>{error && <button onClick={() => refresh().then(()=>setError('')).catch(report)}>Retry local storage</button>}</section>;
    switch(page) {
      case 'home': return <Home {...state} openTask={openTask} openDraft={openDraft} goProjects={()=>go('projects')} goRecordings={()=>go('recordings')}/>;
      case 'projects': return <Projects tasks={state.tasks} openTask={openTask} importFile={async file => {const msg=await local.importFile(file); await changed(); return msg;}}/>;
      case 'brief':
        if (!task) break;
        return <Brief task={task} accepted={assigned} qualified={qualified} eligible={eligible} offline={!online}
          back={()=>go('projects')} onAccept={async () => {
            if (!state.profile?.consent) return go('account',{returnTo:task.id});
            try { await local.accept(task); await changed(); } catch(e){report(e);}
          }} onRecord={qualification => {
            if (!state.profile?.consent) return go('account',{returnTo:task.id});
            go('camera',{id:task.id,purpose:qualification?'qualification':'practice'});
          }}/>;
      case 'camera':
        if (task && permitted && (isSample ? !!task.qualification : !task.qualification || qualified)) {
          return <Camera key={task.id + query.purpose} task={task} qualification={isSample} onClose={()=>{void refresh().catch(report);go('brief',{id:task.id},true);}}
            onSaved={async id=>{try{await changed();go('draft',{id},true);}catch(e){report(e);}}}/>;
        }
        return <section className="local-page"><h1>Capture unavailable</h1><p>Open the brief to check the profile, consent and qualification requirements.</p><button className="action" onClick={()=>task?openTask(task.id):go('projects')}>View {task?'brief':'projects'}</button></section>;
      case 'recordings': return <Recordings drafts={state.drafts} open={openDraft} browse={()=>go('projects')}/>;
      case 'draft':
        if (!draft) break;
        return <DraftDetail draft={draft} back={()=>go('recordings')} remove={async()=>{await local.removeDraft(draft.id);await changed();go('recordings',{},true);}} retake={()=>{
          const current=state.assignments.find(a=>a.task.id===draft.task.id);
          if (!current || !state.profile?.consent) return openTask(draft.task.id);
          go('camera',{id:draft.task.id,purpose:draft.qualification?'qualification':'practice'});
        }}/>;
      case 'account': return <Account key={query.returnTo || 'profile'} profile={state.profile} setup={!!query.returnTo} save={async (p:Contributor)=>{
        await local.storeProfile(p);await changed();if(query.returnTo)go('brief',{id:query.returnTo},true);
      }} cancel={query.returnTo?()=>openTask(query.returnTo!):undefined}/>;
    }
    return <section className="local-page"><h1>Entry unavailable</h1><p>This entry is no longer on this device.</p><button className="action" onClick={()=>go('home',{},true)}>Return home</button></section>;
  }
  const active = page === 'brief'?'projects':page==='draft'?'recordings':page;
  const immersive = page === 'camera' && permitted;
  return <div className={immersive?'capture-shell':'app-frame'}>
    {!immersive && <header className="mast"><button className="brand-link" aria-label="GetRawData home" onClick={()=>go('home')}><img src="/assets/wordmark.svg" alt="GetRawData"/></button><span className="local-indicator"><i/>{online?'On device':'Offline'}</span></header>}
    {error && <aside className="notice critical" role="alert">{error}<button onClick={()=>setError('')} aria-label="Dismiss message">×</button></aside>}
    <main className={immersive?'capture-main':'page-main'}>{content()}</main>
    {!immersive && <nav className="bottom-bar" aria-label="Main navigation"><View style={{flexDirection:'row',width:'100%'}}>{tabs.map(tab=>
      <Pressable key={tab} accessibilityRole="button" accessibilityLabel={tab[0].toUpperCase()+tab.slice(1)} accessibilityState={{selected:active===tab}} onPress={()=>{if(page!==tab)go(tab);}}
        style={{flex:1,alignItems:'center',justifyContent:'center',gap:3,minHeight:59}}>
        <span className={'tab-icon '+(active===tab?'active':'')}><Icon name={tab} size={21}/></span>
        <Text style={{fontFamily:active===tab?'FieldStrong':'FieldSans',color:active===tab?'#0F4C4A':'#565858',fontSize:12}}>{tab[0].toUpperCase()+tab.slice(1)}</Text>
      </Pressable>)}</View></nav>}
  </div>;
}
