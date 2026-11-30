type App = { get: (p: string, o: object, h: (r: { query: object }) => Promise<unknown>) => void };

export function statsRoutes(app: App) {
  app.get('/stats', { schema: {} }, async (request) => request.query);
}
