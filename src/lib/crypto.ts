const ALGORITHM = "AES-GCM";
const KEY_LENGTH = 256;
const IV_LENGTH = 12;
const STORAGE_KEY_NAME = "nocturn-enc-key";

function isSubtleAvailable(): boolean {
  return (
    typeof globalThis !== "undefined" &&
    typeof globalThis.crypto !== "undefined" &&
    typeof globalThis.crypto.subtle !== "undefined"
  );
}

async function generateKey(): Promise<CryptoKey> {
  return globalThis.crypto.subtle.generateKey(
    { name: ALGORITHM, length: KEY_LENGTH },
    true,
    ["encrypt", "decrypt"]
  );
}

async function exportKey(key: CryptoKey): Promise<string> {
  const exported = await globalThis.crypto.subtle.exportKey("jwk", key);
  return JSON.stringify(exported);
}

async function importKey(jwkString: string): Promise<CryptoKey> {
  const jwk = JSON.parse(jwkString) as JsonWebKey;
  return globalThis.crypto.subtle.importKey(
    "jwk",
    jwk,
    { name: ALGORITHM, length: KEY_LENGTH },
    true,
    ["encrypt", "decrypt"]
  );
}

async function getOrCreateKey(): Promise<CryptoKey> {
  const stored = localStorage.getItem(STORAGE_KEY_NAME);
  if (stored) {
    return importKey(stored);
  }
  const key = await generateKey();
  const exported = await exportKey(key);
  localStorage.setItem(STORAGE_KEY_NAME, exported);
  return key;
}

async function encrypt(plaintext: string): Promise<string> {
  const key = await getOrCreateKey();
  const iv = globalThis.crypto.getRandomValues(new Uint8Array(IV_LENGTH));
  const encoder = new TextEncoder();
  const encoded = encoder.encode(plaintext);

  const cipherBuffer = await globalThis.crypto.subtle.encrypt(
    { name: ALGORITHM, iv },
    key,
    encoded
  );

  const cipherArray = new Uint8Array(cipherBuffer);
  const combined = new Uint8Array(IV_LENGTH + cipherArray.length);
  combined.set(iv, 0);
  combined.set(cipherArray, IV_LENGTH);

  return btoa(String.fromCharCode(...combined));
}

async function decrypt(ciphertext: string): Promise<string> {
  const key = await getOrCreateKey();
  const raw = Uint8Array.from(atob(ciphertext), (c) => c.charCodeAt(0));
  const iv = raw.slice(0, IV_LENGTH);
  const data = raw.slice(IV_LENGTH);

  const decryptedBuffer = await globalThis.crypto.subtle.decrypt(
    { name: ALGORITHM, iv },
    key,
    data
  );

  const decoder = new TextDecoder();
  return decoder.decode(decryptedBuffer);
}

export const secureStorage = {
  async getItem(key: string): Promise<string | null> {
    if (!isSubtleAvailable()) {
      return localStorage.getItem(key);
    }
    const raw = localStorage.getItem(key);
    if (raw === null) return null;
    try {
      return await decrypt(raw);
    } catch {
      localStorage.removeItem(key);
      return null;
    }
  },

  async setItem(key: string, value: string): Promise<void> {
    if (!isSubtleAvailable()) {
      localStorage.setItem(key, value);
      return;
    }
    const encrypted = await encrypt(value);
    localStorage.setItem(key, encrypted);
  },

  removeItem(key: string): void {
    localStorage.removeItem(key);
  },
};

export { generateKey, encrypt, decrypt };
