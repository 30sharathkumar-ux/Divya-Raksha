# Security and privacy

## What leaves the device

Divya Raksha uses local rules to analyse a story or SMS. A report sends the category and verdict to the counter. The server adds a timestamp and discards other fields. It stores no phone numbers, names, SMS bodies, OTPs, transcripts or audio in the report file. Seeded examples carry a demo marker.

Divya Raksha makes no audio recordings. Speech recognition uses the browser's speech service, which may process audio remotely. The microphone level test briefly opens a device stream. Leaving the page stops recognition, tracks and animations. People can use the typed, pasted and example flows without granting microphone permission.

## Data on a shared device

History retains up to 30 checked descriptions locally and can be cleared from the History screen. Language, an optional family-composer name and static-demo counts live in browser storage. Clearing site data removes those records. An existing installation migrates its previous storage keys. Persisted records are validated before display.

The installed-app share target receives message content via a GET navigation. A controlling service worker fetches the shell without the query and avoids caching message URLs. On a first or uncontrolled visit, the hosting provider can receive the URL. Configure proxy and hosting logs to omit query strings. The application removes the share query from the address bar after reading it. The external font service receives ordinary font requests.

The family composer allows the person to review and edit the outgoing message. Opening WhatsApp or SMS passes the prepared text to that destination. Including the original message is optional, and recognised OTPs are masked by the composer.

## Server boundaries

- Store the data directory outside the public web root, on a volume writable by the server account. The service keeps at most 50,000 anonymous report rows and uses atomic file replacement.
- Report writes require JSON, a valid category and verdict, and a body of at most 10,000 bytes. The in-memory rate limiter uses socket IPs only for short-term request accounting. It never writes them to the report file.
- Production deployments can disable demo seeding with `SEED_DEMO=false`. The reset route returns 404 unless explicit demo mode and the administrator header match. Leave `ADMIN_TOKEN` empty when reset access is unnecessary. Never put the token into browser JavaScript.
- The Node server sets content, framing, referrer and microphone policies on API and static responses. Static assets resolve under the public directory. A static hosting provider controls its own HTTP headers.

## Reporting a vulnerability

Use the repository's private vulnerability reporting option if it is available. Include the affected version, the observed impact and minimal steps with invented data. If private reporting is unavailable, open an issue asking the maintainer for a private contact channel. Keep personal messages, phone numbers, tokens and vulnerability details out of the public issue. [Repository security page](https://github.com/namannaitik34/auvira/security)
