export type CbomRiskLevel = 'critical' | 'high' | 'medium' | 'safe';
export type CbomAssetCategory = 'dependency' | 'certificate' | 'code' | 'protocol';
export type HndlExposureLevel = 'critical' | 'elevated' | 'none';

export type CbomTlsRole = 'key-exchange' | 'certificate-signature' | 'ca-chain';
export type CbomCaRole = 'root' | 'intermediate' | 'cross-cert' | 'ca';

export interface CbomChainWarning {
  code: 'chrome-164-ca-p256';
  deadline: '2027-03-15';
  browser: 'Chrome 164';
  caRole: CbomCaRole;
  fileName: string;
  lineNumber?: number;
  snippet: string;
  message: string;
}

export interface CbomHttpsBreakdown {
  keyExchange: Array<{
    fileName: string;
    algorithm: string;
    isPostQuantum: boolean;
    hybrid: boolean;
  }>;
  certificateSignatures: Array<{
    fileName: string;
    algorithm: string;
    isPostQuantum: boolean;
  }>;
}

export interface CbomFinding {
  id: string;
  fileName: string;
  lineNumber?: number;
  category: CbomAssetCategory;
  detectedAlgorithm: string;
  riskLevel: CbomRiskLevel;
  quantumThreat: 'Shor (Asymmetric Break)' | 'Grover (Key Halving)' | 'Classical Broken' | 'Quantum-Safe';
  hndlRiskLevel: HndlExposureLevel;
  hndlRiskLabel: string;
  recommendedPqc: string;
  rationale: string;
  snippet: string;
  tlsRole?: CbomTlsRole;
  chainWarning?: CbomChainWarning;
  curve256Priority?: boolean;
  bridgeRecommendation?: string;
}

export interface CbomScanSummary {
  totalFilesScanned: number;
  totalAssets: number;
  criticalCount: number;
  highCount: number;
  mediumCount: number;
  safeCount: number;
  hndlExposedCount: number;
  pqcReadinessPercent: number;
  caP256WarningCount?: number;
  curve256FindingsCount?: number;
}

export interface CbomScanReport {
  scannedAt: string;
  files: Array<{ name: string; sizeBytes: number; findingsCount: number }>;
  findings: CbomFinding[];
  summary: CbomScanSummary;
  httpsBreakdown?: CbomHttpsBreakdown;
  caP256Warnings?: CbomChainWarning[];
}

export function resolveHndlRisk(
  riskLevel: CbomRiskLevel,
  quantumThreat: CbomFinding['quantumThreat']
): { hndlRiskLevel: HndlExposureLevel; hndlRiskLabel: string } {
  if (riskLevel === 'safe' || quantumThreat === 'Quantum-Safe') {
    return {
      hndlRiskLevel: 'none',
      hndlRiskLabel: 'Protetto da HNDL',
    };
  }
  if (quantumThreat === 'Shor (Asymmetric Break)') {
    return {
      hndlRiskLevel: 'critical',
      hndlRiskLabel: 'Rischio HNDL: Dati a lunga vita esposti a decifratura futura',
    };
  }
  return {
    hndlRiskLevel: 'elevated',
    hndlRiskLabel: 'Rischio HNDL / Integrità: Margini ridotti per dati a lunga conservazione',
  };
}

interface PatternRule {
  id: string;
  regex: RegExp;
  category: CbomAssetCategory;
  detectedAlgorithm: string;
  riskLevel: CbomRiskLevel;
  quantumThreat: CbomFinding['quantumThreat'];
  recommendedPqc: string;
  rationale: string;
}

const CODE_AND_CONFIG_RULES: PatternRule[] = [
  {
    id: 'rsa-usage',
    regex: /\b(RSA[-_ ]?OAEP|RSA[-_ ]?PSS|PKCS1|RS256|RS384|RS512|PS256|PS512|sha256WithRSAEncryption|generateKeyPair(?:Sync)?\s*\(\s*['"]rsa['"]|RSAKeyPair|NodeRSA)\b/i,
    category: 'code',
    detectedAlgorithm: 'RSA (PKCS#1 / OAEP / RS256)',
    riskLevel: 'critical',
    quantumThreat: 'Shor (Asymmetric Break)',
    recommendedPqc: 'ML-KEM-768 (cifratura) / ML-DSA-65 (firme)',
    rationale: 'La fattorizzazione di RSA è risolta in tempo polinomiale dall’algoritmo quantistico di Shor (rischio HNDL immediato).',
  },
  {
    id: 'rsa-generic',
    regex: /\bRSA(?:[-_ ]?(?:1024|2048|3072|4096))?\b/,
    category: 'code',
    detectedAlgorithm: 'RSA (Asimmetrico Classico)',
    riskLevel: 'critical',
    quantumThreat: 'Shor (Asymmetric Break)',
    recommendedPqc: 'ML-KEM-768 o Ibrido (X25519 + ML-KEM-768)',
    rationale: 'Algoritmo basato sulla fattorizzazione intera vulnerabile ad attacchi quantistici tramite algoritmo di Shor.',
  },
  {
    id: 'ecdsa-secp256k1',
    regex: /\bsecp256k1\b/i,
    category: 'code',
    detectedAlgorithm: 'ECDSA secp256k1 (Chiave Esposta / Shor)',
    riskLevel: 'high',
    quantumThreat: 'Shor (Asymmetric Break)',
    recommendedPqc: 'ML-DSA-65 / ML-DSA-87 (FIPS 204) o SLH-DSA (FIPS 205)',
    rationale:
      'La curva ellittica secp256k1 è vulnerabile all’algoritmo di Shor. Le chiavi pubbliche già esposte su ledger/sistemi (caso migrazione Bitcoin, dicembre 2026) vanno inventariate e ruotate prima di eventuali allarmi.',
  },
  {
    id: 'ecdsa-usage',
    regex: /\b(ECDSA|ES256|ES384|ES512|ecdsa-with-SHA(?:256|384|512)|secp256r1|prime256v1|P-256|P-384|P-521|Ed25519|Ed448|EdDSA)\b/i,
    category: 'code',
    detectedAlgorithm: 'ECDSA / EdDSA (Curve Ellittiche)',
    riskLevel: 'high',
    quantumThreat: 'Shor (Asymmetric Break)',
    recommendedPqc: 'ML-DSA-65 (NIST FIPS 204) o SLH-DSA',
    rationale: 'Il logaritmo discreto su curve ellittiche (ECC) è vulnerabile all’algoritmo di Shor su computer quantistici crittograficamente rilevanti.',
  },
  {
    id: 'ecdh-dh-usage',
    regex: /\b(ECDH|Diffie[-_ ]?Hellman|createDiffieHellman|createECDH|X25519(?!\s*\+\s*ML-KEM)|X448)\b/i,
    category: 'code',
    detectedAlgorithm: 'ECDH / X25519 / Diffie-Hellman (Classico)',
    riskLevel: 'high',
    quantumThreat: 'Shor (Asymmetric Break)',
    recommendedPqc: 'Modalità Ibrida (X25519 + ML-KEM-768)',
    rationale: 'Lo scambio chiavi classico isolato espone i dati al modello "Harvest Now, Decrypt Later". Passa a scambio ibrido ENISA/BSI.',
  },
  {
    id: 'dsa-usage',
    regex: /\bgenerateKeyPair(?:Sync)?\s*\(\s*['"]dsa['"]|\bDSA[-_ ]?(?:1024|2048)\b/,
    category: 'code',
    detectedAlgorithm: 'DSA (Digital Signature Algorithm)',
    riskLevel: 'critical',
    quantumThreat: 'Shor (Asymmetric Break)',
    recommendedPqc: 'ML-DSA-65 (NIST FIPS 204)',
    rationale: 'DSA è deprecato dal NIST e vulnerabile sia a debolezze classiche sia all’algoritmo quantistico di Shor.',
  },
  {
    id: 'md5-usage',
    regex: /\b(MD5|createHash\s*\(\s*['"]md5['"]\s*\)|hashlib\.md5)\b/i,
    category: 'code',
    detectedAlgorithm: 'MD5 (Hash Compromesso)',
    riskLevel: 'critical',
    quantumThreat: 'Classical Broken',
    recommendedPqc: 'SHA-256 / SHA-512 (o PBKDF2-HMAC-SHA512 per password)',
    rationale: 'MD5 soffre di collisioni pratiche banali già su hardware classico; va rimosso immediatamente.',
  },
  {
    id: 'sha1-usage',
    regex: /\b(SHA-?1|createHash\s*\(\s*['"]sha1['"]\s*\)|hashlib\.sha1)\b/i,
    category: 'code',
    detectedAlgorithm: 'SHA-1 (Hash Deprecato)',
    riskLevel: 'critical',
    quantumThreat: 'Classical Broken',
    recommendedPqc: 'SHA-256 / SHA-384 / SHA-512',
    rationale: 'SHA-1 è crittograficamente rotto contro collisioni e deprecato da NIST/CA-Browser Forum.',
  },
  {
    id: 'legacy-symmetric',
    regex: /\b(3DES|DES-EDE3|TripleDES|RC4|ARC4|Blowfish|AES-(?:128|192|256)-ECB|AES\/ECB)\b/i,
    category: 'code',
    detectedAlgorithm: '3DES / RC4 / Cifratura ECB non autenticata',
    riskLevel: 'critical',
    quantumThreat: 'Classical Broken',
    recommendedPqc: 'AES-256-GCM (AEAD autenticato)',
    rationale: 'Cifrari obsoleti o modalità ECB senza autenticazione lasciano schemi leggibili e sono esposti a manomissioni.',
  },
  {
    id: 'aes128-usage',
    regex: /\b(AES[-_ ]?128(?:[-_ ](?:GCM|CBC|CTR))?|aes-128-)\b/i,
    category: 'code',
    detectedAlgorithm: 'AES-128 (Simmetrico 128-bit)',
    riskLevel: 'medium',
    quantumThreat: 'Grover (Key Halving)',
    recommendedPqc: 'AES-256-GCM (sicurezza effettiva 128-bit post-Grover)',
    rationale: 'L’algoritmo quantistico di Grover dimezza quadraticamente lo spazio delle chiavi portando AES-128 a ~64-bit equivalenti.',
  },
  {
    id: 'tls-legacy',
    regex: /\b(TLSv?1\.0|TLSv?1\.1|SSLv2|SSLv3)\b/i,
    category: 'protocol',
    detectedAlgorithm: 'TLS 1.0 / 1.1 / SSL Legacy',
    riskLevel: 'critical',
    quantumThreat: 'Classical Broken',
    recommendedPqc: 'TLS 1.3 con gruppo ibrido X25519MLKEM768',
    rationale: 'Protocolli TLS/SSL obsoleti privi di Forward Secrecy e supporto a suite post-quantistiche.',
  },
  {
    id: 'pqc-hybrid-safe',
    regex: /\b(X25519\s*\+\s*ML-KEM|ml_kem768_x25519|X25519MLKEM768|ML-KEM-1024\s*\+\s*X25519|X25519\s*\+\s*ML-KEM-1024)\b/i,
    category: 'code',
    detectedAlgorithm: 'Ibrido X25519 + ML-KEM-768',
    riskLevel: 'safe',
    quantumThreat: 'Quantum-Safe',
    recommendedPqc: 'Conforme per lo scambio chiavi (verifica separatamente la firma del certificato)',
    rationale:
      'Combina ECDH classico X25519 e reticolo FIPS 203 ML-KEM per lo scambio chiavi. ATTENZIONE HTTPS: uno scambio chiavi ibrido X25519MLKEM768 NON rende post-quantistica una firma certificato ECDSA/RSA.',
  },
  {
    id: 'pqc-mlkem-1024-safe',
    regex: /\b(ML-KEM-?1024|ml_kem1024)\b/i,
    category: 'code',
    detectedAlgorithm: 'ML-KEM-1024 (NIST FIPS 203 · Livello 5)',
    riskLevel: 'safe',
    quantumThreat: 'Quantum-Safe',
    recommendedPqc: 'Conforme (Livello NIST 5 · es. VPN ibride ML-KEM-1024 + X25519)',
    rationale:
      'Incapsulamento chiavi post-quantistico NIST FIPS 203 di livello di sicurezza 5 (256-bit classico equivalente), adottato anche in VPN PQC ibride come Dausos.',
  },
  {
    id: 'pqc-mlkem-safe',
    regex: /\b(ML-KEM-?(?:512|768)|ml_kem(?:512|768)|FIPS\s*203)\b/i,
    category: 'code',
    detectedAlgorithm: 'ML-KEM (NIST FIPS 203)',
    riskLevel: 'safe',
    quantumThreat: 'Quantum-Safe',
    recommendedPqc: 'Conforme (Standard NIST FIPS 203)',
    rationale: 'Incapsulamento chiavi resistente ai computer quantistici standardizzato dal NIST.',
  },
  {
    id: 'pqc-mldsa-87-safe',
    regex: /\b(ML-DSA-?87|ml_dsa87)\b/i,
    category: 'code',
    detectedAlgorithm: 'ML-DSA-87 (NIST FIPS 204 · Livello 5)',
    riskLevel: 'safe',
    quantumThreat: 'Quantum-Safe',
    recommendedPqc: 'Conforme (Firma NIST FIPS 204 Livello 5)',
    rationale:
      'Firma digitale post-quantistica su reticoli NIST FIPS 204 di livello 5 (256-bit classico equivalente), usata per certificati ad alta sicurezza come nel protocollo VPN Dausos.',
  },
  {
    id: 'pqc-mldsa-safe',
    regex: /\b(ML-DSA-?(?:44|65)|ml_dsa(?:44|65)|FIPS\s*204)\b/i,
    category: 'code',
    detectedAlgorithm: 'ML-DSA (NIST FIPS 204)',
    riskLevel: 'safe',
    quantumThreat: 'Quantum-Safe',
    recommendedPqc: 'Conforme (Standard Firme PQC NIST FIPS 204)',
    rationale: 'Firma digitale post-quantistica su reticoli resistente all’algoritmo di Shor.',
  },
  {
    id: 'pqc-slhdsa-safe',
    regex: /\b(SLH-DSA(?:[-_ ](?:SHA2|SHAKE)[-_ ](?:128|192|256)[sf])?|slh_dsa_(?:sha2|shake)_(?:128|192|256)[sf]|FIPS\s*205)\b/i,
    category: 'code',
    detectedAlgorithm: 'SLH-DSA (NIST FIPS 205)',
    riskLevel: 'safe',
    quantumThreat: 'Quantum-Safe',
    recommendedPqc: 'Conforme (Standard Firme Hash-Based PQC NIST FIPS 205)',
    rationale: 'Firma digitale post-quantistica stateless basata su hash (SPHINCS+) resistente ad attacchi quantistici senza ipotesi sui reticoli.',
  },
  {
    id: 'aes256-gcm-safe',
    regex: /\b(AES-256-GCM|aes-256-gcm|PBKDF2[-_ ]?(?:HMAC[-_ ]?)?SHA512)\b/i,
    category: 'code',
    detectedAlgorithm: 'AES-256-GCM / PBKDF2-SHA512',
    riskLevel: 'safe',
    quantumThreat: 'Quantum-Safe',
    recommendedPqc: 'Conforme (256-bit Quantum-Resilient)',
    rationale: 'Cifratura simmetrica autenticata a 256 bit con margine di sicurezza integro rispetto all’algoritmo di Grover.',
  },
];

interface PackageCryptoRule {
  pkgNames: string[];
  detectedAlgorithm: string;
  riskLevel: CbomRiskLevel;
  quantumThreat: CbomFinding['quantumThreat'];
  recommendedPqc: string;
  rationale: string;
}

const PACKAGE_RULES: PackageCryptoRule[] = [
  {
    pkgNames: ['node-rsa', 'rsa', 'cryptico'],
    detectedAlgorithm: 'Libreria RSA Classica',
    riskLevel: 'critical',
    quantumThreat: 'Shor (Asymmetric Break)',
    recommendedPqc: '@noble/post-quantum (ML-KEM-768 / X25519+ML-KEM-768)',
    rationale: 'Dipendenza basata esclusivamente su RSA; vulnerabile ad attacchi quantistici e priva di Forward Secrecy moderna.',
  },
  {
    pkgNames: ['crystals-kyber', 'kyber'],
    detectedAlgorithm: 'Kyber Pre-Standard (Draft non FIPS 203)',
    riskLevel: 'high',
    quantumThreat: 'Classical Broken',
    recommendedPqc: '@noble/post-quantum (ml_kem768 NIST FIPS 203 finale)',
    rationale: 'Implementazione draft pre-standard non compatibile con i parametri finali NIST FIPS 203.',
  },
  {
    pkgNames: ['jsonwebtoken', 'jose', 'node-forge', 'jsrsasign', 'elliptic', 'secp256k1', 'ecdsa'],
    detectedAlgorithm: 'PKI / Firme RSA & ECDSA Classiche',
    riskLevel: 'high',
    quantumThreat: 'Shor (Asymmetric Break)',
    recommendedPqc: 'Affianca o migra firme verso ML-DSA-65 (FIPS 204)',
    rationale: 'Queste librerie usano tipicamente firme RS256/ES256 o ECDH classici esposti a Shor nel medio-lungo periodo.',
  },
  {
    pkgNames: ['md5', 'sha1', 'js-sha1', 'crypto-js'],
    detectedAlgorithm: 'Primitive Legacy (MD5 / SHA-1 / CryptoJS)',
    riskLevel: 'high',
    quantumThreat: 'Classical Broken',
    recommendedPqc: 'WebCrypto API nativa (AES-256-GCM + SHA-512 / HKDF)',
    rationale: 'Librerie legacy spesso configurate con hash deboli o modalità AES non autenticate (CBC/ECB).',
  },
  {
    pkgNames: ['@noble/post-quantum', 'liboqs', 'oqs', 'mlkem', 'pqclean'],
    detectedAlgorithm: 'Suite Crittografica Post-Quantum',
    riskLevel: 'safe',
    quantumThreat: 'Quantum-Safe',
    recommendedPqc: 'Conforme (Verifica configurazione ML-KEM-768 / ML-DSA-65)',
    rationale: 'Dipendenza post-quantistica attiva conforme alle specifiche NIST.',
  },
];

function containsByteSubsequence(haystack: Uint8Array, needle: number[]): boolean {
  if (haystack.length < needle.length) return false;
  outer: for (let i = 0; i <= haystack.length - needle.length; i++) {
    for (let j = 0; j < needle.length; j++) {
      if (haystack[i + j] !== needle[j]) continue outer;
    }
    return true;
  }
  return false;
}

function decodeBase64DerSafe(pemBody: string): Uint8Array | null {
  try {
    const clean = pemBody.replace(/[^A-Za-z0-9+/=]/g, '');
    if (!clean || clean.length < 16) return null;
    const bin = atob(clean);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return bytes;
  } catch {
    return null;
  }
}

function detectCaRoleFromContext(contextText: string): CbomCaRole | null {
  if (/\bCA\s*:\s*FALSE\b/i.test(contextText)) return null;
  if (/\bcross[-_ ]?cert(?:ificate)?\b/i.test(contextText)) return 'cross-cert';
  if (/\broot[-_ ]?ca\b|\broot certificate\b/i.test(contextText)) return 'root';
  if (/\bintermediate[-_ ]?ca\b|\bsubordinate[-_ ]?ca\b|\bissuing[-_ ]?ca\b/i.test(contextText)) return 'intermediate';
  if (/\bCA\s*:\s*TRUE\b|\bBasicConstraints[^\n]*TRUE\b/i.test(contextText)) return 'ca';
  return null;
}

function hasDerBasicConstraintsCaTrue(derBytes: Uint8Array): boolean {
  // OID 2.5.29.19 (basicConstraints) followed shortly by BOOLEAN TRUE (0x01 0x01 0xff)
  const bcOid = [0x55, 0x1d, 0x13];
  for (let i = 0; i <= derBytes.length - bcOid.length; i++) {
    let matched = true;
    for (let j = 0; j < bcOid.length; j++) {
      if (derBytes[i + j] !== bcOid[j]) {
        matched = false;
        break;
      }
    }
    if (!matched) continue;
    const windowEnd = Math.min(derBytes.length - 3, i + 24);
    for (let k = i + 3; k <= windowEnd; k++) {
      if (derBytes[k] === 0x01 && derBytes[k + 1] === 0x01 && derBytes[k + 2] === 0xff) {
        return true;
      }
    }
  }
  return false;
}

function buildChrome164CaP256Message(caRole: CbomCaRole): string {
  const roleLabel =
    caRole === 'root'
      ? 'Root CA'
      : caRole === 'intermediate'
      ? 'CA intermedia'
      : caRole === 'cross-cert'
      ? 'cross-certificate CA'
      : 'CA';
  return `Avviso operativo browser/OS (distinto dal rischio quantistico Shor): ${roleLabel} con ECDSA P-256 nella catena HTTPS. Windows cessa la fiducia dal 23 febbraio 2027; Chrome (164), Edge, Firefox e Apple dal 15 marzo 2027, indipendentemente dalla data di emissione o scadenza del certificato finale. Ponte consigliato BSI/ANSSI: P-384 / RSA-3072 o migrazione a ML-DSA-65. La sola chiave P-256 del sito (leaf) non fa scattare questo blocco CA.`;
}

function scanPemOrCertificate(fileName: string, content: string, nextId: () => string): CbomFinding[] {
  const findings: CbomFinding[] = [];
  const pemBlockRegex = /-----BEGIN ([A-Z0-9 ]+)-----([\s\S]*?)-----END \1-----/g;
  let match: RegExpExecArray | null;
  let blockIndex = 0;

  while ((match = pemBlockRegex.exec(content)) !== null) {
    blockIndex++;
    const label = match[1].trim();
    const body = match[2];
    const lineNumber = content.slice(0, match.index).split('\n').length;
    const derBytes = decodeBase64DerSafe(body);
    const contextBefore = content.slice(Math.max(0, match.index - 320), match.index);
    const contextRole = detectCaRoleFromContext(`${fileName}\n${contextBefore}`);

    if (label.includes('RSA')) {
      const hndl = resolveHndlRisk('critical', 'Shor (Asymmetric Break)');
      findings.push({
        id: nextId(),
        fileName,
        lineNumber,
        category: 'certificate',
        detectedAlgorithm: `PEM ${label} (RSA)`,
        riskLevel: 'critical',
        quantumThreat: 'Shor (Asymmetric Break)',
        ...hndl,
        tlsRole: 'certificate-signature',
        recommendedPqc: 'Certificato/Chiave Ibrida o ML-DSA-65 + ML-KEM-768',
        rationale: 'Blocco PEM esplicitamente RSA: vulnerabile alla fattorizzazione quantistica.',
        snippet: `-----BEGIN ${label}----- (blocco #${blockIndex})`,
      });
    } else if (label.includes('EC PRIVATE') || label.includes('EC PARAMETERS')) {
      const hndl = resolveHndlRisk('high', 'Shor (Asymmetric Break)');
      findings.push({
        id: nextId(),
        fileName,
        lineNumber,
        category: 'certificate',
        detectedAlgorithm: `PEM ${label} (ECC)`,
        riskLevel: 'high',
        quantumThreat: 'Shor (Asymmetric Break)',
        ...hndl,
        tlsRole: 'certificate-signature',
        recommendedPqc: 'Migra identità ECC verso ML-DSA-65 (FIPS 204)',
        rationale: 'Chiave a curva ellittica classica vulnerabile all’algoritmo di Shor.',
        snippet: `-----BEGIN ${label}----- (blocco #${blockIndex})`,
      });
    }

    if (derBytes) {
      const isDerCa = hasDerBasicConstraintsCaTrue(derBytes);
      const effectiveCaRole: CbomCaRole | null = contextRole ?? (isDerCa ? 'ca' : null);

      const hasP256Der = containsByteSubsequence(derBytes, [0x2a, 0x86, 0x48, 0xce, 0x3d, 0x03, 0x01, 0x07]);
      const hasEcdsaSigDer =
        containsByteSubsequence(derBytes, [0x2a, 0x86, 0x48, 0xce, 0x3d, 0x04, 0x03, 0x02]) ||
        containsByteSubsequence(derBytes, [0x2a, 0x86, 0x48, 0xce, 0x3d, 0x04, 0x03, 0x03]);
      const hasSecp256k1Der = containsByteSubsequence(derBytes, [0x2b, 0x81, 0x04, 0x00, 0x0a]);

      // ASN.1 DER OIDs
      const oidChecks: Array<{
        oidName: string;
        bytes: number[];
        riskLevel: CbomRiskLevel;
        quantumThreat: CbomFinding['quantumThreat'];
        tlsRole?: CbomTlsRole;
        recommendedPqc: string;
        rationale: string;
      }> = [
        {
          oidName: 'RSA Public Key (OID 1.2.840.113549.1.1.1)',
          bytes: [0x2a, 0x86, 0x48, 0x86, 0xf7, 0x0d, 0x01, 0x01, 0x01],
          riskLevel: 'critical',
          quantumThreat: 'Shor (Asymmetric Break)',
          tlsRole: 'certificate-signature',
          recommendedPqc: 'ML-KEM-768 (cifratura) / ML-DSA-65 (certificati PQC)',
          rationale: 'Chiave pubblica RSA rilevata nei byte DER ASN.1 del certificato.',
        },
        {
          oidName: 'sha1WithRSAEncryption (OID 1.2.840.113549.1.1.5)',
          bytes: [0x2a, 0x86, 0x48, 0x86, 0xf7, 0x0d, 0x01, 0x01, 0x05],
          riskLevel: 'critical',
          quantumThreat: 'Classical Broken',
          tlsRole: 'certificate-signature',
          recommendedPqc: 'Sostituisci subito con certificato firmato ML-DSA-65 (o almeno SHA-256 temporaneo)',
          rationale: 'Firma certificato con SHA-1 + RSA: doppia vulnerabilità classica e quantistica.',
        },
        {
          oidName: 'sha256WithRSAEncryption (OID 1.2.840.113549.1.1.11)',
          bytes: [0x2a, 0x86, 0x48, 0x86, 0xf7, 0x0d, 0x01, 0x01, 0x0b],
          riskLevel: 'high',
          quantumThreat: 'Shor (Asymmetric Break)',
          tlsRole: 'certificate-signature',
          recommendedPqc: 'Pianifica migrazione CA a ML-DSA-65 (FIPS 204)',
          rationale: 'Certificato X.509 firmato con RSA-SHA256 esposto a falsificazione con computer quantistici.',
        },
        {
          oidName: 'ecdsa-with-SHA256 (OID 1.2.840.10045.4.3.2)',
          bytes: [0x2a, 0x86, 0x48, 0xce, 0x3d, 0x04, 0x03, 0x02],
          riskLevel: 'high',
          quantumThreat: 'Shor (Asymmetric Break)',
          tlsRole: 'certificate-signature',
          recommendedPqc: 'Pianifica firma certificato ML-DSA-44/65 (FIPS 204) o MTC',
          rationale: 'Firma certificato X.509 ECDSA-SHA256 (classica): resta vulnerabile a Shor anche se TLS usa scambio chiavi ibrido X25519MLKEM768.',
        },
        {
          oidName: 'ecdsa-with-SHA384 (OID 1.2.840.10045.4.3.3)',
          bytes: [0x2a, 0x86, 0x48, 0xce, 0x3d, 0x04, 0x03, 0x03],
          riskLevel: 'high',
          quantumThreat: 'Shor (Asymmetric Break)',
          tlsRole: 'certificate-signature',
          recommendedPqc: 'Pianifica firma certificato ML-DSA-65/87 (FIPS 204)',
          rationale: 'Firma certificato X.509 ECDSA-SHA384: vulnerabile a Shor nel lungo periodo (scambio chiavi ibrido non protegge la firma).',
        },
        {
          oidName: 'EC Public Key / ECDSA (OID 1.2.840.10045.2.1)',
          bytes: [0x2a, 0x86, 0x48, 0xce, 0x3d, 0x02, 0x01],
          riskLevel: 'high',
          quantumThreat: 'Shor (Asymmetric Break)',
          tlsRole: effectiveCaRole ? 'ca-chain' : 'certificate-signature',
          recommendedPqc: 'ML-DSA-65 (FIPS 204) / Ibrido X25519 + ML-KEM-768',
          rationale: 'Chiave pubblica ECC rilevata nella struttura SPKI DER del certificato.',
        },
        {
          oidName: 'ECDSA P-256 / prime256v1 (OID 1.2.840.10045.3.1.7)',
          bytes: [0x2a, 0x86, 0x48, 0xce, 0x3d, 0x03, 0x01, 0x07],
          riskLevel: 'high',
          quantumThreat: 'Shor (Asymmetric Break)',
          tlsRole: effectiveCaRole ? 'ca-chain' : 'certificate-signature',
          recommendedPqc: effectiveCaRole
            ? 'Sostituisci CA con P-384/RSA-3072 prima di Windows 23/02/2027 e browser 15/03/2027 (Chrome/Edge/Firefox/Apple), o migra a ML-DSA-65'
            : 'Ponte consigliato P-384 / RSA-3072 oppure migrazione a ML-DSA-65 (la sola chiave leaf P-256 non attiva il blocco CA)',
          rationale: effectiveCaRole
            ? 'Curva P-256 su certificato CA: priorità alta di sostituzione distinta dal rischio Shor (Windows 23/02/2027; Chrome, Edge, Firefox, Apple 15/03/2027).'
            : 'Curva P-256 su certificato leaf/end-entity: priorità alta di sostituzione distinta da Shor (ponte BSI/ANSSI: P-384/RSA-3072 o ML-DSA-65).',
        },
        {
          oidName: 'ECDSA secp256k1 (OID 1.3.132.0.10)',
          bytes: [0x2b, 0x81, 0x04, 0x00, 0x0a],
          riskLevel: 'high',
          quantumThreat: 'Shor (Asymmetric Break)',
          tlsRole: 'certificate-signature',
          recommendedPqc: 'ML-DSA-65 / ML-DSA-87 (FIPS 204) o SLH-DSA (FIPS 205)',
          rationale: 'Curva secp256k1 rilevata in DER ASN.1: vulnerabile a Shor (massima attenzione per chiavi pubbliche esposte, caso Bitcoin dicembre 2026).',
        },
        {
          oidName: 'Ed25519 (OID 1.3.101.112)',
          bytes: [0x2b, 0x65, 0x70],
          riskLevel: 'high',
          quantumThreat: 'Shor (Asymmetric Break)',
          tlsRole: 'certificate-signature',
          recommendedPqc: 'Ponte P-384 / RSA-3072 o migrazione PQC ML-DSA-65 (NIST FIPS 204)',
          rationale: 'Ed25519 è segnalato come priorità alta di sostituzione sulle curve 256-bit (distinta dal rischio Shor classico).',
        },
        {
          oidName: 'X25519 (OID 1.3.101.110)',
          bytes: [0x2b, 0x65, 0x6e],
          riskLevel: 'medium',
          quantumThreat: 'Shor (Asymmetric Break)',
          tlsRole: 'key-exchange',
          recommendedPqc: 'Ponte P-384 / RSA-3072 o modalità ibrida X25519 + ML-KEM-768',
          rationale: 'X25519 singolo (non ibrido) è segnalato come priorità alta di sostituzione sulle curve 256-bit (distinta dal rischio Shor classico).',
        },
      ];

      for (const check of oidChecks) {
        if (containsByteSubsequence(derBytes, check.bytes)) {
          const hndl = resolveHndlRisk(check.riskLevel, check.quantumThreat);
          const attachChrome164 =
            effectiveCaRole &&
            check.oidName.includes('P-256');
          const isCurve256 =
            check.oidName.includes('P-256') ||
            check.oidName.includes('Ed25519') ||
            check.oidName.includes('X25519');
          const bridgeRecommendation = check.oidName.includes('X25519')
            ? 'P-384 / RSA-3072 · ML-KEM-768'
            : isCurve256
            ? 'P-384 / RSA-3072 · ML-DSA-65'
            : undefined;
          const chainWarning: CbomChainWarning | undefined = attachChrome164
            ? {
                code: 'chrome-164-ca-p256',
                deadline: '2027-03-15',
                browser: 'Chrome 164',
                caRole: effectiveCaRole,
                fileName,
                lineNumber,
                snippet: `ASN.1 DER [${label}] CA (${effectiveCaRole}) P-256`,
                message: buildChrome164CaP256Message(effectiveCaRole),
              }
            : undefined;
          findings.push({
            id: nextId(),
            fileName,
            lineNumber,
            category: 'certificate',
            detectedAlgorithm: check.oidName,
            riskLevel: check.riskLevel,
            quantumThreat: check.quantumThreat,
            ...hndl,
            ...(check.tlsRole ? { tlsRole: check.tlsRole } : {}),
            ...(chainWarning ? { chainWarning } : {}),
            ...(isCurve256 ? { curve256Priority: true, bridgeRecommendation } : {}),
            recommendedPqc: check.recommendedPqc,
            rationale: check.rationale,
            snippet: `ASN.1 DER [${label}] (${derBytes.length} bytes)`,
          });
        }
      }

      // If CA + ECDSA signature OID detected without explicit P-256 curve OID, still note if secp256k1 absent
      if (effectiveCaRole && hasP256Der && hasEcdsaSigDer && !hasSecp256k1Der) {
        // Already attached to the P-256 finding above — no duplicate needed
      }
    }
  }

  return findings;
}

function scanPackageJson(fileName: string, content: string, nextId: () => string): CbomFinding[] {
  const findings: CbomFinding[] = [];
  try {
    const parsed = JSON.parse(content) as Record<string, unknown>;
    const depSections = ['dependencies', 'devDependencies', 'peerDependencies', 'optionalDependencies'];
    const lines = content.split('\n');

    for (const section of depSections) {
      const depsObj = parsed[section];
      if (!depsObj || typeof depsObj !== 'object' || Array.isArray(depsObj)) continue;

      for (const [pkg, version] of Object.entries(depsObj as Record<string, unknown>)) {
        const lowerPkg = pkg.toLowerCase();
        const rule = PACKAGE_RULES.find((r) =>
          r.pkgNames.some((candidate) => lowerPkg === candidate || lowerPkg.startsWith(`${candidate}/`))
        );
        if (!rule) continue;

        const lineIdx = lines.findIndex((l) => l.includes(`"${pkg}"`));
        const hndl = resolveHndlRisk(rule.riskLevel, rule.quantumThreat);
        findings.push({
          id: nextId(),
          fileName,
          lineNumber: lineIdx >= 0 ? lineIdx + 1 : undefined,
          category: 'dependency',
          detectedAlgorithm: `${pkg}@${String(version)} — ${rule.detectedAlgorithm}`,
          riskLevel: rule.riskLevel,
          quantumThreat: rule.quantumThreat,
          ...hndl,
          recommendedPqc: rule.recommendedPqc,
          rationale: rule.rationale,
          snippet: `"${pkg}": "${String(version)}" (${section})`,
        });
      }
    }
  } catch {
    // Malformed JSON falls back to line-by-line regex scan cleanly
  }
  return findings;
}

export function scanCbomFiles(files: Array<{ name: string; content: string }>): CbomScanReport {
  let seq = 0;
  const nextId = () => `cbom-${++seq}`;
  const findings: CbomFinding[] = [];
  const fileSummaries: CbomScanReport['files'] = [];

  for (const file of files) {
    const cleanName = file.name.trim() || 'snippet.txt';
    const content = file.content || '';
    const beforeCount = findings.length;
    const lowerName = cleanName.toLowerCase();

    const isPackageJson = lowerName.endsWith('package.json') || lowerName === 'package.json';
    const isPem =
      /\.(pem|crt|cer|csr|key|pub)$/.test(lowerName) ||
      content.includes('-----BEGIN ');

    if (isPackageJson) {
      findings.push(...scanPackageJson(cleanName, content, nextId));
    }

    if (isPem) {
      findings.push(...scanPemOrCertificate(cleanName, content, nextId));
    }

    // Line-by-line scan for source files, configs, requirements.txt, go.mod, etc.
    if (!isPem || content.split('\n').some((l) => !l.startsWith('-----') && l.length < 180)) {
      const lines = content.split('\n');
      const seenRuleLine = new Set<string>();
      lines.forEach((rawLine, idx) => {
        const line = rawLine.trim();
        if (!line || line.length > 600) return;

        for (const rule of CODE_AND_CONFIG_RULES) {
          if (rule.regex.test(line)) {
            const dedupKey = `${rule.id}:${idx + 1}`;
            if (seenRuleLine.has(dedupKey)) continue;
            seenRuleLine.add(dedupKey);

            // Avoid duplicating RSA finding on package.json "node-rsa" line already captured as dependency
            if (isPackageJson && rule.id === 'rsa-generic' && /"node-rsa"/.test(line)) {
              continue;
            }
            // Avoid collapsing specific rules into generic ones on the same line
            if (
              (rule.id === 'ecdsa-usage' && /\bsecp256k1\b/i.test(line) && !/\b(P-256|P-384|P-521|secp256r1|prime256v1|Ed25519|Ed448|ES256|ES384|ES512)\b/i.test(line)) ||
              (rule.id === 'pqc-mlkem-safe' && seenRuleLine.has(`pqc-mlkem-1024-safe:${idx + 1}`) && !/\b(ML-KEM-?(?:512|768)|ml_kem(?:512|768))\b/i.test(line)) ||
              (rule.id === 'pqc-mldsa-safe' && seenRuleLine.has(`pqc-mldsa-87-safe:${idx + 1}`) && !/\b(ML-DSA-?(?:44|65)|ml_dsa(?:44|65))\b/i.test(line)) ||
              (rule.id === 'pqc-mlkem-safe' && seenRuleLine.has(`pqc-hybrid-safe:${idx + 1}`) && !/\bML-KEM-?(?:512|1024)\b/i.test(line))
            ) {
              continue;
            }

            // Detect HTTPS / TLS role (key exchange vs certificate signature vs CA chain)
            let tlsRole: CbomTlsRole | undefined;
            let chainWarning: CbomChainWarning | undefined;

            if (rule.id === 'pqc-hybrid-safe' || rule.id === 'ecdh-dh-usage' || rule.id === 'pqc-mlkem-1024-safe' || rule.id === 'pqc-mlkem-safe') {
              if (/tls|https|kex|key.?exchange|ssl_ecdh_curve|groups|cipher/i.test(line) || rule.id === 'pqc-hybrid-safe') {
                tlsRole = 'key-exchange';
              }
            } else if (
              rule.id === 'rsa-usage' ||
              rule.id === 'rsa-generic' ||
              rule.id === 'ecdsa-usage' ||
              rule.id === 'pqc-mldsa-safe' ||
              rule.id === 'pqc-mldsa-87-safe' ||
              rule.id === 'pqc-slhdsa-safe'
            ) {
              const caRole = detectCaRoleFromContext(line);
              const isP256 = /\b(P-256|secp256r1|prime256v1|ES256)\b/i.test(line);
              if (caRole && rule.id === 'ecdsa-usage' && isP256) {
                tlsRole = 'ca-chain';
                chainWarning = {
                  code: 'chrome-164-ca-p256',
                  deadline: '2027-03-15',
                  browser: 'Chrome 164',
                  caRole,
                  fileName: cleanName,
                  lineNumber: idx + 1,
                  snippet: line.slice(0, 140),
                  message: buildChrome164CaP256Message(caRole),
                };
              } else if (/cert|x\.?509|sig(?:nature)?|sha256withrsa|ecdsa-with-sha|leaf|end[-_ ]?entity|ca\s*:/i.test(line) || /\.(pem|crt|cer|conf|yaml|yml)$/i.test(lowerName)) {
                tlsRole = 'certificate-signature';
              }
            }

            const hndl = resolveHndlRisk(rule.riskLevel, rule.quantumThreat);
            const algoLabel =
              rule.id === 'pqc-hybrid-safe' && /ML-KEM-?1024/i.test(line)
                ? 'Ibrido X25519 + ML-KEM-1024'
                : rule.detectedAlgorithm;

            const isP256Sig =
              rule.id === 'ecdsa-usage' && /\b(P-256|secp256r1|prime256v1|ES256)\b/i.test(line);
            const isEd25519Sig = rule.id === 'ecdsa-usage' && /\bEd25519\b/i.test(line);
            const isStandaloneX25519 =
              rule.id === 'ecdh-dh-usage' &&
              /\bX25519\b/i.test(line) &&
              !/ML-KEM/i.test(line);
            const curve256Priority = isP256Sig || isEd25519Sig || isStandaloneX25519;
            const bridgeRecommendation = isStandaloneX25519
              ? 'P-384 / RSA-3072 · ML-KEM-768'
              : curve256Priority
              ? 'P-384 / RSA-3072 · ML-DSA-65'
              : undefined;

            const recommendedPqcText = chainWarning
              ? 'Aggiorna CA a P-384/RSA-3072 prima di Windows 23/02/2027 e browser 15/03/2027 (Chrome/Edge/Firefox/Apple), o migra a ML-DSA-65'
              : isStandaloneX25519
              ? 'Ponte P-384 / RSA-3072 o migrazione PQC ML-KEM-768 (ibrido X25519 + ML-KEM-768)'
              : curve256Priority
              ? 'Ponte P-384 / RSA-3072 o migrazione PQC ML-DSA-65 (NIST FIPS 204)'
              : rule.recommendedPqc;

            findings.push({
              id: nextId(),
              fileName: cleanName,
              lineNumber: idx + 1,
              category: rule.category,
              detectedAlgorithm: algoLabel,
              riskLevel: rule.riskLevel,
              quantumThreat: rule.quantumThreat,
              ...hndl,
              ...(tlsRole ? { tlsRole } : {}),
              ...(chainWarning ? { chainWarning } : {}),
              ...(curve256Priority ? { curve256Priority: true, bridgeRecommendation } : {}),
              recommendedPqc: recommendedPqcText,
              rationale: rule.rationale,
              snippet: line.slice(0, 140),
            });
          }
        }
      });
    }

    fileSummaries.push({
      name: cleanName,
      sizeBytes: new Blob([content]).size,
      findingsCount: findings.length - beforeCount,
    });
  }

  // Deduplicate Chrome 164 CA P-256 chain warnings
  const caP256Warnings: CbomChainWarning[] = findings
    .map((f) => f.chainWarning)
    .filter((w): w is CbomChainWarning => Boolean(w));

  // Build HTTPS Key Exchange vs Certificate Signature breakdown whenever TLS/HTTPS elements exist
  const keyExchange = findings
    .filter((f) => f.tlsRole === 'key-exchange')
    .map((f) => {
      const hybrid = /ibrido|x25519\s*\+\s*ml-kem|x25519mlkem768/i.test(`${f.detectedAlgorithm} ${f.snippet}`);
      return {
        fileName: f.fileName,
        algorithm: f.detectedAlgorithm,
        isPostQuantum: f.quantumThreat === 'Quantum-Safe',
        hybrid,
      };
    });

  const certificateSignatures = findings
    .filter((f) => f.tlsRole === 'certificate-signature' || f.tlsRole === 'ca-chain')
    .map((f) => ({
      fileName: f.fileName,
      algorithm: f.detectedAlgorithm,
      isPostQuantum: f.quantumThreat === 'Quantum-Safe',
    }));

  const httpsBreakdown: CbomHttpsBreakdown | undefined =
    keyExchange.length > 0 || certificateSignatures.length > 0
      ? { keyExchange, certificateSignatures }
      : undefined;

  const criticalCount = findings.filter((f) => f.riskLevel === 'critical').length;
  const highCount = findings.filter((f) => f.riskLevel === 'high').length;
  const mediumCount = findings.filter((f) => f.riskLevel === 'medium').length;
  const safeCount = findings.filter((f) => f.riskLevel === 'safe').length;
  const hndlExposedCount = findings.filter((f) => f.hndlRiskLevel === 'critical').length;
  const totalAssets = findings.length;
  const pqcReadinessPercent =
    totalAssets === 0 ? 100 : Math.round((safeCount / totalAssets) * 100);
  const curve256FindingsCount = findings.filter((f) => f.curve256Priority).length;

  return {
    scannedAt: new Date().toISOString(),
    files: fileSummaries,
    findings,
    summary: {
      totalFilesScanned: files.length,
      totalAssets,
      criticalCount,
      highCount,
      mediumCount,
      safeCount,
      hndlExposedCount,
      pqcReadinessPercent,
      caP256WarningCount: caP256Warnings.length,
      curve256FindingsCount,
    },
    ...(httpsBreakdown ? { httpsBreakdown } : {}),
    ...(caP256Warnings.length > 0 ? { caP256Warnings } : {}),
  };
}

export type CycloneDxSpecVersion = '1.6' | '1.7';

interface Cdx17RelatedAsset {
  type: string;
  ref: string;
}

interface Cdx17AlgorithmProperties {
  primitive:
    | 'drbg'
    | 'mac'
    | 'block-cipher'
    | 'stream-cipher'
    | 'signature'
    | 'hash'
    | 'pke'
    | 'xof'
    | 'kdf'
    | 'key-agree'
    | 'kem'
    | 'ae'
    | 'combiner'
    | 'key-wrap'
    | 'other'
    | 'unknown';
  algorithmFamily?: string;
  parameterSetIdentifier?: string;
  ellipticCurve?: string;
  executionEnvironment?:
    | 'software-plain-ram'
    | 'software-encrypted-ram'
    | 'software-tee'
    | 'hardware'
    | 'other'
    | 'unknown';
  mode?: 'cbc' | 'ecb' | 'ccm' | 'gcm' | 'cfb' | 'ofb' | 'ctr' | 'other' | 'unknown';
  padding?: 'pkcs5' | 'pkcs7' | 'pkcs1v15' | 'oaep' | 'raw' | 'other' | 'unknown';
  cryptoFunctions?: Array<
    | 'generate'
    | 'keygen'
    | 'encrypt'
    | 'decrypt'
    | 'digest'
    | 'tag'
    | 'keyderive'
    | 'sign'
    | 'verify'
    | 'encapsulate'
    | 'decapsulate'
    | 'other'
    | 'unknown'
  >;
  classicalSecurityLevel?: number;
  nistQuantumSecurityLevel?: number;
}

interface ResolvedCdx17CryptoAsset {
  name: string;
  assetType: 'algorithm' | 'certificate' | 'protocol' | 'related-crypto-material';
  oid?: string;
  algorithmProperties?: Cdx17AlgorithmProperties;
  certificateProperties?: {
    certificateFormat: string;
    certificateExtension?: string;
    relatedCryptographicAssets?: Cdx17RelatedAsset[];
  };
  protocolProperties?: {
    type: 'tls' | 'ssh' | 'ipsec' | 'ike' | 'dtls' | 'quic' | 'other' | 'unknown';
    version?: string;
    relatedCryptographicAssets?: Cdx17RelatedAsset[];
  };
  relatedCryptoMaterialProperties?: {
    type: 'private-key' | 'public-key' | 'secret-key' | 'key' | 'other' | 'unknown';
    algorithmRef?: string;
    size?: number;
    format?: string;
    relatedCryptographicAssets?: Cdx17RelatedAsset[];
  };
}

function generateBomUuid(): string {
  const g = globalThis as { crypto?: { randomUUID?: () => string; getRandomValues?: (a: Uint8Array) => Uint8Array } };
  if (g.crypto?.randomUUID) {
    return `urn:uuid:${g.crypto.randomUUID()}`;
  }
  const bytes = new Uint8Array(16);
  if (g.crypto?.getRandomValues) {
    g.crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < 16; i++) bytes[i] = Math.floor(Math.random() * 256);
  }
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
  return `urn:uuid:${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

function rsaClassicalSecurityLevel(bits?: string): number | undefined {
  switch (bits) {
    case '1024':
      return 80;
    case '2048':
      return 112;
    case '3072':
      return 128;
    case '4096':
      return 152;
    default:
      return undefined;
  }
}

function detectEllipticCurveRegistry(text: string): {
  ellipticCurve: string;
  shortLabel: string;
  classicalSecurityLevel: number;
} | null {
  if (/\b(P-256|secp256r1|prime256v1|ES256)\b/i.test(text)) {
    return { ellipticCurve: 'nist/P-256', shortLabel: 'P-256', classicalSecurityLevel: 128 };
  }
  if (/\b(P-384|secp384r1|ES384)\b/i.test(text)) {
    return { ellipticCurve: 'nist/P-384', shortLabel: 'P-384', classicalSecurityLevel: 192 };
  }
  if (/\b(P-521|secp521r1|ES512)\b/i.test(text)) {
    return { ellipticCurve: 'nist/P-521', shortLabel: 'P-521', classicalSecurityLevel: 256 };
  }
  if (/\bsecp256k1\b/i.test(text)) {
    return { ellipticCurve: 'secg/secp256k1', shortLabel: 'secp256k1', classicalSecurityLevel: 128 };
  }
  if (/\bEd25519\b/i.test(text)) {
    return { ellipticCurve: 'other/Ed25519', shortLabel: 'Ed25519', classicalSecurityLevel: 128 };
  }
  if (/\bEd448\b/i.test(text)) {
    return { ellipticCurve: 'other/Ed448', shortLabel: 'Ed448', classicalSecurityLevel: 224 };
  }
  if (/\bX25519\b/i.test(text)) {
    return { ellipticCurve: 'other/Curve25519', shortLabel: 'Curve25519', classicalSecurityLevel: 128 };
  }
  if (/\bX448\b/i.test(text)) {
    return { ellipticCurve: 'other/Curve448', shortLabel: 'Curve448', classicalSecurityLevel: 224 };
  }
  return null;
}

function resolveCycloneDx17Asset(finding: CbomFinding): ResolvedCdx17CryptoAsset {
  const combined = `${finding.detectedAlgorithm} ${finding.snippet}`;
  const algLower = finding.detectedAlgorithm.toLowerCase();

  // 1. Protocol assets (TLS / SSL)
  if (finding.category === 'protocol') {
    const versionMatch = combined.match(/TLSv?(\d\.\d)/i) || combined.match(/SSLv(\d(?:\.\d)?)/i);
    const isSsl = /SSLv/i.test(combined) && !/TLS/i.test(combined);
    const version = versionMatch ? versionMatch[1] : undefined;
    return {
      name: isSsl ? `SSL${version ? ` ${version}` : ''}` : `TLS${version ? ` ${version}` : ''}`,
      assetType: 'protocol',
      protocolProperties: {
        type: isSsl ? 'other' : 'tls',
        ...(version ? { version } : {}),
      },
    };
  }

  // 2. Certificate / PEM key material assets
  if (finding.category === 'certificate') {
    const isPrivateKey = /PEM .*PRIVATE/i.test(finding.detectedAlgorithm);
    const isPublicKeyPem = /PEM .*PUBLIC KEY/i.test(finding.detectedAlgorithm);
    const isEcc = /ECC|EC PRIVATE|ECDSA|Ed25519|X25519/i.test(finding.detectedAlgorithm);
    const isRsa = /RSA/i.test(finding.detectedAlgorithm);

    let oid: string | undefined;
    const oidMatch = finding.detectedAlgorithm.match(/OID\s+([\d.]+)/i);
    if (oidMatch) oid = oidMatch[1];

    if (isPrivateKey || isPublicKeyPem) {
      return {
        name: finding.detectedAlgorithm,
        assetType: 'related-crypto-material',
        ...(oid ? { oid } : {}),
        relatedCryptoMaterialProperties: {
          type: isPrivateKey ? 'private-key' : 'public-key',
          format: 'PEM',
          ...(isRsa ? { size: 2048 } : isEcc ? { size: 256 } : {}),
        },
      };
    }

    const extMatch = finding.fileName.match(/\.([a-z0-9]+)$/i);
    return {
      name: finding.detectedAlgorithm,
      assetType: 'certificate',
      ...(oid ? { oid } : {}),
      certificateProperties: {
        certificateFormat: 'X.509',
        ...(extMatch ? { certificateExtension: extMatch[1].toLowerCase() } : { certificateExtension: 'pem' }),
      },
    };
  }

  // 3. Hybrid X25519 + ML-KEM (768 or 1024)
  if (
    algLower.includes('ibrido x25519') ||
    (!algLower.includes('ml-kem-1024') &&
      !algLower.includes('ml-kem (nist') &&
      /\b(X25519\s*\+\s*ML-KEM|ml_kem768_x25519|X25519MLKEM768|ML-KEM-1024\s*\+\s*X25519)\b/i.test(combined))
  ) {
    const is1024 = /1024/.test(combined);
    return {
      name: is1024 ? 'X25519+ML-KEM-1024' : 'X25519MLKEM768',
      assetType: 'algorithm',
      algorithmProperties: {
        primitive: 'combiner',
        algorithmFamily: 'ML-KEM',
        parameterSetIdentifier: is1024 ? '1024' : '768',
        ellipticCurve: 'other/Curve25519',
        cryptoFunctions: ['encapsulate', 'decapsulate'],
        classicalSecurityLevel: is1024 ? 256 : 128,
        nistQuantumSecurityLevel: is1024 ? 5 : 3,
      },
    };
  }

  // 4. ML-KEM (FIPS 203)
  if (algLower.includes('ml-kem') || /\bml_kem(?:512|768|1024)\b/i.test(combined)) {
    const paramMatch = combined.match(/ML-KEM-?(512|768|1024)|ml_kem(512|768|1024)/i);
    const param = paramMatch?.[1] || paramMatch?.[2] || '768';
    const secMap: Record<string, { classical: number; nist: number; oid: string }> = {
      '512': { classical: 128, nist: 1, oid: '2.16.840.1.101.3.4.4.1' },
      '768': { classical: 192, nist: 3, oid: '2.16.840.1.101.3.4.4.2' },
      '1024': { classical: 256, nist: 5, oid: '2.16.840.1.101.3.4.4.3' },
    };
    const sec = secMap[param] || secMap['768'];
    return {
      name: `ML-KEM-${param}`,
      assetType: 'algorithm',
      oid: sec.oid,
      algorithmProperties: {
        primitive: 'kem',
        algorithmFamily: 'ML-KEM',
        parameterSetIdentifier: param,
        cryptoFunctions: ['keygen', 'encapsulate', 'decapsulate'],
        classicalSecurityLevel: sec.classical,
        nistQuantumSecurityLevel: sec.nist,
      },
    };
  }

  // 5. ML-DSA / SLH-DSA (FIPS 204 / FIPS 205)
  if (
    algLower.includes('ml-dsa') ||
    algLower.includes('slh-dsa') ||
    /\b(ml_dsa(?:44|65|87)|slh_dsa_(?:sha2|shake)_(?:128|192|256)[sf]|FIPS\s*205)\b/i.test(combined)
  ) {
    if (
      (/SLH-DSA|slh_dsa|FIPS\s*205/i.test(combined)) &&
      !/ML-DSA|ml_dsa/i.test(finding.snippet)
    ) {
      const variantMatch = combined.match(
        /SLH-DSA[-_ ](SHA2|SHAKE)[-_ ](128|192|256)([sf])|slh_dsa_(sha2|shake)_(128|192|256)([sf])/i
      );
      const hashFam = (variantMatch?.[1] || variantMatch?.[4] || '').toUpperCase();
      const bits = variantMatch?.[2] || variantMatch?.[5] || '';
      const mode = (variantMatch?.[3] || variantMatch?.[6] || '').toLowerCase();
      const paramId = hashFam && bits && mode ? `${hashFam}-${bits}${mode}` : undefined;
      const slhSecMap: Record<string, { classical: number; nist: number }> = {
        '128': { classical: 128, nist: 1 },
        '192': { classical: 192, nist: 3 },
        '256': { classical: 256, nist: 5 },
      };
      const slhOidMap: Record<string, string> = {
        'SHA2-128s': '2.16.840.1.101.3.4.3.20',
        'SHA2-128f': '2.16.840.1.101.3.4.3.21',
        'SHA2-192s': '2.16.840.1.101.3.4.3.22',
        'SHA2-192f': '2.16.840.1.101.3.4.3.23',
        'SHA2-256s': '2.16.840.1.101.3.4.3.24',
        'SHA2-256f': '2.16.840.1.101.3.4.3.25',
        'SHAKE-128s': '2.16.840.1.101.3.4.3.26',
        'SHAKE-128f': '2.16.840.1.101.3.4.3.27',
        'SHAKE-192s': '2.16.840.1.101.3.4.3.28',
        'SHAKE-192f': '2.16.840.1.101.3.4.3.29',
        'SHAKE-256s': '2.16.840.1.101.3.4.3.30',
        'SHAKE-256f': '2.16.840.1.101.3.4.3.31',
      };
      const sec = bits ? slhSecMap[bits] : undefined;
      const oid = paramId ? slhOidMap[paramId] : undefined;
      return {
        name: paramId ? `SLH-DSA-${paramId}` : 'SLH-DSA',
        assetType: 'algorithm',
        ...(oid ? { oid } : {}),
        algorithmProperties: {
          primitive: 'signature',
          algorithmFamily: 'SLH-DSA',
          ...(paramId ? { parameterSetIdentifier: paramId } : {}),
          cryptoFunctions: ['keygen', 'sign', 'verify'],
          ...(sec
            ? {
                classicalSecurityLevel: sec.classical,
                nistQuantumSecurityLevel: sec.nist,
              }
            : {}),
        },
      };
    }
    const paramMatch = combined.match(/ML-DSA-?(44|65|87)|ml_dsa(44|65|87)/i);
    const param = paramMatch?.[1] || paramMatch?.[2] || '65';
    const secMap: Record<string, { classical: number; nist: number; oid: string }> = {
      '44': { classical: 128, nist: 2, oid: '2.16.840.1.101.3.4.3.17' },
      '65': { classical: 192, nist: 3, oid: '2.16.840.1.101.3.4.3.18' },
      '87': { classical: 256, nist: 5, oid: '2.16.840.1.101.3.4.3.19' },
    };
    const sec = secMap[param] || secMap['65'];
    return {
      name: `ML-DSA-${param}`,
      assetType: 'algorithm',
      oid: sec.oid,
      algorithmProperties: {
        primitive: 'signature',
        algorithmFamily: 'ML-DSA',
        parameterSetIdentifier: param,
        cryptoFunctions: ['keygen', 'sign', 'verify'],
        classicalSecurityLevel: sec.classical,
        nistQuantumSecurityLevel: sec.nist,
      },
    };
  }

  // 6. AES-256-GCM / PBKDF2-SHA512
  if (algLower.includes('aes-256-gcm') || algLower.includes('pbkdf2')) {
    if (/\bPBKDF2/i.test(finding.snippet) && !/AES-256-GCM/i.test(finding.snippet)) {
      return {
        name: 'PBKDF2-HMAC-SHA512',
        assetType: 'algorithm',
        oid: '1.2.840.113549.1.5.12',
        algorithmProperties: {
          primitive: 'kdf',
          algorithmFamily: 'PBKDF2',
          parameterSetIdentifier: '512',
          cryptoFunctions: ['keyderive'],
        },
      };
    }
    return {
      name: 'AES-256-GCM',
      assetType: 'algorithm',
      oid: '2.16.840.1.101.3.4.1.46',
      algorithmProperties: {
        primitive: 'ae',
        algorithmFamily: 'AES',
        parameterSetIdentifier: '256',
        mode: 'gcm',
        cryptoFunctions: ['encrypt', 'decrypt', 'tag'],
        classicalSecurityLevel: 256,
        nistQuantumSecurityLevel: 5,
      },
    };
  }

  // 7. AES-128 (Grover key halving)
  if (algLower.includes('aes-128')) {
    const modeMatch = finding.snippet.match(/AES[-_ ]?128[-_ ](GCM|CBC|CTR|CCM|ECB)/i);
    const modeRaw = modeMatch?.[1]?.toLowerCase();
    const isAe = modeRaw === 'gcm' || modeRaw === 'ccm';
    const validMode =
      modeRaw === 'gcm' || modeRaw === 'cbc' || modeRaw === 'ctr' || modeRaw === 'ccm' || modeRaw === 'ecb'
        ? modeRaw
        : undefined;
    return {
      name: validMode ? `AES-128-${validMode.toUpperCase()}` : 'AES-128',
      assetType: 'algorithm',
      ...(validMode === 'gcm' ? { oid: '2.16.840.1.101.3.4.1.6' } : {}),
      algorithmProperties: {
        primitive: isAe ? 'ae' : 'block-cipher',
        algorithmFamily: 'AES',
        parameterSetIdentifier: '128',
        ...(validMode ? { mode: validMode } : {}),
        cryptoFunctions: isAe ? ['encrypt', 'decrypt', 'tag'] : ['encrypt', 'decrypt'],
        classicalSecurityLevel: 128,
        nistQuantumSecurityLevel: 1,
      },
    };
  }

  // 8. Legacy symmetric (3DES / RC4 / Blowfish / AES-ECB)
  if (algLower.includes('3des') || algLower.includes('ecb')) {
    if (/\bAES[-_ /]?(128|192|256)?[-_ /]?ECB\b/i.test(finding.snippet)) {
      const bitsMatch = finding.snippet.match(/AES[-_ /]?(128|192|256)/i);
      const bits = bitsMatch?.[1];
      return {
        name: bits ? `AES-${bits}-ECB` : 'AES-ECB',
        assetType: 'algorithm',
        algorithmProperties: {
          primitive: 'block-cipher',
          algorithmFamily: 'AES',
          ...(bits ? { parameterSetIdentifier: bits, classicalSecurityLevel: Number(bits) } : {}),
          mode: 'ecb',
          cryptoFunctions: ['encrypt', 'decrypt'],
          nistQuantumSecurityLevel: 0,
        },
      };
    }
    if (/\b(RC4|ARC4)\b/i.test(finding.snippet)) {
      return {
        name: 'RC4',
        assetType: 'algorithm',
        algorithmProperties: {
          primitive: 'stream-cipher',
          algorithmFamily: 'RC4',
          cryptoFunctions: ['encrypt', 'decrypt'],
          classicalSecurityLevel: 0,
          nistQuantumSecurityLevel: 0,
        },
      };
    }
    if (/\bBlowfish\b/i.test(finding.snippet)) {
      return {
        name: 'Blowfish',
        assetType: 'algorithm',
        algorithmProperties: {
          primitive: 'block-cipher',
          algorithmFamily: 'Blowfish',
          cryptoFunctions: ['encrypt', 'decrypt'],
          nistQuantumSecurityLevel: 0,
        },
      };
    }
    return {
      name: '3DES',
      assetType: 'algorithm',
      algorithmProperties: {
        primitive: 'block-cipher',
        algorithmFamily: '3DES',
        cryptoFunctions: ['encrypt', 'decrypt'],
        classicalSecurityLevel: 112,
        nistQuantumSecurityLevel: 0,
      },
    };
  }

  // 9. SHA-1
  if (algLower.includes('sha-1')) {
    return {
      name: 'SHA-1',
      assetType: 'algorithm',
      oid: '1.3.14.3.2.26',
      algorithmProperties: {
        primitive: 'hash',
        algorithmFamily: 'SHA-1',
        parameterSetIdentifier: '160',
        cryptoFunctions: ['digest'],
        classicalSecurityLevel: 0,
        nistQuantumSecurityLevel: 0,
      },
    };
  }

  // 10. MD5
  if (algLower.includes('md5')) {
    return {
      name: 'MD5',
      assetType: 'algorithm',
      oid: '1.2.840.113549.2.5',
      algorithmProperties: {
        primitive: 'hash',
        algorithmFamily: 'MD5',
        parameterSetIdentifier: '128',
        cryptoFunctions: ['digest'],
        classicalSecurityLevel: 0,
        nistQuantumSecurityLevel: 0,
      },
    };
  }

  // 11. ECDSA / EdDSA
  if (algLower.includes('ecdsa') || algLower.includes('eddsa')) {
    const curveInfo = detectEllipticCurveRegistry(finding.snippet);
    const isEd = /\b(Ed25519|Ed448|EdDSA)\b/i.test(finding.snippet);
    const family = isEd ? 'EdDSA' : 'ECDSA';
    const name = isEd
      ? curveInfo?.shortLabel || 'EdDSA'
      : curveInfo
      ? `ECDSA ${curveInfo.shortLabel}`
      : 'ECDSA';
    return {
      name,
      assetType: 'algorithm',
      algorithmProperties: {
        primitive: 'signature',
        algorithmFamily: family,
        ...(curveInfo
          ? {
              ellipticCurve: curveInfo.ellipticCurve,
              classicalSecurityLevel: curveInfo.classicalSecurityLevel,
            }
          : {}),
        cryptoFunctions: ['sign', 'verify'],
        nistQuantumSecurityLevel: 0,
      },
    };
  }

  // 12. ECDH / X25519 / X448 / Diffie-Hellman
  if (algLower.includes('ecdh') || algLower.includes('diffie-hellman')) {
    if (/\bDiffie[-_ ]?Hellman\b/i.test(finding.snippet) && !/ECDH/i.test(finding.snippet)) {
      return {
        name: 'Diffie-Hellman',
        assetType: 'algorithm',
        algorithmProperties: {
          primitive: 'key-agree',
          algorithmFamily: 'FFDH',
          nistQuantumSecurityLevel: 0,
        },
      };
    }
    const curveInfo = detectEllipticCurveRegistry(finding.snippet);
    const isX = /\b(X25519|X448)\b/i.test(finding.snippet);
    const name = isX
      ? /\bX448\b/i.test(finding.snippet)
        ? 'X448'
        : 'X25519'
      : curveInfo
      ? `ECDH ${curveInfo.shortLabel}`
      : 'ECDH';
    return {
      name,
      assetType: 'algorithm',
      algorithmProperties: {
        primitive: 'key-agree',
        algorithmFamily: 'ECDH',
        ...(curveInfo
          ? {
              ellipticCurve: curveInfo.ellipticCurve,
              classicalSecurityLevel: curveInfo.classicalSecurityLevel,
            }
          : {}),
        cryptoFunctions: ['keygen'],
        nistQuantumSecurityLevel: 0,
      },
    };
  }

  // 13. DSA
  if (/\bDSA\b/i.test(finding.detectedAlgorithm) && !algLower.includes('ecdsa') && !algLower.includes('ml-dsa') && !algLower.includes('eddsa') && !algLower.includes('slh-dsa')) {
    const bitsMatch = finding.snippet.match(/DSA[-_ ]?(1024|2048|3072)/i);
    const bits = bitsMatch?.[1];
    const classical = rsaClassicalSecurityLevel(bits);
    return {
      name: bits ? `DSA-${bits}` : 'DSA',
      assetType: 'algorithm',
      algorithmProperties: {
        primitive: 'signature',
        algorithmFamily: 'DSA',
        ...(bits ? { parameterSetIdentifier: bits } : {}),
        ...(classical !== undefined ? { classicalSecurityLevel: classical } : {}),
        cryptoFunctions: ['sign', 'verify'],
        nistQuantumSecurityLevel: 0,
      },
    };
  }

  // 14. RSA (PKCS#1 / OAEP / PSS / RS256 / generic RSA-2048)
  if (algLower.includes('rsa')) {
    const bitsMatch = finding.snippet.match(/RSA[-_ ]?(1024|2048|3072|4096)/i);
    const bits = bitsMatch?.[1];
    const classical = rsaClassicalSecurityLevel(bits);
    const isOaep = /RSA[-_ ]?OAEP/i.test(finding.snippet);
    const isPss = /RSA[-_ ]?PSS|\bPS(256|384|512)\b/i.test(finding.snippet);
    const isSig = /\b(RS256|RS384|RS512|sha256WithRSAEncryption)\b/i.test(finding.snippet);

    if (isOaep) {
      return {
        name: bits ? `RSA-OAEP-${bits}` : 'RSA-OAEP',
        assetType: 'algorithm',
        oid: '1.2.840.113549.1.1.7',
        algorithmProperties: {
          primitive: 'pke',
          algorithmFamily: 'RSAES-OAEP',
          ...(bits ? { parameterSetIdentifier: bits } : {}),
          padding: 'oaep',
          cryptoFunctions: ['encrypt', 'decrypt'],
          ...(classical !== undefined ? { classicalSecurityLevel: classical } : {}),
          nistQuantumSecurityLevel: 0,
        },
      };
    }
    if (isPss) {
      return {
        name: bits ? `RSASSA-PSS-${bits}` : 'RSASSA-PSS',
        assetType: 'algorithm',
        oid: '1.2.840.113549.1.1.10',
        algorithmProperties: {
          primitive: 'signature',
          algorithmFamily: 'RSASSA-PSS',
          ...(bits ? { parameterSetIdentifier: bits } : {}),
          cryptoFunctions: ['sign', 'verify'],
          ...(classical !== undefined ? { classicalSecurityLevel: classical } : {}),
          nistQuantumSecurityLevel: 0,
        },
      };
    }
    if (isSig) {
      const algMatch = finding.snippet.match(/\b(RS256|RS384|RS512)\b/i);
      const label = algMatch ? algMatch[1].toUpperCase() : bits ? `RSASSA-PKCS1-${bits}` : 'RSASSA-PKCS1-v1_5';
      return {
        name: label,
        assetType: 'algorithm',
        oid: '1.2.840.113549.1.1.11',
        algorithmProperties: {
          primitive: 'signature',
          algorithmFamily: 'RSASSA-PKCS1',
          ...(bits ? { parameterSetIdentifier: bits } : {}),
          padding: 'pkcs1v15',
          cryptoFunctions: ['sign', 'verify'],
          ...(classical !== undefined ? { classicalSecurityLevel: classical } : {}),
          nistQuantumSecurityLevel: 0,
        },
      };
    }
    return {
      name: bits ? `RSA-${bits}` : finding.category === 'dependency' ? finding.detectedAlgorithm : 'RSA',
      assetType: 'algorithm',
      oid: '1.2.840.113549.1.1.1',
      algorithmProperties: {
        primitive: 'pke',
        algorithmFamily: 'RSAES-PKCS1',
        ...(bits ? { parameterSetIdentifier: bits } : {}),
        padding: 'pkcs1v15',
        cryptoFunctions: ['encrypt', 'decrypt'],
        ...(classical !== undefined ? { classicalSecurityLevel: classical } : {}),
        nistQuantumSecurityLevel: 0,
      },
    };
  }

  // 15. Dependency fallback (e.g., @noble/post-quantum, jsonwebtoken, jose, crystals-kyber)
  if (algLower.includes('kyber')) {
    return {
      name: finding.detectedAlgorithm,
      assetType: 'algorithm',
      algorithmProperties: {
        primitive: 'kem',
        cryptoFunctions: ['keygen', 'encapsulate', 'decapsulate'],
      },
    };
  }
  if (algLower.includes('suite crittografica post-quantum')) {
    return {
      name: finding.detectedAlgorithm,
      assetType: 'algorithm',
      algorithmProperties: {
        primitive: 'kem',
        algorithmFamily: 'ML-KEM',
        parameterSetIdentifier: '768',
        cryptoFunctions: ['keygen', 'encapsulate', 'decapsulate'],
        classicalSecurityLevel: 192,
        nistQuantumSecurityLevel: 3,
      },
    };
  }

  return {
    name: finding.detectedAlgorithm,
    assetType: 'algorithm',
    algorithmProperties: {
      primitive: 'unknown',
      ...(finding.riskLevel === 'critical' || finding.riskLevel === 'high'
        ? { nistQuantumSecurityLevel: 0 }
        : {}),
    },
  };
}

export function toCycloneDx16CbomJson(report: CbomScanReport): string {
  const cycloneDx = {
    bomFormat: 'CycloneDX',
    specVersion: '1.6',
    version: 1,
    metadata: {
      timestamp: report.scannedAt,
      component: {
        type: 'application',
        name: 'Scanned Project Workspace',
      },
      properties: [
        { name: 'cbom:totalAssets', value: String(report.summary.totalAssets) },
        { name: 'cbom:hndlExposedCount', value: String(report.summary.hndlExposedCount) },
        { name: 'cbom:pqcReadinessPercent', value: String(report.summary.pqcReadinessPercent) },
      ],
    },
    components: report.findings.map((f) => {
      const slhMatch = `${f.detectedAlgorithm} ${f.snippet}`.match(
        /SLH-DSA[-_ ](SHA2|SHAKE)[-_ ](128|192|256)([sf])|slh_dsa_(sha2|shake)_(128|192|256)([sf])/i
      );
      const isSlh = /SLH-DSA|slh_dsa|FIPS\s*205/i.test(`${f.detectedAlgorithm} ${f.snippet}`);
      const slhFam = (slhMatch?.[1] || slhMatch?.[4] || '').toUpperCase();
      const slhBits = slhMatch?.[2] || slhMatch?.[5] || '';
      const slhMode = (slhMatch?.[3] || slhMatch?.[6] || '').toLowerCase();
      const slhParam = slhFam && slhBits && slhMode ? `${slhFam}-${slhBits}${slhMode}` : undefined;
      const slhNistLevel =
        slhBits === '128' ? 1 : slhBits === '192' ? 3 : slhBits === '256' ? 5 : undefined;

      return {
        type: 'cryptographic-asset',
        'bom-ref': f.id,
        name: isSlh && slhParam ? `SLH-DSA-${slhParam}` : f.detectedAlgorithm,
        description: f.rationale,
        cryptoProperties: {
          assetType: f.category === 'certificate' ? 'certificate' : 'algorithm',
          algorithmProperties: isSlh
            ? {
                primitive: 'signature',
                algorithmFamily: 'SLH-DSA',
                ...(slhParam ? { parameterSetIdentifier: slhParam } : {}),
                ...(slhNistLevel !== undefined ? { nistQuantumSecurityLevel: slhNistLevel } : {}),
                quantumThreat: f.quantumThreat,
                recommendedReplacement: f.recommendedPqc,
              }
            : {
                // M8: in CycloneDX 1.6 'primitive' deve essere canonico o omesso.
                quantumThreat: f.quantumThreat,
                recommendedReplacement: f.recommendedPqc,
              },
        },
        evidence: {
          occurrences: [
            {
              location: f.lineNumber ? `${f.fileName}:${f.lineNumber}` : f.fileName,
              additionalContext: f.snippet,
            },
          ],
        },
        properties: [
          { name: 'pqc:riskLevel', value: f.riskLevel },
          { name: 'pqc:hndlRiskLevel', value: f.hndlRiskLevel },
          { name: 'pqc:hndlRiskLabel', value: f.hndlRiskLabel },
        ],
      };
    }),
  };
  return JSON.stringify(cycloneDx, null, 2);
}

export function toCycloneDx17CbomJson(report: CbomScanReport): string {
  const resolvedList = report.findings.map((finding) => ({
    finding,
    resolved: resolveCycloneDx17Asset(finding),
  }));

  // Index assets by file to build valid relatedCryptographicAssets & dependency links
  const algRefsByFile = new Map<string, string[]>();
  const allRefs: string[] = [];
  for (const item of resolvedList) {
    allRefs.push(item.finding.id);
    if (item.resolved.assetType === 'algorithm') {
      const list = algRefsByFile.get(item.finding.fileName) ?? [];
      list.push(item.finding.id);
      algRefsByFile.set(item.finding.fileName, list);
    }
  }

  const allAlgRefs = resolvedList
    .filter((i) => i.resolved.assetType === 'algorithm')
    .map((i) => i.finding.id);

  const dependencies: Array<{ ref: string; dependsOn?: string[] }> = [
    {
      ref: 'root-app',
      ...(allRefs.length > 0 ? { dependsOn: allRefs } : {}),
    },
  ];

  const components = resolvedList.map(({ finding, resolved }) => {
    const fileAlgRefs = (algRefsByFile.get(finding.fileName) ?? []).filter((r) => r !== finding.id);
    const linkedAlgRefs = fileAlgRefs.length > 0 ? fileAlgRefs : allAlgRefs.filter((r) => r !== finding.id);

    const cryptoProperties: Record<string, unknown> = {
      assetType: resolved.assetType,
      ...(resolved.oid ? { oid: resolved.oid } : {}),
    };

    if (resolved.assetType === 'algorithm' && resolved.algorithmProperties) {
      cryptoProperties.algorithmProperties = resolved.algorithmProperties;
    } else if (resolved.assetType === 'certificate' && resolved.certificateProperties) {
      const related: Cdx17RelatedAsset[] = linkedAlgRefs.map((ref) => ({
        type: 'algorithm',
        ref,
      }));
      cryptoProperties.certificateProperties = {
        ...resolved.certificateProperties,
        ...(related.length > 0 ? { relatedCryptographicAssets: related } : {}),
      };
      if (related.length > 0) {
        dependencies.push({ ref: finding.id, dependsOn: linkedAlgRefs });
      }
    } else if (resolved.assetType === 'protocol' && resolved.protocolProperties) {
      const related: Cdx17RelatedAsset[] = linkedAlgRefs.map((ref) => ({
        type: 'algorithm',
        ref,
      }));
      cryptoProperties.protocolProperties = {
        ...resolved.protocolProperties,
        ...(related.length > 0 ? { relatedCryptographicAssets: related } : {}),
      };
      if (related.length > 0) {
        dependencies.push({ ref: finding.id, dependsOn: linkedAlgRefs });
      }
    } else if (
      resolved.assetType === 'related-crypto-material' &&
      resolved.relatedCryptoMaterialProperties
    ) {
      const related: Cdx17RelatedAsset[] = linkedAlgRefs.map((ref) => ({
        type: 'algorithm',
        ref,
      }));
      cryptoProperties.relatedCryptoMaterialProperties = {
        ...resolved.relatedCryptoMaterialProperties,
        ...(linkedAlgRefs[0] ? { algorithmRef: linkedAlgRefs[0] } : {}),
        ...(related.length > 0 ? { relatedCryptographicAssets: related } : {}),
      };
      if (related.length > 0) {
        dependencies.push({ ref: finding.id, dependsOn: linkedAlgRefs });
      }
    }

    const properties = [
      { name: 'pqc:riskLevel', value: finding.riskLevel },
      { name: 'pqc:quantumThreat', value: finding.quantumThreat },
      { name: 'pqc:hndlRiskLevel', value: finding.hndlRiskLevel },
      { name: 'pqc:hndlRiskLabel', value: finding.hndlRiskLabel },
      { name: 'pqc:recommendedReplacement', value: finding.recommendedPqc },
      { name: 'pqc:sourceCategory', value: finding.category },
    ];

    if (finding.quantumThreat === 'Shor (Asymmetric Break)') {
      properties.push({ name: 'pqc:shorVulnerable', value: 'true' });
    }
    if (finding.quantumThreat === 'Grover (Key Halving)') {
      properties.push({ name: 'pqc:groverImpacted', value: 'true' });
    }
    if (finding.tlsRole) {
      properties.push({ name: 'pqc:tlsRole', value: finding.tlsRole });
    }
    if (finding.chainWarning) {
      properties.push({ name: 'pqc:browserTrustWarning', value: finding.chainWarning.code });
      properties.push({ name: 'pqc:browserTrustDeadline', value: finding.chainWarning.deadline });
      properties.push({ name: 'pqc:browserTrustCaRole', value: finding.chainWarning.caRole });
    }
    if (/secp256k1/i.test(`${finding.detectedAlgorithm} ${finding.snippet}`)) {
      properties.push({ name: 'pqc:exposedPublicKeyWarning', value: 'true' });
    }

    return {
      type: 'cryptographic-asset',
      'bom-ref': finding.id,
      name: resolved.name,
      description: finding.rationale,
      cryptoProperties,
      evidence: {
        occurrences: [
          {
            location: finding.fileName,
            ...(finding.lineNumber !== undefined ? { line: finding.lineNumber } : {}),
            additionalContext: finding.snippet,
          },
        ],
      },
      properties,
    };
  });

  const cycloneDx = {
    $schema: 'http://cyclonedx.org/schema/bom-1.7.schema.json',
    bomFormat: 'CycloneDX',
    specVersion: '1.7',
    serialNumber: generateBomUuid(),
    version: 1,
    metadata: {
      timestamp: report.scannedAt,
      tools: {
        components: [
          {
            type: 'application',
            name: 'Quantum Engine CBOM Scanner',
            description: 'Zero-Upload offline browser CBOM analyzer',
          },
        ],
      },
      component: {
        type: 'application',
        'bom-ref': 'root-app',
        name: 'Scanned Project Workspace',
      },
      properties: [
        { name: 'cbom:specRelease', value: '2025-10' },
        { name: 'cbom:analysisMode', value: 'offline-zero-upload' },
        { name: 'cbom:totalAssets', value: String(report.summary.totalAssets) },
        { name: 'cbom:criticalCount', value: String(report.summary.criticalCount) },
        { name: 'cbom:highCount', value: String(report.summary.highCount) },
        { name: 'cbom:mediumCount', value: String(report.summary.mediumCount) },
        { name: 'cbom:safeCount', value: String(report.summary.safeCount) },
        { name: 'cbom:hndlExposedCount', value: String(report.summary.hndlExposedCount) },
        { name: 'cbom:pqcReadinessPercent', value: String(report.summary.pqcReadinessPercent) },
        { name: 'cbom:caP256WarningCount', value: String(report.summary.caP256WarningCount ?? 0) },
      ],
    },
    components,
    dependencies,
  };

  return JSON.stringify(cycloneDx, null, 2);
}

export function toCycloneDxCbomJson(
  report: CbomScanReport,
  specVersion: CycloneDxSpecVersion = '1.7'
): string {
  return specVersion === '1.6'
    ? toCycloneDx16CbomJson(report)
    : toCycloneDx17CbomJson(report);
}

export const CBOM_SAMPLE_PRESETS: Array<{
  id: string;
  label: string;
  description: string;
  files: Array<{ name: string; content: string }>;
}> = [
  {
    id: 'legacy_node',
    label: 'Progetto Node.js Legacy',
    description: 'package.json con node-rsa/jsonwebtoken + codice auth RSA/MD5/AES-128',
    files: [
      {
        name: 'package.json',
        content: JSON.stringify(
          {
            name: 'acme-banking-api',
            version: '1.4.0',
            dependencies: {
              express: '^4.19.2',
              'node-rsa': '^2.0.0',
              jsonwebtoken: '^9.0.2',
              'crypto-js': '^4.2.0',
            },
          },
          null,
          2
        ),
      },
      {
        name: 'src/auth/tokenSigner.ts',
        content: [
          "import crypto from 'crypto';",
          "import jwt from 'jsonwebtoken';",
          '',
          "export function hashLegacyToken(raw: string) {",
          "  return crypto.createHash('md5').update(raw).digest('hex');",
          '}',
          '',
          'export function signSession(payload: object, privateKeyPem: string) {',
          "  return jwt.sign(payload, privateKeyPem, { algorithm: 'RS256' });",
          '}',
          '',
          'export function encryptLocalCookie(key: Buffer, iv: Buffer, data: string) {',
          "  return crypto.createCipheriv('aes-128-gcm', key, iv);",
          '}',
        ].join('\n'),
      },
    ],
  },
  {
    id: 'tls_pem',
    label: 'Certificato TLS X.509 (RSA + SHA-256)',
    description: 'Analisi ASN.1 DER reale di un certificato PEM RSA-2048',
    files: [
      {
        name: 'certs/gateway_rsa.pem',
        content: [
          '-----BEGIN CERTIFICATE-----',
          'MIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEA0Z3VS5JJcds3xfn/ygWyF',
          '8PbnGy0AHB7M5J7xX8c2k3B9E0xL2N2R5D8G0K3N6P9S2V5Y8B1E4H7K0N3Q6T9W2Z',
          '5C8F1I4L7O0R3U6X9A2D5G8J1M4P7S0V3Y6B9E2H5K8N1Q4T7W0Z3C6F9I2L5O8R1U',
          'wIDAQAB',
          '-----END CERTIFICATE-----',
        ].join('\n'),
      },
      {
        name: 'nginx/tls.conf',
        content: [
          'ssl_protocols TLSv1.1 TLSv1.2;',
          'ssl_ciphers ECDHE-RSA-AES128-GCM-SHA256;',
        ].join('\n'),
      },
    ],
  },
  {
    id: 'vendor_ma',
    label: 'Verifica Fornitore / M&A',
    description: 'Due diligence su pacchetto third-party con RSA-2048, ECDH e rischi HNDL',
    files: [
      {
        name: 'vendor-sdk/package.json',
        content: JSON.stringify(
          {
            name: 'vendor-partner-payments-sdk',
            version: '3.2.1',
            dependencies: {
              'node-forge': '^1.3.1',
              jose: '^5.2.0',
            },
          },
          null,
          2
        ),
      },
      {
        name: 'vendor-sdk/keyExchange.ts',
        content: [
          "import crypto from 'crypto';",
          '',
          "export const VENDOR_KEX = 'ECDH-P256';",
          "export const ARCHIVE_WRAP = 'RSA-2048';",
          "export function createSessionKey() { return crypto.createECDH('prime256v1'); }",
        ].join('\n'),
      },
    ],
  },
  {
    id: 'pqc_ready',
    label: 'Progetto Ibrido PQC Ready',
    description: 'Dipendenze @noble/post-quantum con X25519 + ML-KEM-768 e ML-DSA-65',
    files: [
      {
        name: 'package.json',
        content: JSON.stringify(
          {
            name: 'quantum-safe-vault',
            version: '2.0.0',
            dependencies: {
              '@noble/post-quantum': '^0.8.0',
            },
          },
          null,
          2
        ),
      },
      {
        name: 'src/crypto/hybridChannel.ts',
        content: [
          "import { ml_kem768_x25519 } from '@noble/post-quantum/hybrid.js';",
          "import { ml_dsa65 } from '@noble/post-quantum/ml-dsa.js';",
          '',
          '// Hybrid X25519 + ML-KEM-768 key exchange + ML-DSA-65 signatures + AES-256-GCM',
          'export const cipherSuite = "X25519MLKEM768+AES-256-GCM";',
        ].join('\n'),
      },
    ],
  },
  {
    id: 'https_pqc_chain',
    label: 'Catena HTTPS Ibrida + CA P-256 (Chrome 164)',
    description: 'Distingue scambio chiavi X25519MLKEM768 dalla firma certificato ECDSA/RSA e avviso CA P-256',
    files: [
      {
        name: 'nginx/https_pqc.conf',
        content: [
          'ssl_protocols TLSv1.3;',
          'ssl_ecdh_curve X25519MLKEM768:X25519; # Key exchange ibrido PQC',
          '# Certificate signature leaf (CA:FALSE): ECDSA P-256 non fa scattare il blocco Chrome 164',
          'ssl_certificate_signature sha256WithRSAEncryption; # Firma certificato classica',
          '# Intermediate CA (CA:TRUE): ECDSA P-256 (blocco Chrome 164 previsto il 15/03/2027)',
          'ssl_trusted_certificate intermediate-ca-ecdsa-P-256.pem; # Intermediate CA P-256',
        ].join('\n'),
      },
      {
        name: 'vpn/dausos_profile.conf',
        content: [
          'vpn_kem = ML-KEM-1024 + X25519',
          'vpn_cert_signature = ML-DSA-87',
          'audit_legacy_wallet_curve = secp256k1',
        ].join('\n'),
      },
    ],
  },
];
