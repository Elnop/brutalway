## Analytics

`src/shared/features/analytics/analyticsTracker.ts` is the only place where events leave the app: `analyticsTracker.track('todo_added', { source: 'form' })` sends them to PostHog through `posthog-js`, and dependency-cruiser keeps `posthog-js` inside this file. Set `VITE_POSTHOG_KEY` in `.env.local`, which git ignores, and `VITE_POSTHOG_HOST` for another host than `https://eu.i.posthog.com`. Without a key nothing is sent, in dev, in preview or in the e2e tests. Autocapture and the scripts PostHog loads from its servers are off, and `securityHeaders.ts` lets the PostHog hosts through `connect-src`.

