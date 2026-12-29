# mosrvs.com

Maurice Moe’s interactive service rack for Mo Services / Mo Servers.

Built with GPT-6.3 Astra (Codex CLI)

## Run locally

Use Node.js 24 and npm. Run `npm ci` and `npm run dev`, then visit [localhost:3000](http://localhost:3000). No environment variables are required.

Run `npm run lint` and `npm run build` before deployment. Run `npm start` to serve the production build. Use a Next.js host with server support for the status endpoint.

The app uses Next.js App Router, TypeScript, Tailwind CSS, Lucide icons, Space Grotesk and IBM Plex Mono. Next.js downloads the fonts during the build and serves them locally.

## Play the rack

- Drag either dial vertically or horizontally, tap a position, or focus it and press the arrow keys.
- Tap the scope or press 1–6 to play a signal. Choose waveform, spectrum or orbit with the three display buttons.
- Audio starts off. Turning it on enables synthesized clicks, relays and notes. The lamp preference persists in local storage.
- Tap a service name to open its drawer. Solo isolates a channel. Patch routes it through Mix, Fold, Ring or Echo, or disconnects it. Power mutes the local channel. Launch links stay available.
- Test Rack sweeps the channels and requests another reachability report. Patch All restores disconnected channels and randomizes routes when every channel is already connected.
- Open Console with the terminal button, ⌘K or Ctrl+K. Try `help`, `status`, `open ultimate`, `open aetheris`, `open ultron`, `lamp`, `audio`, `overclock`, `connect` or `moe`.

## What the instruments measure

The LEDs show HTTP reachability. The server sends parallel HEAD requests to fixed public endpoints in `app/api/status/route.ts`. Responses below 400 count as reachable, including redirects. Unknown means a timeout, request failure or error response. The Ultimate+ probe checks GitHub releases and the studio probe checks YouTube. Each drawer shows the probe round-trip time when available.

The browser checks on load and every two minutes while visible. Shared caches can reuse a report for 60 seconds and serve stale results during revalidation. The signal traces, harmonics and bus load reflect the local synthesizer. Uptime measures the current browser session. Rack controls have no access to remote infrastructure.

## Content

Service destinations and voices live in `lib/bays.ts`. Direct collaboration and infrastructure inquiries to [Maurice’s contact page](https://mauricegarcia.com/connect).

The Ultimate+ tour lives in `app/ultimate/` and is served at `/ultimate`. It reads the latest complete Ultimate Android release from GitHub and revalidates every 10 minutes, falling back to the last good release or a committed snapshot. Keep image URLs rooted at `/ultimate/`.
