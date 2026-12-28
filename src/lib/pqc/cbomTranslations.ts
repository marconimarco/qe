import { ClassicalLang, resolveClassicalLang } from '../classicalExecutionTranslations';

export interface CbomLocalePack {
  titleMain: string;
  headerBadge: (version: '1.6' | '1.7') => string;
  subtitle: string;
  exportFormatLabel: string;
  exportFormat17Label: string;
  exportFormat17Badge: string;
  exportFormat16Label: string;
  exportFormat16Badge: string;
  exportFormatNote17: string;
  exportFormatNote16: string;
  exportBtn: (version: '1.6' | '1.7') => string;
  clearBtn: string;
  tabUpload: string;
  tabPaste: string;
  localRamBadge: string;
  dropTitle: string;
  dropSubtitle: string;
  virtualFileNameLabel: string;
  virtualFileNamePlaceholder: string;
  startScanBtn: string;
  pastePlaceholder: string;
  fileTooLargeErr: (fileName: string) => string;
  analyzedFilesLabel: (count: number) => string;
  presetsTitle: string;
  emptyTitle: string;
  emptyDesc: string;
  emptyLoadBtn: string;
  emptyPresetBtn: string;
  kpiAssetsLabel: string;
  kpiAssetsSub: (files: number) => string;
  kpiCriticalLabel: string;
  kpiCriticalSub: (hndlCount: number) => string;
  kpiMigrateLabel: string;
  kpiMigrateSub: string;
  kpiSafeLabel: string;
  kpiSafeSub: (pct: number) => string;
  filterAll: (n: number) => string;
  filterCritical: (n: number) => string;
  filterHighMed: (n: number) => string;
  filterSafe: (n: number) => string;
  searchPlaceholder: string;
  noFindingsEmpty: string;
  noFindingsFiltered: string;
  thRisk: string;
  thFileLine: string;
  thAlgorithm: string;
  thAction: string;
  linePrefix: (line: number) => string;
  riskCritical: string;
  riskHigh: string;
  riskMedium: string;
  riskSafe: string;
  // Shared Cyber Quantum Hub text references for CycloneDX version
  hubCbomTechScope: string;
  hubCbomDeliverable: string;
  // HTTPS Key Exchange vs Certificate Signature & Chrome 164 CA P-256 Warning
  httpsSplitTitle: string;
  httpsSplitDisclaimer: string;
  httpsKexHeading: string;
  httpsCertSigHeading: string;
  httpsPqcTag: string;
  httpsClassicalTag: string;
  httpsHybridTag: string;
  chrome164Title: string;
  chrome164Body: string;
  chrome164Badge: string;
  curve256Title: string;
  curve256Body: string;
  curve256Badge: string;
  curve256BridgePrefix: string;
  tlsRoleKex: string;
  tlsRoleCertSig: string;
  tlsRoleCaChain: string;
}

const IT: CbomLocalePack = {
  titleMain: 'Scanner & Inventario',
  headerBadge: (v) => `CycloneDX ${v} · Offline Browser`,
  subtitle:
    'Analizza in locale package.json, certificati PEM/X.509 o pacchetti fornitori / M&A per stimare il rischio HNDL e pianificare la migrazione NIST PQC. Nessun file viene memorizzato o inviato a server esterni.',
  exportFormatLabel: 'Formato Export CBOM',
  exportFormat17Label: 'CycloneDX 1.7',
  exportFormat17Badge: 'Consigliato',
  exportFormat16Label: 'CycloneDX 1.6',
  exportFormat16Badge: 'Compatibilità',
  exportFormatNote17:
    'CycloneDX 1.7 (ottobre 2025) è la versione corrente dello standard, consigliata per audit e controlli di conformità (usa algorithmFamily, ellipticCurve e relatedCryptographicAssets). Export 1.6 disponibile per compatibilità.',
  exportFormatNote16:
    'Modalità compatibilità CycloneDX 1.6 per tool legacy. Per audit e nuovi controlli di conformità si consiglia CycloneDX 1.7 (versione corrente, ottobre 2025).',
  exportBtn: (v) => `Esporta CBOM ${v} JSON`,
  clearBtn: 'Azzera',
  tabUpload: 'Carica File Progetto',
  tabPaste: 'Incolla Codice / PEM',
  localRamBadge: 'Scansione 100% locale in RAM (Zero-Upload)',
  dropTitle: 'Trascina qui o seleziona uno o più file del progetto',
  dropSubtitle: 'Supporta: package.json · .pem / .crt / .csr · .ts / .js / .py / .java / .go · .conf / .yaml',
  virtualFileNameLabel: 'Nome File Virtuale',
  virtualFileNamePlaceholder: 'es. package.json o cert.pem',
  startScanBtn: 'Avvia Scansione CBOM',
  pastePlaceholder:
    'Incolla qui il contenuto di package.json, un certificato PEM (-----BEGIN CERTIFICATE-----), oppure un file sorgente con chiamate RSA/ECDSA/AES...',
  fileTooLargeErr: (name) => `Il file "${name}" supera il limite locale di 5 MB.`,
  analyzedFilesLabel: (n) => `File analizzati (${n}):`,
  presetsTitle: 'Progetti di Prova Rapidi',
  emptyTitle: 'Nessun inventario CBOM generato',
  emptyDesc:
    'Carica un file di progetto o usa uno dei progetti di prova rapidi per identificare algoritmi vulnerabili ai computer quantistici e generare il piano di migrazione NIST PQC.',
  emptyLoadBtn: 'Carica File Progetto',
  emptyPresetBtn: 'Prova Esempio Legacy',
  kpiAssetsLabel: 'Asset Rilevati',
  kpiAssetsSub: (files) => `su ${files} file`,
  kpiCriticalLabel: 'Critici (RSA / MD5 / SHA-1)',
  kpiCriticalSub: (n) => `Sostituzione immediata · ${n} esposti HNDL`,
  kpiMigrateLabel: 'Da Migrare (Alto / Medio)',
  kpiMigrateSub: 'Transizione PQC ibrida',
  kpiSafeLabel: 'Quantum-Safe Verificati',
  kpiSafeSub: (pct) => `Readiness asset: ${pct}%`,
  filterAll: (n) => `Tutti (${n})`,
  filterCritical: (n) => `Critici (${n})`,
  filterHighMed: (n) => `Alto/Medio (${n})`,
  filterSafe: (n) => `Quantum-Safe (${n})`,
  searchPlaceholder: 'Filtra per algoritmo o file...',
  noFindingsEmpty: 'Nessuna primitiva crittografica legacy rilevata nei file caricati.',
  noFindingsFiltered: 'Nessun risultato corrisponde ai filtri attuali.',
  thRisk: 'Rischio',
  thFileLine: 'File / Riga',
  thAlgorithm: 'Algoritmo Rilevato',
  thAction: 'Azione Post-Quantum Raccomandata',
  linePrefix: (line) => `Riga ${line}`,
  riskCritical: 'CRITICO',
  riskHigh: 'ALTO',
  riskMedium: 'MEDIO',
  riskSafe: 'SICURO',
  hubCbomTechScope:
    'Scansione offline Zero-Upload con esportazione CycloneDX 1.7 (export 1.6 disponibile per compatibilità) e stima esposizione Shor/Grover.',
  hubCbomDeliverable: 'Export JSON CycloneDX 1.7 (1.6 per compatibilità)',
  httpsSplitTitle: 'Analisi HTTPS: Scambio Chiavi vs Firma Certificato',
  httpsSplitDisclaimer:
    'Lo scambio chiavi ibrido X25519MLKEM768 protegge la sessione da HNDL, ma NON rende post-quantistica la firma ECDSA o RSA del certificato. I due componenti vanno verificati e migrati separatamente.',
  httpsKexHeading: 'Scambio Chiavi (Key Exchange)',
  httpsCertSigHeading: 'Firma Certificato / Catena CA',
  httpsPqcTag: 'Post-Quantum',
  httpsClassicalTag: 'Classico (Shor)',
  httpsHybridTag: 'Ibrido',
  chrome164Title: 'Avviso Operativo CA ECDSA P-256: Windows 23 feb 2027 · Browser 15 mar 2027',
  chrome164Body:
    'Rischio distinto dalla vulnerabilità quantistica Shor: Windows cessa la fiducia sulle CA ECDSA P-256 dal 23 febbraio 2027; Chrome (164), Edge, Firefox e Apple dal 15 marzo 2027, indipendentemente dalla data di emissione o scadenza del certificato finale. La sola chiave P-256 del sito (leaf) non fa scattare il blocco CA.',
  chrome164Badge: 'CA P-256 · Win 23/02 · Browser 15/03/2027',
  curve256Title: 'Priorità alta sostituzione curve 256 bit (P-256 / X25519 / Ed25519)',
  curve256Body:
    'Segnalazione distinta dalla vulnerabilità Shor classica: secondo BSI e ANSSI (18 dic 2026), dove non si migra subito a PQC conviene usare P-384 o RSA almeno 3.072 bit come ponte, oppure passare direttamente a ML-KEM-768 (scambio chiavi) / ML-DSA-65 (firme).',
  curve256Badge: 'Curva 256-bit · Priorità alta',
  curve256BridgePrefix: 'Ponte / PQC:',
  tlsRoleKex: 'Key Exchange',
  tlsRoleCertSig: 'Firma Certificato',
  tlsRoleCaChain: 'Catena CA',
};

const EN: CbomLocalePack = {
  titleMain: 'Inventory & Scanner',
  headerBadge: (v) => `CycloneDX ${v} · Offline Browser`,
  subtitle:
    'Locally analyze package.json, PEM/X.509 certificates, or vendor/M&A packages to assess HNDL risk and plan NIST PQC migration. No files are stored or sent to external servers.',
  exportFormatLabel: 'CBOM Export Format',
  exportFormat17Label: 'CycloneDX 1.7',
  exportFormat17Badge: 'Recommended',
  exportFormat16Label: 'CycloneDX 1.6',
  exportFormat16Badge: 'Compatibility',
  exportFormatNote17:
    'CycloneDX 1.7 (October 2025) is the current standard version, recommended for audits and compliance checks (uses algorithmFamily, ellipticCurve, and relatedCryptographicAssets). 1.6 export remains available for compatibility.',
  exportFormatNote16:
    'CycloneDX 1.6 compatibility mode for legacy tooling. CycloneDX 1.7 (current version, October 2025) is recommended for audits and compliance checks.',
  exportBtn: (v) => `Export CBOM ${v} JSON`,
  clearBtn: 'Clear',
  tabUpload: 'Upload Project Files',
  tabPaste: 'Paste Code / PEM',
  localRamBadge: '100% local in-RAM scan (Zero-Upload)',
  dropTitle: 'Drag and drop or select one or more project files',
  dropSubtitle: 'Supports: package.json · .pem / .crt / .csr · .ts / .js / .py / .java / .go · .conf / .yaml',
  virtualFileNameLabel: 'Virtual File Name',
  virtualFileNamePlaceholder: 'e.g. package.json or cert.pem',
  startScanBtn: 'Run CBOM Scan',
  pastePlaceholder:
    'Paste package.json content, a PEM certificate (-----BEGIN CERTIFICATE-----), or source code using RSA/ECDSA/AES...',
  fileTooLargeErr: (name) => `File "${name}" exceeds the 5 MB local limit.`,
  analyzedFilesLabel: (n) => `Analyzed files (${n}):`,
  presetsTitle: 'Quick Sample Projects',
  emptyTitle: 'No CBOM inventory generated',
  emptyDesc:
    'Upload a project file or load a quick sample to detect quantum-vulnerable algorithms and build your NIST PQC migration plan.',
  emptyLoadBtn: 'Upload Project Files',
  emptyPresetBtn: 'Try Legacy Sample',
  kpiAssetsLabel: 'Assets Detected',
  kpiAssetsSub: (files) => `across ${files} file(s)`,
  kpiCriticalLabel: 'Critical (RSA / MD5 / SHA-1)',
  kpiCriticalSub: (n) => `Immediate replacement · ${n} HNDL-exposed`,
  kpiMigrateLabel: 'To Migrate (High / Medium)',
  kpiMigrateSub: 'Hybrid PQC transition',
  kpiSafeLabel: 'Verified Quantum-Safe',
  kpiSafeSub: (pct) => `Asset readiness: ${pct}%`,
  filterAll: (n) => `All (${n})`,
  filterCritical: (n) => `Critical (${n})`,
  filterHighMed: (n) => `High/Medium (${n})`,
  filterSafe: (n) => `Quantum-Safe (${n})`,
  searchPlaceholder: 'Filter by algorithm or file...',
  noFindingsEmpty: 'No legacy cryptographic primitives detected in the uploaded files.',
  noFindingsFiltered: 'No findings match the current filters.',
  thRisk: 'Risk',
  thFileLine: 'File / Line',
  thAlgorithm: 'Detected Algorithm',
  thAction: 'Recommended Post-Quantum Action',
  linePrefix: (line) => `Line ${line}`,
  riskCritical: 'CRITICAL',
  riskHigh: 'HIGH',
  riskMedium: 'MEDIUM',
  riskSafe: 'SAFE',
  hubCbomTechScope:
    'Zero-Upload offline scan with CycloneDX 1.7 export (1.6 export available for compatibility) and Shor/Grover exposure estimation.',
  hubCbomDeliverable: 'CycloneDX 1.7 JSON export (1.6 for compatibility)',
  httpsSplitTitle: 'HTTPS Analysis: Key Exchange vs Certificate Signature',
  httpsSplitDisclaimer:
    'Hybrid X25519MLKEM768 key exchange protects session confidentiality from HNDL, but does NOT make an ECDSA or RSA certificate signature post-quantum. Both components are reported and must be migrated separately.',
  httpsKexHeading: 'Key Exchange',
  httpsCertSigHeading: 'Certificate Signature / CA Chain',
  httpsPqcTag: 'Post-Quantum',
  httpsClassicalTag: 'Classical (Shor)',
  httpsHybridTag: 'Hybrid',
  chrome164Title: 'CA ECDSA P-256 Trust Warning: Windows Feb 23, 2027 · Browsers Mar 15, 2027',
  chrome164Body:
    'Separate from classical Shor quantum risk: Windows distrusts ECDSA P-256 CAs from Feb 23, 2027; Chrome (164), Edge, Firefox, and Apple from Mar 15, 2027, regardless of end-entity issuance or expiry. A site leaf P-256 key alone does not trigger this CA block.',
  chrome164Badge: 'CA P-256 · Win Feb 23 · Browsers Mar 15, 2027',
  curve256Title: 'High replacement priority: 256-bit curves (P-256 / X25519 / Ed25519)',
  curve256Body:
    'Distinct from classical Shor vulnerability: per BSI and ANSSI (Dec 18, 2026), where immediate PQC migration is not feasible, use P-384 or RSA ≥ 3,072 bit as a bridge, or migrate directly to ML-KEM-768 (key exchange) / ML-DSA-65 (signatures).',
  curve256Badge: '256-bit curve · High priority',
  curve256BridgePrefix: 'Bridge / PQC:',
  tlsRoleKex: 'Key Exchange',
  tlsRoleCertSig: 'Cert Signature',
  tlsRoleCaChain: 'CA Chain',
};

const ZH: CbomLocalePack = {
  titleMain: '扫描器与清单',
  headerBadge: (v) => `CycloneDX ${v} · 浏览器离线`,
  subtitle:
    '在本地分析 package.json、PEM/X.509 证书或供应商/并购包，评估 HNDL 风险并规划 NIST PQC 迁移。文件不会被存储或发送至外部服务器。',
  exportFormatLabel: 'CBOM 导出格式',
  exportFormat17Label: 'CycloneDX 1.7',
  exportFormat17Badge: '推荐',
  exportFormat16Label: 'CycloneDX 1.6',
  exportFormat16Badge: '兼容性',
  exportFormatNote17:
    'CycloneDX 1.7（2025 年 10 月）为当前标准版本，建议用于审计与合规检查（支持 algorithmFamily、ellipticCurve 与 relatedCryptographicAssets）。同时保留 1.6 导出以兼容旧工具。',
  exportFormatNote16:
    'CycloneDX 1.6 兼容模式（适用于旧工具）。审计与合规检查建议使用当前标准 CycloneDX 1.7（2025 年 10 月）。',
  exportBtn: (v) => `导出 CBOM ${v} JSON`,
  clearBtn: '清空',
  tabUpload: '上传项目文件',
  tabPaste: '粘贴代码 / PEM',
  localRamBadge: '100% 本地内存扫描（零上传）',
  dropTitle: '拖拽或选择一个或多个项目文件',
  dropSubtitle: '支持：package.json · .pem / .crt / .csr · .ts / .js / .py / .java / .go · .conf / .yaml',
  virtualFileNameLabel: '虚拟文件名',
  virtualFileNamePlaceholder: '例如 package.json 或 cert.pem',
  startScanBtn: '开始 CBOM 扫描',
  pastePlaceholder: '在此粘贴 package.json、PEM 证书或包含 RSA/ECDSA/AES 的源代码...',
  fileTooLargeErr: (name) => `文件 "${name}" 超过本地 5 MB 限制。`,
  analyzedFilesLabel: (n) => `已分析文件（${n}）：`,
  presetsTitle: '快速示例项目',
  emptyTitle: '尚未生成 CBOM 清单',
  emptyDesc: '上传项目文件或加载示例项目，以检测量子脆弱算法并生成 NIST PQC 迁移计划。',
  emptyLoadBtn: '上传项目文件',
  emptyPresetBtn: '试用传统示例',
  kpiAssetsLabel: '检测到资产',
  kpiAssetsSub: (files) => `共 ${files} 个文件`,
  kpiCriticalLabel: '严重 (RSA / MD5 / SHA-1)',
  kpiCriticalSub: (n) => `需立即替换 · ${n} 项暴露于 HNDL`,
  kpiMigrateLabel: '待迁移 (高 / 中)',
  kpiMigrateSub: '混合 PQC 过渡',
  kpiSafeLabel: '已验证抗量子安全',
  kpiSafeSub: (pct) => `资产就绪率：${pct}%`,
  filterAll: (n) => `全部 (${n})`,
  filterCritical: (n) => `严重 (${n})`,
  filterHighMed: (n) => `高/中 (${n})`,
  filterSafe: (n) => `抗量子 (${n})`,
  searchPlaceholder: '按算法或文件筛选...',
  noFindingsEmpty: '未在上传文件中检测到传统加密原语。',
  noFindingsFiltered: '没有符合当前筛选条件的结果。',
  thRisk: '风险',
  thFileLine: '文件 / 行号',
  thAlgorithm: '检测到的算法',
  thAction: '推荐后量子措施',
  linePrefix: (line) => `第 ${line} 行`,
  riskCritical: '严重',
  riskHigh: '高',
  riskMedium: '中',
  riskSafe: '安全',
  hubCbomTechScope: '零上传离线扫描，支持 CycloneDX 1.7 导出（保留 1.6 兼容导出）与 Shor/Grover 风险评估。',
  hubCbomDeliverable: 'CycloneDX 1.7 JSON 导出（含 1.6 兼容）',
  httpsSplitTitle: 'HTTPS 分析：密钥交换与证书签名分离',
  httpsSplitDisclaimer:
    '混合密钥交换 X25519MLKEM768 可抵御 HNDL，但不会使 ECDSA 或 RSA 证书签名变为后量子安全。两者必须分别报告与迁移。',
  httpsKexHeading: '密钥交换（Key Exchange）',
  httpsCertSigHeading: '证书签名 / CA 链',
  httpsPqcTag: '抗量子',
  httpsClassicalTag: '传统 (Shor)',
  httpsHybridTag: '混合',
  chrome164Title: 'CA ECDSA P-256 信任警告：Windows 2027-02-23 · 浏览器 2027-03-15',
  chrome164Body:
    '独立于经典 Shor 量子风险：Windows 自 2027 年 2 月 23 日起停止信任 ECDSA P-256 CA；Chrome (164)、Edge、Firefox 与 Apple 自 2027 年 3 月 15 日起停止信任。仅站点叶证书（leaf）P-256 不触发该拦截。',
  chrome164Badge: 'CA P-256 · Win 02-23 · 浏览器 03-15',
  curve256Title: '256 位曲线高优先级替换（P-256 / X25519 / Ed25519）',
  curve256Body:
    '独立于经典 Shor 脆弱性：据 BSI 与 ANSSI（2026-12-18）建议，无法立即迁至 PQC 时可使用 P-384 或 RSA ≥ 3,072 位过渡，或直接迁至 ML-KEM-768 / ML-DSA-65。',
  curve256Badge: '256 位曲线 · 高优先',
  curve256BridgePrefix: '过渡 / PQC：',
  tlsRoleKex: '密钥交换',
  tlsRoleCertSig: '证书签名',
  tlsRoleCaChain: 'CA 链',
};

const JA: CbomLocalePack = {
  titleMain: 'スキャナー＆インベントリ',
  headerBadge: (v) => `CycloneDX ${v} · オフラインブラウザ`,
  subtitle:
    'package.json、PEM/X.509 証明書、ベンダー/M&A パッケージをローカル解析し、HNDL リスク評価と NIST PQC 移行計画を作成します。ファイルは保存・外部送信されません。',
  exportFormatLabel: 'CBOM エクスポート形式',
  exportFormat17Label: 'CycloneDX 1.7',
  exportFormat17Badge: '推奨',
  exportFormat16Label: 'CycloneDX 1.6',
  exportFormat16Badge: '互換性',
  exportFormatNote17:
    'CycloneDX 1.7（2025年10月）は最新の標準バージョンで、監査・コンプライアンス確認に推奨されます（algorithmFamily、ellipticCurve、relatedCryptographicAssets に対応）。互換性のため 1.6 出力も利用可能です。',
  exportFormatNote16:
    'レガシーツール向けの CycloneDX 1.6 互換モードです。監査およびコンプライアンスには CycloneDX 1.7（2025年10月）を推奨します。',
  exportBtn: (v) => `CBOM ${v} JSON を出力`,
  clearBtn: 'クリア',
  tabUpload: 'プロジェクトファイル読込',
  tabPaste: 'コード / PEM 貼付',
  localRamBadge: '100% ローカル RAM スキャン（ゼロアップロード）',
  dropTitle: 'プロジェクトファイルをドラッグ＆ドロップまたは選択',
  dropSubtitle: '対応: package.json · .pem / .crt / .csr · .ts / .js / .py / .java / .go · .conf / .yaml',
  virtualFileNameLabel: '仮想ファイル名',
  virtualFileNamePlaceholder: '例: package.json または cert.pem',
  startScanBtn: 'CBOM スキャン開始',
  pastePlaceholder: 'package.json、PEM 証明書、または RSA/ECDSA/AES を含むコードを貼り付け...',
  fileTooLargeErr: (name) => `ファイル "${name}" はローカル上限 5 MB を超えています。`,
  analyzedFilesLabel: (n) => `解析済みファイル (${n}):`,
  presetsTitle: 'クイックサンプル',
  emptyTitle: 'CBOM インベントリ未生成',
  emptyDesc: 'ファイルを読み込むかサンプルを選択して量子脆弱アルゴリズムを検出し、NIST PQC 移行計画を作成します。',
  emptyLoadBtn: 'ファイルを読込',
  emptyPresetBtn: 'レガシー例を試す',
  kpiAssetsLabel: '検出アセット',
  kpiAssetsSub: (files) => `${files} ファイル中`,
  kpiCriticalLabel: '重大 (RSA / MD5 / SHA-1)',
  kpiCriticalSub: (n) => `即時置換 · HNDL 露出 ${n} 件`,
  kpiMigrateLabel: '移行対象 (高 / 中)',
  kpiMigrateSub: 'ハイブリッド PQC 移行',
  kpiSafeLabel: '耐量子検証済み',
  kpiSafeSub: (pct) => `準備率: ${pct}%`,
  filterAll: (n) => `すべて (${n})`,
  filterCritical: (n) => `重大 (${n})`,
  filterHighMed: (n) => `高/中 (${n})`,
  filterSafe: (n) => `安全 (${n})`,
  searchPlaceholder: 'アルゴリズムやファイルで検索...',
  noFindingsEmpty: 'アップロードされたファイルにレガシー暗号は検出されませんでした。',
  noFindingsFiltered: '現在のフィルターに一致する結果はありません。',
  thRisk: 'リスク',
  thFileLine: 'ファイル / 行',
  thAlgorithm: '検出アルゴリズム',
  thAction: '推奨 PQC 対応',
  linePrefix: (line) => `行 ${line}`,
  riskCritical: '重大',
  riskHigh: '高',
  riskMedium: '中',
  riskSafe: '安全',
  hubCbomTechScope: 'ゼロアップロードのオフラインスキャン（CycloneDX 1.7 出力・1.6 互換対応）および Shor/Grover 評価。',
  hubCbomDeliverable: 'CycloneDX 1.7 JSON 出力（1.6 互換あり）',
  httpsSplitTitle: 'HTTPS 解析：鍵交換と証明書署名の分離',
  httpsSplitDisclaimer:
    'ハイブリッド鍵交換 X25519MLKEM768 は HNDL 対策になりますが、ECDSA / RSA の証明書署名を耐量子化するものではありません。両方を個別に確認・移行する必要があります。',
  httpsKexHeading: '鍵交換 (Key Exchange)',
  httpsCertSigHeading: '証明書署名 / CA チェーン',
  httpsPqcTag: '耐量子',
  httpsClassicalTag: '従来 (Shor)',
  httpsHybridTag: 'ハイブリッド',
  chrome164Title: 'CA ECDSA P-256 信頼警告：Windows 2027/02/23 · ブラウザ 2027/03/15',
  chrome164Body:
    '古典的Shor量子リスクとは別件：Windowsは2027年2月23日、Chrome (164)・Edge・Firefox・Appleは2027年3月15日よりECDSA P-256 CAを信頼しません。リーフ鍵単体は対象外です。',
  chrome164Badge: 'CA P-256 · Win 02/23 · Browser 03/15',
  curve256Title: '256ビット曲線の高優先置換（P-256 / X25519 / Ed25519）',
  curve256Body:
    '古典的Shor脆弱性とは別分類：BSI・ANSSI（2026/12/18）推奨の暫定橋渡しP-384 / RSA 3,072ビット以上、またはML-KEM-768 / ML-DSA-65への移行を計画してください。',
  curve256Badge: '256ビット曲線 · 高優先',
  curve256BridgePrefix: '橋渡し / PQC:',
  tlsRoleKex: '鍵交換',
  tlsRoleCertSig: '証明書署名',
  tlsRoleCaChain: 'CA チェーン',
};

const KO: CbomLocalePack = {
  titleMain: '스캐너 및 인벤토리',
  headerBadge: (v) => `CycloneDX ${v} · 오프라인 브라우저`,
  subtitle:
    'package.json, PEM/X.509 인증서 또는 공급사/M&A 패키지를 로컬에서 분석하여 HNDL 위험을 평가하고 NIST PQC 전환을 계획합니다. 파일은 저장되거나 외부 서버로 전송되지 않습니다.',
  exportFormatLabel: 'CBOM 내보내기 형식',
  exportFormat17Label: 'CycloneDX 1.7',
  exportFormat17Badge: '권장',
  exportFormat16Label: 'CycloneDX 1.6',
  exportFormat16Badge: '호환성',
  exportFormatNote17:
    'CycloneDX 1.7(2025년 10월)은 현재 표준 버전으로 감사 및 규정 준수 점검에 권장됩니다(algorithmFamily, ellipticCurve, relatedCryptographicAssets 지원). 호환성을 위해 1.6 내보내기도 제공합니다.',
  exportFormatNote16:
    '레거시 도구용 CycloneDX 1.6 호환 모드입니다. 감사 및 규정 준수에는 CycloneDX 1.7(2025년 10월)을 권장합니다.',
  exportBtn: (v) => `CBOM ${v} JSON 내보내기`,
  clearBtn: '초기화',
  tabUpload: '프로젝트 파일 업로드',
  tabPaste: '코드 / PEM 붙여넣기',
  localRamBadge: '100% 로컬 RAM 스캔 (제로 업로드)',
  dropTitle: '프로젝트 파일을 끌어다 놓거나 선택하세요',
  dropSubtitle: '지원: package.json · .pem / .crt / .csr · .ts / .js / .py / .java / .go · .conf / .yaml',
  virtualFileNameLabel: '가상 파일명',
  virtualFileNamePlaceholder: '예: package.json 또는 cert.pem',
  startScanBtn: 'CBOM 스캔 시작',
  pastePlaceholder: 'package.json, PEM 인증서 또는 RSA/ECDSA/AES 소스 코드를 붙여넣으세요...',
  fileTooLargeErr: (name) => `"${name}" 파일이 로컬 5 MB 제한을 초과했습니다.`,
  analyzedFilesLabel: (n) => `분석된 파일 (${n}):`,
  presetsTitle: '빠른 샘플 프로젝트',
  emptyTitle: '생성된 CBOM 인벤토리 없음',
  emptyDesc: '프로젝트 파일을 업로드하거나 샘플을 실행하여 양자 취약 알고리즘을 탐지하고 NIST PQC 마이그레이션 계획을 수립하세요.',
  emptyLoadBtn: '파일 업로드',
  emptyPresetBtn: '레거시 샘플 체험',
  kpiAssetsLabel: '탐지된 자산',
  kpiAssetsSub: (files) => `${files}개 파일`,
  kpiCriticalLabel: '심각 (RSA / MD5 / SHA-1)',
  kpiCriticalSub: (n) => `즉시 교체 · HNDL 노출 ${n}건`,
  kpiMigrateLabel: '전환 대상 (높음 / 중간)',
  kpiMigrateSub: '하이브리드 PQC 전환',
  kpiSafeLabel: '양자 안전 검증됨',
  kpiSafeSub: (pct) => `자산 준비도: ${pct}%`,
  filterAll: (n) => `전체 (${n})`,
  filterCritical: (n) => `심각 (${n})`,
  filterHighMed: (n) => `높음/중간 (${n})`,
  filterSafe: (n) => `안전 (${n})`,
  searchPlaceholder: '알고리즘 또는 파일로 필터링...',
  noFindingsEmpty: '업로드한 파일에서 레거시 암호화 프리미티브가 발견되지 않았습니다.',
  noFindingsFiltered: '현재 필터와 일치하는 결과가 없습니다.',
  thRisk: '위험',
  thFileLine: '파일 / 줄',
  thAlgorithm: '탐지된 알고리즘',
  thAction: '권장 PQC 조치',
  linePrefix: (line) => `${line}행`,
  riskCritical: '심각',
  riskHigh: '높음',
  riskMedium: '중간',
  riskSafe: '안전',
  hubCbomTechScope: '제로 업로드 오프라인 스캔, CycloneDX 1.7 내보내기(1.6 호환 제공) 및 Shor/Grover 위험 평가.',
  hubCbomDeliverable: 'CycloneDX 1.7 JSON 내보내기 (1.6 호환)',
  httpsSplitTitle: 'HTTPS 분석: 키 교환 vs 인증서 서명 분리',
  httpsSplitDisclaimer:
    '하이브리드 X25519MLKEM768 키 교환은 ECDSA/RSA 인증서 서명을 양자 내성으로 만들지 않습니다. 두 요소를 별도로 보고하고 전환해야 합니다.',
  httpsKexHeading: '키 교환 (Key Exchange)',
  httpsCertSigHeading: '인증서 서명 / CA 체인',
  httpsPqcTag: '양자 내성',
  httpsClassicalTag: '기존 (Shor)',
  httpsHybridTag: '하이브리드',
  chrome164Title: 'CA ECDSA P-256 신뢰 경고: Windows 2027-02-23 · 브라우저 2027-03-15',
  chrome164Body:
    '기존 Shor 양자 위험과 별개: Windows는 2027년 2월 23일, Chrome (164)·Edge·Firefox·Apple은 2027년 3월 15일부터 ECDSA P-256 CA 신뢰를 중단합니다. 사이트 리프 키 단독은 대상이 아닙니다.',
  chrome164Badge: 'CA P-256 · Win 02-23 · 브라우저 03-15',
  curve256Title: '256비트 곡선 우선 교체 (P-256 / X25519 / Ed25519)',
  curve256Body:
    '기존 Shor 취약성과 별도 표시: BSI·ANSSI(2026-12-18) 권고에 따라 즉시 PQC 전환이 어렵다면 P-384 / RSA ≥ 3,072비트 가교 또는 ML-KEM-768 / ML-DSA-65로 전환하세요.',
  curve256Badge: '256비트 곡선 · 높음',
  curve256BridgePrefix: '가교 / PQC:',
  tlsRoleKex: '키 교환',
  tlsRoleCertSig: '인증서 서명',
  tlsRoleCaChain: 'CA 체인',
};

const DE: CbomLocalePack = {
  titleMain: 'Scanner & Inventar',
  headerBadge: (v) => `CycloneDX ${v} · Offline-Browser`,
  subtitle:
    'Analysieren Sie package.json, PEM/X.509-Zertifikate oder Lieferanten-/M&A-Pakete lokal, um das HNDL-Risiko zu bewerten und die NIST-PQC-Migration zu planen. Keine Datei wird gespeichert oder an externe Server gesendet.',
  exportFormatLabel: 'CBOM-Exportformat',
  exportFormat17Label: 'CycloneDX 1.7',
  exportFormat17Badge: 'Empfohlen',
  exportFormat16Label: 'CycloneDX 1.6',
  exportFormat16Badge: 'Kompatibilität',
  exportFormatNote17:
    'CycloneDX 1.7 (Oktober 2025) ist die aktuelle Standardversion und wird für Audits und Compliance-Prüfungen empfohlen (mit algorithmFamily, ellipticCurve und relatedCryptographicAssets). Export 1.6 bleibt zur Kompatibilität verfügbar.',
  exportFormatNote16:
    'CycloneDX-1.6-Kompatibilitätsmodus für Legacy-Tools. Für Audits und Compliance wird CycloneDX 1.7 (Oktober 2025) empfohlen.',
  exportBtn: (v) => `CBOM ${v} JSON exportieren`,
  clearBtn: 'Zurücksetzen',
  tabUpload: 'Projektdateien hochladen',
  tabPaste: 'Code / PEM einfügen',
  localRamBadge: '100 % lokaler RAM-Scan (Zero-Upload)',
  dropTitle: 'Eine oder mehrere Projektdateien ablegen oder auswählen',
  dropSubtitle: 'Unterstützt: package.json · .pem / .crt / .csr · .ts / .js / .py / .java / .go · .conf / .yaml',
  virtualFileNameLabel: 'Virtueller Dateiname',
  virtualFileNamePlaceholder: 'z. B. package.json oder cert.pem',
  startScanBtn: 'CBOM-Scan starten',
  pastePlaceholder: 'package.json, PEM-Zertifikat oder Quellcode mit RSA/ECDSA/AES hier einfügen...',
  fileTooLargeErr: (name) => `Die Datei "${name}" überschreitet das lokale Limit von 5 MB.`,
  analyzedFilesLabel: (n) => `Analysierte Dateien (${n}):`,
  presetsTitle: 'Schnelle Beispielprojekte',
  emptyTitle: 'Kein CBOM-Inventar erstellt',
  emptyDesc:
    'Laden Sie eine Projektdatei hoch oder wählen Sie ein Beispielprojekt, um quantenverwundbare Algorithmen zu erkennen und die NIST-PQC-Migration zu planen.',
  emptyLoadBtn: 'Dateien hochladen',
  emptyPresetBtn: 'Legacy-Beispiel testen',
  kpiAssetsLabel: 'Erkannte Assets',
  kpiAssetsSub: (files) => `in ${files} Datei(en)`,
  kpiCriticalLabel: 'Kritisch (RSA / MD5 / SHA-1)',
  kpiCriticalSub: (n) => `Sofort ersetzen · ${n} HNDL-exponiert`,
  kpiMigrateLabel: 'Zu migrieren (Hoch / Mittel)',
  kpiMigrateSub: 'Hybrider PQC-Übergang',
  kpiSafeLabel: 'Quantensicher geprüft',
  kpiSafeSub: (pct) => `Asset-Readiness: ${pct}%`,
  filterAll: (n) => `Alle (${n})`,
  filterCritical: (n) => `Kritisch (${n})`,
  filterHighMed: (n) => `Hoch/Mittel (${n})`,
  filterSafe: (n) => `Quantensicher (${n})`,
  searchPlaceholder: 'Nach Algorithmus oder Datei filtern...',
  noFindingsEmpty: 'Keine veralteten kryptografischen Primitiven erkannt.',
  noFindingsFiltered: 'Keine Ergebnisse entsprechen den aktuellen Filtern.',
  thRisk: 'Risiko',
  thFileLine: 'Datei / Zeile',
  thAlgorithm: 'Erkannter Algorithmus',
  thAction: 'Empfohlene PQC-Maßnahme',
  linePrefix: (line) => `Zeile ${line}`,
  riskCritical: 'KRITISCH',
  riskHigh: 'HOCH',
  riskMedium: 'MITTEL',
  riskSafe: 'SICHER',
  hubCbomTechScope:
    'Zero-Upload-Offline-Scan mit CycloneDX-1.7-Export (1.6 zur Kompatibilität verfügbar) und Shor/Grover-Risikobewertung.',
  hubCbomDeliverable: 'CycloneDX-1.7-JSON-Export (1.6 Kompatibilität)',
  httpsSplitTitle: 'HTTPS-Analyse: Schlüsselaustausch vs. Zertifikatssignatur',
  httpsSplitDisclaimer:
    'Hybrider Schlüsselaustausch (X25519MLKEM768) macht eine ECDSA- oder RSA-Zertifikatssignatur NICHT post-quantensicher. Beide Komponenten werden getrennt gemeldet.',
  httpsKexHeading: 'Schlüsselaustausch (Key Exchange)',
  httpsCertSigHeading: 'Zertifikatssignatur / CA-Kette',
  httpsPqcTag: 'Post-Quantum',
  httpsClassicalTag: 'Klassisch (Shor)',
  httpsHybridTag: 'Hybrid',
  chrome164Title: 'CA-ECDSA-P-256-Warnung: Windows 23.02.2027 · Browser 15.03.2027',
  chrome164Body:
    'Getrennt vom klassischen Shor-Quantenrisiko: Windows entzieht ECDSA-P-256-CAs ab 23. Feb. 2027 das Vertrauen; Chrome (164), Edge, Firefox und Apple ab 15. März 2027. Ein P-256-Leaf-Schlüssel allein löst diese CA-Sperre nicht aus.',
  chrome164Badge: 'CA P-256 · Win 23.02 · Browser 15.03.2027',
  curve256Title: 'Hohe Ersatzpriorität: 256-Bit-Kurven (P-256 / X25519 / Ed25519)',
  curve256Body:
    'Eigenständig neben dem klassischen Shor-Risiko: BSI & ANSSI (18. Dez. 2026) empfehlen P-384 oder RSA ≥ 3.072 Bit als Brücke, alternativ den direkten Umstieg auf ML-KEM-768 / ML-DSA-65.',
  curve256Badge: '256-Bit-Kurve · Hohe Prio',
  curve256BridgePrefix: 'Brücke / PQC:',
  tlsRoleKex: 'Key Exchange',
  tlsRoleCertSig: 'Zertifikatssignatur',
  tlsRoleCaChain: 'CA-Kette',
};

const FR: CbomLocalePack = {
  titleMain: 'Scanner & Inventaire',
  headerBadge: (v) => `CycloneDX ${v} · Navigateur hors ligne`,
  subtitle:
    'Analysez localement package.json, certificats PEM/X.509 ou paquets fournisseurs/M&A pour évaluer le risque HNDL et planifier la migration NIST PQC. Aucun fichier n’est stocké ni transmis.',
  exportFormatLabel: 'Format d’export CBOM',
  exportFormat17Label: 'CycloneDX 1.7',
  exportFormat17Badge: 'Recommandé',
  exportFormat16Label: 'CycloneDX 1.6',
  exportFormat16Badge: 'Compatibilité',
  exportFormatNote17:
    'CycloneDX 1.7 (octobre 2025) est la version actuelle du standard, recommandée pour les audits et la conformité (algorithmFamily, ellipticCurve, relatedCryptographicAssets). L’export 1.6 reste disponible pour compatibilité.',
  exportFormatNote16:
    'Mode compatibilité CycloneDX 1.6 pour outils existants. CycloneDX 1.7 (octobre 2025) est recommandé pour les audits et la conformité.',
  exportBtn: (v) => `Exporter CBOM ${v} JSON`,
  clearBtn: 'Effacer',
  tabUpload: 'Importer des fichiers',
  tabPaste: 'Coller du code / PEM',
  localRamBadge: 'Analyse 100 % locale en RAM (Zéro upload)',
  dropTitle: 'Glissez-déposez ou sélectionnez un ou plusieurs fichiers du projet',
  dropSubtitle: 'Supporte : package.json · .pem / .crt / .csr · .ts / .js / .py / .java / .go · .conf / .yaml',
  virtualFileNameLabel: 'Nom de fichier virtuel',
  virtualFileNamePlaceholder: 'ex. package.json ou cert.pem',
  startScanBtn: 'Lancer l’analyse CBOM',
  pastePlaceholder: 'Collez package.json, un certificat PEM ou du code source utilisant RSA/ECDSA/AES...',
  fileTooLargeErr: (name) => `Le fichier « ${name} » dépasse la limite locale de 5 Mo.`,
  analyzedFilesLabel: (n) => `Fichiers analysés (${n}) :`,
  presetsTitle: 'Projets de test rapides',
  emptyTitle: 'Aucun inventaire CBOM généré',
  emptyDesc:
    'Importez un fichier ou choisissez un projet exemple pour détecter les algorithmes vulnérables et planifier la migration NIST PQC.',
  emptyLoadBtn: 'Importer des fichiers',
  emptyPresetBtn: 'Essayer l’exemple Legacy',
  kpiAssetsLabel: 'Actifs détectés',
  kpiAssetsSub: (files) => `sur ${files} fichier(s)`,
  kpiCriticalLabel: 'Critiques (RSA / MD5 / SHA-1)',
  kpiCriticalSub: (n) => `Remplacement immédiat · ${n} exposés HNDL`,
  kpiMigrateLabel: 'À migrer (Élevé / Moyen)',
  kpiMigrateSub: 'Transition PQC hybride',
  kpiSafeLabel: 'Quantum-Safe vérifiés',
  kpiSafeSub: (pct) => `Maturité des actifs : ${pct}%`,
  filterAll: (n) => `Tous (${n})`,
  filterCritical: (n) => `Critiques (${n})`,
  filterHighMed: (n) => `Élevé/Moyen (${n})`,
  filterSafe: (n) => `Quantum-Safe (${n})`,
  searchPlaceholder: 'Filtrer par algorithme ou fichier...',
  noFindingsEmpty: 'Aucune primitive cryptographique obsolète détectée.',
  noFindingsFiltered: 'Aucun résultat ne correspond aux filtres actuels.',
  thRisk: 'Risque',
  thFileLine: 'Fichier / Ligne',
  thAlgorithm: 'Algorithme détecté',
  thAction: 'Action post-quantique recommandée',
  linePrefix: (line) => `Ligne ${line}`,
  riskCritical: 'CRITIQUE',
  riskHigh: 'ÉLEVÉ',
  riskMedium: 'MOYEN',
  riskSafe: 'SÛR',
  hubCbomTechScope:
    'Analyse hors ligne zéro-upload avec export CycloneDX 1.7 (export 1.6 disponible pour compatibilité) et évaluation Shor/Grover.',
  hubCbomDeliverable: 'Export JSON CycloneDX 1.7 (1.6 compatibilité)',
  httpsSplitTitle: 'Analyse HTTPS : échange de clés vs signature de certificat',
  httpsSplitDisclaimer:
    'L’échange de clés hybride X25519MLKEM768 ne rend PAS une signature ECDSA ou RSA post-quantique. Les deux composants sont signalés séparément.',
  httpsKexHeading: 'Échange de clés (Key Exchange)',
  httpsCertSigHeading: 'Signature certificat / Chaîne CA',
  httpsPqcTag: 'Post-Quantique',
  httpsClassicalTag: 'Classique (Shor)',
  httpsHybridTag: 'Hybride',
  chrome164Title: 'Alerte CA ECDSA P-256 : Windows 23 fév. 2027 · Navigateurs 15 mars 2027',
  chrome164Body:
    'Distinct du risque quantique Shor : Windows retire la confiance aux CA ECDSA P-256 le 23 fév. 2027 ; Chrome (164), Edge, Firefox et Apple le 15 mars 2027. Une clé leaf P-256 seule ne déclenche pas ce blocage CA.',
  chrome164Badge: 'CA P-256 · Win 23/02 · Nav. 15/03/2027',
  curve256Title: 'Priorité haute de remplacement : courbes 256 bits (P-256 / X25519 / Ed25519)',
  curve256Body:
    'Distinct de la vulnérabilité Shor classique : selon BSI et ANSSI (18 déc. 2026), utiliser P-384 ou RSA ≥ 3 072 bits en passerelle, ou migrer vers ML-KEM-768 / ML-DSA-65.',
  curve256Badge: 'Courbe 256-bit · Prio haute',
  curve256BridgePrefix: 'Pont / PQC :',
  tlsRoleKex: 'Échange de clés',
  tlsRoleCertSig: 'Signature certificat',
  tlsRoleCaChain: 'Chaîne CA',
};

const ES: CbomLocalePack = {
  titleMain: 'Escáner e Inventario',
  headerBadge: (v) => `CycloneDX ${v} · Navegador Offline`,
  subtitle:
    'Analiza localmente package.json, certificados PEM/X.509 o paquetes de proveedores/M&A para evaluar el riesgo HNDL y planificar la migración NIST PQC. Ningún archivo se guarda ni envía a servidores externos.',
  exportFormatLabel: 'Formato de exportación CBOM',
  exportFormat17Label: 'CycloneDX 1.7',
  exportFormat17Badge: 'Recomendado',
  exportFormat16Label: 'CycloneDX 1.6',
  exportFormat16Badge: 'Compatibilidad',
  exportFormatNote17:
    'CycloneDX 1.7 (octubre 2025) es la versión actual del estándar, recomendada para auditorías y cumplimiento (usa algorithmFamily, ellipticCurve y relatedCryptographicAssets). Exportación 1.6 disponible por compatibilidad.',
  exportFormatNote16:
    'Modo de compatibilidad CycloneDX 1.6 para herramientas heredadas. Para auditorías y cumplimiento se recomienda CycloneDX 1.7 (octubre 2025).',
  exportBtn: (v) => `Exportar CBOM ${v} JSON`,
  clearBtn: 'Limpiar',
  tabUpload: 'Cargar archivos',
  tabPaste: 'Pegar código / PEM',
  localRamBadge: 'Escaneo 100 % local en RAM (Cero carga)',
  dropTitle: 'Arrastra o selecciona uno o más archivos del proyecto',
  dropSubtitle: 'Soporta: package.json · .pem / .crt / .csr · .ts / .js / .py / .java / .go · .conf / .yaml',
  virtualFileNameLabel: 'Nombre de archivo virtual',
  virtualFileNamePlaceholder: 'ej. package.json o cert.pem',
  startScanBtn: 'Iniciar escaneo CBOM',
  pastePlaceholder: 'Pega aquí package.json, un certificado PEM o código con RSA/ECDSA/AES...',
  fileTooLargeErr: (name) => `El archivo "${name}" supera el límite local de 5 MB.`,
  analyzedFilesLabel: (n) => `Archivos analizados (${n}):`,
  presetsTitle: 'Proyectos de prueba rápidos',
  emptyTitle: 'No se ha generado ningún inventario CBOM',
  emptyDesc:
    'Carga un archivo o usa un ejemplo para detectar algoritmos vulnerables y planificar la migración NIST PQC.',
  emptyLoadBtn: 'Cargar archivos',
  emptyPresetBtn: 'Probar ejemplo Legacy',
  kpiAssetsLabel: 'Activos detectados',
  kpiAssetsSub: (files) => `en ${files} archivo(s)`,
  kpiCriticalLabel: 'Críticos (RSA / MD5 / SHA-1)',
  kpiCriticalSub: (n) => `Reemplazo inmediato · ${n} expuestos HNDL`,
  kpiMigrateLabel: 'Por migrar (Alto / Medio)',
  kpiMigrateSub: 'Transición PQC híbrida',
  kpiSafeLabel: 'Quantum-Safe verificados',
  kpiSafeSub: (pct) => `Preparación: ${pct}%`,
  filterAll: (n) => `Todos (${n})`,
  filterCritical: (n) => `Críticos (${n})`,
  filterHighMed: (n) => `Alto/Medio (${n})`,
  filterSafe: (n) => `Quantum-Safe (${n})`,
  searchPlaceholder: 'Filtrar por algoritmo o archivo...',
  noFindingsEmpty: 'No se detectaron primitivas criptográficas heredadas.',
  noFindingsFiltered: 'Ningún resultado coincide con los filtros actuales.',
  thRisk: 'Riesgo',
  thFileLine: 'Archivo / Línea',
  thAlgorithm: 'Algoritmo detectado',
  thAction: 'Acción post-cuántica recomendada',
  linePrefix: (line) => `Línea ${line}`,
  riskCritical: 'CRÍTICO',
  riskHigh: 'ALTO',
  riskMedium: 'MEDIO',
  riskSafe: 'SEGURO',
  hubCbomTechScope:
    'Escaneo offline cero-carga con exportación CycloneDX 1.7 (exportación 1.6 disponible por compatibilidad) y evaluación Shor/Grover.',
  hubCbomDeliverable: 'Exportación JSON CycloneDX 1.7 (1.6 compatibilidad)',
  httpsSplitTitle: 'Análisis HTTPS: intercambio de claves vs firma de certificado',
  httpsSplitDisclaimer:
    'El intercambio híbrido X25519MLKEM768 NO convierte una firma ECDSA o RSA en post-cuántica. Ambos componentes se informan por separado.',
  httpsKexHeading: 'Intercambio de claves (Key Exchange)',
  httpsCertSigHeading: 'Firma de certificado / Cadena CA',
  httpsPqcTag: 'Post-Cuántico',
  httpsClassicalTag: 'Clásico (Shor)',
  httpsHybridTag: 'Híbrido',
  chrome164Title: 'Aviso CA ECDSA P-256: Windows 23 feb 2027 · Navegadores 15 mar 2027',
  chrome164Body:
    'Distinto del riesgo cuántico Shor: Windows retira confianza a CA ECDSA P-256 el 23 feb 2027; Chrome (164), Edge, Firefox y Apple el 15 mar 2027. La clave leaf P-256 sola no activa este bloqueo CA.',
  chrome164Badge: 'CA P-256 · Win 23/02 · Nav. 15/03/2027',
  curve256Title: 'Prioridad alta de sustitución: curvas 256 bits (P-256 / X25519 / Ed25519)',
  curve256Body:
    'Distinta de la vulnerabilidad Shor clásica: según BSI y ANSSI (18 dic 2026), usar P-384 o RSA ≥ 3.072 bits como puente, o migrar a ML-KEM-768 / ML-DSA-65.',
  curve256Badge: 'Curva 256-bit · Alta prio',
  curve256BridgePrefix: 'Puente / PQC:',
  tlsRoleKex: 'Key Exchange',
  tlsRoleCertSig: 'Firma certificado',
  tlsRoleCaChain: 'Cadena CA',
};

const RU: CbomLocalePack = {
  titleMain: 'Сканер и инвентарь',
  headerBadge: (v) => `CycloneDX ${v} · Офлайн-браузер`,
  subtitle:
    'Локальный анализ package.json, сертификатов PEM/X.509 и пакетов поставщиков/M&A для оценки риска HNDL и миграции на NIST PQC. Файлы не сохраняются и не отправляются на серверы.',
  exportFormatLabel: 'Формат экспорта CBOM',
  exportFormat17Label: 'CycloneDX 1.7',
  exportFormat17Badge: 'Рекомендуется',
  exportFormat16Label: 'CycloneDX 1.6',
  exportFormat16Badge: 'Совместимость',
  exportFormatNote17:
    'CycloneDX 1.7 (октябрь 2025) — актуальная версия стандарта, рекомендованная для аудита и комплаенса (algorithmFamily, ellipticCurve, relatedCryptographicAssets). Экспорт 1.6 доступен для совместимости.',
  exportFormatNote16:
    'Режим совместимости CycloneDX 1.6 для старых инструментов. Для аудита и соответствия рекомендуется CycloneDX 1.7 (октябрь 2025).',
  exportBtn: (v) => `Экспорт CBOM ${v} JSON`,
  clearBtn: 'Очистить',
  tabUpload: 'Загрузить файлы',
  tabPaste: 'Вставить код / PEM',
  localRamBadge: '100% локальное сканирование в RAM (без загрузки)',
  dropTitle: 'Перетащите или выберите файлы проекта',
  dropSubtitle: 'Поддержка: package.json · .pem / .crt / .csr · .ts / .js / .py / .java / .go · .conf / .yaml',
  virtualFileNameLabel: 'Виртуальное имя файла',
  virtualFileNamePlaceholder: 'напр. package.json или cert.pem',
  startScanBtn: 'Запустить CBOM-скан',
  pastePlaceholder: 'Вставьте package.json, сертификат PEM или исходный код с RSA/ECDSA/AES...',
  fileTooLargeErr: (name) => `Файл "${name}" превышает локальный лимит 5 МБ.`,
  analyzedFilesLabel: (n) => `Проанализировано файлов (${n}):`,
  presetsTitle: 'Быстрые тестовые проекты',
  emptyTitle: 'Инвентарь CBOM ещё не создан',
  emptyDesc:
    'Загрузите файл проекта или выберите пример, чтобы выявить уязвимые алгоритмы и спланировать переход на NIST PQC.',
  emptyLoadBtn: 'Загрузить файлы',
  emptyPresetBtn: 'Попробовать Legacy-пример',
  kpiAssetsLabel: 'Найдено активов',
  kpiAssetsSub: (files) => `в ${files} файл(ах)`,
  kpiCriticalLabel: 'Критичные (RSA / MD5 / SHA-1)',
  kpiCriticalSub: (n) => `Срочная замена · ${n} уязвимы к HNDL`,
  kpiMigrateLabel: 'К миграции (высок. / средн.)',
  kpiMigrateSub: 'Гибридный переход PQC',
  kpiSafeLabel: 'Квантово-устойчивые',
  kpiSafeSub: (pct) => `Готовность активов: ${pct}%`,
  filterAll: (n) => `Все (${n})`,
  filterCritical: (n) => `Критичные (${n})`,
  filterHighMed: (n) => `Высок./Средн. (${n})`,
  filterSafe: (n) => `Безопасные (${n})`,
  searchPlaceholder: 'Фильтр по алгоритму или файлу...',
  noFindingsEmpty: 'Устаревшие криптографические примитивы не обнаружены.',
  noFindingsFiltered: 'Нет результатов по текущим фильтрам.',
  thRisk: 'Риск',
  thFileLine: 'Файл / Строка',
  thAlgorithm: 'Обнаруженный алгоритм',
  thAction: 'Рекомендуемое PQC-действие',
  linePrefix: (line) => `Стр. ${line}`,
  riskCritical: 'КРИТИЧНО',
  riskHigh: 'ВЫСОКИЙ',
  riskMedium: 'СРЕДНИЙ',
  riskSafe: 'БЕЗОПАСНО',
  hubCbomTechScope:
    'Офлайн-сканирование без загрузки файлов с экспортом CycloneDX 1.7 (1.6 доступен для совместимости) и оценкой Shor/Grover.',
  hubCbomDeliverable: 'Экспорт JSON CycloneDX 1.7 (1.6 для совместимости)',
  httpsSplitTitle: 'Анализ HTTPS: обмен ключами vs подпись сертификата',
  httpsSplitDisclaimer:
    'Гибридный обмен ключами X25519MLKEM768 НЕ делает подпись сертификата ECDSA или RSA постквантовой. Оба компонента отображаются и мигрируются раздельно.',
  httpsKexHeading: 'Обмен ключами (Key Exchange)',
  httpsCertSigHeading: 'Подпись сертификата / Цепочка УЦ',
  httpsPqcTag: 'Постквантовый',
  httpsClassicalTag: 'Классический (Shor)',
  httpsHybridTag: 'Гибридный',
  chrome164Title: 'Предупреждение УЦ ECDSA P-256: Windows 23 фев. 2027 · Браузеры 15 мар. 2027',
  chrome164Body:
    'Отдельно от классического риска Shor: Windows прекращает доверие к УЦ ECDSA P-256 с 23 фев. 2027; Chrome (164), Edge, Firefox и Apple с 15 мар. 2027. Только leaf-ключ P-256 блокировку УЦ не вызывает.',
  chrome164Badge: 'CA P-256 · Win 23.02 · Браузеры 15.03.2027',
  curve256Title: 'Высокий приоритет замены кривых 256 бит (P-256 / X25519 / Ed25519)',
  curve256Body:
    'Отдельно от уязвимости Shor: по рекомендации BSI и ANSSI (18 дек. 2026) используйте мост P-384 / RSA ≥ 3072 бит или мигрируйте на ML-KEM-768 / ML-DSA-65.',
  curve256Badge: 'Кривая 256 бит · Высокий',
  curve256BridgePrefix: 'Мост / PQC:',
  tlsRoleKex: 'Обмен ключами',
  tlsRoleCertSig: 'Подпись серт.',
  tlsRoleCaChain: 'Цепочка УЦ',
};

const UK: CbomLocalePack = {
  titleMain: 'Сканер та інвентар',
  headerBadge: (v) => `CycloneDX ${v} · Офлайн-браузер`,
  subtitle:
    'Локальний аналіз package.json, сертифікатів PEM/X.509 та пакетів постачальників/M&A для оцінки ризику HNDL та міграції на NIST PQC. Файли не зберігаються і не надсилаються на сервери.',
  exportFormatLabel: 'Формат експорту CBOM',
  exportFormat17Label: 'CycloneDX 1.7',
  exportFormat17Badge: 'Рекомендовано',
  exportFormat16Label: 'CycloneDX 1.6',
  exportFormat16Badge: 'Сумісність',
  exportFormatNote17:
    'CycloneDX 1.7 (жовтень 2025) — актуальна версія стандарту, рекомендована для аудиту та відповідності (algorithmFamily, ellipticCurve, relatedCryptographicAssets). Експорт 1.6 доступний для сумісності.',
  exportFormatNote16:
    'Режим сумісності CycloneDX 1.6 для застарілих інструментів. Для аудиту та відповідності рекомендовано CycloneDX 1.7 (жовтень 2025).',
  exportBtn: (v) => `Експорт CBOM ${v} JSON`,
  clearBtn: 'Очистити',
  tabUpload: 'Завантажити файли',
  tabPaste: 'Вставити код / PEM',
  localRamBadge: '100% локальне сканування в RAM (без завантаження)',
  dropTitle: 'Перетягніть або виберіть файли проєкту',
  dropSubtitle: 'Підтримка: package.json · .pem / .crt / .csr · .ts / .js / .py / .java / .go · .conf / .yaml',
  virtualFileNameLabel: 'Віртуальна назва файлу',
  virtualFileNamePlaceholder: 'напр. package.json або cert.pem',
  startScanBtn: 'Запустити CBOM-скан',
  pastePlaceholder: 'Вставте package.json, сертифікат PEM або код із RSA/ECDSA/AES...',
  fileTooLargeErr: (name) => `Файл "${name}" перевищує локальний ліміт 5 МБ.`,
  analyzedFilesLabel: (n) => `Проаналізовано файлів (${n}):`,
  presetsTitle: 'Швидкі тестові проєкти',
  emptyTitle: 'Інвентар CBOM ще не створено',
  emptyDesc:
    'Завантажте файл проєкту або виберіть приклад, щоб виявити вразливі алгоритми та спланувати перехід на NIST PQC.',
  emptyLoadBtn: 'Завантажити файли',
  emptyPresetBtn: 'Спробувати Legacy-приклад',
  kpiAssetsLabel: 'Виявлено активів',
  kpiAssetsSub: (files) => `у ${files} файл(ах)`,
  kpiCriticalLabel: 'Критичні (RSA / MD5 / SHA-1)',
  kpiCriticalSub: (n) => `Негайна заміна · ${n} вразливі до HNDL`,
  kpiMigrateLabel: 'До міграції (висок. / середн.)',
  kpiMigrateSub: 'Гібридний перехід PQC',
  kpiSafeLabel: 'Квантово-безпечні',
  kpiSafeSub: (pct) => `Готовність активів: ${pct}%`,
  filterAll: (n) => `Усі (${n})`,
  filterCritical: (n) => `Критичні (${n})`,
  filterHighMed: (n) => `Висок./Середн. (${n})`,
  filterSafe: (n) => `Безпечні (${n})`,
  searchPlaceholder: 'Фільтр за алгоритмом або файлом...',
  noFindingsEmpty: 'Застарілих криптографічних примітивів не виявлено.',
  noFindingsFiltered: 'Немає результатів за поточними фільтрами.',
  thRisk: 'Ризик',
  thFileLine: 'Файл / Рядок',
  thAlgorithm: 'Виявлений алгоритм',
  thAction: 'Рекомендована PQC-дія',
  linePrefix: (line) => `Рядок ${line}`,
  riskCritical: 'КРИТИЧНО',
  riskHigh: 'ВИСОКИЙ',
  riskMedium: 'СЕРЕДНІЙ',
  riskSafe: 'БЕЗПЕЧНО',
  hubCbomTechScope:
    'Офлайн-сканування без завантаження файлів з експортом CycloneDX 1.7 (1.6 доступний для сумісності) та оцінкою Shor/Grover.',
  hubCbomDeliverable: 'Експорт JSON CycloneDX 1.7 (1.6 для сумісності)',
  httpsSplitTitle: 'Аналіз HTTPS: обмін ключами vs підпис сертифіката',
  httpsSplitDisclaimer:
    'Гібридний обмін ключами X25519MLKEM768 НЕ робить підпис сертифіката ECDSA або RSA постквантовим. Обидва компоненти звітуються та мігруються окремо.',
  httpsKexHeading: 'Обмін ключами (Key Exchange)',
  httpsCertSigHeading: 'Підпис сертифіката / Ланцюг ЦСК',
  httpsPqcTag: 'Постквантовий',
  httpsClassicalTag: 'Класичний (Shor)',
  httpsHybridTag: 'Гібридний',
  chrome164Title: 'Попередження CA ECDSA P-256: Windows 23 лют. 2027 · Браузери 15 бер. 2027',
  chrome164Body:
    'Окремо від класичного ризику Shor: Windows припиняє довіру до CA ECDSA P-256 з 23 лют. 2027; Chrome (164), Edge, Firefox і Apple з 15 бер. 2027. Лише leaf-ключ P-256 блокування CA не викликає.',
  chrome164Badge: 'CA P-256 · Win 23.02 · Браузери 15.03.2027',
  curve256Title: 'Високий пріоритет заміни кривих 256 біт (P-256 / X25519 / Ed25519)',
  curve256Body:
    'Окремо від вразливості Shor: за порадою BSI і ANSSI (18 груд. 2026) використовуйте міст P-384 / RSA ≥ 3072 біт або мігруйте на ML-KEM-768 / ML-DSA-65.',
  curve256Badge: 'Крива 256 біт · Високий',
  curve256BridgePrefix: 'Міст / PQC:',
  tlsRoleKex: 'Обмін ключами',
  tlsRoleCertSig: 'Підпис серт.',
  tlsRoleCaChain: 'Ланцюг ЦСК',
};

const PACKS: Record<ClassicalLang, CbomLocalePack> = {
  it: IT,
  en: EN,
  zh: ZH,
  ja: JA,
  ko: KO,
  de: DE,
  fr: FR,
  es: ES,
  ru: RU,
  uk: UK,
};

export function getCbomUi(language: string | undefined): CbomLocalePack {
  return PACKS[resolveClassicalLang(language)];
}
