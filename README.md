# Lunivo Web

Explore six interactive stories in English, German and Russian. Open **Nyla**, choose a direction, stop the reply, retry it and switch to **Dante**. Your conversations and drafts are separate.

![Lunivo desktop catalogue](docs/discover.png)

## Run locally

Use Node.js 26 and npm. The default demo needs no credentials.

```sh
npm ci
npm run dev
```

Open [localhost:3100](http://localhost:3100). Enter sends a message. Shift+Enter inserts a newline. Return to Discover to open another chat. Use Restart story to reset just the current conversation or Clear local data to erase all saved history and drafts. Use the arrows in Today’s spotlight to step through the featured characters.

## Verify

```sh
npm run lint
npm run typecheck
npm test
npm run build
npx playwright install chromium
npm run e2e
```

Playwright starts the production build on loopback port 3101 in desktop and phone-sized Chromium. Tests check cancellation, switching during a stream, recovery after a failed request, scroll restoration, localized controls and clearing browser storage. For a production preview after building, run `PORT=3100 npm start`. The Dockerfile builds the same app with `docker build -t lunivo-web .` and `docker run --rm -p 127.0.0.1:3100:3100 lunivo-web`.

## Data flow

```mermaid
flowchart LR
  Discover --> Thread[Per-character conversation]
  Thread <-->|History, drafts, position| Local[Browser storage]
  Thread -->|Current message, character, turn, locale| Endpoint[Nuxt POST /api/chat]
  Endpoint --> Provider[Scripted provider]
  Provider -->|Cancellable text stream| Thread
```

## Demo limits and privacy

- This is scripted fiction. The provider chooses prepared responses using the selected branch, keywords and turn number. Longer conversations repeat. No external model, production account, upload service or paid API is used.
- The same-origin server processes the current message in memory. It does not store transcripts. History, draft text, locale and reading position are kept in this browser on this origin. They are accessible to anyone using this browser profile. Avoid sensitive information. A refresh interrupts any active stream.
- Ranking combines normalized log message and chat counts with recent activity. Trending weighs current activity at 65%, Most popular at 15%. All scores are illustrative fixtures. There is no daily jitter or newcomer insertion in this small catalogue.
- `server/provider.ts` defines the streaming interface. Keep cancellation and per-thread ownership intact when adding another provider. Review data handling and consent before connecting an external service. No trackers or advertising scripts are included. Review the hosting provider's request logs before release.

## Assets

Dante, Jin, Max, Nyla, Selene and Zoe use Lunivo's existing store portrait set. The launcher icon, colorful wordmark and Poster styling follow the Android app. The six backgrounds come from Lunivo’s chat cover collection. These images are project assets and are not licensed for third-party redistribution. All conversations here are fictional. Sofia Sans and Sofia Sans Extra Condensed are served locally via Fontsource (OFL 1.1). Lucide supplies icons.

## Mobile view

<img src="docs/mobile.png" width="320" alt="Lunivo scripted conversation on a narrow screen">
