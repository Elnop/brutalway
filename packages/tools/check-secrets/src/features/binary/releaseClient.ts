import { createHash } from 'node:crypto';
import { fillMessage } from '#src/shared/features/messages/fillMessage.ts';

export const releaseClient = {
  async verifiedDownload(url: string, sha256: string): Promise<Buffer> {
    let response: Response;
    try {
      response = await fetch(url);
    } catch {
      throw new Error(fillMessage('binary.downloadFailed', { url }));
    }
    if (!response.ok) throw new Error(`check-secrets: ${url} answered ${response.status}`);
    const bytes = Buffer.from(await response.arrayBuffer());
    const found = createHash('sha256').update(bytes).digest('hex');
    if (found !== sha256) {
      throw new Error(fillMessage('binary.checksumMismatch', { url, found, expected: sha256 }));
    }
    return bytes;
  },
};
