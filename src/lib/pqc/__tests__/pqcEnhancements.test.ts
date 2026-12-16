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
