# GetRawData Fieldbook

An installable, local-first contributor PWA. Use Projects to open a bundled practice brief or import a JSON task file. Set up the local contributor profile, accept the brief and open the camera. When a brief requires qualification, save its short practice sample first. Local samples unlock practice for that revision only.

## Run the packaged app

With Node.js 24.22 or newer installed, run the following in this folder.

```sh
npm run preview
```

Open [the local app](http://127.0.0.1:4173/). The included production build is in `dist/`. The preview server binds to this computer's loopback interface. To use a phone, serve the contents of `dist/` at the root of a trusted HTTPS origin. An ordinary LAN HTTP address cannot request the camera. Open the app online first so the service worker can cache the shell. Accept a project before disconnecting.

## Develop and verify

```sh
npm ci
npm run typecheck
node --test test/tasks.test.mjs
npm run build
npm run preview
```

Expo Router controls screen navigation. The web camera adapter uses MediaDevices, MediaRecorder and local playback verification. IndexedDB stores accepted revisions, contributor consent, draft metadata and video. Resetting browser storage removes them. The install manifest and versioned service worker ship with the production export.

The example files are in `public/examples/`. Strict v1 briefs can be imported and inspected. Recording them requires verified frame and sensor timing. Practice briefs have their own versioned contract and listed capture profiles. Audio and location are disabled.
