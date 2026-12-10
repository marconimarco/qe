import { ml_kem768 } from '@noble/post-quantum/ml-kem.js';
import { ml_dsa65 } from '@noble/post-quantum/ml-dsa.js';
import { zeroizeBuffer } from './zeroTraceMemory';
import { deriveHybridAesGcmKey, derivePasswordKeyBytes } from './passwordKdf';

export interface ClientMlKemKeyPair {
  publicKeyHex: string;
  secretKeyBytes: Uint8Array;
  signingPublicKeyHex: string; // ML-DSA-65 (NIST FIPS 204) public key (1952 bytes = 3904 hex)
  signingSecretKeyBytes: Uint8Array; // ML-DSA-65 secret key (4032 bytes, kept strictly in RAM)
}

export interface ChatPeerPublic {
  peerId: string;
  name: string;
  publicKey: string; // ML-KEM-768 public key (hex, 1184 bytes)
  signingPublicKey?: string; // ML-DSA-65 public key (hex, 1952 bytes)
  online?: boolean;
}

export interface PeerKemEnvelope {
  kemCiphertext: string; // Base64 (1088 bytes ML-KEM-768 ciphertext)
  wrapIv: string; // Base64 (12 bytes AES-GCM IV)
  wrappedKey: string; // Base64 (AES-256-GCM wrapped 32-byte message key + 16B tag)
}

export interface EncryptedWireMessage {
  id: string;
  roomId: string;
  senderPeerId: string;
  senderName: string;
  iv: string; // Base64 (12 bytes)
  ciphertext: string; // Base64 (AES-256-GCM ciphertext + tag)
  envelopes: Record<string, PeerKemEnvelope>;
  signature?: string; // Base64 (ML-DSA-65 FIPS 204 signature over canonical wire transcript)
  timestamp: string;
}

export interface SafetyPeerFingerprint {
  peerId: string;
  name: string;
  emojiCode: string[];
  numericCode: string;
  hasSigningKey: boolean;
}

export interface SafetyVerificationResult {
  emojiSequence: string[];
  numericCode: string;
  hexFingerprint: string;
  peerFingerprints: SafetyPeerFingerprint[];
}

const SAFETY_EMOJIS = [
  '🔒', '🔐', '🛡️', '🔑', '⚡', '💎', '⚛️', '🧬',
  '🛰️', '🌐', '🪐', '🔥', '🌊', '🏔️', '🌲', '🍀',
  '🌻', '🌙', '☀️', '⭐', '🎈', '🎯', '🎲', '🧩',
  '🎺', '🎨', '🚀', '🛸', '⚓', '🧭', '⏳', '📌',
];

function bytesToHex(bytes: Uint8Array): string {
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

function hexToBytes(hex: string): Uint8Array {
  const clean = hex.trim().replace(/\s+/g, '');
  if (clean.length % 2 !== 0 || !/^[0-9a-fA-F]+$/.test(clean)) {
    throw new Error('Chiave esadecimale non valida.');
  }
  const out = new Uint8Array(clean.length / 2);
  for (let i = 0; i < out.length; i++) {
    out[i] = parseInt(clean.slice(i * 2, i * 2 + 2), 16);
  }
  return out;
}

function bytesToBase64(bytes: Uint8Array): string {
  let binary = '';
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
  }
  return btoa(binary);
}

function base64ToBytes(b64: string): Uint8Array {
  const binary = atob(b64);
  const out = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    out[i] = binary.charCodeAt(i);
  }
  return out;
}

function toArrayBuffer(bytes: Uint8Array): ArrayBuffer {
  const buf = new ArrayBuffer(bytes.byteLength);
  new Uint8Array(buf).set(bytes);
  return buf;
}

function buildMessageTranscriptBytes(params: {
  roomId: string;
  senderPeerId: string;
  messageId: string;
  iv: string;
  ciphertext: string;
}): Uint8Array {
  return new TextEncoder().encode(
    `ML-DSA-65-CHAT-V1|${params.roomId}|${params.senderPeerId}|${params.messageId}|${params.iv}|${params.ciphertext}`
  );
}

function digestBytesToSafetyFormat(digest: Uint8Array): {
  emojiSequence: string[];
  numericCode: string;
  hexFingerprint: string;
} {
  const emojiSequence: string[] = [];
  for (let i = 0; i < 6; i++) {
    emojiSequence.push(SAFETY_EMOJIS[digest[i] % SAFETY_EMOJIS.length]);
  }
  // 12 digits in 3 groups of 4 derived cleanly from bytes 6..17
  const digits: string[] = [];
  for (let i = 6; i < 18; i++) {
    digits.push(String(digest[i] % 10));
  }
  const rawDigits = digits.join('');
  const numericCode = `${rawDigits.slice(0, 4)} ${rawDigits.slice(4, 8)} ${rawDigits.slice(8, 12)}`;
  const hexFingerprint = bytesToHex(digest.subarray(0, 8)).toUpperCase();
  return { emojiSequence, numericCode, hexFingerprint };
}

async function deriveKeyWrapAesKey(
  sharedSecret: Uint8Array,
  kemCiphertext: Uint8Array,
  roomPassphraseKeyBytes?: Uint8Array | null
): Promise<CryptoKey> {
  if (roomPassphraseKeyBytes && roomPassphraseKeyBytes.length > 0) {
    const salt = kemCiphertext.subarray(0, Math.min(32, kemCiphertext.length));
    return deriveHybridAesGcmKey({
      mlKemSecret: sharedSecret,
      passwordSecret: roomPassphraseKeyBytes,
      salt,
      info: 'ML-KEM-768-CHAT-HYBRID-KDF-V1',
      usages: ['encrypt', 'decrypt'],
    });
  }

  const combined = new Uint8Array(sharedSecret.length + kemCiphertext.length);
  combined.set(sharedSecret, 0);
  combined.set(kemCiphertext, sharedSecret.length);
  try {
    const hashBuffer = await globalThis.crypto.subtle.digest('SHA-256', toArrayBuffer(combined));
    return await globalThis.crypto.subtle.importKey(
      'raw',
      hashBuffer,
      { name: 'AES-GCM', length: 256 },
      false,
      ['encrypt', 'decrypt']
    );
  } finally {
    zeroizeBuffer(combined);
  }
}

/**
 * Generates real NIST FIPS 203 ML-KEM-768 (encryption) + NIST FIPS 204 ML-DSA-65 (signatures)
 * identity keypairs strictly inside browser RAM.
 */
export async function generateClientMlKemKeyPair(
  passphrase?: string
): Promise<ClientMlKemKeyPair> {
  const dsaKeys = ml_dsa65.keygen();

  if (!passphrase) {
    const { publicKey, secretKey } = ml_kem768.keygen();
    return {
      publicKeyHex: bytesToHex(publicKey),
      secretKeyBytes: secretKey,
      signingPublicKeyHex: bytesToHex(dsaKeys.publicKey),
      signingSecretKeyBytes: dsaKeys.secretKey,
    };
  }

  const csprng = new Uint8Array(64);
  const pwSalt = new Uint8Array(16);
  const hkdfSalt = new Uint8Array(32);
  globalThis.crypto.getRandomValues(csprng);
  globalThis.crypto.getRandomValues(pwSalt);
  globalThis.crypto.getRandomValues(hkdfSalt);

  const pwDerived = await derivePasswordKeyBytes({
    password: passphrase,
    salt: pwSalt,
    outputBytes: 64,
  });

  const ikm = new Uint8Array(csprng.length + pwDerived.length);
  ikm.set(csprng, 0);
  ikm.set(pwDerived, csprng.length);

  let seed64: Uint8Array | null = null;
  try {
    const ikmKey = await globalThis.crypto.subtle.importKey(
      'raw',
      toArrayBuffer(ikm),
      { name: 'HKDF' },
      false,
      ['deriveBits']
    );
    const derivedBits = await globalThis.crypto.subtle.deriveBits(
      {
        name: 'HKDF',
        hash: 'SHA-512',
        salt: toArrayBuffer(hkdfSalt),
        info: toArrayBuffer(new TextEncoder().encode('ML-KEM-768-CHAT-KEYPAIR-SEED-V1')),
      },
      ikmKey,
      512
    );
    seed64 = new Uint8Array(derivedBits);
    const { publicKey, secretKey } = ml_kem768.keygen(seed64);
    return {
      publicKeyHex: bytesToHex(publicKey),
      secretKeyBytes: secretKey,
      signingPublicKeyHex: bytesToHex(dsaKeys.publicKey),
      signingSecretKeyBytes: dsaKeys.secretKey,
    };
  } finally {
    zeroizeBuffer(csprng);
    zeroizeBuffer(pwSalt);
    zeroizeBuffer(hkdfSalt);
    zeroizeBuffer(pwDerived);
    zeroizeBuffer(ikm);
    if (seed64) zeroizeBuffer(seed64);
  }
}

/**
 * Signs an encrypted E2EE room message with NIST FIPS 204 ML-DSA-65 so recipients
 * can cryptographically verify authorship against the sender's public signing key.
 */
export function signEncryptedChatMessage(params: {
  roomId: string;
  messageId: string;
  senderPeerId: string;
  iv: string;
  ciphertext: string;
  signingSecretKeyBytes: Uint8Array;
}): string {
  const transcript = buildMessageTranscriptBytes({
    roomId: params.roomId,
    senderPeerId: params.senderPeerId,
    messageId: params.messageId,
    iv: params.iv,
    ciphertext: params.ciphertext,
  });
  const sig = ml_dsa65.sign(transcript, params.signingSecretKeyBytes);
  return bytesToBase64(sig);
}

/**
 * Verifies a sender's ML-DSA-65 signature on a wire message.
 * Returns `true` (valid signature), `false` (invalid/forged), or `null` (unsigned legacy message/peer).
 */
export function verifyEncryptedChatMessage(params: {
  wireMessage: EncryptedWireMessage;
  senderSigningPublicKeyHex?: string;
}): boolean | null {
  const { wireMessage, senderSigningPublicKeyHex } = params;
  if (!wireMessage.signature || !senderSigningPublicKeyHex) {
    return null;
  }
  try {
    const pkBytes = hexToBytes(senderSigningPublicKeyHex);
    const sigBytes = base64ToBytes(wireMessage.signature);
    const transcript = buildMessageTranscriptBytes({
      roomId: wireMessage.roomId,
      senderPeerId: wireMessage.senderPeerId,
      messageId: wireMessage.id,
      iv: wireMessage.iv,
      ciphertext: wireMessage.ciphertext,
    });
    return ml_dsa65.verify(sigBytes, transcript, pkBytes);
  } catch {
    return false;
  }
}

/**
 * Computes a deterministic out-of-band Safety Verification Code (Emoji + 12-digit Numeric Fingerprint)
 * over the active peers' ML-KEM-768 + ML-DSA-65 public keys so participants can detect any MitM substitution.
 */
export async function computeSafetyVerificationCode(
  peers: ChatPeerPublic[]
): Promise<SafetyVerificationResult> {
  const sortedPeers = [...peers].sort((a, b) => a.peerId.localeCompare(b.peerId));

  const peerFingerprints: SafetyPeerFingerprint[] = [];
  for (const peer of sortedPeers) {
    const peerMaterial = new TextEncoder().encode(
      `PEER-FP-V1|${peer.publicKey.toLowerCase()}|${(peer.signingPublicKey || '').toLowerCase()}`
    );
    const peerDigest = new Uint8Array(
      await globalThis.crypto.subtle.digest('SHA-512', toArrayBuffer(peerMaterial))
    );
    const formatted = digestBytesToSafetyFormat(peerDigest);
    peerFingerprints.push({
      peerId: peer.peerId,
      name: peer.name,
      emojiCode: formatted.emojiSequence,
      numericCode: formatted.numericCode,
      hasSigningKey: Boolean(peer.signingPublicKey),
    });
  }

  const roomTranscript = sortedPeers
    .map(
      (p) => `${p.peerId}:${p.publicKey.toLowerCase()}:${(p.signingPublicKey || '').toLowerCase()}`
    )
    .join('|');
  const roomDigest = new Uint8Array(
    await globalThis.crypto.subtle.digest(
      'SHA-512',
      toArrayBuffer(new TextEncoder().encode(`ROOM-SAFETY-CODE-V1|${roomTranscript}`))
    )
  );
  const combined = digestBytesToSafetyFormat(roomDigest);

  return {
    emojiSequence: combined.emojiSequence,
    numericCode: combined.numericCode,
    hexFingerprint: combined.hexFingerprint,
    peerFingerprints,
  };
}

/**
 * Encrypts a chat message end-to-end in the browser:
 * 1. Fresh random 256-bit message key + 96-bit IV encrypts plaintext via AES-256-GCM (authenticated AAD).
 * 2. For every participant's ML-KEM-768 public key in the room, encapsulates a unique shared secret
 *    and wraps the message key so ONLY holders of matching private keys can decrypt.
 */
export async function encryptE2EERoomMessage(params: {
  plaintext: string;
  roomId: string;
  messageId: string;
  senderPeerId: string;
  peers: ChatPeerPublic[];
  roomPassphraseKeyBytes?: Uint8Array | null;
}): Promise<{
  iv: string;
  ciphertext: string;
  envelopes: Record<string, PeerKemEnvelope>;
}> {
  const { plaintext, roomId, messageId, senderPeerId, peers, roomPassphraseKeyBytes } = params;
  if (!peers || peers.length === 0) {
    throw new Error('Nessun partecipante attivo nella stanza per l’incapsulamento PQC.');
  }

  const msgKeyBytes = new Uint8Array(32);
  const msgIvBytes = new Uint8Array(12);
  globalThis.crypto.getRandomValues(msgKeyBytes);
  globalThis.crypto.getRandomValues(msgIvBytes);

  const aadBytes = new TextEncoder().encode(`${roomId}|${senderPeerId}|${messageId}`);
  const plainBytes = new TextEncoder().encode(plaintext);

  try {
    const aesMsgKey = await globalThis.crypto.subtle.importKey(
      'raw',
      toArrayBuffer(msgKeyBytes),
      { name: 'AES-GCM', length: 256 },
      false,
      ['encrypt']
    );

    const encryptedMsgBuf = await globalThis.crypto.subtle.encrypt(
      {
        name: 'AES-GCM',
        iv: toArrayBuffer(msgIvBytes),
        additionalData: toArrayBuffer(aadBytes),
      },
      aesMsgKey,
      toArrayBuffer(plainBytes)
    );

    const envelopes: Record<string, PeerKemEnvelope> = {};

    for (const peer of peers) {
      if (!peer.publicKey) continue;
      const peerPkBytes = hexToBytes(peer.publicKey);
      const { cipherText: kemCt, sharedSecret } = ml_kem768.encapsulate(peerPkBytes);
      try {
        const wrapKey = await deriveKeyWrapAesKey(sharedSecret, kemCt, roomPassphraseKeyBytes);
        const wrapIv = new Uint8Array(12);
        globalThis.crypto.getRandomValues(wrapIv);

        const wrappedKeyBuf = await globalThis.crypto.subtle.encrypt(
          { name: 'AES-GCM', iv: toArrayBuffer(wrapIv) },
          wrapKey,
          toArrayBuffer(msgKeyBytes)
        );

        envelopes[peer.peerId] = {
          kemCiphertext: bytesToBase64(kemCt),
          wrapIv: bytesToBase64(wrapIv),
          wrappedKey: bytesToBase64(new Uint8Array(wrappedKeyBuf)),
        };
      } finally {
        zeroizeBuffer(sharedSecret);
      }
    }

    return {
      iv: bytesToBase64(msgIvBytes),
      ciphertext: bytesToBase64(new Uint8Array(encryptedMsgBuf)),
      envelopes,
    };
  } finally {
    zeroizeBuffer(msgKeyBytes);
    zeroizeBuffer(plainBytes);
  }
}

/**
 * Decapsulates the recipient's ML-KEM-768 envelope with their local secret key
 * and verifies/decrypts the AES-256-GCM ciphertext.
 */
export async function decryptE2EERoomMessage(params: {
  wireMessage: EncryptedWireMessage;
  myPeerId: string;
  mySecretKeyBytes: Uint8Array;
  roomPassphraseKeyBytes?: Uint8Array | null;
}): Promise<{
  plaintext: string;
  kemCiphertextHexPreview: string;
}> {
  const { wireMessage, myPeerId, mySecretKeyBytes, roomPassphraseKeyBytes } = params;
  const envelope = wireMessage.envelopes?.[myPeerId];
  if (!envelope) {
    throw new Error('Nessun envelope ML-KEM-768 destinato a questa sessione (Forward Secrecy attiva).');
  }

  const kemCtBytes = base64ToBytes(envelope.kemCiphertext);
  const wrapIvBytes = base64ToBytes(envelope.wrapIv);
  const wrappedKeyBytes = base64ToBytes(envelope.wrappedKey);
  const msgIvBytes = base64ToBytes(wireMessage.iv);
  const ciphertextBytes = base64ToBytes(wireMessage.ciphertext);
  const aadBytes = new TextEncoder().encode(
    `${wireMessage.roomId}|${wireMessage.senderPeerId}|${wireMessage.id}`
  );

  const sharedSecret = ml_kem768.decapsulate(kemCtBytes, mySecretKeyBytes);
  let msgKeyBytes: Uint8Array | null = null;

  try {
    const wrapKey = await deriveKeyWrapAesKey(sharedSecret, kemCtBytes, roomPassphraseKeyBytes);
    const unwrappedBuf = await globalThis.crypto.subtle.decrypt(
      { name: 'AES-GCM', iv: toArrayBuffer(wrapIvBytes) },
      wrapKey,
      toArrayBuffer(wrappedKeyBytes)
    );
    msgKeyBytes = new Uint8Array(unwrappedBuf);

    const aesMsgKey = await globalThis.crypto.subtle.importKey(
      'raw',
      toArrayBuffer(msgKeyBytes),
      { name: 'AES-GCM', length: 256 },
      false,
      ['decrypt']
    );

    const decryptedBuf = await globalThis.crypto.subtle.decrypt(
      {
        name: 'AES-GCM',
        iv: toArrayBuffer(msgIvBytes),
        additionalData: toArrayBuffer(aadBytes),
      },
      aesMsgKey,
      toArrayBuffer(ciphertextBytes)
    );

    const plaintext = new TextDecoder().decode(decryptedBuf);
    return {
      plaintext,
      kemCiphertextHexPreview: bytesToHex(kemCtBytes.subarray(0, 24)),
    };
  } finally {
    zeroizeBuffer(sharedSecret);
    if (msgKeyBytes) zeroizeBuffer(msgKeyBytes);
  }
}
