import { resolveClassicalLang } from '../classicalExecutionTranslations';

export interface PqcSignatureUiPack {
  sectionTitle: string;
  sectionSubtitle: string;
  zeroKnowledgeBadge: string;
  algorithmLabel: string;
  comparisonNoteTitle: string;
  comparisonNoteBody: string;
  slowWarningBanner: string;
  genKeysBtn: string;
  generatingKeysBtn: string;
  publicKeyLabel: string;
  secretKeyLabel: string;
  messageLabel: string;
  messagePlaceholder: string;
  signBtn: string;
  signingBtn: string;
  verifyBtn: string;
  verifyingBtn: string;
  downloadBundleBtn: string;
  purgeBtn: string;
  signatureLabel: string;
  digestLabel: string;
  verifyValid: string;
  verifyInvalid: string;
  copyLabel: string;
  copiedLabel: string;
  timingLabel: string;
  sizeHeaderAlgo: string;
  sizeHeaderPk: string;
  sizeHeaderSk: string;
  sizeHeaderSig: string;
  sizeHeaderSpeed: string;
  speedFast: string;
  speedSlow: string;
  speedVerySlow: string;
  errNoKeys: string;
  errNoSig: string;
  libDisclaimerTitle: string;
  libDisclaimerBody: string;
}

const IT: PqcSignatureUiPack = {
  sectionTitle: 'Suite Firma Digitale Post-Quantistica (ML-DSA-65 & SLH-DSA)',
  sectionSubtitle: 'Generazione chiavi, firma e verifica locale nel browser con @noble/post-quantum (zero-knowledge).',
  zeroKnowledgeBadge: 'Solo Browser RAM · Zero-Upload',
  algorithmLabel: 'Algoritmo di Firma NIST',
  comparisonNoteTitle: 'Confronto dimensioni chiavi/firme e tempi (vs ML-DSA-65)',
  comparisonNoteBody:
    'SLH-DSA (FIPS 205, hash-based stateless) ha chiavi minuscole (32–48 B pubbliche vs 1.952 B di ML-DSA-65) e nessuna ipotesi su reticoli, ma firme molto più grandi (128s: 7.856 byte; 192s: 16.224 byte vs 3.309 byte di ML-DSA-65) e tempi di firma sensibilmente più lunghi (~20–40 s in browser contro ~15–25 ms di ML-DSA-65). Ideale per firmware, root CA e firme a lunga durata.',
  slowWarningBanner:
    'SLH-DSA variante "s" (small) privilegia firme compatte: la generazione e la firma possono richiedere alcuni secondi su CPU mobile/browser.',
  genKeysBtn: 'Genera Chiavi Firma',
  generatingKeysBtn: 'Generazione in corso...',
  publicKeyLabel: 'Chiave Pubblica',
  secretKeyLabel: 'Chiave Privata',
  messageLabel: 'Messaggio / Manifesto da Firmare',
  messagePlaceholder: 'Inserisci testo, hash SHA-256 o manifesto firmware da firmare localmente...',
  signBtn: 'Firma Messaggio',
  signingBtn: 'Firma in corso...',
  verifyBtn: 'Verifica Firma',
  verifyingBtn: 'Verifica...',
  downloadBundleBtn: 'Scarica Bundle JSON',
  purgeBtn: 'Cancella RAM',
  signatureLabel: 'Firma Digitale',
  digestLabel: 'Digest SHA-256',
  verifyValid: 'FIRMA VALIDA — Autenticità e integrità verificate',
  verifyInvalid: 'FIRMA NON VALIDA — Messaggio o chiave modificati',
  copyLabel: 'Copia',
  copiedLabel: 'Copiato',
  timingLabel: 'Tempo locale',
  sizeHeaderAlgo: 'Algoritmo',
  sizeHeaderPk: 'PK',
  sizeHeaderSk: 'SK',
  sizeHeaderSig: 'Firma',
  sizeHeaderSpeed: 'Velocità firma',
  speedFast: '~15–25 ms',
  speedSlow: '~15–25 s',
  speedVerySlow: '~30–45 s',
  errNoKeys: 'Genera prima una coppia di chiavi di firma.',
  errNoSig: 'Genera prima una firma da verificare.',
  libDisclaimerTitle: 'Nota di trasparenza sulla libreria (@noble/post-quantum 0.8.0)',
  libDisclaimerBody:
    'La libreria dichiara esplicitamente di non aver ancora subito un audit indipendente e di non garantire esecuzione constant-time (protezione da side-channel temporali). Adatta per prototipazione, verifica locale e valutazione tecnica; per chiavi critiche in produzione affiancare moduli HSM/librerie validate.',
};

const EN: PqcSignatureUiPack = {
  sectionTitle: 'Post-Quantum Digital Signature Suite (ML-DSA-65 & SLH-DSA)',
  sectionSubtitle: 'Local in-browser key generation, signing, and verification via @noble/post-quantum (zero-knowledge).',
  zeroKnowledgeBadge: 'Browser RAM Only · Zero-Upload',
  algorithmLabel: 'NIST Signature Algorithm',
  comparisonNoteTitle: 'Key/signature sizes and timing vs ML-DSA-65',
  comparisonNoteBody:
    'SLH-DSA (FIPS 205, stateless hash-based) offers tiny keys (32–48 B public vs 1,952 B for ML-DSA-65) without lattice assumptions, at the cost of larger signatures (128s: 7,856 bytes; 192s: 16,224 bytes vs 3,309 bytes for ML-DSA-65) and noticeably slower signing (~20–40 s in browser vs ~15–25 ms for ML-DSA-65). Best suited for root CAs, firmware, and long-lived signatures.',
  slowWarningBanner:
    'SLH-DSA "s" (small) variants prioritize compact signatures: keygen and signing may take several seconds in browser CPU.',
  genKeysBtn: 'Generate Signing Keys',
  generatingKeysBtn: 'Generating...',
  publicKeyLabel: 'Public Key',
  secretKeyLabel: 'Secret Key',
  messageLabel: 'Message / Manifest to Sign',
  messagePlaceholder: 'Enter text, SHA-256 digest, or firmware manifest to sign locally...',
  signBtn: 'Sign Message',
  signingBtn: 'Signing...',
  verifyBtn: 'Verify Signature',
  verifyingBtn: 'Verifying...',
  downloadBundleBtn: 'Download JSON Bundle',
  purgeBtn: 'Purge RAM',
  signatureLabel: 'Digital Signature',
  digestLabel: 'SHA-256 Digest',
  verifyValid: 'SIGNATURE VALID — Authenticity and integrity verified',
  verifyInvalid: 'INVALID SIGNATURE — Message or key tampered',
  copyLabel: 'Copy',
  copiedLabel: 'Copied',
  timingLabel: 'Local time',
  sizeHeaderAlgo: 'Algorithm',
  sizeHeaderPk: 'PK',
  sizeHeaderSk: 'SK',
  sizeHeaderSig: 'Signature',
  sizeHeaderSpeed: 'Sign speed',
  speedFast: '~15–25 ms',
  speedSlow: '~15–25 s',
  speedVerySlow: '~30–45 s',
  errNoKeys: 'Generate a signing keypair first.',
  errNoSig: 'Generate a signature before verifying.',
  libDisclaimerTitle: 'Library transparency note (@noble/post-quantum 0.8.0)',
  libDisclaimerBody:
    'The library explicitly states it has not yet undergone an independent cryptographic audit and does not guarantee constant-time execution (timing side-channel resistance). Suitable for local evaluation and prototyping; for critical production keys pair with audited/validated HSM modules.',
};

const ZH: PqcSignatureUiPack = {
  sectionTitle: '后量子数字签名套件（ML-DSA-65 与 SLH-DSA）',
  sectionSubtitle: '基于 @noble/post-quantum 在浏览器本地生成密钥、签名与验签（零知识）。',
  zeroKnowledgeBadge: '仅浏览器内存 · 零上传',
  algorithmLabel: 'NIST 签名算法',
  comparisonNoteTitle: '密钥/签名大小与耗时对比（相对 ML-DSA-65）',
  comparisonNoteBody:
    'SLH-DSA（FIPS 205，无状态哈希签名）公钥极小（32–48 B，ML-DSA-65 为 1,952 B）且不依赖格假设，但签名更大（128s：7,856 字节；192s：16,224 字节，对比 ML-DSA-65 的 3,309 字节）且签名较慢（浏览器约 20–40 秒，ML-DSA-65 约 15–25 ms）。适合根 CA、固件与长期签名。',
  slowWarningBanner: 'SLH-DSA "s"（紧凑）变体优先减小签名体积，生成与签名在浏览器中可能需要数秒至数十秒。',
  genKeysBtn: '生成签名密钥',
  generatingKeysBtn: '正在生成...',
  publicKeyLabel: '公钥',
  secretKeyLabel: '私钥',
  messageLabel: '待签名消息 / 清单',
  messagePlaceholder: '输入需本地签名的文本、SHA-256 摘要或固件清单...',
  signBtn: '签名消息',
  signingBtn: '正在签名...',
  verifyBtn: '验证签名',
  verifyingBtn: '验证中...',
  downloadBundleBtn: '下载 JSON 包',
  purgeBtn: '清除内存',
  signatureLabel: '数字签名',
  digestLabel: 'SHA-256 摘要',
  verifyValid: '签名有效 — 真实性与完整性已验证',
  verifyInvalid: '签名无效 — 消息或密钥被篡改',
  copyLabel: '复制',
  copiedLabel: '已复制',
  timingLabel: '本地耗时',
  sizeHeaderAlgo: '算法',
  sizeHeaderPk: '公钥',
  sizeHeaderSk: '私钥',
  sizeHeaderSig: '签名',
  sizeHeaderSpeed: '签名速度',
  speedFast: '约 15–25 ms',
  speedSlow: '约 15–25 秒',
  speedVerySlow: '约 30–45 秒',
  errNoKeys: '请先生成签名密钥对。',
  errNoSig: '请先生成签名再进行验证。',
  libDisclaimerTitle: '库透明度说明（@noble/post-quantum 0.8.0）',
  libDisclaimerBody:
    '该库明确声明尚未经过独立密码学审计，且不保证恒定时间（constant-time）执行。适合本地评估与原型验证；生产环境关键密钥建议配合经过验证的 HSM 或审计库。',
};

const JA: PqcSignatureUiPack = {
  sectionTitle: '耐量子デジタル署名スイート（ML-DSA-65 / SLH-DSA）',
  sectionSubtitle: '@noble/post-quantum によるブラウザ内ローカル鍵生成・署名・検証（ゼロ知識）。',
  zeroKnowledgeBadge: 'ブラウザ RAM のみ・ゼロアップロード',
  algorithmLabel: 'NIST 署名アルゴリズム',
  comparisonNoteTitle: '鍵・署名サイズおよび処理時間の比較（対 ML-DSA-65）',
  comparisonNoteBody:
    'SLH-DSA（FIPS 205・ステートレスハッシュ署名）は公開鍵が非常に小さい（32–48 B、ML-DSA-65 は 1,952 B）一方、署名は大きく（128s: 7,856 バイト、192s: 16,224 バイト 対 ML-DSA-65 の 3,309 バイト）、署名時間も長め（約 20–40 秒 対 15–25 ms）です。ルート CA やファームウェア署名に適しています。',
  slowWarningBanner: 'SLH-DSA の "s"（small）バリアントは署名サイズを優先するため、ブラウザ上での生成・署名に数秒〜数十秒かかる場合があります。',
  genKeysBtn: '署名鍵を生成',
  generatingKeysBtn: '生成中...',
  publicKeyLabel: '公開鍵',
  secretKeyLabel: '秘密鍵',
  messageLabel: '署名対象メッセージ / マニフェスト',
  messagePlaceholder: 'ローカルで署名するテキスト、SHA-256 ダイジェスト、またはファームウェアマニフェストを入力...',
  signBtn: '署名を作成',
  signingBtn: '署名中...',
  verifyBtn: '署名を検証',
  verifyingBtn: '検証中...',
  downloadBundleBtn: 'JSON バンドルを保存',
  purgeBtn: 'RAM を消去',
  signatureLabel: 'デジタル署名',
  digestLabel: 'SHA-256 ダイジェスト',
  verifyValid: '署名有効 — 正当性と完全性を確認',
  verifyInvalid: '署名無効 — 改ざんを検出',
  copyLabel: 'コピー',
  copiedLabel: 'コピー済み',
  timingLabel: 'ローカル時間',
  sizeHeaderAlgo: 'アルゴリズム',
  sizeHeaderPk: '公開鍵',
  sizeHeaderSk: '秘密鍵',
  sizeHeaderSig: '署名',
  sizeHeaderSpeed: '署名速度',
  speedFast: '約 15–25 ms',
  speedSlow: '約 15–25 秒',
  speedVerySlow: '約 30–45 秒',
  errNoKeys: '先に署名鍵ペアを生成してください。',
  errNoSig: '検証する前に署名を生成してください。',
  libDisclaimerTitle: 'ライブラリの透明性に関する注意（@noble/post-quantum 0.8.0）',
  libDisclaimerBody:
    'このライブラリは独立した第三者監査をまだ受けておらず、コンスタントタイム（定時間）実行を保証しないことを明示しています。ローカル評価・検証向けであり、本番の重要鍵では検証済み HSM 等の併用を推奨します。',
};

const KO: PqcSignatureUiPack = {
  sectionTitle: '양자 내성 디지털 서명 스위트 (ML-DSA-65 & SLH-DSA)',
  sectionSubtitle: '@noble/post-quantum 기반 브라우저 내 키 생성·서명·검증 (영지식).',
  zeroKnowledgeBadge: '브라우저 RAM 전용 · 제로 업로드',
  algorithmLabel: 'NIST 서명 알고리즘',
  comparisonNoteTitle: '키/서명 크기 및 속도 비교 (ML-DSA-65 대비)',
  comparisonNoteBody:
    'SLH-DSA(FIPS 205, 해시 기반)는 공개키가 매우 작지만(32–48 B vs 1,952 B) 서명이 크고(128s: 7,856바이트, 192s: 16,224바이트 vs ML-DSA-65의 3,309바이트) 서명 시간이 깁니다(브라우저 약 20–40초 vs 약 15–25 ms). 루트 CA 및 펌웨어 서명에 적합합니다.',
  slowWarningBanner: 'SLH-DSA "s" 변형은 작은 서명 크기를 우선하며 브라우저에서 생성 및 서명에 수 초 이상 걸릴 수 있습니다.',
  genKeysBtn: '서명 키 생성',
  generatingKeysBtn: '생성 중...',
  publicKeyLabel: '공개키',
  secretKeyLabel: '비밀키',
  messageLabel: '서명할 메시지 / 매니페스트',
  messagePlaceholder: '로컬에서 서명할 텍스트, SHA-256 다이제스트 또는 펌웨어 매니페스트 입력...',
  signBtn: '메시지 서명',
  signingBtn: '서명 중...',
  verifyBtn: '서명 검증',
  verifyingBtn: '검증 중...',
  downloadBundleBtn: 'JSON 번들 다운로드',
  purgeBtn: 'RAM 삭제',
  signatureLabel: '디지털 서명',
  digestLabel: 'SHA-256 다이제스트',
  verifyValid: '유효한 서명 — 무결성 및 진위 확인됨',
  verifyInvalid: '유효하지 않은 서명 — 변조 감지됨',
  copyLabel: '복사',
  copiedLabel: '복사됨',
  timingLabel: '로컬 시간',
  sizeHeaderAlgo: '알고리즘',
  sizeHeaderPk: '공개키',
  sizeHeaderSk: '비밀키',
  sizeHeaderSig: '서명',
  sizeHeaderSpeed: '서명 속도',
  speedFast: '약 15–25 ms',
  speedSlow: '약 15–25초',
  speedVerySlow: '약 30–45초',
  errNoKeys: '먼저 서명 키 쌍을 생성하세요.',
  errNoSig: '검증하기 전에 먼저 서명을 생성하세요.',
  libDisclaimerTitle: '라이브러리 투명성 안내 (@noble/post-quantum 0.8.0)',
  libDisclaimerBody:
    '이 라이브러리는 아직 독립 보안 감사를 받지 않았으며 상수 시간(constant-time) 실행을 보장하지 않음을 명시합니다. 로컬 평가 및 프로토타이핑에 적합하며, 운영 환경의 중요 키에는 검증된 HSM 모듈을 병행하세요.',
};

const DE: PqcSignatureUiPack = {
  sectionTitle: 'Post-Quanten-Signatur-Suite (ML-DSA-65 & SLH-DSA)',
  sectionSubtitle: 'Lokale Schlüsselerzeugung, Signatur und Verifikation im Browser mit @noble/post-quantum.',
  zeroKnowledgeBadge: 'Nur Browser-RAM · Zero-Upload',
  algorithmLabel: 'NIST-Signaturalgorithmus',
  comparisonNoteTitle: 'Schlüssel-/Signaturgrößen & Laufzeit vs. ML-DSA-65',
  comparisonNoteBody:
    'SLH-DSA (FIPS 205, zustandsfreie Hash-Signaturen) nutzt winzige Schlüssel (32–48 B öffentlich vs. 1.952 B bei ML-DSA-65) ohne Gitterannahmen, erzeugt aber größere Signaturen (128s: 7.856 Byte; 192s: 16.224 Byte vs. 3.309 Byte bei ML-DSA-65) und signiert deutlich langsamer (~20–40 s vs. ~15–25 ms). Ideal für Root-CAs und Firmware.',
  slowWarningBanner: 'SLH-DSA „s“ (small) priorisiert kompakte Signaturen; Berechnung kann im Browser mehrere Sekunden dauern.',
  genKeysBtn: 'Signaturschlüssel erzeugen',
  generatingKeysBtn: 'Wird erzeugt...',
  publicKeyLabel: 'Öffentlicher Schlüssel',
  secretKeyLabel: 'Geheimer Schlüssel',
  messageLabel: 'Nachricht / Manifest zum Signieren',
  messagePlaceholder: 'Text, SHA-256-Hash oder Firmware-Manifest zur lokalen Signatur eingeben...',
  signBtn: 'Nachricht signieren',
  signingBtn: 'Signiere...',
  verifyBtn: 'Signatur prüfen',
  verifyingBtn: 'Prüfe...',
  downloadBundleBtn: 'JSON-Bundle laden',
  purgeBtn: 'RAM löschen',
  signatureLabel: 'Digitale Signatur',
  digestLabel: 'SHA-256-Digest',
  verifyValid: 'SIGNATUR GÜLTIG — Authentizität & Integrität bestätigt',
  verifyInvalid: 'SIGNATUR UNGÜLTIG — Nachricht oder Schlüssel verändert',
  copyLabel: 'Kopieren',
  copiedLabel: 'Kopiert',
  timingLabel: 'Lokale Zeit',
  sizeHeaderAlgo: 'Algorithmus',
  sizeHeaderPk: 'PK',
  sizeHeaderSk: 'SK',
  sizeHeaderSig: 'Signatur',
  sizeHeaderSpeed: 'Signaturdauer',
  speedFast: '~15–25 ms',
  speedSlow: '~15–25 s',
  speedVerySlow: '~30–45 s',
  errNoKeys: 'Erzeugen Sie zuerst ein Signatur-Schlüsselpaar.',
  errNoSig: 'Erzeugen Sie vor der Prüfung zuerst eine Signatur.',
  libDisclaimerTitle: 'Transparenzhinweis zur Bibliothek (@noble/post-quantum 0.8.0)',
  libDisclaimerBody:
    'Die Bibliothek weist ausdrücklich darauf hin, dass noch kein unabhängiges Audit stattgefunden hat und keine Constant-Time-Ausführung garantiert wird. Geeignet für lokale Evaluation und Prototypen; für kritische Produktivschlüssel validierte HSM-Module einsetzen.',
};

const FR: PqcSignatureUiPack = {
  sectionTitle: 'Suite de Signature Post-Quantique (ML-DSA-65 & SLH-DSA)',
  sectionSubtitle: 'Génération, signature et vérification locales dans le navigateur via @noble/post-quantum.',
  zeroKnowledgeBadge: 'RAM Navigateur · Zéro Upload',
  algorithmLabel: 'Algorithme de Signature NIST',
  comparisonNoteTitle: 'Tailles des clés/signatures et temps vs ML-DSA-65',
  comparisonNoteBody:
    'SLH-DSA (FIPS 205, basé sur hachage sans état) propose des clés minuscules (32–48 o publiques vs 1 952 o pour ML-DSA-65), mais des signatures plus volumineuses (128s : 7 856 octets ; 192s : 16 224 octets vs 3 309 octets pour ML-DSA-65) et des temps de signature plus longs (~20–40 s vs ~15–25 ms). Idéal pour CA racine et firmware.',
  slowWarningBanner: 'Les variantes SLH-DSA « s » privilégient des signatures compactes : le calcul peut prendre plusieurs secondes dans le navigateur.',
  genKeysBtn: 'Générer clés de signature',
  generatingKeysBtn: 'Génération...',
  publicKeyLabel: 'Clé Publique',
  secretKeyLabel: 'Clé Privée',
  messageLabel: 'Message / Manifeste à signer',
  messagePlaceholder: 'Saisissez le texte, le condensat SHA-256 ou le manifeste à signer localement...',
  signBtn: 'Signer le message',
  signingBtn: 'Signature...',
  verifyBtn: 'Vérifier la signature',
  verifyingBtn: 'Vérification...',
  downloadBundleBtn: 'Télécharger JSON',
  purgeBtn: 'Purger la RAM',
  signatureLabel: 'Signature Numérique',
  digestLabel: 'Condensat SHA-256',
  verifyValid: 'SIGNATURE VALIDE — Authenticité et intégrité vérifiées',
  verifyInvalid: 'SIGNATURE INVALIDE — Message ou clé modifié',
  copyLabel: 'Copier',
  copiedLabel: 'Copié',
  timingLabel: 'Temps local',
  sizeHeaderAlgo: 'Algorithme',
  sizeHeaderPk: 'Clé pub.',
  sizeHeaderSk: 'Clé priv.',
  sizeHeaderSig: 'Signature',
  sizeHeaderSpeed: 'Vitesse signature',
  speedFast: '~15–25 ms',
  speedSlow: '~15–25 s',
  speedVerySlow: '~30–45 s',
  errNoKeys: 'Générez d’abord une paire de clés de signature.',
  errNoSig: 'Générez d’abord une signature avant de vérifier.',
  libDisclaimerTitle: 'Note de transparence (@noble/post-quantum 0.8.0)',
  libDisclaimerBody:
    'La bibliothèque indique explicitement ne pas encore avoir fait l’objet d’un audit indépendant et ne garantit pas une exécution en temps constant (constant-time). Adaptée à l’évaluation locale ; pour des clés critiques en production, privilégiez des modules HSM validés.',
};

const ES: PqcSignatureUiPack = {
  sectionTitle: 'Suite de Firma Digital Post-Cuántica (ML-DSA-65 y SLH-DSA)',
  sectionSubtitle: 'Generación, firma y verificación local en el navegador con @noble/post-quantum.',
  zeroKnowledgeBadge: 'Solo RAM del Navegador · Sin Subidas',
  algorithmLabel: 'Algoritmo de Firma NIST',
  comparisonNoteTitle: 'Tamaños de claves/firmas y tiempos frente a ML-DSA-65',
  comparisonNoteBody:
    'SLH-DSA (FIPS 205, basado en hash) tiene claves diminutas (32–48 B públicas vs 1.952 B en ML-DSA-65), pero firmas más grandes (128s: 7.856 bytes; 192s: 16.224 bytes vs 3.309 bytes en ML-DSA-65) y tiempos de firma mucho mayores (~20–40 s vs ~15–25 ms). Ideal para CA raíz y firmware.',
  slowWarningBanner: 'Las variantes SLH-DSA "s" priorizan firmas compactas: el cálculo puede tardar varios segundos en el navegador.',
  genKeysBtn: 'Generar Claves de Firma',
  generatingKeysBtn: 'Generando...',
  publicKeyLabel: 'Clave Pública',
  secretKeyLabel: 'Clave Privada',
  messageLabel: 'Mensaje / Manifiesto a Firmar',
  messagePlaceholder: 'Introduce texto, hash SHA-256 o manifiesto de firmware para firmar localmente...',
  signBtn: 'Firmar Mensaje',
  signingBtn: 'Firmando...',
  verifyBtn: 'Verificar Firma',
  verifyingBtn: 'Verificando...',
  downloadBundleBtn: 'Descargar Bundle JSON',
  purgeBtn: 'Limpiar RAM',
  signatureLabel: 'Firma Digital',
  digestLabel: 'Resumen SHA-256',
  verifyValid: 'FIRMA VÁLIDA — Autenticidad e integridad verificadas',
  verifyInvalid: 'FIRMA INVÁLIDA — Mensaje o clave alterados',
  copyLabel: 'Copiar',
  copiedLabel: 'Copiado',
  timingLabel: 'Tiempo local',
  sizeHeaderAlgo: 'Algoritmo',
  sizeHeaderPk: 'PK',
  sizeHeaderSk: 'SK',
  sizeHeaderSig: 'Firma',
  sizeHeaderSpeed: 'Velocidad firma',
  speedFast: '~15–25 ms',
  speedSlow: '~15–25 s',
  speedVerySlow: '~30–45 s',
  errNoKeys: 'Genera primero un par de claves de firma.',
  errNoSig: 'Genera primero una firma antes de verificar.',
  libDisclaimerTitle: 'Nota de transparencia (@noble/post-quantum 0.8.0)',
  libDisclaimerBody:
    'La librería declara explícitamente que aún no ha pasado una auditoría independiente y no garantiza ejecución en tiempo constante (constant-time). Adecuada para evaluación local y prototipos; para claves críticas en producción utilice módulos HSM validados.',
};

const RU: PqcSignatureUiPack = {
  sectionTitle: 'Пакет постквантовой подписи (ML-DSA-65 и SLH-DSA)',
  sectionSubtitle: 'Локальная генерация ключей, подпись и проверка в браузере через @noble/post-quantum.',
  zeroKnowledgeBadge: 'Только RAM браузера · Без загрузки',
  algorithmLabel: 'Алгоритм подписи NIST',
  comparisonNoteTitle: 'Сравнение размеров ключей/подписей и скорости (с ML-DSA-65)',
  comparisonNoteBody:
    'SLH-DSA (FIPS 205, на основе хеш-функций) имеет крошечные ключи (32–48 Б открытый против 1 952 Б у ML-DSA-65), но крупные подписи (128s: 7 856 байт; 192s: 16 224 байта против 3 309 байт у ML-DSA-65) и медленнее подписывает (~20–40 с против ~15–25 мс). Подходит для корневых УЦ и прошивок.',
  slowWarningBanner: 'Варианты SLH-DSA "s" уменьшают размер подписи, поэтому расчёт в браузере может занять несколько секунд.',
  genKeysBtn: 'Сгенерировать ключи',
  generatingKeysBtn: 'Генерация...',
  publicKeyLabel: 'Открытый ключ',
  secretKeyLabel: 'Закрытый ключ',
  messageLabel: 'Сообщение / манифест для подписи',
  messagePlaceholder: 'Введите текст, хеш SHA-256 или манифест прошивки для локальной подписи...',
  signBtn: 'Подписать сообщение',
  signingBtn: 'Подписание...',
  verifyBtn: 'Проверить подпись',
  verifyingBtn: 'Проверка...',
  downloadBundleBtn: 'Скачать JSON',
  purgeBtn: 'Очистить RAM',
  signatureLabel: 'Цифровая подпись',
  digestLabel: 'Дайджест SHA-256',
  verifyValid: 'ПОДПИСЬ ВЕРНА — Подлинность и целостность подтверждены',
  verifyInvalid: 'ПОДПИСЬ НЕВЕРНА — Данные или ключ изменены',
  copyLabel: 'Копировать',
  copiedLabel: 'Скопировано',
  timingLabel: 'Локальное время',
  sizeHeaderAlgo: 'Алгоритм',
  sizeHeaderPk: 'PK',
  sizeHeaderSk: 'SK',
  sizeHeaderSig: 'Подпись',
  sizeHeaderSpeed: 'Скорость подписи',
  speedFast: '~15–25 мс',
  speedSlow: '~15–25 с',
  speedVerySlow: '~30–45 с',
  errNoKeys: 'Сначала сгенерируйте пару ключей подписи.',
  errNoSig: 'Сначала создайте подпись для проверки.',
  libDisclaimerTitle: 'Примечание о библиотеке (@noble/post-quantum 0.8.0)',
  libDisclaimerBody:
    'Библиотека прямо указывает, что ещё не прошла независимый аудит и не гарантирует выполнение за постоянное время (constant-time). Подходит для локальной оценки и прототипов; для критичных рабочих ключей используйте сертифицированные HSM.',
};

const UK: PqcSignatureUiPack = {
  sectionTitle: 'Набір постквантового підпису (ML-DSA-65 та SLH-DSA)',
  sectionSubtitle: 'Локальна генерація ключів, підпис і перевірка у браузері через @noble/post-quantum.',
  zeroKnowledgeBadge: 'Лише RAM браузера · Без завантаження',
  algorithmLabel: 'Алгоритм підпису NIST',
  comparisonNoteTitle: 'Порівняння розмірів ключів/підписів та швидкості (з ML-DSA-65)',
  comparisonNoteBody:
    'SLH-DSA (FIPS 205, на основі хешів) має крихітні ключі (32–48 Б відкритий проти 1 952 Б у ML-DSA-65), але більші підписи (128s: 7 856 байт; 192s: 16 224 байти проти 3 309 байт у ML-DSA-65) та повільніше підписує (~20–40 с проти ~15–25 мс). Підходить для кореневих ЦСК і прошивок.',
  slowWarningBanner: 'Варіанти SLH-DSA "s" зменшують розмір підпису, тому обчислення у браузері може тривати кілька секунд.',
  genKeysBtn: 'Згенерувати ключі',
  generatingKeysBtn: 'Генерація...',
  publicKeyLabel: 'Відкритий ключ',
  secretKeyLabel: 'Закритий ключ',
  messageLabel: 'Повідомлення / маніфест для підпису',
  messagePlaceholder: 'Введіть текст, хеш SHA-256 або маніфест прошивки для локального підпису...',
  signBtn: 'Підписати повідомлення',
  signingBtn: 'Підписання...',
  verifyBtn: 'Перевірити підпис',
  verifyingBtn: 'Перевірка...',
  downloadBundleBtn: 'Завантажити JSON',
  purgeBtn: 'Очистити RAM',
  signatureLabel: 'Цифровий підпис',
  digestLabel: 'Дайджест SHA-256',
  verifyValid: 'ПІДПИС ДІЙСНИЙ — Автентичність і цілісність підтверджено',
  verifyInvalid: 'ПІДПИС НЕДІЙСНИЙ — Дані або ключ змінено',
  copyLabel: 'Копіювати',
  copiedLabel: 'Скопійовано',
  timingLabel: 'Локальний час',
  sizeHeaderAlgo: 'Алгоритм',
  sizeHeaderPk: 'PK',
  sizeHeaderSk: 'SK',
  sizeHeaderSig: 'Підпис',
  sizeHeaderSpeed: 'Швидкість підпису',
  speedFast: '~15–25 мс',
  speedSlow: '~15–25 с',
  speedVerySlow: '~30–45 с',
  errNoKeys: 'Спочатку згенеруйте пару ключів підпису.',
  errNoSig: 'Спочатку створіть підпис для перевірки.',
  libDisclaimerTitle: 'Примітка про бібліотеку (@noble/post-quantum 0.8.0)',
  libDisclaimerBody:
    'Бібліотека прямо зазначає, що ще не проходила незалежний аудит і не гарантує виконання за сталий час (constant-time). Підходить для локальної оцінки й прототипів; для критичних робочих ключів використовуйте сертифіковані HSM.',
};

const PACKS = {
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

export function getPqcSignatureUi(lang: string): PqcSignatureUiPack {
  return PACKS[resolveClassicalLang(lang)] ?? EN;
}
