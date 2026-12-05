
const encoder = new TextEncoder();
const decoder = new TextDecoder();

const ITERATIONS = 310000;

// Generate a random salt
export function generateSalt(): string {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  return btoa(String.fromCharCode(...salt));
}

// Convert bytes to Base64
function toBase64(bytes: Uint8Array): string {
  let binary = "";
  bytes.forEach(byte => {
    binary += String.fromCharCode(byte);
  });
  return btoa(binary);
}

// Convert Base64 to bytes
function fromBase64(value: string): Uint8Array {
  const binary = atob(value);
  const bytes = new Uint8Array(binary.length);

  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }

  return bytes;
}

// Generate AES-256-GCM key
export async function deriveEncryptionKey(
  passphrase: string,
  salt: string
): Promise<CryptoKey> {

  if (!passphrase) {
    throw new Error("Encryption passphrase is required");
  }

  const keyMaterial = await crypto.subtle.importKey(
    "raw",
    encoder.encode(passphrase),
    "PBKDF2",
    false,
    ["deriveKey"]
  );

  return crypto.subtle.deriveKey(
    {
      name: "PBKDF2",
      salt: fromBase64(salt) as BufferSource,
      iterations: ITERATIONS,
      hash: "SHA-256"
    },
    keyMaterial,
    {
      name: "AES-GCM",
      length: 256
    },
    false,
    ["encrypt", "decrypt"]
  );
}

// 1. Encrypt text
export async function encryptText(
  plainText: string,
  key: CryptoKey
): Promise<string> {

  const iv = crypto.getRandomValues(new Uint8Array(12));

  const encrypted = await crypto.subtle.encrypt(
    {
      name: "AES-GCM",
      iv: iv as BufferSource
    },
    key,
    encoder.encode(plainText)
  );

  return JSON.stringify({
    version: 1,
    algorithm: "AES-256-GCM",
    iv: toBase64(iv),
    data: toBase64(new Uint8Array(encrypted))
  });
}

// 2. Decrypt text
export async function decryptText(
  encryptedText: string,
  key: CryptoKey
): Promise<string> {

  const payload = JSON.parse(encryptedText);

  if (
    payload.version !== 1 ||
    payload.algorithm !== "AES-256-GCM"
  ) {
    throw new Error("Invalid encryption format");
  }

  const decrypted = await crypto.subtle.decrypt(
    {
      name: "AES-GCM",
      iv: fromBase64(payload.iv) as BufferSource
    },
    key,
    fromBase64(payload.data) as BufferSource
  );

  return decoder.decode(decrypted);
}

// Customer data interface
export interface CustomerData {
  name: string;
  email: string;
  phone: string;
  [key: string]: unknown;
}

// 3. Encrypt customer
export async function encryptCustomer(
  customer: CustomerData,
  key: CryptoKey
): Promise<CustomerData> {

  return {
    ...customer,
    name: await encryptText(customer.name, key),
    email: await encryptText(customer.email, key),
    phone: await encryptText(customer.phone, key)
  };
}

// 4. Decrypt customer
export async function decryptCustomer(
  customer: CustomerData,
  key: CryptoKey
): Promise<CustomerData> {

  return {
    ...customer,
    name: await decryptText(customer.name, key),
    email: await decryptText(customer.email, key),
    phone: await decryptText(customer.phone, key)
  };
}
