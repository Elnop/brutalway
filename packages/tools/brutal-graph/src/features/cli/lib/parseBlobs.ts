type BlobHeader = { type: string; size: number; next: number };

function headerAt(output: Buffer, offset: number): BlobHeader {
  const lineEnd = output.indexOf('\n', offset);
  const [, type = '', size = '0'] = output.toString('utf8', offset, lineEnd).split(' ');
  return { type, size: Number(size), next: lineEnd + 1 };
}

export function parseBlobs(output: Buffer, oids: string[]): Map<string, string> {
  const blobs = new Map<string, string>();
  let offset = 0;
  for (const oid of oids) {
    const header = headerAt(output, offset);
    offset = header.next;
    if (header.type === 'blob') {
      blobs.set(oid, output.toString('utf8', offset, offset + header.size));
      offset += header.size + 1;
    }
  }
  return blobs;
}
