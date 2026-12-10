import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { GITLEAKS_VERSION, RELEASE_URL } from '#src/features/binary/BinaryConfig.ts';
import type { ReleaseAsset } from '#src/features/binary/BinaryTypes.ts';
import { publishFolder } from '#src/features/binary/lib/publishFolder.ts';
import { releaseAsset } from '#src/features/binary/lib/releaseAsset.ts';
import { userCacheFolder } from '#src/features/binary/lib/userCacheFolder.ts';
import { releaseClient } from '#src/features/binary/releaseClient.ts';

async function install({ name, sha256 }: ReleaseAsset, target: string, binary: string) {
  const bytes = await releaseClient.verifiedDownload(`${RELEASE_URL}/${name}`, sha256);
  mkdirSync(join(target, '..'), { recursive: true });
  const work = mkdtempSync(`${target}-`);
  try {
    writeFileSync(join(work, name), bytes);
    const { status } = spawnSync('tar', ['-xf', name], { cwd: work, stdio: 'ignore' });
    if (status !== 0) throw new Error(`check-secrets: tar could not extract ${name}`);
    publishFolder(work, target, binary);
  } finally {
    rmSync(work, { recursive: true, force: true });
  }
}

export async function gitleaksBinary(): Promise<string> {
  const given = process.env['GITLEAKS_BIN'];
  if (given !== undefined && given !== '') return given;
  const cache = userCacheFolder(process.platform, process.env, homedir());
  const target = join(cache, GITLEAKS_VERSION);
  const binaryName = process.platform === 'win32' ? 'gitleaks.exe' : 'gitleaks';
  if (!existsSync(join(target, binaryName))) {
    await install(releaseAsset(process.platform, process.arch), target, binaryName);
  }
  return join(target, binaryName);
}
