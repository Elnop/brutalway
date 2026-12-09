## Analytics

`src/shared/features/analytics/analyticsTracker.ts` is the only place where events leave the app: `analyticsTracker.track('todo_added', { source: 'form' })` sends them to PostHog through `posthog-js`, and dependency-cruiser keeps `posthog-js` inside this file. Set `NEXT_PUBLIC_POSTHOG_KEY` in `.env.local`, which git ignores, and `NEXT_PUBLIC_POSTHOG_HOST` for another host than `https://eu.i.posthog.com`. Next.js writes both into the client code at build time. Without a key nothing is sent, in dev, in `next start` or in the e2e tests, and nothing is sent during server rendering. Autocapture and the scripts PostHog loads from its servers are off, and `src/proxy.ts` lets the PostHog hosts through `connect-src`.

