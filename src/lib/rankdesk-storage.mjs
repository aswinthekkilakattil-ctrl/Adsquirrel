import { BlobPreconditionFailedError, get, put } from '@vercel/blob';

const filename = section => 'rankdesk/v1/' + section + '.json';
const sizeLimit = 4_000_000;
const conflict = error => error instanceof BlobPreconditionFailedError || /already exists/i.test(error.message || '');

export function liveStorageAvailable() {
  return Boolean(process.env.BLOB_READ_WRITE_TOKEN || process.env.BLOB_STORE_ID);
}

async function read(section, fallback) {
  const result = await get(filename(section), {
    access: 'private', useCache: false, abortSignal: AbortSignal.timeout(3000),
  });
  if (!result) return { value: structuredClone(fallback), etag: null };
  if (result.statusCode !== 200 || !result.blob.etag) throw new Error('The content store did not return a current revision.');
  return { value: await new Response(result.stream).json(), etag: result.blob.etag };
}

export async function readStored(section, fallback) {
  return (await read(section, fallback)).value;
}

export async function updateStored(section, fallback, mutate) {
  for (let attempt = 0; attempt < 3; attempt++) {
    const { value, etag } = await read(section, fallback);
    const result = mutate(value);
    if (!result.changed) return result;
    const content = JSON.stringify(value);
    if (Buffer.byteLength(content) > sizeLimit) throw Object.assign(new Error('The published content store has reached its 4 MB limit.'), { status: 413 });
    try {
      await put(filename(section), content, {
        access: 'private', contentType: 'application/json', allowOverwrite: etag !== null,
        ...(etag ? { ifMatch: etag } : {}),
        abortSignal: AbortSignal.timeout(3000),
      });
      return result;
    } catch (error) {
      if (!conflict(error)) throw error;
    }
  }
  throw Object.assign(new Error('Another edit changed the site. Retry the same action.'), { status: 409 });
}
