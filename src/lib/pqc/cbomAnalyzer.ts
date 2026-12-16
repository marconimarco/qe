export type CbomRiskLevel = 'critical' | 'high' | 'medium' | 'safe';
export type CbomAssetCategory = 'dependency' | 'certificate' | 'code' | 'protocol';
export type HndlExposureLevel = 'critical' | 'elevated' | 'none';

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
}

export interface CbomScanReport {
  scannedAt: string;
  files: Array<{ name: string; sizeBytes: number; findingsCount: number }>;
  findings: CbomFinding[];
  summary: CbomScanSummary;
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
    id: 'ecdsa-usage',
    regex: /\b(ECDSA|ES256|ES384|ES512|secp256k1|secp256r1|prime256v1|P-256|P-384|P-521|Ed25519|Ed448|EdDSA)\b/i,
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
    regex: /\b(X25519\s*\+\s*ML-KEM|ml_kem768_x25519|X25519MLKEM768)\b/i,
    category: 'code',
    detectedAlgorithm: 'Ibrido X25519 + ML-KEM-768',
    riskLevel: 'safe',
    quantumThreat: 'Quantum-Safe',
    recommendedPqc: 'Conforme (Ibrido ENISA/BSI/ANSSI attivo)',
    rationale: 'Combina ECDH classico X25519 e reticolo FIPS 203 ML-KEM-768 offrendo doppia resilienza classica e quantistica.',
  },
  {
    id: 'pqc-mlkem-safe',
    regex: /\b(ML-KEM-?(?:512|768|1024)|ml_kem(?:512|768|1024)|FIPS\s*203)\b/i,
    category: 'code',
    detectedAlgorithm: 'ML-KEM (NIST FIPS 203)',
    riskLevel: 'safe',
    quantumThreat: 'Quantum-Safe',
    recommendedPqc: 'Conforme (Standard NIST FIPS 203)',
    rationale: 'Incapsulamento chiavi resistente ai computer quantistici standardizzato dal NIST.',
  },
  {
    id: 'pqc-mldsa-safe',
    regex: /\b(ML-DSA-?(?:44|65|87)|ml_dsa(?:44|65|87)|SLH-DSA|FIPS\s*204|FIPS\s*205)\b/i,
    category: 'code',
    detectedAlgorithm: 'ML-DSA / SLH-DSA (NIST FIPS 204/205)',
    riskLevel: 'safe',
    quantumThreat: 'Quantum-Safe',
    recommendedPqc: 'Conforme (Standard Firme PQC NIST)',
    rationale: 'Firma digitale post-quantistica autenticata resistente all’algoritmo di Shor.',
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
        recommendedPqc: 'Migra identità ECC verso ML-DSA-65 (FIPS 204)',
        rationale: 'Chiave a curva ellittica classica vulnerabile all’algoritmo di Shor.',
        snippet: `-----BEGIN ${label}----- (blocco #${blockIndex})`,
      });
    }

    if (derBytes) {
      // ASN.1 DER OIDs
      const oidChecks: Array<{
        oidName: string;
        bytes: number[];
        riskLevel: CbomRiskLevel;
        quantumThreat: CbomFinding['quantumThreat'];
        recommendedPqc: string;
        rationale: string;
      }> = [
        {
          oidName: 'RSA Public Key (OID 1.2.840.113549.1.1.1)',
          bytes: [0x2a, 0x86, 0x48, 0x86, 0xf7, 0x0d, 0x01, 0x01, 0x01],
          riskLevel: 'critical',
          quantumThreat: 'Shor (Asymmetric Break)',
          recommendedPqc: 'ML-KEM-768 (cifratura) / ML-DSA-65 (certificati PQC)',
          rationale: 'Chiave pubblica RSA rilevata nei byte DER ASN.1 del certificato.',
        },
        {
          oidName: 'sha1WithRSAEncryption (OID 1.2.840.113549.1.1.5)',
          bytes: [0x2a, 0x86, 0x48, 0x86, 0xf7, 0x0d, 0x01, 0x01, 0x05],
          riskLevel: 'critical',
          quantumThreat: 'Classical Broken',
          recommendedPqc: 'Sostituisci subito con certificato firmato ML-DSA-65 (o almeno SHA-256 temporaneo)',
          rationale: 'Firma certificato con SHA-1 + RSA: doppia vulnerabilità classica e quantistica.',
        },
        {
          oidName: 'sha256WithRSAEncryption (OID 1.2.840.113549.1.1.11)',
          bytes: [0x2a, 0x86, 0x48, 0x86, 0xf7, 0x0d, 0x01, 0x01, 0x0b],
          riskLevel: 'high',
          quantumThreat: 'Shor (Asymmetric Break)',
          recommendedPqc: 'Pianifica migrazione CA a ML-DSA-65 (FIPS 204)',
          rationale: 'Certificato X.509 firmato con RSA-SHA256 esposto a falsificazione con computer quantistici.',
        },
        {
          oidName: 'EC Public Key / ECDSA (OID 1.2.840.10045.2.1)',
          bytes: [0x2a, 0x86, 0x48, 0xce, 0x3d, 0x02, 0x01],
          riskLevel: 'high',
          quantumThreat: 'Shor (Asymmetric Break)',
          recommendedPqc: 'ML-DSA-65 (FIPS 204) / Ibrido X25519 + ML-KEM-768',
          rationale: 'Chiave pubblica ECC rilevata nella struttura SPKI DER del certificato.',
        },
        {
          oidName: 'Ed25519 (OID 1.3.101.112)',
          bytes: [0x2b, 0x65, 0x70],
          riskLevel: 'high',
          quantumThreat: 'Shor (Asymmetric Break)',
          recommendedPqc: 'ML-DSA-65 (NIST FIPS 204)',
          rationale: 'Ed25519 offre alta sicurezza classica ma resta vulnerabile all’algoritmo di Shor.',
        },
        {
          oidName: 'X25519 (OID 1.3.101.110)',
          bytes: [0x2b, 0x65, 0x6e],
          riskLevel: 'medium',
          quantumThreat: 'Shor (Asymmetric Break)',
          recommendedPqc: 'Modalità Ibrida X25519 + ML-KEM-768',
          rationale: 'X25519 classico singolo va accoppiato con ML-KEM-768 in modalità ibrida.',
        },
      ];

      for (const check of oidChecks) {
        if (containsByteSubsequence(derBytes, check.bytes)) {
          const hndl = resolveHndlRisk(check.riskLevel, check.quantumThreat);
          findings.push({
            id: nextId(),
            fileName,
            lineNumber,
            category: 'certificate',
            detectedAlgorithm: check.oidName,
            riskLevel: check.riskLevel,
            quantumThreat: check.quantumThreat,
            ...hndl,
            recommendedPqc: check.recommendedPqc,
            rationale: check.rationale,
            snippet: `ASN.1 DER [${label}] (${derBytes.length} bytes)`,
          });
        }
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

            const hndl = resolveHndlRisk(rule.riskLevel, rule.quantumThreat);
            findings.push({
              id: nextId(),
              fileName: cleanName,
              lineNumber: idx + 1,
              category: rule.category,
              detectedAlgorithm: rule.detectedAlgorithm,
              riskLevel: rule.riskLevel,
              quantumThreat: rule.quantumThreat,
              ...hndl,
              recommendedPqc: rule.recommendedPqc,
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

  const criticalCount = findings.filter((f) => f.riskLevel === 'critical').length;
  const highCount = findings.filter((f) => f.riskLevel === 'high').length;
  const mediumCount = findings.filter((f) => f.riskLevel === 'medium').length;
  const safeCount = findings.filter((f) => f.riskLevel === 'safe').length;
  const hndlExposedCount = findings.filter((f) => f.hndlRiskLevel === 'critical').length;
  const totalAssets = findings.length;
  const pqcReadinessPercent =
    totalAssets === 0 ? 100 : Math.round((safeCount / totalAssets) * 100);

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
    },
  };
}

export function toCycloneDxCbomJson(report: CbomScanReport): string {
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
    components: report.findings.map((f) => ({
      type: 'cryptographic-asset',
      'bom-ref': f.id,
      name: f.detectedAlgorithm,
      description: f.rationale,
      cryptoProperties: {
        assetType: f.category === 'certificate' ? 'certificate' : 'algorithm',
        algorithmProperties: {
          primitive: f.category,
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
    })),
  };
  return JSON.stringify(cycloneDx, null, 2);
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
              '@noble/post-quantum': '^0.7.1',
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
];
