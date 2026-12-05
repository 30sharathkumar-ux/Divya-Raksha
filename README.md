# Divya Raksha: Voice-First Fraud Shield for India

[![CI](https://github.com/30sharathkumar-ux/Divya-Raksha/actions/workflows/ci.yml/badge.svg)](https://github.com/30sharathkumar-ux/Divya-Raksha/actions/workflows/ci.yml) [![Licence](https://img.shields.io/badge/licence-MIT-blue.svg)](LICENSE)

Describe a suspicious call, paste a message or try a sample. Peeku, the voice assistant, explains which signs it found and reads the next step aloud. [Try the live demo](https://30sharathkumar-ux.github.io/Divya-Raksha/)

## Challenge alignment

**Fraud Shield: Fighting AI-Powered Scams** targets two moments before someone gives away money or personal information.

| Stage | How Divya Raksha helps |
| --- | --- |
| Approach | A person screens a suspicious call, SMS or WhatsApp message. Divya Raksha checks the description for impersonation, payment demands, OTP requests and deceptive links. |
| Hook | During a speakerphone call, Live Call Shield checks the developing transcript for pressure tactics that provoke panic, urgency or secrecy. A warning offers an immediate way to hang up, call 1930 or ask family for help. |

Scenarios cover digital arrest, fake CBI or police officers, courier and parcel threats, KYC and bank impersonation, false job and investment offers, and family emergencies using a familiar or cloned voice. Divya Raksha recognises the **story and the request**. A familiar voice alone cannot establish the speaker's identity.

Older adults and first-time smartphone users can start with one large microphone orb. Students and job seekers can paste a suspicious offer without entering payment details. For someone scared or rushed, the spoken verdict comes first, followed by a reason, an action and one-tap access to 1930.

## Run locally

From the repository root with Node.js 22 and npm installed, run:

```sh
npm start
```

Open [the local app](http://localhost:3000). Divya Raksha has **zero runtime npm dependencies**, requires no API key and has no frontend build step. Chrome and Edge support the voice flow on compatible devices. Typing, pasting, example stories and the demo call work without microphone access.

## Using Divya Raksha

| Action | What happens |
| --- | --- |
| Describe a call or message | Peeku gives a verdict, explains the signals and may ask a yes/no follow-up. Recent story checks can be replayed or cleared in History. |
| Paste or share an SMS | SMS Guard identifies suspicious links, installation requests, OTPs, payment amounts and merchants. Android browsers that support the installed PWA share target can receive a message from the system share sheet. |
| Start Live Call Shield | The microphone listens to a call on speaker. The risk meter and transcript update as words arrive. Try the demo call to see a warning without placing a call. |
| Open Learn or Practice | Ten scam guides explain the tactics. Practice reads sample calls and asks the person to decide whether they are suspicious. |
| Ask family for help | An editable message offers a short explanation, a warning or a request for help. The person chooses the recipient in their messaging app. |
| Open Alerts or SOS | Alerts summarises the past seven days. SOS offers the helpline, reporting links and recovery steps. |

The interface supports English, Hindi, Marathi, Bengali, Tamil and Telugu, with Indian speech locales for all six. Recognition and available speaking voices depend on the browser and device. Extended guides and practice stories use Hindi for Marathi readers and English for Bengali, Tamil and Telugu readers. The language selector and spoken language commands both update the document language.

## Architecture

```mermaid
flowchart TD
    Input["Voice, typed story or shared SMS"] --> Browser["Browser shell and selected page"]
    Browser --> Rules["Local intent, scam and SMS rules"]
    Rules --> Result["Spoken verdict, reasons and next steps"]
    Browser --> Local["Local preferences and check history"]
    Result -->|Category and verdict| API["Optional Node HTTP API"]
    API --> Counts["Bounded report file"]
    Counts --> Board["Seven-day trends"]
    Browser -->|Static hosting or offline| Offline["On-device report board"]
    Result -->|User chooses to share| Family["Editable family message"]
```

The classic scripts load in the order listed in `public/index.html`. Each page creates its DOM when the router selects it. API and offline boards share their counting logic. User input and transcripts stay out of report payloads.

## Folder structure

```text
public/
  index.html, css/styles.css        Application shell and responsive styles
  js/app.js, shell.js, view.js      Startup, navigation and page cleanup
  js/pages/                        Page controllers and family message composer
  js/voice.js, speech.js, ui.js     Voice controls, browser speech and waveform
  js/detect.js, router.js, sms.js   Rules for stories, voice intents and SMS
  js/content.js, i18n.js, share.js  Guides, translations and family messages
  js/storage.js, reports.js        Validated local data and trend calculations
  sw.js, manifest.webmanifest      Offline shell and installed-app share target
server.js                          Static hosting, HTTP API and disk persistence
test/                              Node tests and shared scam scenarios
scripts/lint.js                    Syntax and offline asset checks
.github/workflows/ci.yml           Node 22 checks on every push and pull request
```

## How the six criteria are addressed

| Criterion | Implementation |
| --- | --- |
| Problem alignment | Approach screening, in-call pressure warnings and one-tap help shorten the path from suspicion to action. |
| Code quality | Page controllers share documented browser helpers. The same trend calculation drives the API and the static demo. |
| Security | The server confines files to the public directory, sets a restrictive CSP and validates JSON reports. Text is escaped or assigned with DOM text APIs. |
| Efficiency | Counts appear immediately in memory. Writes are batched every three seconds while dirty and flushed on graceful shutdown. Trend results expire when the next report leaves the week or a new report arrives. Gzip representations are reused per file version. |
| Testing | The suite covers scam and genuine messages, six-language routing, storage migration, the report cap, HTTP errors, caching and shutdown persistence. |
| Accessibility | Spoken and typed entry, keyboard focus management, named dialogs, urgent announcements, contrast adjustments and reduced motion support several ways to use the same flow. |

## Accessibility statement

A keyboard user can skip to main content, follow focus to a new page heading and use Tab or Shift+Tab inside dialogs. Escape dismisses the listening overlay, family composer or scam warning and returns focus to the opener. Urgent scam warnings use an alert region. The reduced-motion preference stops decorative animations and shows a static listening waveform.

The About and microphone-diagnostics pages provide translated content in all six supported interface languages. SMS scam verdicts use an urgent alert; safe, suspicious and OTP results are announced through a polite status message without moving keyboard focus. The microphone test also announces changing level and recognition results.

Desktop and mobile Chromium checks covered 28 route and dialog views at 1280px and 390px. Nine additional interaction states included OTP and scam alerts, a suspicious follow-up, the practice response and the family composer. Rendered text and element bounds matched the original in the 28 compared views. Automated contrast and accessible-name checks passed in the sampled views. The browser suite verifies safe and suspicious SMS announcements, while unit tests verify translated About and microphone copy in all six languages. Native screen-reader and regional-language voice testing remain important before rollout.

| Adjusted element | Colour adjustment for WCAG AA text contrast |
| --- | --- |
| Red action buttons, mobile SOS pill and active scam meter | Background changed from `#e5484d` to `#d24247` for white text. |
| Scam result panel | Background changed from `#e5484d` to `#c13d41` for the smaller verdict text. |
| SOS panel and red warning dialogs | Background changed from `#e5484d` to `#b4393d` so white text on translucent buttons remains legible. |
| Sidebar SOS subtitle and suspicious verdict text | The existing dark red now renders at full opacity. |
| Warning dialog sender or category | White text opacity increased from 75% to 86% on red and 79% on the indigo OTP panel. |

## Privacy and data handling

Divya Raksha records no audio files. Pasted SMS is analysed on the device. The report API stores a scam category, verdict and server timestamp, with up to 50,000 reports. The browser keeps up to 30 checked stories, the selected language and an optional composer name. Clearing History removes saved stories. Older installations migrate their local preferences and history on the next visit.

Browser speech recognition may send audio to the browser vendor. Opening WhatsApp or SMS with a prepared message hands its contents to that service. The share target uses a navigation query, which can reach the hosting provider on a first visit before the service worker takes control. [Privacy details and security reporting](SECURITY.md)

## Testing and coverage

```sh
npm run lint
npm test
npm run test:coverage
npm run test:e2e
```

Lint checks JavaScript syntax, script order and offline shell assets. `npm test` and `npm run test:coverage` use Node's built-in runner with temporary data directories and ephemeral HTTP ports. `npm run test:e2e` runs the browser suite in Chromium, covering typed scam checks, SMS verdict announcements, responsive layout, keyboard focus trapping and axe accessibility scans. Install the browser once with `npx playwright install chromium`; CI installs it automatically. Coverage for application scripts loaded by the Node suite is reported by the coverage command. The separate Chromium checks exercise browser-only pages outside those coverage totals.

## Deployment

For a Node deployment, run one server process with a writable persistent `DATA_DIR`. The default is `storage/`. Set `PORT` as needed and serve public traffic over HTTPS for microphone and service-worker access. To use a local environment file with Node 22, copy `.env.example` to `.env`, edit it and run:

```sh
node --env-file=.env server.js
```

The Dockerfile uses Node 22 Alpine and runs as the unprivileged Node user. With Docker Engine and Compose running, the following starts the service with a persistent named volume:

```sh
docker compose up --build
```

For static hosting, publish the contents of `public/` over HTTPS. The service worker caches the app shell after the first online load. The static Alerts board uses demo and device-local counts. Node response headers and shared report counts are available on the server deployment. Configure equivalent headers at a static host that supports them.

The GitHub Actions workflow in `.github/workflows/pages.yml` publishes `public/` to GitHub Pages on pushes to `main`. For initial setup, set the repository's **Settings → Pages → Build and deployment → Source** to **GitHub Actions**. GitHub Pages runs the static app only; its reports and Alerts board use device-local counts rather than the shared Node API. The Pages URL is `https://30sharathkumar-ux.github.io/Divya-Raksha/`.

| Endpoint | Contract |
| --- | --- |
| `GET /api/health` | Returns an application health flag. |
| `GET /api/trends` | Returns weekly totals, scam count, retained total and category counts in descending order. |
| `POST /api/reports` | Accepts JSON with a known category and verdict. Body limit is 10,000 bytes. The limit is 30 attempts per client socket IP per minute. |
| `POST /api/reset-demo` | Requires explicit `SEED_DEMO=true` and an `X-Admin-Token` header matching a nonempty `ADMIN_TOKEN`. Other requests receive 404. |

Fresh stores have illustrative counts by default. Set `SEED_DEMO=false` before the first launch for an empty board. Keep administrator credentials on the server. The public browser has no token. Static-demo resets affect that browser alone.

## Limitations

- Rules explain known patterns. New or ambiguous scripts can be missed, and genuine requests can be flagged. Live Call Shield assesses spoken words and cannot authenticate a voice, inspect a private call stream or disconnect the caller.
- SMS Guard checks messages the person supplies. A native companion would be needed for automatic inbox monitoring.
- Regional translations need native-speaker review. Speech availability, microphones, noise and accents affect recognition. The mic test, typing and example flows provide alternatives.
- Demo seeds are illustrative. The weekly board counts checks, including repeat submissions, and cannot measure confirmed fraud or national prevalence.
- The file store and rate limiter serve one Node process. A reverse proxy can group clients under one socket IP. Abrupt termination can lose the last unflushed batch.

## Licence

Divya Raksha is available under the [MIT licence](LICENSE).
