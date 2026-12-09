## Analytics

`src/shared/features/analytics/analyticsTracker.ts` is the only place where events leave the app: `analyticsTracker.track('todo_added', { source: 'form' })` sends them to PostHog through `posthog-react-native`. Set `EXPO_PUBLIC_POSTHOG_KEY` in `.env.local`, which git ignores, and `EXPO_PUBLIC_POSTHOG_HOST` for another host than `https://eu.i.posthog.com`. Without a key nothing is sent, in dev or in the tests. Expo writes these values into the bundle when Metro starts, so restart it after a change.

