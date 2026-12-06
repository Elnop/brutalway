import type { Server } from 'node:http';
import { LOOPBACK, PORT_ATTEMPTS } from '#src/features/cli/CliConfig.ts';

function listenOnce(server: Server, port: number): Promise<number | null> {
  return new Promise((resolve, reject) => {
    function onListening(): void {
      server.off('error', onError);
      const address = server.address();
      resolve(typeof address === 'object' && address !== null ? address.port : port);
    }
    function onError(error: NodeJS.ErrnoException): void {
      server.off('listening', onListening);
      if (error.code === 'EADDRINUSE') {
        resolve(null);
      } else {
        reject(error);
      }
    }
    server.once('error', onError);
    server.once('listening', onListening);
    server.listen(port, LOOPBACK);
  });
}

export async function listenNear(server: Server, port: number): Promise<number> {
  for (let attempt = 0; attempt < PORT_ATTEMPTS; attempt += 1) {
    const bound = await listenOnce(server, port === 0 ? 0 : port + attempt);
    if (bound !== null) {
      return bound;
    }
  }
  throw new Error(`ports ${port} to ${port + PORT_ATTEMPTS - 1} are all taken`);
}
