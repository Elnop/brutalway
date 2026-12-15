import { createServer } from 'node:net';

export function isPortTaken(port: number): Promise<boolean> {
  return new Promise((resolve, reject) => {
    const probe = createServer();
    probe.once('error', (error: NodeJS.ErrnoException) => {
      if (error.code === 'EADDRINUSE') {
        resolve(true);
      } else {
        reject(error);
      }
    });
    probe.listen(port, '127.0.0.1', () => {
      probe.close(() => resolve(false));
    });
  });
}
