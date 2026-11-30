type Reply = { send: (value: unknown) => void };
type Handler = (request: unknown, reply: Reply) => Promise<unknown>;
type App = { decorate: (n: string, v: unknown) => void; get: (p: string, h: Handler) => void };

export function listRoutes(app: App) {
  app.decorate('db', {});
  app.get('/todos', async (_request, reply) => {
    reply.send([]);
    return [];
  });
  app.get('/stats', async () => ({ remaining: 0 }));
}
