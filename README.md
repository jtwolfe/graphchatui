# Graph Chat

[Open the interactive demo](https://graph-chat.faithfulkangaroo512.chatgpt.site) · Access is restricted during private preview. All agent activity is simulated.

An interactive, browser-local simulation of a team working through one conversation. Five requests reshape a Saturday visit to a fictional observatory. Scout checks the dome show, Planner reprices transport and Verifier catches a flight of steps on a supposedly accessible route. Chorus updates the answer as the evidence changes. The venue, agents and tool results are fictional. No model, external API, credentials or reservations are involved.

![Pine Ridge walkthrough with the schedule conflict](docs/overview.png)

## Try it

Use Node 24 and npm. From the repository root run

```sh
npm ci
npm run dev
```

Open the local URL printed by Vite. The preview shows six steps. Press **Play** to continue, or **Reset demo** then **Play** for the full 40-step run. Conversation turns last 3.6 seconds and supporting activity lasts 2.3 seconds. Drag the progress bar to jump between steps. Pause, step back, or follow the [quick tour](docs/QUICK_REFERENCE.md).

- **Conversation** holds the request and Chorus updates. Agents and tools branch left. Memory and public summaries branch right. Narrow maps stack the same events chronologically.
- Select **Team** to inspect agent roles, tool names and messages. Gold arrows indicate direct handoffs. The status strip shows simultaneous assignments. Playback uses short reveals and pulses unless reduced motion is requested.
- Open **Memory** after step 8. Find “dome” and inspect why the 9 pm guide entry was replaced. Follow the bulletin link back to the map.
- Reply from any card, select extra cards to cite them, or select two and merge. Branching keeps the visible graph and replaces future playback. Reset restores the script. See the [interaction guide](docs/USER_GUIDE.md).

[Agent handoff](docs/handoff.png) · [Phone](docs/phone.png) · [Memory history](docs/memory.png) · [Final answer](docs/answer.png)

## Static build and checks

```sh
npm test
npm run lint
npm run build
npm run preview
```

Serve the **entire** `dist/` directory over HTTP, including `assets/` and `THIRD-PARTY.txt`. Relative paths support a nested directory with a trailing slash. No server functions, routes, environment variables or remote fonts are required. For a production browser test, install Chromium with `npx playwright install chromium`, then run `npm run test:ui`. See [verification](docs/DEVELOPMENT_GUIDE.md).

## Limits and privacy

This is an authored replay with interactive editing. It displays observable actions, plans and public summaries. It does not run agents or infer answers to new messages. The memory index is deterministic, scoped to this run and rebuilt at each step. See [architecture](docs/ARCHITECTURE.md) and [implementation notes](docs/TECHNICAL_IMPLEMENTATION.md).

Keep inputs synthetic. State lives in the current tab until reload. **Guide → Export run** downloads JSON including future steps and embedded images. There is no import, cloud sync, account or telemetry. Image attachments support PNG, JPEG and WebP up to 2 MB each. Video, audio and arbitrary files are outside this demo. Long messages open in Details. Large graphs, exports and many images can consume substantial browser memory. Distant references may overlap on the map, so use the source links in Details.

## Release decision

No project license has been selected. Before any public release, the owner should confirm rights to the code and assets and choose terms. Possible terms include MIT, Apache-2.0 or GPL-3.0. No license is granted by this list. See [dependency review](docs/LIBRARIES.md).
