# Auvira · Auvira — voice-first scam checker

**Theme:** Everyday access for all

**Live demo:** https://namannaitik34.github.io/auvira/ (open in Chrome or Edge and allow the microphone)

Got a strange call, SMS or WhatsApp? **Tell Auvira what happened, in your own words, by voice** — in **Hindi, English, Marathi, Bengali, Tamil or Telugu** (Hinglish works too). In seconds Peeku tells you, out loud and in your language, whether it is a scam, **why**, and **exactly what to do next** — with one tap to call the 1930 cyber-fraud helpline or warn your family on WhatsApp.

## Six languages

| | Hindi | English | Marathi | Bengali | Tamil | Telugu |
|---|---|---|---|---|---|---|
| Speak & be understood (speech recognition) | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Peeku replies aloud | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Scam detection keywords | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Verdict, reasons, steps, SOS, all screens | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Scam guide & practice stories | ✅ | ✅ | Hindi | English | English | English |

- Pick a language from the chips on the home page or the menu — or **just say it**: *“Tamil mein baat karo”*, *“switch to Bengali”*, *“తెలుగు”*.
- The choice is remembered on the device. Spoken replies use the browser's voice for that language (`hi-IN`, `en-IN`, `mr-IN`, `bn-IN`, `ta-IN`, `te-IN`); if a phone has no voice installed for a language, the text is still shown.
- `test/i18n.test.js` checks every language has every core string, that each language's example stories are flagged as scams, and that each language's suggested phrases route to the right page.
- Regional translations were written for this prototype; a native-speaker review is the first step before launch.

## The problem

- Phone scams — fake police "digital arrest" calls, KYC-expiry SMS, "your son had an accident" calls, electricity-cut threats, "money sent by mistake" UPI tricks — hit people who are least able to check: elderly parents, first-time smartphone users, people who don't read English SMS.
- Scammers win by **panic and speed**. The victim has seconds, can't type a question into Google, and is often told "don't tell anyone".
- These people can *describe* what happened perfectly well — out loud. That's why the product is voice-first: speaking is the only input they'd actually use in that moment.

## Run it

```bash
docker compose up
```

Open **http://localhost:3000** in **Chrome or Edge** and allow the microphone.

- No API keys and no `.env` needed (`.env.example` lists the only optional settings).
- No mic? Tap any **“try saying”** suggestion or example — it plays through the listening screen like live speech, so every flow works without a microphone. You can also type.
- Without Docker (Node 22+): `node server.js` — no npm dependencies.
- Static hosting works too (the live demo runs on GitHub Pages from the `gh-pages` branch, built from `public/`); without the server, the Alerts board keeps its counts on the device.
- Tests: `npm test`

## A voice assistant first — every page, one question away

Auvira is built around **Peeku, a voice assistant**. On the first page there is just one big glowing orb: **tap it and say anything**. Peeku works out what you mean and takes you there — no menus to learn.

| You say (examples in Hindi / English — works the same in all six languages) | Peeku does |
|---|---|
| *“मुझे एक कॉल आया, बोला मैं पुलिस से हूँ, पैसे भेजो”* | Checks it → **Result** page, verdict spoken aloud |
| *“ओटीपी क्या होता है?”* · *“explain KYC scam”* | Opens that scam in the **Scam guide** and explains it |
| *“आजकल कौन से धोखे चल रहे हैं?”* | **Alerts** — what people are reporting this week |
| *“मुझे धोखा पहचानना सिखाओ”* | **Practice** — Peeku reads calls aloud, you answer “धोखा” or “सही” |
| *“मेरे पैसे कट गए”* · *“मैंने OTP बता दिया”* | **Help / SOS** — call 1930 now, then 4 more steps, read aloud |
| *“मेरी पिछली जाँच दिखाओ”* | **History** (saved only on this phone) |
| *“तुम क्या कर सकते हो?”* | Explains what it can do |

A floating mic bar on **every other page** means you can always just ask again. While listening, a full-screen overlay shows a living orb, a voice waveform and your words in real time; it stops by itself when you pause.

### Pages

1. **Assistant (home)** — the orb, a type-instead box, “try saying” suggestions, quick cards, recent checks.
2. **Check a call** — describe what happened by voice (or type), plus real-world examples.
3. **Result** — 🚨 scam / ⚠️ careful / ✅ no clear signs, the scam type, *why* in plain Hindi, numbered steps, a yes/no follow-up question answered by voice, one-tap **1930** call and **WhatsApp to family**.
4. **Scam guide** — 10 common scams; each has its own page: how it works, the truth, what to do, 🔊 listen.
5. **Practice** — 8 real-sounding calls and messages; answer by voice; instant spoken feedback and a score.
6. **Alerts** — this week's most-reported scam types (only the type is counted — never what you said).
7. **History** — your past checks, stored only in your browser.
8. **Help / SOS** — what to do in the first hour after losing money.

## Live Call Shield (real time)

On a suspicious call? Put it on speaker, open **Call Shield** (or say *"call shield"* / *"अभी कॉल चल रही है"*) and tap **Start shield**. Auvira transcribes the caller live and re-checks every sentence against the scam patterns in 6 languages. A risk meter rises as red flags appear (claims to be police/CBI, arrest threats, "keep it secret", "transfer money"…); the moment it becomes a scam, the screen turns red, the phone vibrates and Peeku says *"Stop! This is a scam call. Hang up now."* — with one tap to 1930 or to warn the family. Nothing is recorded. A **demo scam call** button shows it without a mic.

**Real-time checks everywhere:** the SMS box and the call-description box show a live risk badge as you type or paste; pasting an SMS runs the full check instantly.

## SMS & OTP guard

Open **SMS जाँच / SMS guard**, or just say *“SMS जाँचो”*.

- **Share any SMS straight into the app (Android).** Install Auvira from Chrome (it's a PWA), long-press a message in your SMS app → **Share** → **Auvira**. It's checked instantly and Peeku reads out the verdict. (Web Share Target, `public/manifest.webmanifest`.)
- **Paste** a copied SMS with one tap, type it, or **read it aloud**.
- **OTP guard:** finds the OTP (shown masked, e.g. `••••13`), the **amount** and the **merchant**, and warns: *“This OTP is for a payment of ₹24,999 to FLIPKART. If you did not start this payment, someone is trying to take your money.”* Login OTPs get a login warning.
- **Phishing checks:** `.apk` app files, short links (bit.ly…), odd domains (.xyz, .top…), number-only links, “bank/KYC” messages sent from ordinary mobile numbers, scare-you-into-clicking links, OTP messages that ask you to share the code — plus every call-scam pattern (KYC, electricity, lottery…).
- **Alerts:** dangerous SMS and payment OTPs pop a full-screen red/violet alert with voice and vibration, plus one-tap **1930** and **report on Sanchar Saathi (Chakshu)**.
- **Live SMS guard demo:** a phone-style inbox where sample SMS arrive and suspicious ones trigger the alert — clearly labelled as a demo.
- **Privacy:** the SMS is analysed on the device (`public/js/sms.js`); only the scam *type* is counted for the Alerts board.

> **Why share/paste and not automatic?** Browsers cannot read your SMS inbox — on any phone. Automatic scanning of every incoming SMS needs a native Android app with SMS permission (which Google Play restricts). The analyzer is ready for that: the same `sms.js` would run inside the Android companion app — that's the next step on the roadmap.

## Scams it recognises

Fake police / “digital arrest” · fake KYC / account block · OTP / PIN requests · family-emergency calls · electricity-cut threats · lottery / KBC prizes · UPI collect / “sent by mistake” refunds · work-from-home task jobs · “double your money” investments · screen-sharing apps (AnyDesk, TeamViewer).

## When things go wrong

| Situation | What Auvira does |
|---|---|
| Mixed Hindi / English / Hinglish (“officer ne video call kiya”) | Keywords in Devanagari **and** Latin script for every rule; Latin words match whole words only |
| Recogniser spelling differences (nukta, chandrabindu) | Text normalised before matching (`फ़ोन = फोन`, `हाँ = हां`) |
| Too little detail (“फ़ोन आया था”) | Peeku asks for more; the next recording is added to what was already said |
| Something it doesn't understand | Says so and suggests what to ask; never guesses silently |
| Unclear case | Asks one yes/no follow-up by voice; “पता नहीं”/unclear answers are re-asked once, then buttons |
| Nothing heard / noisy room | Prompts to hold the phone closer after 15 s; the text box always works as a fallback |
| Recogniser mishears | The words stay editable in the text box; “जाँचो” re-checks |
| Mic blocked / no mic / no internet for speech | Clear Hindi + English banner; typing and examples still work |
| Browser without speech recognition | Banner asks for Chrome/Edge; typing and examples still work |

## How detection works

`public/js/detect.js` is an explainable rule engine: each scam type has weighted signals (e.g. “claims to be police/CBI”, “threatens arrest”, “links Aadhaar to a crime”), plus general red flags (asks for money, OTP/PIN, urgency, secrecy, threats, links). Asking for OTP/PIN or a screen-sharing app is decisive on its own. Every reason shown to the user comes from the rule that fired, so the app can always say **why**. It runs offline in the browser, needs no API key, and every rule is unit-tested (`test/detect.test.js`).

## Tech

- Frontend: plain HTML/CSS/JS, no build step. Speech: browser **Web Speech API** (`hi-IN`) for recognition and speech.
- Languages: `public/js/i18n.js` (all UI text, spoken replies, reasons and steps in 6 languages).
- Voice routing: `public/js/router.js` maps anything said to an intent (check, learn + topic, practice, alerts, history, SOS, help, home), tested in `test/router.test.js`.
- Backend: Node.js standard library only — serves the app and an anonymous counter for the Alerts board (`storage/reports.json`, a Docker volume).

| Method | Path | Purpose |
|---|---|---|
| GET | `/api/trends` | Scam types reported in the last 7 days |
| POST | `/api/reports` | Count one check (`category`, `verdict` only) |
| POST | `/api/reset-demo` | Restore demo counts |

## Limits and next steps

- Rules catch known patterns; brand-new scam scripts may be missed. Next: an Indic language model (optional key) for open-ended stories, with the rules kept as an explainable safety net.
- Automatic scanning of every incoming SMS: native Android companion app using the same `sms.js` analyzer.
- Browser speech recognition needs internet. Next: on-device Indic speech for low-end phones.
- IVR / missed-call version for feature phones; more languages (Marathi, Bengali, Tamil, Telugu); direct reporting to Sanchar Saathi *Chakshu*.

Auvira gives guidance based on known scam patterns, not legal advice. If money was lost, call **1930** immediately or report at https://cybercrime.gov.in.

## References (problem statistics)

1. ₹22,845 crore lost to cyber fraud in 2024 — MHA reply in Lok Sabha, Jul 2025 — [Inc42](https://inc42.com/buzz/indians-lost-inr-22845-cr-to-cyber-fraud-in-2024-govt)
2. 206% rise over 2023; 36.37 lakh complaints (NCRP + CFCFRMS) — [Scroll](https://scroll.in/latest/1084796/indians-lost-rs-22845-crore-to-cyber-fraud-in-2024-a-206-rise-from-previous-year-centre)
3. ₹1,935 crore lost to "digital arrest" scams in 2024 — [Inc42](https://inc42.com/buzz/indians-lost-inr-1935-cr-to-digital-arrest-scams-in-2024-govt)
4. Digital-arrest cases up 103% to 1,23,672 in 2024 (MHA data) — [ThePrint](https://theprint.in/india/governance/after-465-spike-in-2024-mha-data-shows-digital-arrest-scams-are-on-a-decline-in-india/2857002)
5. Handset / smartphone base in India — [tele.net](https://tele.net.in/smartphone-users-in-india-to-surpass-one-billion-by-2025/)
6. India Ageing Report 2023 (population 60+) — [UNFPA India](https://india.unfpa.org)
7. Reporting channels — [cybercrime.gov.in](https://cybercrime.gov.in) (1930 helpline), [Sanchar Saathi](https://sancharsaathi.gov.in)

The same list is in the app under **About & sources**.

## License

MIT
