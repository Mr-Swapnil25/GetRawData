import React, { useEffect, useRef, useState } from 'react';
import { Icon } from './Fieldbook';
import type { Draft, Profile, Task } from './model';
import { beginDraft, interruptDraft, saveDraft } from './storage';
import './camera.css';

type Phase = 'setup' | 'requesting' | 'preview' | 'countdown' | 'starting' | 'recording' | 'finishing' | 'error';
type Props = { task: Task; qualification: boolean; onSaved: (id: string) => void; onClose: () => void };
type CameraInput = {
  stream: MediaStream;
  recorder: MediaRecorder;
  profile: Profile;
  mime: string;
  settings: NonNullable<Draft['settings']>;
};
type Take = {
  input: CameraInput;
  draft: Draft;
  started: number;
  elapsed: number;
  stopping: boolean;
  reason: string;
  chunks: Blob[];
  bytes: number;
};

const bufferLimit = 64 * 1024 * 1024;
const clock = (milliseconds: number) => {
  const seconds = Math.floor(milliseconds / 1000);
  return `${Math.floor(seconds / 60).toString().padStart(2, '0')}:${(seconds % 60).toString().padStart(2, '0')}`;
};

function describeError(error: unknown): string {
  if (error instanceof DOMException) {
    switch (error.name) {
      case 'NotAllowedError': return 'Camera access was denied. Allow camera access in your browser settings and try again.';
      case 'NotFoundError': return 'No available camera was found. Connect or enable a camera, then try again.';
      case 'NotReadableError': return 'The camera is busy or unavailable. Close other camera apps and try again.';
      case 'QuotaExceededError': return 'Local storage is full. Free space before saving another take.';
      case 'SecurityError': return 'The browser blocked camera access. Open this app directly over HTTPS.';
    }
  }
  return error instanceof Error ? error.message : 'Camera access failed. Please try again.';
}

function orientationFits(profile: Profile) {
  return profile.orientation === 'any' || window.matchMedia(`(orientation: ${profile.orientation})`).matches;
}

function release(stream: MediaStream | undefined) {
  stream?.getTracks().forEach(track => track.stop());
}

async function selectCamera(profiles: Profile[], current: () => boolean): Promise<CameraInput> {
  if (!window.isSecureContext) throw new Error('Camera access needs HTTPS or localhost. Open the secure app address.');
  if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
    throw new Error('This browser cannot record video from its camera. Try an updated mobile browser.');
  }
  let formatAvailable = false;
  for (const profile of profiles) {
    if (!current()) throw new Error('Camera setup was cancelled.');
    const mimes = profile.mimeTypes.filter(type => MediaRecorder.isTypeSupported(type));
    if (!mimes.length) continue;
    formatAvailable = true;
    let stream: MediaStream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({
        audio: false,
        video: {
          facingMode: { ideal: profile.facing },
          width: { exact: profile.width }, height: { exact: profile.height }, frameRate: { exact: profile.fps },
        },
      });
    } catch (error) {
      if (error instanceof DOMException && error.name === 'OverconstrainedError') continue;
      throw error;
    }
    if (!current()) { release(stream); throw new Error('Camera setup was cancelled.'); }
    const track = stream.getVideoTracks()[0];
    const { width, height, frameRate, facingMode } = track?.getSettings?.() ?? {};
    if (track && track.readyState === 'live' && (!facingMode || facingMode === profile.facing)) {
      for (const mime of mimes) {
        try {
          const recorder = new MediaRecorder(stream, { mimeType: mime });
          return { stream, recorder, mime, profile, settings: { width, height, frameRate, facingMode } };
        } catch (error) {
          if (!(error instanceof DOMException) || error.name !== 'NotSupportedError') { release(stream); throw error; }
        }
      }
    }
    release(stream);
  }
  throw new Error(formatAvailable
    ? 'None of this task’s declared rear-camera profiles could be opened on this device.'
    : 'This browser cannot record any of the file formats allowed by this task.');
}

// Decode the first real frame before committing a saved draft. A constructed recorder alone proves no playback.
function checkPlayback(blob: Blob): Promise<{ width: number; height: number }> {
  return new Promise((resolve, reject) => {
    const video = document.createElement('video');
    const url = URL.createObjectURL(blob);
    const cleanup = () => {
      window.clearTimeout(timeout);
      video.onloadeddata = null;
      video.onerror = null;
      video.removeAttribute('src');
      video.load();
      URL.revokeObjectURL(url);
    };
    const fail = () => { cleanup(); reject(new Error('The browser could not decode a frame from this take. Please retake it.')); };
    const timeout = window.setTimeout(fail, 12000);
    video.onloadeddata = () => {
      const width = video.videoWidth, height = video.videoHeight;
      if (!width || !height) { fail(); return; }
      cleanup();
      resolve({ width, height });
    };
    video.onerror = fail;
    video.preload = 'auto';
    video.muted = true;
    video.playsInline = true;
    video.src = url;
    video.load();
  });
}

export default function Camera({ task, qualification, onSaved, onClose }: Props) {
  const [phase, showPhase] = useState<Phase>('setup');
  const phaseRef = useRef<Phase>('setup');
  const [issue, setIssue] = useState('');
  const [input, setInput] = useState<CameraInput | null>(null);
  const [frameReady, setFrameReady] = useState(false);
  const [rearConfirmed, setRearConfirmed] = useState(false);
  const [orientationOkay, setOrientationOkay] = useState(false);
  const [countdown, setCountdown] = useState(3);
  const [elapsed, setElapsed] = useState(0);
  const [space, setSpace] = useState<number | null>(null);
  const [speaking, setSpeaking] = useState(false);
  const [unsaved, setUnsaved] = useState<Draft | null>(null);
  const [previewIssue, setPreviewIssue] = useState('');
  const video = useRef<HTMLVideoElement>(null);
  const live = useRef<CameraInput | null>(null);
  const active = useRef<Take | null>(null);
  const mounted = useRef(false);
  const serial = useRef(0);
  const timer = useRef<number | undefined>(undefined);
  const stopLatest = useRef<(reason: string) => void>(() => {});
  const savedCallback = useRef(onSaved);
  savedCallback.current = onSaved;
  const duration = qualification && task.qualification ? task.qualification : task;
  const range = `${duration.minMs / 1000}–${duration.maxMs / 1000} s`;
  const blocked = task.mode !== 'practice' || (qualification && !task.qualification);

  function change(next: Phase) {
    phaseRef.current = next;
    if (mounted.current) showPhase(next);
  }

  function dropInput() {
    release(live.current?.stream);
    live.current = null;
    if (mounted.current) { setInput(null); setFrameReady(false); }
  }

  function stopSpeech() {
    if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    if (mounted.current) setSpeaking(false);
  }

  function cancel(reason: string) {
    if (active.current) { stopTake(reason); return; }
    if (phaseRef.current === 'finishing') return;
    serial.current++;
    window.clearTimeout(timer.current);
    stopSpeech();
    dropInput();
    if (mounted.current) { setIssue(reason); change('error'); }
  }
  stopLatest.current = cancel;

  useEffect(() => {
    mounted.current = true;
    let checking = true;
    navigator.storage?.estimate?.().then(({ quota, usage }) => {
      if (checking && quota !== undefined && usage !== undefined) setSpace(Math.max(0, quota - usage));
    }).catch(() => {});
    const hidden = () => {
      if (document.visibilityState === 'hidden' && ['requesting', 'preview', 'countdown', 'starting', 'recording'].includes(phaseRef.current)) {
        stopLatest.current('The camera session was interrupted when the app left the foreground.');
      }
    };
    const leavePage = () => {
      if (['requesting', 'preview', 'countdown', 'starting', 'recording'].includes(phaseRef.current)) {
        stopLatest.current('The camera session was interrupted when the page closed.');
      }
    };
    document.addEventListener('visibilitychange', hidden);
    window.addEventListener('pagehide', leavePage);
    return () => {
      checking = false;
      mounted.current = false;
      serial.current++;
      document.removeEventListener('visibilitychange', hidden);
      window.removeEventListener('pagehide', leavePage);
      window.clearTimeout(timer.current);
      if (active.current && !active.current.stopping) stopLatest.current('The camera session was closed.');
      release(live.current?.stream);
      if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    };
  }, []);

  useEffect(() => {
    if (!input) return;
    const element = video.current;
    const track = input.stream.getVideoTracks()[0];
    const lost = () => stopLatest.current('Camera input was interrupted. Check the camera and retake the clip.');
    const turn = () => {
      const fits = orientationFits(input.profile);
      setOrientationOkay(fits);
      if (!fits && ['countdown', 'starting', 'recording'].includes(phaseRef.current)) {
        stopLatest.current(`The phone left the required ${input.profile.orientation} orientation. Please retake the clip.`);
      }
    };
    if (element) {
      element.srcObject = input.stream;
      element.play().catch(() => { if (element.srcObject === input.stream) setPreviewIssue('Tap to start live preview.'); });
    }
    turn();
    const landscape = window.matchMedia('(orientation: landscape)');
    landscape.addEventListener('change', turn);
    track.addEventListener('ended', lost);
    track.addEventListener('mute', lost);
    return () => {
      landscape.removeEventListener('change', turn);
      track.removeEventListener('ended', lost);
      track.removeEventListener('mute', lost);
      if (element) element.srcObject = null;
    };
  }, [input]);

  async function openCamera() {
    if (blocked || !['setup', 'error'].includes(phaseRef.current)) return;
    const attempt = ++serial.current;
    const current = () => mounted.current && serial.current === attempt;
    stopSpeech();
    setIssue(''); setUnsaved(null); setFrameReady(false); setRearConfirmed(false); setPreviewIssue(''); setElapsed(0);
    change('requesting');
    try {
      const selected = await selectCamera(task.profiles, current);
      if (!current()) { release(selected.stream); return; }
      live.current = selected;
      setInput(selected);
      setOrientationOkay(orientationFits(selected.profile));
      change('preview');
    } catch (error) {
      if (current()) { setIssue(describeError(error)); change('error'); }
    }
  }

  function stopTake(reason = '') {
    const take = active.current;
    if (!take || take.stopping) return;
    take.stopping = true;
    take.elapsed = Math.max(0, Math.round(performance.now() - take.started));
    take.reason = reason;
    if (mounted.current) setElapsed(take.elapsed);
    window.clearTimeout(timer.current);
    change('finishing');
    if (take.input.recorder.state !== 'inactive') take.input.recorder.stop();
  }

  async function persist(draft: Draft) {
    try {
      await saveDraft(draft);
    } catch (error) {
      if (mounted.current) {
        setUnsaved(draft);
        setIssue(`${describeError(error)} The playable video is still here. Retry saving before leaving.`);
        change('error');
      }
      return;
    }
    if (mounted.current) savedCallback.current(draft.id);
  }

  async function finish(take: Take) {
    if (active.current !== take) return;
    if (!take.stopping) {
      take.elapsed = Math.round(performance.now() - take.started);
      take.reason = 'The camera stopped unexpectedly. Please retake the clip.';
    }
    active.current = null;
    window.clearTimeout(timer.current);
    dropInput();
    change('finishing');
    try {
      if (take.reason) throw new Error(take.reason);
      if (take.elapsed < duration.minMs) throw new Error(`This take was too short. Record for at least ${duration.minMs / 1000} seconds.`);
      if (!take.chunks.length) throw new Error('The recorder returned no video. Please retake the clip.');
      const mimeType = take.chunks[0].type || take.input.recorder.mimeType || take.input.mime;
      const blob = new Blob(take.chunks, { type: mimeType });
      take.chunks = [];
      const playbackSize = await checkPlayback(blob);
      const { profile } = take.input;
      const same = playbackSize.width === profile.width && playbackSize.height === profile.height;
      const rotated = playbackSize.width === profile.height && playbackSize.height === profile.width;
      if ((!same && !rotated) ||
          (profile.orientation === 'landscape' && playbackSize.width < playbackSize.height) ||
          (profile.orientation === 'portrait' && playbackSize.width > playbackSize.height)) {
        throw new Error('The playable video dimensions do not match the selected task profile. Please retake the clip.');
      }
      await persist({ ...take.draft, state: 'saved', elapsedMs: take.elapsed, blob, bytes: blob.size,
        mimeType, settings: take.input.settings, playbackSize });
    } catch (error) {
      let message = describeError(error);
      try { await interruptDraft(take.draft.id, message); } catch { message += ' The interruption could not be written to storage.'; }
      if (mounted.current) { setIssue(message); change('error'); }
    }
  }

  async function startTake(selected: CameraInput, attempt: number) {
    if (serial.current !== attempt || !mounted.current) return;
    change('starting');
    let draft: Draft | undefined;
    try {
      draft = await beginDraft(task, qualification);
      if (!mounted.current || serial.current !== attempt || !orientationFits(selected.profile) ||
          document.visibilityState === 'hidden' || selected.stream.getVideoTracks()[0].readyState !== 'live') {
        await interruptDraft(draft.id, 'Recording setup was interrupted.');
        if (mounted.current && serial.current === attempt) cancel('Recording setup was interrupted. Please retry.');
        return;
      }
      const take: Take = { input: selected, draft, started: performance.now(), elapsed: 0, stopping: false,
        reason: '', chunks: [], bytes: 0 };
      const recorder = selected.recorder;
      recorder.ondataavailable = event => {
        if (!event.data.size || take.reason) return;
        if (take.bytes + event.data.size > bufferLimit) {
          take.reason = 'This take exceeded the 64 MiB practice buffer. Choose a smaller allowed profile or a shorter take.';
          stopTake(take.reason);
          return;
        }
        take.bytes += event.data.size;
        take.chunks.push(event.data);
      };
      recorder.onerror = () => {
        const reason = 'The browser reported a video recording error. Please retake the clip.';
        take.reason = reason;
        stopTake(reason);
      };
      recorder.onstop = () => { void finish(take); };
      recorder.start(1000);
      active.current = take;
      take.started = performance.now();
      change('recording');
      const tick = () => {
        if (active.current !== take || take.stopping) return;
        const time = performance.now() - take.started;
        setElapsed(time);
        if (time >= duration.maxMs) { stopTake(); return; }
        timer.current = window.setTimeout(tick, Math.min(150, duration.maxMs - time));
      };
      tick();
    } catch (error) {
      let message = describeError(error);
      if (draft) {
        try { await interruptDraft(draft.id, message); } catch { message += ' The interruption could not be written to storage.'; }
      }
      if (mounted.current && serial.current === attempt) cancel(message);
    }
  }

  function countIn() {
    const selected = live.current;
    if (phaseRef.current !== 'preview' || !selected || !frameReady || !orientationFits(selected.profile) ||
        (!selected.settings.facingMode && !rearConfirmed) || blocked) return;
    const attempt = serial.current;
    change('countdown');
    let seconds = 3;
    setCountdown(seconds);
    const tick = () => {
      if (attempt !== serial.current || !mounted.current) return;
      seconds--;
      if (!seconds) { void startTake(selected, attempt); return; }
      setCountdown(seconds);
      timer.current = window.setTimeout(tick, 1000);
    };
    timer.current = window.setTimeout(tick, 1000);
  }

  function readSetup() {
    stopSpeech();
    const speech = new SpeechSynthesisUtterance(task.instructions.join('. '));
    speech.onend = speech.onerror = () => { if (mounted.current) setSpeaking(false); };
    setSpeaking(true);
    window.speechSynthesis.speak(speech);
  }

  const inViewfinder = input !== null;
  const busy = ['requesting', 'starting', 'finishing'].includes(phase);
  const recording = phase === 'recording';
  const ready = frameReady && orientationOkay && Boolean(input?.settings.facingMode || rearConfirmed);
  const freeSpace = space === null ? 'Available space unreported' : `About ${Math.floor(space / 1024 / 1024).toLocaleString()} MiB available`;
  return <section className={`grd-camera ${inViewfinder ? 'grd-camera-live' : ''}`} aria-label="Practice camera">
    <header className="grd-camera-bar">
      <button type="button" className="grd-camera-back" disabled={phase === 'recording' || phase === 'finishing' || phase === 'starting'}
        onClick={() => { stopSpeech(); onClose(); }} aria-label="Back to task"><Icon name="back" /></button>
      <div><span className="grd-camera-label">{qualification ? 'Qualification practice' : 'Practice capture'}</span><strong>{task.title}</strong></div>
      <Icon name="camera" size={24}/>
    </header>
    {inViewfinder && input ? <>
      <div className="grd-viewfinder">
        <video ref={video} muted autoPlay playsInline aria-label="Live camera preview"
          onPlaying={() => { setFrameReady(true); setPreviewIssue(''); }} />
        <div className="grd-framing" aria-hidden="true"><i/><i/><i/><i/></div>
        {previewIssue && <button type="button" className="grd-start-preview" onClick={() => video.current?.play().catch(() => setPreviewIssue('Preview could not start. Reopen the camera.'))}>{previewIssue}</button>}
        {phase === 'countdown' && <span className="grd-countdown" aria-live="assertive">{countdown}</span>}
      </div>
      <div className="grd-camera-hud">
        <div className="grd-hud-status"><span className={recording ? 'grd-recording-dot' : 'grd-live-dot'} aria-hidden="true"/>
          <strong role="status">{recording ? 'Recording' : phase === 'countdown' ? 'Get ready' : busy ? 'Preparing take' : frameReady ? 'Live preview' : 'Opening preview'}</strong>
          <span className="grd-camera-time" role="timer">{clock(elapsed)}</span></div>
        <p className="grd-camera-meta">Minimum {duration.minMs / 1000}s · Maximum {duration.maxMs / 1000}s</p>
        {recording ? <><p className="grd-camera-state">{elapsed < duration.minMs ? 'Below minimum duration' : 'Minimum duration reached'}</p>
          <button type="button" className="grd-camera-commit" onClick={() => stopTake()}><span className="grd-stop-square"/>Stop recording</button></>
        : phase === 'preview' ? <>
          <div className="grd-camera-readout"><span>Requested</span><b>{input.profile.width} × {input.profile.height} · {input.profile.fps} fps</b>
            <span>Reported</span><b>{input.settings.width && input.settings.height ? `${input.settings.width} × ${input.settings.height}` : 'Size unreported'} · {input.settings.frameRate ? `${input.settings.frameRate.toFixed(1)} fps` : 'FPS unreported'}</b></div>
          {!orientationOkay && <p className="grd-camera-state" role="status">Turn the phone to {input.profile.orientation} to record.</p>}
          {!input.settings.facingMode && <label className="grd-rear-check"><input type="checkbox" checked={rearConfirmed} onChange={event => setRearConfirmed(event.target.checked)}/>I can see the rear-camera view. The browser did not identify the lens.</label>}
          <button type="button" className="grd-camera-commit" onClick={countIn} disabled={!ready}><span className="grd-record-circle"/>Start recording</button>
        </> : phase === 'countdown' ? <button className="grd-camera-commit" onClick={() => {
          window.clearTimeout(timer.current); change('preview');
        }}>Cancel countdown</button> : <p className="grd-camera-state" role="status">{phase === 'finishing' ? 'Checking recording…' : 'Opening local draft…'}</p>}
      </div>
    </> : <div className="grd-camera-sheet">
      <div className="grd-camera-titlemark"><Icon name={phase === 'error' ? 'info' : 'aperture'} size={32}/></div>
      <h1>{blocked ? 'Capture unavailable' : phase === 'error' ? unsaved ? 'Save interrupted' : 'Camera needs attention' : phase === 'finishing' ? 'Checking your take' : 'Camera setup'}</h1>
      {blocked ? <p>{task.mode === 'strict' ? 'This task needs verified frame and sensor timing. This browser cannot verify the strict profile for qualification or production.' : 'This task has no qualification capture.'}</p>
      : phase === 'error' ? <>
        <p role="alert">{issue}</p>
        <button className="grd-camera-primary" onClick={unsaved ? () => { change('finishing'); void persist(unsaved); } : openCamera}>{unsaved ? 'Retry save' : 'Reopen camera'}</button>
      </> : phase === 'finishing' ? <p role="status">Verifying playback and saving the recording on this device…</p> : <>
        <p>Mount the phone securely and check the framing before recording.</p>
        <ol>{task.instructions.map((line, i) => <li key={i}>{line}</li>)}</ol>
        <div className="grd-camera-facts"><span>Duration</span><b>{range}</b><span>Sources</span><b>Camera only</b>
          <span>Storage</span><b>{freeSpace}</b></div>
        {space !== null && space < bufferLimit && <p className="grd-camera-warning" role="status">Local space is low. A longer take may fail to save.</p>}
        {typeof window !== 'undefined' && 'speechSynthesis' in window && <button type="button" className="grd-camera-guide" onClick={speaking ? stopSpeech : readSetup} disabled={busy}>
          {speaking ? 'Skip spoken guide' : 'Listen to setup instructions'}</button>}
        <button type="button" className="grd-camera-primary" disabled={busy} onClick={openCamera}><Icon name="camera"/>{phase === 'requesting' ? 'Waiting for camera…' : 'Enable camera'}</button>
      </>}
    </div>}
  </section>;
}
