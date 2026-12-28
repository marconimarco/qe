import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CBOM_SAMPLE_PRESETS,
  scanCbomFiles,
  toCycloneDxCbomJson,
} from '../cbomAnalyzer';
import {
  buildHadamardQrngCinecaSnippet,
  buildHadamardQrngOpenQasm,
  buildPqcPkiCertificatePem,
  extractQpuSeedFromCounts,
  parseQpuMeasurementCounts,
} from '../qpuEntropySeed';
import { clientGenerateMlKem768Keypair } from '../clientPqcFallback';

test('CBOM Scanner flags HNDL exposure on legacy/TLS/vendor_ma presets and CycloneDX export', () => {
  const tlsPreset = CBOM_SAMPLE_PRESETS.find((p) => p.id === 'tls_pem');
  assert.ok(tlsPreset, 'tls_pem preset must exist');
  const tlsReport = scanCbomFiles(tlsPreset.files);

  assert.ok(tlsReport.summary.hndlExposedCount >= 1);
  assert.ok(
    tlsReport.findings.some(
      (f) =>
        f.hndlRiskLevel === 'critical' &&
        f.hndlRiskLabel.includes('Dati a lunga vita esposti a decifratura futura')
    )
  );

  const vendorPreset = CBOM_SAMPLE_PRESETS.find((p) => p.id === 'vendor_ma');
  assert.ok(vendorPreset, 'vendor_ma preset must exist');
  const vendorReport = scanCbomFiles(vendorPreset.files);
  assert.ok(vendorReport.summary.hndlExposedCount >= 2);

  const cyclone = JSON.parse(toCycloneDxCbomJson(vendorReport));
  assert.equal(cyclone.bomFormat, 'CycloneDX');
  assert.equal(cyclone.specVersion, '1.7');
  const props = cyclone.metadata?.properties ?? [];
  assert.ok(
    props.some((p: { name: string }) => p.name === 'cbom:hndlExposedCount'),
    'CycloneDX metadata must include cbom:hndlExposedCount'
  );
  assert.ok(
    cyclone.components?.some((c: { properties?: Array<{ name: string }> }) =>
      c.properties?.some((p) => p.name === 'pqc:hndlRiskLevel')
    ),
    'CycloneDX components must include pqc:hndlRiskLevel'
  );

  // Verify 1.6 compatibility export remains intact
  const cyclone16 = JSON.parse(toCycloneDxCbomJson(vendorReport, '1.6'));
  assert.equal(cyclone16.bomFormat, 'CycloneDX');
  assert.equal(cyclone16.specVersion, '1.6');
});

test('CycloneDX 1.7 export emits canonical algorithmProperties without deprecated curve', () => {
  const sampleReport = scanCbomFiles([
    {
      name: 'audit_sample.ts',
      content: [
        'export const legacyAsym = "RSA-2048";',
        'export const legacySig = "ECDSA P-256";',
        'export const pqcKem = "ML-KEM-768";',
        'export const pqcSig = "ML-DSA-65";',
        'export const symSafe = "AES-256-GCM";',
        'export const symWeak = "AES-128";',
        'export const hashWeak = "SHA-1";',
      ].join('\n'),
    },
  ]);

  const cdx17 = JSON.parse(toCycloneDxCbomJson(sampleReport, '1.7'));
  assert.equal(cdx17.bomFormat, 'CycloneDX');
  assert.equal(cdx17.specVersion, '1.7');

  const byName = new Map<string, any>(cdx17.components.map((c: any) => [c.name, c]));

  // Never emit deprecated `curve` field in 1.7
  for (const comp of cdx17.components) {
    assert.equal(comp.type, 'cryptographic-asset');
    assert.equal(comp.cryptoProperties?.algorithmProperties?.curve, undefined);
  }

  const mlKem = byName.get('ML-KEM-768');
  assert.equal(mlKem.cryptoProperties.algorithmProperties.algorithmFamily, 'ML-KEM');
  assert.equal(mlKem.cryptoProperties.algorithmProperties.primitive, 'kem');
  assert.equal(mlKem.cryptoProperties.algorithmProperties.parameterSetIdentifier, '768');
  assert.equal(mlKem.cryptoProperties.algorithmProperties.nistQuantumSecurityLevel, 3);

  const mlDsa = byName.get('ML-DSA-65');
  assert.equal(mlDsa.cryptoProperties.algorithmProperties.algorithmFamily, 'ML-DSA');
  assert.equal(mlDsa.cryptoProperties.algorithmProperties.primitive, 'signature');
  assert.equal(mlDsa.cryptoProperties.algorithmProperties.parameterSetIdentifier, '65');
  assert.equal(mlDsa.cryptoProperties.algorithmProperties.nistQuantumSecurityLevel, 3);

  const ecdsa = byName.get('ECDSA P-256');
  assert.equal(ecdsa.cryptoProperties.algorithmProperties.algorithmFamily, 'ECDSA');
  assert.equal(ecdsa.cryptoProperties.algorithmProperties.primitive, 'signature');
  assert.equal(ecdsa.cryptoProperties.algorithmProperties.ellipticCurve, 'nist/P-256');
  assert.equal(ecdsa.cryptoProperties.algorithmProperties.nistQuantumSecurityLevel, 0);

  const rsa = byName.get('RSA-2048');
  assert.equal(rsa.cryptoProperties.algorithmProperties.nistQuantumSecurityLevel, 0);
  assert.equal(rsa.cryptoProperties.algorithmProperties.classicalSecurityLevel, 112);
  assert.ok(
    rsa.properties.some((p: { name: string; value: string }) => p.name === 'pqc:shorVulnerable' && p.value === 'true')
  );

  const aes256 = byName.get('AES-256-GCM');
  assert.equal(aes256.cryptoProperties.algorithmProperties.algorithmFamily, 'AES');
  assert.equal(aes256.cryptoProperties.algorithmProperties.primitive, 'ae');
  assert.equal(aes256.cryptoProperties.algorithmProperties.mode, 'gcm');
  assert.equal(aes256.cryptoProperties.algorithmProperties.parameterSetIdentifier, '256');

  const aes128 = byName.get('AES-128');
  assert.equal(aes128.cryptoProperties.algorithmProperties.algorithmFamily, 'AES');
  assert.equal(aes128.cryptoProperties.algorithmProperties.parameterSetIdentifier, '128');
  assert.ok(
    aes128.properties.some((p: { name: string; value: string }) => p.name === 'pqc:groverImpacted' && p.value === 'true')
  );

  const sha1 = byName.get('SHA-1');
  assert.equal(sha1.cryptoProperties.algorithmProperties.algorithmFamily, 'SHA-1');
  assert.equal(sha1.cryptoProperties.algorithmProperties.primitive, 'hash');
});

test('QPU entropy seed extraction & PKI PEM bundle export work end-to-end', async () => {
  const parsed = parseQpuMeasurementCounts('{"counts": {"01011010": 512, "10100101": 512}}');
  assert.equal(parsed['01011010'], 512);
  assert.equal(parsed['10100101'], 512);

  const seed = await extractQpuSeedFromCounts(parsed, 'IBM QPU (ibm_brisbane)');
  assert.match(seed.seedHex, /^[0-9a-f]{128}$/);
  assert.equal(seed.totalShots, 1024);
  assert.equal(seed.uniqueStates, 2);
  assert.ok(seed.vonNeumannBits > 0);

  const qasm = buildHadamardQrngOpenQasm(8);
  assert.ok(qasm.includes('OPENQASM 2.0;') && qasm.includes('h q[7];'));
  const cineca = buildHadamardQrngCinecaSnippet(8);
  assert.ok(cineca.includes('QuantumCircuit(8, 8)'));

  const kp = await clientGenerateMlKem768Keypair({
    entropySource: 'hybrid_nist',
    cryptoMode: 'hybrid_x25519_mlkem768',
    clientEntropyHex: seed.seedHex,
  });
  assert.equal(kp.verifiedRoundTrip, true);

  const cert = await buildPqcPkiCertificatePem({
    publicKeyHex: kp.publicKey,
    algorithm: kp.algorithm,
    scheme: kp.scheme,
    cryptoMode: kp.cryptoMode,
    subjectCn: 'test-pqc.cineca.local',
    entropySource: seed.providerLabel,
  });
  assert.ok(cert.pemContent.includes('-----BEGIN PQC PUBLIC KEY CERTIFICATE-----'));
  assert.ok(cert.pemContent.includes('CN=test-pqc.cineca.local'));
  assert.ok(!cert.pemContent.includes(kp.privateKey));
  assert.match(cert.fingerprintSha256, /^([0-9A-F]{2}:){31}[0-9A-F]{2}$/);
});

test('SLH-DSA-SHAKE-128s keygen, sign, verify, and tamper detection work in-browser', async () => {
  const { generatePqcSignatureKeypair, signWithPqcAlgorithm, verifyWithPqcAlgorithm } =
    await import('../pqcSignatureSuite');
  const kp = generatePqcSignatureKeypair('slh_dsa_shake_128s');
  assert.equal(kp.algorithm, 'SLH-DSA-SHAKE-128s');
  assert.equal(kp.publicKeyBytes, 32);
  assert.equal(kp.secretKeyBytes, 64);

  const message = 'Quantum Engine FIPS 205 verification test';
  const signed = await signWithPqcAlgorithm({
    algorithmId: 'slh_dsa_shake_128s',
    message,
    secretKeyHex: kp.secretKeyHex,
  });
  assert.equal(signed.signatureBytes, 7856);
  assert.match(signed.messageDigestSha256Hex, /^[0-9a-f]{64}$/);

  const validCheck = await verifyWithPqcAlgorithm({
    algorithmId: 'slh_dsa_shake_128s',
    message,
    signatureHex: signed.signatureHex,
    publicKeyHex: kp.publicKeyHex,
  });
  assert.equal(validCheck.valid, true);

  const tamperedCheck = await verifyWithPqcAlgorithm({
    algorithmId: 'slh_dsa_shake_128s',
    message: `${message}!`,
    signatureHex: signed.signatureHex,
    publicKeyHex: kp.publicKeyHex,
  });
  assert.equal(tamperedCheck.valid, false);
});

test('CBOM Scanner detects SLH-DSA as Quantum-Safe and exports canonical CycloneDX 1.6 and 1.7', () => {
  const report = scanCbomFiles([
    {
      name: 'pqc_signatures.ts',
      content: [
        'export const sig128 = "SLH-DSA-SHAKE-128s";',
        'export const sig192 = "SLH-DSA-SHAKE-192s";',
        'export const mlDsa = "ML-DSA-65";',
      ].join('\n'),
    },
  ]);

  assert.equal(report.summary.criticalCount, 0);
  assert.equal(report.summary.highCount, 0);
  assert.equal(report.summary.pqcReadinessPercent, 100);
  const slhFindings = report.findings.filter((f) => f.detectedAlgorithm.includes('SLH-DSA'));
  assert.ok(slhFindings.length >= 2, 'Should detect both SLH-DSA variants');
  for (const f of slhFindings) {
    assert.equal(f.riskLevel, 'safe');
    assert.equal(f.quantumThreat, 'Quantum-Safe');
  }

  for (const spec of ['1.6', '1.7'] as const) {
    const bom = JSON.parse(toCycloneDxCbomJson(report, spec));
    assert.equal(bom.specVersion, spec);
    const byName = new Map<string, any>(bom.components.map((c: any) => [c.name, c]));

    const s128 = byName.get('SLH-DSA-SHAKE-128s');
    assert.ok(s128, `SLH-DSA-SHAKE-128s must exist in CycloneDX ${spec}`);
    assert.equal(s128.cryptoProperties.algorithmProperties.algorithmFamily, 'SLH-DSA');
    assert.equal(s128.cryptoProperties.algorithmProperties.parameterSetIdentifier, 'SHAKE-128s');
    assert.equal(s128.cryptoProperties.algorithmProperties.nistQuantumSecurityLevel, 1);

    const s192 = byName.get('SLH-DSA-SHAKE-192s');
    assert.ok(s192, `SLH-DSA-SHAKE-192s must exist in CycloneDX ${spec}`);
    assert.equal(s192.cryptoProperties.algorithmProperties.algorithmFamily, 'SLH-DSA');
    assert.equal(s192.cryptoProperties.algorithmProperties.parameterSetIdentifier, 'SHAKE-192s');
    assert.equal(s192.cryptoProperties.algorithmProperties.nistQuantumSecurityLevel, 3);
  }
});

test('CBOM Scanner detects ML-KEM-1024, ML-DSA-87, secp256k1, HTTPS split, and Chrome 164 CA P-256 warning', () => {
  const report = scanCbomFiles([
    {
      name: 'edge/https_chain.conf',
      content: [
        'ssl_protocols TLSv1.3;',
        'ssl_ecdh_curve X25519MLKEM768;',
        'leaf_cert (CA:FALSE): ECDSA P-256',
        'cert_signature: sha256WithRSAEncryption',
        'Intermediate CA (CA:TRUE): ECDSA P-256',
      ].join('\n'),
    },
    {
      name: 'vpn/dausos_and_btc.ts',
      content: [
        'export const kem = "ML-KEM-1024";',
        'export const sig = "ML-DSA-87";',
        'export const legacyCurve = "secp256k1";',
      ].join('\n'),
    },
  ]);

  // HTTPS breakdown must separate key exchange from certificate signature
  assert.ok(report.httpsBreakdown, 'httpsBreakdown must be present');
  assert.ok(
    report.httpsBreakdown.keyExchange.some((k) => k.hybrid && k.isPostQuantum),
    'Key exchange must show hybrid X25519MLKEM768 as post-quantum'
  );
  assert.ok(
    report.httpsBreakdown.certificateSignatures.some((s) => !s.isPostQuantum),
    'Certificate signature must remain flagged as classical (NOT PQC)'
  );

  // Only CA P-256 triggers Chrome 164 warning; leaf P-256 does NOT
  assert.ok(report.caP256Warnings && report.caP256Warnings.length === 1, 'Expected exactly 1 CA P-256 Chrome 164 warning');
  assert.equal(report.caP256Warnings[0].deadline, '2027-03-15');
  assert.equal(report.caP256Warnings[0].browser, 'Chrome 164');
  assert.equal(report.caP256Warnings[0].caRole, 'intermediate');

  const bom17 = JSON.parse(toCycloneDxCbomJson(report, '1.7'));
  const byName = new Map<string, any>(bom17.components.map((c: any) => [c.name, c]));

  const kem1024 = byName.get('ML-KEM-1024');
  assert.ok(kem1024, 'ML-KEM-1024 must be exported');
  assert.equal(kem1024.cryptoProperties.algorithmProperties.algorithmFamily, 'ML-KEM');
  assert.equal(kem1024.cryptoProperties.algorithmProperties.parameterSetIdentifier, '1024');
  assert.equal(kem1024.cryptoProperties.algorithmProperties.nistQuantumSecurityLevel, 5);

  const dsa87 = byName.get('ML-DSA-87');
  assert.ok(dsa87, 'ML-DSA-87 must be exported');
  assert.equal(dsa87.cryptoProperties.algorithmProperties.algorithmFamily, 'ML-DSA');
  assert.equal(dsa87.cryptoProperties.algorithmProperties.parameterSetIdentifier, '87');
  assert.equal(dsa87.cryptoProperties.algorithmProperties.nistQuantumSecurityLevel, 5);

  const secp = byName.get('ECDSA secp256k1');
  assert.ok(secp, 'ECDSA secp256k1 must be exported');
  assert.equal(secp.cryptoProperties.algorithmProperties.ellipticCurve, 'secg/secp256k1');
  assert.equal(secp.cryptoProperties.algorithmProperties.nistQuantumSecurityLevel, 0);
  assert.ok(
    secp.properties.some((p: { name: string; value: string }) => p.name === 'pqc:shorVulnerable' && p.value === 'true')
  );
  assert.ok(
    secp.properties.some((p: { name: string; value: string }) => p.name === 'pqc:exposedPublicKeyWarning' && p.value === 'true')
  );
});

test('CBOM Scanner flags P-256, standalone X25519, Ed25519 as high curve replacement priority and includes Windows/browser dates', () => {
  const report = scanCbomFiles([
    {
      name: 'edge/curves.conf',
      content: [
        'ssl_ecdh_curve X25519MLKEM768;',
        'ssh_kex: X25519',
        'ssh_hostkey: Ed25519',
        'Intermediate CA (CA:TRUE): ECDSA P-256',
      ].join('\n'),
    },
  ]);

  const hybrid = report.findings.find((f) => f.detectedAlgorithm.includes('Ibrido X25519 + ML-KEM-768'));
  assert.ok(hybrid, 'Hybrid X25519MLKEM768 finding must exist');
  assert.ok(!hybrid.curve256Priority, 'Hybrid X25519MLKEM768 must NOT trigger curve256Priority');

  const x25519 = report.findings.find((f) => f.snippet.includes('ssh_kex: X25519'));
  assert.ok(x25519, 'Standalone X25519 finding must exist');
  assert.equal(x25519.curve256Priority, true);
  assert.ok(x25519.bridgeRecommendation?.includes('P-384 / RSA-3072'));

  const ed25519 = report.findings.find((f) => f.snippet.includes('ssh_hostkey: Ed25519'));
  assert.ok(ed25519, 'Ed25519 finding must exist');
  assert.equal(ed25519.curve256Priority, true);
  assert.ok(ed25519.bridgeRecommendation?.includes('P-384 / RSA-3072'));

  const p256 = report.findings.find((f) => f.snippet.includes('ECDSA P-256'));
  assert.ok(p256, 'ECDSA P-256 finding must exist');
  assert.equal(p256.curve256Priority, true);
  assert.ok(p256.bridgeRecommendation?.includes('P-384 / RSA-3072'));

  assert.ok((report.summary.curve256FindingsCount ?? 0) >= 3);
  assert.ok(report.caP256Warnings && report.caP256Warnings.length === 1);
  assert.ok(report.caP256Warnings[0].message.includes('23 febbraio 2027'));
  assert.ok(report.caP256Warnings[0].message.includes('15 marzo 2027'));
});

