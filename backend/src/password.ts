// Admin password hashing: scrypt with a random salt, stored as "scrypt$N$r$p$salt$key" (base64url).
// Hashes from the first version (unsalted sha256, in hex) are still accepted, and replaced at the next login.
import { createHash, randomBytes, scrypt, scryptSync, timingSafeEqual } from 'node:crypto'

type Params = { N: number, r: number, p: number }

// OWASP's scrypt baseline for 32 MiB of memory
const PARAMS: Params = { N: 2 ** 15, r: 8, p: 3 }
const KEY_LENGTH = 64
const MAX_MEMORY = 64 * 1024 * 1024

export const MIN_PASSWORD_LENGTH = 12
export const MAX_PASSWORD_LENGTH = 256

// the same password typed with composed or decomposed accents gives the same hash
const normalize = (password: string) => password.normalize('NFKC')

function derive(password: string, salt: Buffer, params: Params, length: number): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    scrypt(normalize(password), salt, length, { ...params, maxmem: MAX_MEMORY }, (error, key) => (error ? reject(error) : resolve(key)))
  })
}

const format = (salt: Buffer, key: Buffer) => `scrypt$${PARAMS.N}$${PARAMS.r}$${PARAMS.p}$${salt.toString('base64url')}$${key.toString('base64url')}`

export async function hashPassword(password: string) {
  const salt = randomBytes(16)
  return format(salt, await derive(password, salt, PARAMS, KEY_LENGTH))
}

// for the first start only: seeding the database is synchronous
export function hashPasswordSync(password: string) {
  const salt = randomBytes(16)
  return format(salt, scryptSync(normalize(password), salt, KEY_LENGTH, { ...PARAMS, maxmem: MAX_MEMORY }))
}

/** Checks a password against a stored hash. `outdated`: the hash should be redone with the current parameters. */
export async function verifyPassword(password: string, stored: string): Promise<{ ok: boolean, outdated: boolean }> {
  if (/^[a-f0-9]{64}$/.test(stored)) {
    const legacy = createHash('sha256').update(password).digest()
    return { ok: timingSafeEqual(legacy, Buffer.from(stored, 'hex')), outdated: true }
  }
  const [scheme, N, r, p, salt, key] = stored.split('$')
  if (scheme !== 'scrypt' || !salt || !key) return { ok: false, outdated: false }
  const params = { N: Number(N), r: Number(r), p: Number(p) }
  const expected = Buffer.from(key, 'base64url')
  const actual = await derive(password, Buffer.from(salt, 'base64url'), params, expected.length)
  const outdated = params.N !== PARAMS.N || params.r !== PARAMS.r || params.p !== PARAMS.p || expected.length !== KEY_LENGTH
  return { ok: timingSafeEqual(actual, expected), outdated }
}
