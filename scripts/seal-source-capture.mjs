import { constants, createCipheriv, createHash, createPublicKey, publicEncrypt, randomBytes } from 'node:crypto';
import { readFileSync, statSync, unlinkSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { gzipSync } from 'node:zlib';

const limit = 128 * 1024 * 1024;
const sealedLimit = 32 * 1024 * 1024;

export function sealCapture(content, recipient, origin) {
  if (content.length > limit) throw new Error('Source capture exceeds the size limit');
  const publicKey = typeof recipient === 'object' && recipient.type === 'public' ? recipient : createPublicKey(recipient);
  const fingerprint = createHash('sha256').update(publicKey.export({ type: 'spki', format: 'der' })).digest('hex');
  const key = randomBytes(32);
  const nonce = randomBytes(12);
  const cipher = createCipheriv('aes-256-gcm', key, nonce, { authTagLength: 16 });
  cipher.setAAD(Buffer.from(JSON.stringify([origin.run, origin.attempt, origin.revision, fingerprint])));
  const ciphertext = Buffer.concat([cipher.update(gzipSync(content)), cipher.final()]);
  const wrappedKey = publicEncrypt({ key: publicKey, padding: constants.RSA_PKCS1_OAEP_PADDING, oaepHash: 'sha256' }, key);
  return {
    version: 1, recipient: fingerprint, key: wrappedKey.toString('base64'), nonce: nonce.toString('base64'),
    tag: cipher.getAuthTag().toString('base64'), ciphertext: ciphertext.toString('base64'),
  };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [input, recipient, output] = process.argv.slice(2);
  try {
    if (statSync(input).size > limit) throw new Error('Source capture exceeds the size limit');
    const origin = { run: Number(process.env.GITHUB_RUN_ID), attempt: Number(process.env.GITHUB_RUN_ATTEMPT),
      revision: process.env.GITHUB_SHA };
    if (![origin.run, origin.attempt].every(n => Number.isSafeInteger(n) && n > 0) || !/^[a-f0-9]{40}$/.test(origin.revision || ''))
      throw new Error('The capture requires the exact workflow attempt');
    const sealed = sealCapture(readFileSync(input), readFileSync(recipient), origin);
    const envelope = JSON.stringify(sealed);
    if (Buffer.byteLength(envelope) > sealedLimit) throw new Error('Sealed source capture exceeds the archive limit');
    writeFileSync(output, envelope, { mode: 0o600, flag: 'wx' });
  } finally {
    unlinkSync(input);
  }
}
