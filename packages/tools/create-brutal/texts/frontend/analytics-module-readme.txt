## Analytics

`src/shared/features/analytics/analyticsTracker.ts` is the only place where events leave the app: `analyticsTracker.track('todo_added', { source: 'form' })`. It sends nothing yet: it dispatches an `analytics` event on `window` with the name and the properties, for the tool you plug in there. Replace its body with your SDK, and dependency-cruiser keeps that SDK inside this file.

