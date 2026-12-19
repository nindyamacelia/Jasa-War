import { createCipheriv, createDecipheriv, randomBytes } from 'node:crypto'

const algorithm = 'aes-256-gcm'
const keyEnvironmentVariable = 'JKT48_PASSWORD_ENCRYPTION_KEY'

function encryptionKey() {
  const configured = process.env[keyEnvironmentVariable]
  if (!configured || !/^[a-fA-F0-9]{64}$/.test(configured)) {
    throw new Error(`${keyEnvironmentVariable} must be a 32-byte hexadecimal key.`)
  }
  return Buffer.from(configured, 'hex')
}

export function encryptAccountPassword(plaintext: string) {
  const iv = randomBytes(12)
  const cipher = createCipheriv(algorithm, encryptionKey(), iv)
  const ciphertext = Buffer.concat([cipher.update(plaintext, 'utf8'), cipher.final()])
  const tag = cipher.getAuthTag()
  return `v1:${iv.toString('base64url')}:${tag.toString('base64url')}:${ciphertext.toString('base64url')}`
}

export function decryptAccountPassword(encrypted: string) {
  const [version, encodedIV, encodedTag, encodedCiphertext, extra] = encrypted.split(':')
  if (version !== 'v1' || !encodedIV || !encodedTag || !encodedCiphertext || extra) {
    throw new Error('Stored account password has an invalid encrypted format.')
  }
  const decipher = createDecipheriv(algorithm, encryptionKey(), Buffer.from(encodedIV, 'base64url'))
  decipher.setAuthTag(Buffer.from(encodedTag, 'base64url'))
  return Buffer.concat([
    decipher.update(Buffer.from(encodedCiphertext, 'base64url')),
    decipher.final(),
  ]).toString('utf8')
}
