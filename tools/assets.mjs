import { readdir, stat } from 'node:fs/promises';
import { join } from 'node:path';

export async function assetBudget(dir, { maxFiles, maxBytes, maxTotalBytes = Infinity, ignore } = {}) {
  if (typeof dir !== 'string' || !dir.trim()) throw new TypeError('Expected a directory path');
  if (![maxFiles, maxBytes].every(n => Number.isSafeInteger(n) && n >= 0)) {
    throw new RangeError('Invalid budget');
  }
  if (maxTotalBytes !== Infinity && (!Number.isSafeInteger(maxTotalBytes) || maxTotalBytes < 0)) {
    throw new RangeError('Invalid total bytes budget');
  }
  if (ignore != null && typeof ignore !== 'function') {
    throw new TypeError('Expected ignore to be a function');
  }

  let files = 0;
  let bytes = 0;
  const oversized = [];

  async function scan(folder) {
    for (const entry of await readdir(folder, { withFileTypes: true })) {
      const path = join(folder, entry.name);
      if (ignore?.(path, entry)) continue;
      if (entry.isDirectory()) {
        await scan(path);
        continue;
      }
      if (!entry.isFile()) continue;
      const { size } = await stat(path);
      files++;
      bytes += size;
      if (size > maxBytes) oversized.push(path);
    }
  }

  await scan(dir);
  oversized.sort();
  return {
    files,
    bytes,
    oversized,
    ok: files <= maxFiles && bytes <= maxTotalBytes && !oversized.length,
  };
}
