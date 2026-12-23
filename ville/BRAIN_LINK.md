# BRAIN entry point, version 1

For CSHQ CODE. This is the one door for opening a BRAIN studio from the 3D room or the TV. It lives in `entry.js`.

**Status:** working between PR 8's Wolves Den and BRAIN in a private local test. It is off everywhere until a page sets `window.__WD_BRAIN_LINK`. See "The Ville side".

## What it promises
- It opens the song that is already in this browser. It never makes, replaces or clears a song.
- It never loads a room's gear. The song keeps its rack and console until the person presses "Use this room's gear".
- It never signs anyone in, and never starts recording by itself.
- If something is wrong, it changes nothing and says why.

## What you send
| Name | Needed | Value |
|---|---|---|
| `room` | no | Studio ID, such as `wolves-den-studio`. Left out: the current room |
| `space` | no | `control` (default), `vocal`, `drum`, `kits`, `band`, `guitar`, `keys`, `write`, `lab`, `dj`, `rehearse`, `immersive`, `master`, `stage`, `lounge` |
| `station` | no | A PR 8 station ID. Picks the space and mode for you (table below) |
| `project` or `song` | no | The song ID that BRAIN gave you earlier, with or without `brain-` in front. Left out: whatever song is there |
| `mode` | no | `record`, `mix` or `split` |
| `returnTo` | no | Where the Back button goes. See below |
| `returnLabel` | no | Up to 24 letters. Shows as "Back to ..." |
| `v` | no | `1` |

## Three ways to call it

**1. Same page (local adapter)**
```js
const { project } = await BRAIN.info();
const r = await BRAIN.open({ room: 'wolves-den-studio', project, mode: 'mix', returnTo: (o) => showRoom(o.room) });
if (!r.ok) showMessage(r.detail);
```

**2. BRAIN in a frame, or in a window you opened**
```js
frame.contentWindow.postMessage({ type: 'brain:open', id: 1, room: 'wolves-den-studio', project, mode: 'record', returnTo: 'message' }, BRAIN_ORIGIN);
addEventListener('message', (e) => {
  if (e.origin !== BRAIN_ORIGIN || e.source !== frame.contentWindow) return;
  // brain:opened, brain:info, brain:error (same id you sent), brain:return
});
```
Wait for the frame to load first. `{ type: 'brain:info', id }` asks what is open. The frame needs `allow="microphone"` to record.

**3. An address**
```
index.html?brain=1&room=wolves-den-studio&project=brain-...&mode=mix&return=https%3A%2F%2Fwww.centerstagehq.app%2Fville
```
PR 8's contract v1 works too: `?ws=mix&from=ville&v=1&song=<uuid>`. It has no return address, so there is no Back button unless you add `return`.

## Stations
| Station | Opens | Mode |
|---|---|---|
| `WD-CTRL-CONSOLE` | Control Room | mix |
| `WD-CTRL-TV` | Control Room | split |
| `WD-LIVE-DRUMS` | Drum Room | record |
| `WD-LIVE-PIANO` | Keys Room | record |
| `WD-LIVE-GUITARS` | Guitar Room | record |
| `WD-BOOTH-MIC` | Vocal Booth | record |

## Sending a take in
```js
frame.contentWindow.postMessage({ type: 'brain:put', id: 2, project, name: 'Booth take 1', l, r, rate, at: 0 }, BRAIN_ORIGIN);
```
`l` and `r` are Float32Array. It becomes a new track in the song that is open. `project` must match that song. The reply is `brain:added` with the new track count, or `brain:error`: `project-not-found`, `busy`, `bad-audio` or `silent`.

## The Ville side
`ville/live/studios/brainLink.js` on branch `draft/ville-brain-link`, built on PR 8. To switch it on for a private test:
```js
window.__WD_BRAIN_LINK = { url: '/brain/index.html' };   // same site, or www.centerstagehq.app
```
Cards say "Connected" only after BRAIN has answered with its song ID. If BRAIN does not answer, or the song is not there, the card says that. Without the setting, PR 8 behaves as it did.

## What you get back
Success: `{ ok: true, v, project, song, room, space, mode, gear, console, tracks, takes }`

Problem: `{ ok: false, error, detail }`

| Error | Meaning |
|---|---|
| `project-not-found` | That song is not stored in this browser. The song that is there stays open |
| `busy` | Recording or Show Lock is on |
| `unknown-room`, `unknown-space`, `unknown-station`, `bad-mode`, `bad-version`, `bad-request` | A value is not valid |
| `bad-return` | The return address is not allowed |
| `not-ready` | BRAIN did not finish loading |

## Going back
The Back button appears only if you gave a valid `returnTo`. It stops playback, waits until the song and takes are written, then returns `{ type: 'brain:return', saved: true, project, room, ... }`. If the browser cannot save the song settings, the person stays in the studio and is told.

## Who may call
- Messages are answered only from the page that holds or opened BRAIN, and only from the same origin or `www.centerstagehq.app`, `centerstagehq.app` or `previews.centerstagehq.app`. Anyone else gets silence.
- Return addresses follow the same list, `https` only, with no user name or password in them. To change the list, edit `HOSTS` in `entry.js`.

## Limits to plan around
- **One song per browser.** BRAIN keeps one song at a time, stored for the exact site it is served from. A song made in CJ's private Claude page cannot be seen from centerstagehq.app. BRAIN has to be hosted at one steady address before the TV can reopen songs there.
- **A song ID is a label, not a password.** It only checks that the song in this browser is the one you meant.
- **No accounts or cloud copy.** Do not show "connected" or "synced".
- Tested on a local server with PR 8's rooms and BRAIN on the same address. Not tested on the live site or inside the app.
- The frame needs `allow="microphone; midi"`.
