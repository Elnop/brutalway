import type { ServerResponse } from 'node:http';

export function jsonReply(response: ServerResponse, status: number, body: unknown): void {
  if (response.destroyed) {
    return;
  }
  response
    .writeHead(status, { 'content-type': 'application/json; charset=utf-8' })
    .end(JSON.stringify(body));
}
