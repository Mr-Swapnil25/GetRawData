import React, { useEffect, useState } from 'react';
import type { Contributor, Draft } from './model';
import { Icon } from './Fieldbook';
import { media } from './storage';

import { countryCodes as countries } from './tasks';
const regionNames = new Intl.DisplayNames(['en'],{type:'region'});
const options = countries.map(code=>({code,name:regionNames.of(code) || code})).sort((a,b)=>a.name.localeCompare(b.name));
function message(e: unknown) {return e instanceof Error ? e.message : String(e);}
const seconds = (ms?:number) => ms === undefined?'Unavailable':`${(ms/1000).toFixed(1)} s`;
const when = (time:number) => new Date(time).toLocaleString(undefined,{month:'short',day:'numeric',hour:'numeric',minute:'2-digit'});

function StorageInfo() {
  const [info,setInfo]=useState('Storage estimate unavailable');
  const [low,setLow]=useState(false);
  useEffect(()=>{
    if (!navigator.storage?.estimate) return;
    void navigator.storage.estimate().then(({quota,usage})=>{
      if (quota === undefined || usage === undefined) return;
      const free=Math.max(0,quota-usage);
      setLow(free<32*1024*1024);
      setInfo(`${(usage/1048576).toFixed(1)} MB used · ${Math.floor(free/1048576).toLocaleString()} MB estimated available`);
    }).catch(()=>{});
  },[]);
  return <p className={'storage-note'+(low?' warn':'')}>{low?'Low storage. Delete unneeded drafts before recording. ':''}{info}</p>;
}

export function Account({profile,setup,save,cancel}:{profile?:Contributor;setup:boolean;save:(p:Contributor)=>Promise<void>;cancel?:()=>void}) {
  const [name,setName]=useState(profile?.name || '');
  const [country,setCountry]=useState(profile?.country || '');
  const [consent,setConsent]=useState(!!profile?.consent);
  const [busy,setBusy]=useState(false);
  const [status,setStatus]=useState('');
  return <section className="local-page">
    {cancel && <button className="back-link" onClick={cancel}><Icon name="back" size={16}/>Project brief</button>}
    <div className="kicker">CONTRIBUTOR PROFILE</div><h1>{setup?'Set up your fieldbook':'Account'}</h1>
    <p className="intro">Choose the name and country for your local practice assignments.</p>
    <form onSubmit={async e=>{
      e.preventDefault();if(busy)return; if(!name.trim()||!country){setStatus('Enter a name and choose a country.');return;}
      setBusy(true);setStatus('');
      try{await save({name:name.trim(),country,consent});setStatus(consent?'Profile saved on this device.':'Profile saved. Recording consent is off.');}
      catch(err){setStatus(message(err));}finally{setBusy(false);}
    }}>
      <label className="field">Contributor name<input autoComplete="given-name" maxLength={80} placeholder="Your name" value={name} onChange={e=>setName(e.target.value)} required/></label>
      <label className="field">Country<select aria-label="Country" value={country} onChange={e=>setCountry(e.target.value)} required><option value="">Choose a country</option>{options.map(o=><option key={o.code} value={o.code}>{o.name}</option>)}</select></label>
      <h2>Recording consent</h2>
      <p>Practice records silent video on this device. Only film people who have agreed to appear. You can review and delete each take in Recordings.</p>
      <label className="check-row"><input type="checkbox" checked={consent} required={setup} onChange={e=>setConsent(e.target.checked)}/><span>I agree to local video capture for practice.</span></label>
      <button className="action wide" disabled={busy} type="submit">{busy?'Saving…':setup?'Save and return to brief':'Save profile'}</button>
      <div className="feedback" role="status">{status}</div>
    </form>
    <h2>Device and privacy</h2>
    <p>{window.isSecureContext && !!navigator.mediaDevices?.getUserMedia && typeof MediaRecorder!=='undefined'?'Camera and recorder APIs are available. The camera screen checks the actual lens and format after permission.':'Recording needs HTTPS or localhost and a supported browser with a camera.'}</p>
    <p>Microphone and location stay off. Turning off consent blocks new takes. Stored drafts remain available for playback and deletion.</p>
    <StorageInfo/>
    <details><summary>Install and use offline</summary><p>Open the app online once. In Android Chrome use Install app or Add to Home screen. In iPhone Safari use Share → Add to Home Screen. Accept a brief before going offline.</p></details>
    <details><summary>Camera help</summary><p>Allow camera access in site settings. Close other camera apps, return to the brief and retry. Keep this app visible throughout the take. Clearing browser data removes local recordings.</p></details>
  </section>;
}

export function Recordings({drafts,open,browse}:{drafts:Draft[];open:(id:string)=>void;browse:()=>void}) {
  return <section className="local-page"><div className="kicker">LOCAL ARCHIVE</div><h1>Recordings</h1>
    <p className="intro">Practice takes saved on this device.</p>
    {drafts.length===0 ? <div className="empty"><div className="empty-icon"><Icon name="recordings" size={32}/></div><h2>No recordings yet</h2><p>Open a project brief to make your first practice take.</p><button className="action" onClick={browse}>Browse projects <Icon name="arrow" size={17}/></button></div>
    :<div className="draft-list">{drafts.map(d=><button className="draft-row" key={d.id} onClick={()=>open(d.id)}><span className="row-icon"><Icon name="recordings" size={21}/></span><span><strong>{d.task.title}</strong><small>{d.state==='saved'?'Saved':'Unfinished'} · {d.qualification?'Qualification':'Practice'} · {when(d.createdAt)}</small></span><Icon name="arrow" size={16}/></button>)}</div>}
    <StorageInfo/></section>;
}

export function DraftDetail({draft,back,retake,remove}:{draft:Draft;back:()=>void;retake:()=>void;remove:()=>Promise<void>}) {
  const [url,setUrl]=useState('');const [error,setError]=useState('');const [confirm,setConfirm]=useState(false);
  const [deleting,setDeleting]=useState(false);
  useEffect(()=>{
    let alive=true,objectUrl='';setUrl('');setError('');setConfirm(false);
    if(draft.state==='saved') media(draft.id).then(blob=>{
      if(!alive)return;if(!blob)throw new Error('The local video is missing. Retake this recording.');
      objectUrl=URL.createObjectURL(blob);setUrl(objectUrl);
    }).catch(e=>{if(alive)setError(message(e));});
    return ()=>{alive=false;if(objectUrl)URL.revokeObjectURL(objectUrl);};
  },[draft.id,draft.state]);
  const profile=draft.settings;
  return <section className="local-page">
    <button className="back-link" onClick={back}><Icon name="back" size={16}/>Recordings</button>
    <div className="kicker">{draft.qualification?'QUALIFICATION PRACTICE':'PRACTICE TAKE'}</div><h1>{draft.task.title}</h1>
    {url && <video className="draft-video" aria-label="Recorded video" src={url} controls playsInline preload="metadata" onError={()=>setError('This browser could not play the saved video. Retake or delete it.')}/>}
    {draft.state!=='saved' && <p className="notice">{draft.reason || 'This take did not finish saving. You can record another take.'}</p>}
    <div role="status" className="feedback">{error}</div>
    <dl className="measurements">{Object.entries({
      Status:error?'Needs attention':draft.state==='saved'?'Saved on device':'Unfinished',
      Recorded:when(draft.createdAt),'Elapsed time':seconds(draft.elapsedMs),'Task revision':String(draft.task.revision),
      'Consent version':draft.task.consentVersion,Format:draft.mimeType || 'Unavailable',
      'Playable frame size':draft.playbackSize?`${draft.playbackSize.width} × ${draft.playbackSize.height}`:'Unavailable',
      'Camera setting':profile?.frameRate?`${profile.frameRate} FPS reported`:'Unavailable',
      'File size':draft.bytes?`${(draft.bytes/1048576).toFixed(2)} MB`:'Unavailable',
    }).map(([k,v])=><div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
    <button className="action wide" onClick={retake}><Icon name="camera" size={18}/> Record another take</button>
    {!confirm?<button className="secondary wide danger" onClick={()=>setConfirm(true)}>Delete recording</button>:<div className="notice"><p>Delete this take and its local video permanently?</p><div className="button-row"><button className="secondary" onClick={()=>setConfirm(false)}>Keep take</button><button className="action" disabled={deleting} onClick={async()=>{setDeleting(true);try{await remove();}catch(e){setError(message(e));setDeleting(false);}}}>Delete take</button></div></div>}
  </section>;
}
