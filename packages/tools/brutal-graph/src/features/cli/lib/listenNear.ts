import type { Server } from 'node:http';
import { LOOPBACK, PORT_ATTEMPTS } from '#src/features/cli/CliConfig.ts';

function listenOnce(server: Server, port: number): Promise<number | null> {
  return new Promise((resolve, reject) => {
    function onError(error: NodeJS.ErrnoException): void {
      if (error.code === 'EADDRINUSE') {
        resolve(null);
      } else {
        reject(error);
      }
    }
    server.once('error', onError);
    server.listen(port, LOOPBACK, () => {
      server.off('error', onError);
      const address = server.address();
      resolve(typeof address === 'object' && address !== null ? address.port : port);
    });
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
