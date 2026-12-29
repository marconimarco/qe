type ClassicalLang = 'it' | 'en' | 'zh' | 'de' | 'fr' | 'ja' | 'es' | 'ko' | 'ru' | 'uk';

function resolveClassicalLang(lang?: string): ClassicalLang {
  if (
    lang === 'it' ||
    lang === 'en' ||
    lang === 'zh' ||
    lang === 'de' ||
    lang === 'fr' ||
    lang === 'ja' ||
    lang === 'es' ||
    lang === 'ko' ||
    lang === 'ru' ||
    lang === 'uk'
  ) {
    return lang;
  }
  return 'en';
}

export interface PwaLocalePack {
  installAppFull: string;
  installAppCompact: string;
  offlineBadgeLabel: string;
  iosGuideTitle: string;
  iosGuideSubtitle: string;
  iosGuideStep1: string;
  iosGuideStep2: string;
  iosGuideStep3: string;
  desktopGuideTitle: string;
  desktopGuideDesc: string;
  closeModal: string;

  bannerHeading: string;
  point1Title: string;
  point1Body: string;
  point2Title: string;
  point2Body: string;
  point3Title: string;
  point3Body: string;

  lockerSecurityNoteTitle: string;
  lockerSecurityNoteBody: string;
}

const IT: PwaLocalePack = {
  installAppFull: 'Installa App sul dispositivo',
  installAppCompact: 'Installa App',
  offlineBadgeLabel: 'Modalità Offline attiva — Crittografia locale PQC pronta',
  iosGuideTitle: 'Installa su iPhone / iPad (iOS Safari)',
  iosGuideSubtitle: 'Aggiungi Quantum Engine alla schermata Home per cifrare i file anche offline:',
  iosGuideStep1: '1. Tocca il pulsante Condividi (quadrato con freccia verso l’alto) nella barra di Safari.',
  iosGuideStep2: '2. Scorri verso il basso e tocca «Aggiungi a schermata Home».',
  iosGuideStep3: '3. Tocca «Aggiungi» in alto a destra per avviare l’app in modalità autonoma offline.',
  desktopGuideTitle: 'Installa Quantum Engine sul dispositivo',
  desktopGuideDesc:
    'Le PWA non scaricano un file .exe o .apk: si installano direttamente dal browser. Apri il menu (⋮ in Chrome/Edge/Android) e seleziona «Installa Quantum Engine». Nota: se stai usando l’app dentro un’anteprima/iframe, aprila prima in una scheda autonoma del browser.',
  closeModal: 'Chiudi',

  bannerHeading: 'Garanzia Zero-Knowledge & Autonomia Offline',
  point1Title: 'Zero-Knowledge Reale (Zero Server)',
  point1Body:
    'I tuoi file, le tue password e le tue chiavi non lasciano mai il tuo dispositivo. Tutto avviene esclusivamente nella memoria temporanea (RAM) locale.',
  point2Title: 'Doppio Lucchetto Post-Quantum',
  point2Body:
    'Protezione ibrida certificata NIST (ML-KEM-768 + AES-256-GCM) combinata con derivazione chiave da password (PBKDF2-SHA512), progettata per resistere alle IA più avanzate e conforme ai requisiti NIS2.',
  point3Title: 'Funziona anche Offline',
  point3Body:
    'Installa l’app sul tuo dispositivo e cifra o sblocca i tuoi file in totale autonomia, anche senza connessione internet.',

  lockerSecurityNoteTitle: 'Nota di sicurezza',
  lockerSecurityNoteBody:
    'Nota di sicurezza: Poiché non salviamo né la tua password né le tue chiavi sui nostri server, nessuno al mondo — nemmeno noi — può recuperare i tuoi file se dovessi smarrirle. Conservale con cura.',
};

const EN: PwaLocalePack = {
  installAppFull: 'Install App on Device',
  installAppCompact: 'Install App',
  offlineBadgeLabel: 'Offline Mode active — Local PQC cryptography ready',
  iosGuideTitle: 'Install on iPhone / iPad (iOS Safari)',
  iosGuideSubtitle: 'Add Quantum Engine to your Home Screen to encrypt files completely offline:',
  iosGuideStep1: '1. Tap the Share button (square with upward arrow) in Safari’s toolbar.',
  iosGuideStep2: '2. Scroll down and tap "Add to Home Screen".',
  iosGuideStep3: '3. Tap "Add" at the top right to launch the app in standalone offline mode.',
  desktopGuideTitle: 'Install Quantum Engine on Your Device',
  desktopGuideDesc:
    'PWAs do not download an .exe or .apk file: they install directly via your browser. Open the browser menu (⋮ in Chrome/Edge/Android) and select "Install Quantum Engine". Note: if viewing inside an embedded preview/iframe, open the app in its own browser tab first.',
  closeModal: 'Close',

  bannerHeading: 'Zero-Knowledge Architecture & Offline Autonomy',
  point1Title: 'True Zero-Knowledge (Zero Server)',
  point1Body:
    'Your files, passwords, and keys never leave your device. Everything runs exclusively in local temporary memory (RAM).',
  point2Title: 'Dual-Lock Post-Quantum Protection',
  point2Body:
    'NIST-certified hybrid protection (ML-KEM-768 + AES-256-GCM) combined with password key derivation (PBKDF2-SHA512), engineered to withstand advanced AI and aligned with NIS2 requirements.',
  point3Title: 'Works Completely Offline',
  point3Body:
    'Install the app on your device and encrypt or unlock your files in total autonomy, even without an internet connection.',

  lockerSecurityNoteTitle: 'Security Notice',
  lockerSecurityNoteBody:
    'Security Notice: Because we never store your password or your keys on our servers, nobody in the world — not even us — can recover your files if you lose them. Store them safely.',
};

const FR: PwaLocalePack = {
  installAppFull: 'Installer l’app sur l’appareil',
  installAppCompact: 'Installer',
  offlineBadgeLabel: 'Mode hors ligne actif — Cryptographie PQC locale prête',
  iosGuideTitle: 'Installer sur iPhone / iPad (iOS Safari)',
  iosGuideSubtitle: 'Ajoutez Quantum Engine à l’écran d’accueil pour chiffrer vos fichiers même hors ligne :',
  iosGuideStep1: '1. Touchez le bouton Partager (carré avec flèche vers le haut) dans la barre Safari.',
  iosGuideStep2: '2. Faites défiler et touchez « Sur l’écran d’accueil ».',
  iosGuideStep3: '3. Touchez « Ajouter » en haut à droite pour lancer l’app autonome hors ligne.',
  desktopGuideTitle: 'Installer Quantum Engine sur votre appareil',
  desktopGuideDesc:
    'Les PWA ne téléchargent pas de fichier .exe/.apk : elles s’installent directement via le navigateur. Ouvrez le menu (⋮ dans Chrome/Edge/Android) et choisissez « Installer Quantum Engine ». Remarque : dans un aperçu/iframe, ouvrez d’abord l’app dans un onglet dédié.',
  closeModal: 'Fermer',

  bannerHeading: 'Garantie Zero-Knowledge & Autonomie Hors Ligne',
  point1Title: 'Vrai Zero-Knowledge (Zéro Serveur)',
  point1Body:
    'Vos fichiers, vos mots de passe et vos clés ne quittent jamais votre appareil. Tout s’exécute uniquement dans la mémoire vive (RAM) locale.',
  point2Title: 'Double Verrou Post-Quantique',
  point2Body:
    'Protection hybride certifiée NIST (ML-KEM-768 + AES-256-GCM) combinée à la dérivation de clé par mot de passe (PBKDF2-SHA512), conçue contre les IA avancées et conforme aux exigences NIS2.',
  point3Title: 'Fonctionne aussi Hors Ligne',
  point3Body:
    'Installez l’application sur votre appareil et chiffrez ou déverrouillez vos fichiers en toute autonomie, même sans connexion internet.',

  lockerSecurityNoteTitle: 'Note de sécurité',
  lockerSecurityNoteBody:
    'Note de sécurité : Comme nous n’enregistrons ni votre mot de passe ni vos clés sur nos serveurs, personne au monde — pas même nous — ne peut récupérer vos fichiers si vous les perdez. Conservez-les précieusement.',
};

const DE: PwaLocalePack = {
  installAppFull: 'App auf Gerät installieren',
  installAppCompact: 'App installieren',
  offlineBadgeLabel: 'Offline-Modus aktiv — Lokale PQC-Kryptografie bereit',
  iosGuideTitle: 'Auf iPhone / iPad installieren (iOS Safari)',
  iosGuideSubtitle: 'Fügen Sie Quantum Engine zum Home-Bildschirm hinzu, um Dateien auch offline zu verschlüsseln:',
  iosGuideStep1: '1. Tippen Sie in Safari auf das Teilen-Symbol (Quadrat mit Pfeil nach oben).',
  iosGuideStep2: '2. Scrollen Sie nach unten und wählen Sie „Zum Home-Bildschirm“.',
  iosGuideStep3: '3. Tippen Sie oben rechts auf „Hinzufügen“, um die App eigenständig offline zu nutzen.',
  desktopGuideTitle: 'Quantum Engine auf Ihrem Gerät installieren',
  desktopGuideDesc:
    'PWAs laden keine .exe- oder .apk-Datei herunter, sondern installieren sich direkt über den Browser. Öffnen Sie das Menü (⋮ in Chrome/Edge/Android) und wählen Sie „Quantum Engine installieren“. Hinweis: In einer Vorschau/Iframe öffnen Sie die App zuerst in einem eigenen Browser-Tab.',
  closeModal: 'Schließen',

  bannerHeading: 'Echtes Zero-Knowledge & Offline-Autonomie',
  point1Title: 'Echtes Zero-Knowledge (Kein Server)',
  point1Body:
    'Ihre Dateien, Passwörter und Schlüssel verlassen niemals Ihr Gerät. Alles läuft ausschließlich im lokalen Arbeitsspeicher (RAM).',
  point2Title: 'Doppeltes Post-Quantum-Schloss',
  point2Body:
    'NIST-zertifizierter Hybridschutz (ML-KEM-768 + AES-256-GCM) kombiniert mit Passwort-Schlüsselableitung (PBKDF2-SHA512), entwickelt gegen modernste KI und konform mit NIS2.',
  point3Title: 'Funktioniert auch Offline',
  point3Body:
    'Installieren Sie die App auf Ihrem Gerät und verschlüsseln oder entsperren Sie Dateien völlig autonom, auch ohne Internetverbindung.',

  lockerSecurityNoteTitle: 'Sicherheitshinweis',
  lockerSecurityNoteBody:
    'Sicherheitshinweis: Da wir weder Ihr Passwort noch Ihre Schlüssel auf unseren Servern speichern, kann niemand auf der Welt — auch wir nicht — Ihre Dateien wiederherstellen, falls Sie diese verlieren. Bewahren Sie sie sorgfältig auf.',
};

const ES: PwaLocalePack = {
  installAppFull: 'Instalar App en el dispositivo',
  installAppCompact: 'Instalar App',
  offlineBadgeLabel: 'Modo sin conexión activo — Criptografía PQC local lista',
  iosGuideTitle: 'Instalar en iPhone / iPad (iOS Safari)',
  iosGuideSubtitle: 'Añade Quantum Engine a tu pantalla de inicio para cifrar archivos incluso sin conexión:',
  iosGuideStep1: '1. Pulsa el botón Compartir (cuadrado con flecha hacia arriba) en Safari.',
  iosGuideStep2: '2. Desplázate hacia abajo y pulsa «Añadir a pantalla de inicio».',
  iosGuideStep3: '3. Pulsa «Añadir» arriba a la derecha para abrir la app de forma autónoma sin conexión.',
  desktopGuideTitle: 'Instalar Quantum Engine en tu dispositivo',
  desktopGuideDesc:
    'Las PWA no descargan archivos .exe ni .apk: se instalan directamente desde el navegador. Abre el menú (⋮ en Chrome/Edge/Android) y elige «Instalar Quantum Engine». Nota: si estás en una vista previa/iframe, abre primero la app en una pestaña propia del navegador.',
  closeModal: 'Cerrar',

  bannerHeading: 'Arquitectura Zero-Knowledge y Autonomía Offline',
  point1Title: 'Zero-Knowledge Real (Cero Servidores)',
  point1Body:
    'Tus archivos, contraseñas y claves nunca salen de tu dispositivo. Todo ocurre exclusivamente en la memoria temporal (RAM) local.',
  point2Title: 'Doble Candado Post-Cuántico',
  point2Body:
    'Protección híbrida certificada por el NIST (ML-KEM-768 + AES-256-GCM) combinada con derivación de clave por contraseña (PBKDF2-SHA512), diseñada contra IA avanzadas y conforme con NIS2.',
  point3Title: 'Funciona también sin conexión',
  point3Body:
    'Instala la app en tu dispositivo y cifra o desbloquea tus archivos con total autonomía, incluso sin conexión a internet.',

  lockerSecurityNoteTitle: 'Nota de seguridad',
  lockerSecurityNoteBody:
    'Nota de seguridad: Dado que no guardamos ni tu contraseña ni tus claves en nuestros servidores, nadie en el mundo —ni siquiera nosotros— puede recuperar tus archivos si las pierdes. Guárdalas con cuidado.',
};

const RU: PwaLocalePack = {
  installAppFull: 'Установить приложение на устройство',
  installAppCompact: 'Установить',
  offlineBadgeLabel: 'Автономный режим активен — локальная PQC-криптография готова',
  iosGuideTitle: 'Установка на iPhone / iPad (iOS Safari)',
  iosGuideSubtitle: 'Добавьте Quantum Engine на экран «Домой», чтобы шифровать файлы даже без интернета:',
  iosGuideStep1: '1. Нажмите кнопку «Поделиться» (квадрат со стрелкой вверх) на панели Safari.',
  iosGuideStep2: '2. Прокрутите вниз и нажмите «На экран „Домой“».',
  iosGuideStep3: '3. Нажмите «Добавить» в правом верхнем углу для автономного запуска офлайн.',
  desktopGuideTitle: 'Установить Quantum Engine на устройство',
  desktopGuideDesc:
    'PWA не скачивает файл .exe или .apk — установка выполняется самим браузером. Откройте меню (⋮ в Chrome/Edge/Android) и выберите «Установить Quantum Engine». Если приложение открыто во встроенном предпросмотре/iframe, сначала откройте его в отдельной вкладке браузера.',
  closeModal: 'Закрыть',

  bannerHeading: 'Гарантия Zero-Knowledge и работа офлайн',
  point1Title: 'Настоящий Zero-Knowledge (Без сервера)',
  point1Body:
    'Ваши файлы, пароли и ключи никогда не покидают устройство. Все вычисления происходят исключительно в локальной оперативной памяти (RAM).',
  point2Title: 'Двойной постквантовый замок',
  point2Body:
    'Гибридная защита стандарта NIST (ML-KEM-768 + AES-256-GCM) с выводом ключа из пароля (PBKDF2-SHA512), устойчивая к продвинутому ИИ и соответствующая требованиям NIS2.',
  point3Title: 'Работает и без интернета',
  point3Body:
    'Установите приложение на устройство и шифруйте или расшифровывайте файлы полностью автономно, даже в авиарежиме.',

  lockerSecurityNoteTitle: 'Примечание по безопасности',
  lockerSecurityNoteBody:
    'Примечание по безопасности: Поскольку мы не храним ни ваш пароль, ни ваши ключи на серверах, никто в мире — даже мы — не сможет восстановить файлы в случае их утери. Храните их надёжно.',
};

const UK: PwaLocalePack = {
  installAppFull: 'Встановити додаток на пристрій',
  installAppCompact: 'Встановити',
  offlineBadgeLabel: 'Офлайн-режим активний — локальна PQC-криптографія готова',
  iosGuideTitle: 'Встановлення на iPhone / iPad (iOS Safari)',
  iosGuideSubtitle: 'Додайте Quantum Engine на екран «Додому», щоб шифрувати файли навіть офлайн:',
  iosGuideStep1: '1. Натисніть кнопку «Поділитися» (квадрат зі стрілкою вгору) на панелі Safari.',
  iosGuideStep2: '2. Прокрутіть униз і виберіть «На початковий екран».',
  iosGuideStep3: '3. Натисніть «Додати» у правому верхньому куті для автономного запуску офлайн.',
  desktopGuideTitle: 'Встановити Quantum Engine на пристрій',
  desktopGuideDesc:
    'PWA не завантажує файл .exe чи .apk — встановлення виконує сам браузер. Відкрийте меню (⋮ у Chrome/Edge/Android) і виберіть «Встановити Quantum Engine». Якщо додаток відкрито у вбудованому вікні/iframe, спершу відкрийте його в окремій вкладці браузера.',
  closeModal: 'Закрити',

  bannerHeading: 'Гарантія Zero-Knowledge та автономність офлайн',
  point1Title: 'Справжній Zero-Knowledge (Без сервера)',
  point1Body:
    'Ваші файли, паролі та ключі ніколи не залишають пристрій. Усі операції виконуються виключно в локальній оперативній пам’яті (RAM).',
  point2Title: 'Подвійний постквантовий замок',
  point2Body:
    'Гібридний захист стандарту NIST (ML-KEM-768 + AES-256-GCM) із формуванням ключа з пароля (PBKDF2-SHA512), стійкий до найсучаснішого ШІ та сумісний із вимогами NIS2.',
  point3Title: 'Працює навіть Офлайн',
  point3Body:
    'Встановіть додаток на свій пристрій та шифруйте чи розблоковуйте файли повністю автономно, навіть без підключення до інтернету.',

  lockerSecurityNoteTitle: 'Примітка безпеки',
  lockerSecurityNoteBody:
    'Примітка безпеки: Оскільки ми не зберігаємо ані ваш пароль, ані ваші ключі на наших серверах, ніхто у світі — навіть ми — не зможе відновити ваші файли в разі їх втрати. Зберігайте їх надійно.',
};

const ZH: PwaLocalePack = {
  installAppFull: '将应用安装到设备',
  installAppCompact: '安装应用',
  offlineBadgeLabel: '离线模式已启用 — 本地 PQC 加密已就绪',
  iosGuideTitle: '在 iPhone / iPad (iOS Safari) 上安装',
  iosGuideSubtitle: '将 Quantum Engine 添加到主屏幕，即可完全离线加密文件：',
  iosGuideStep1: '1. 点击 Safari 工具栏中的「分享」按钮（带向上箭头的方框）。',
  iosGuideStep2: '2. 向下滚动并点击「添加到主屏幕」。',
  iosGuideStep3: '3. 点击右上角的「添加」，即可在独立离线模式下启动应用。',
  desktopGuideTitle: '将 Quantum Engine 安装到您的设备',
  desktopGuideDesc:
    'PWA 不会下载 .exe 或 .apk 安装包，而是由浏览器直接完成安装。请打开浏览器菜单（Chrome / Edge / Android 中的 ⋮ 菜单）并选择「安装 Quantum Engine」。注意：若当前处于嵌入式预览/iframe 中，请先在独立浏览器标签页中打开应用。',
  closeModal: '关闭',

  bannerHeading: '零知识安全架构与完全离线运行',
  point1Title: '真正的零知识（零服务器接触）',
  point1Body: '您的文件、密码和密钥永远不会离开您的设备。所有计算仅在本地临时内存 (RAM) 中完成。',
  point2Title: '后量子双重锁',
  point2Body:
    'NIST 认证的混合防护 (ML-KEM-768 + AES-256-GCM) 结合密码密钥派生 (PBKDF2-SHA512)，专为抵御最先进 AI 攻击而设计并符合 NIS2 合规要求。',
  point3Title: '完全支持离线运行',
  point3Body: '将应用安装到您的设备后，即使在没有网络连接的飞行模式下，也能完全自主地加密或解锁文件。',

  lockerSecurityNoteTitle: '安全提示',
  lockerSecurityNoteBody:
    '安全提示：由于我们不会在服务器上保存您的密码或密钥，一旦遗失，世界上没有任何人（包括我们）能够找回您的文件。请务必妥善保管。',
};

const JA: PwaLocalePack = {
  installAppFull: 'デバイスにアプリをインストール',
  installAppCompact: 'アプリ導入',
  offlineBadgeLabel: 'オフラインモード有効 — ローカルPQC暗号化準備完了',
  iosGuideTitle: 'iPhone / iPad (iOS Safari) にインストール',
  iosGuideSubtitle: 'オフラインでも暗号化できるよう、Quantum Engine をホーム画面に追加します：',
  iosGuideStep1: '1. Safari ツールバーの「共有」ボタン（上向き矢印の四角）をタップします。',
  iosGuideStep2: '2. 下にスクロールして「ホーム画面に追加」をタップします。',
  iosGuideStep3: '3. 右上の「追加」をタップすると、独立したオフラインアプリとして起動できます。',
  desktopGuideTitle: 'Quantum Engine をデバイスにインストール',
  desktopGuideDesc:
    'PWA は .exe や .apk ファイルをダウンロードせず、ブラウザから直接インストールされます。メニュー（Chrome / Edge / Android の ⋮）から「Quantum Engine をインストール」を選択してください。プレビュー／iframe 内の場合は先に独立したブラウザタブで開いてください。',
  closeModal: '閉じる',

  bannerHeading: 'ゼロ知識アーキテクチャ＆完全オフライン対応',
  point1Title: '真のゼロ知識（サーバー送信ゼロ）',
  point1Body:
    'ファイル、パスワード、鍵がデバイス外へ送信されることは一切ありません。すべての処理はローカルの一時メモリ（RAM）内のみで完結します。',
  point2Title: '耐量子デュアルロック',
  point2Body:
    'NIST認証ハイブリッド保護（ML-KEM-768 + AES-256-GCM）とパスワード鍵導出（PBKDF2-SHA512）の組み合わせにより、高度なAIに耐性を持ちNIS2要件にも準拠します。',
  point3Title: 'オフラインでも完全に動作',
  point3Body:
    'デバイスにアプリをインストールすれば、インターネット接続がなくても完全に自律してファイルの暗号化・復号が可能です。',

  lockerSecurityNoteTitle: 'セキュリティに関するご注意',
  lockerSecurityNoteBody:
    'セキュリティに関するご注意：パスワードや鍵は当社のサーバーに一切保存されないため、紛失された場合、世界中の誰も（当社を含め）ファイルを復元することはできません。大切に保管してください。',
};

const KO: PwaLocalePack = {
  installAppFull: '기기에 앱 설치하기',
  installAppCompact: '앱 설치',
  offlineBadgeLabel: '오프라인 모드 활성 — 로컬 PQC 암호화 준비 완료',
  iosGuideTitle: 'iPhone / iPad (iOS Safari)에 설치',
  iosGuideSubtitle: '인터넷 없이도 파일을 암호화하려면 Quantum Engine을 홈 화면에 추가하세요:',
  iosGuideStep1: '1. Safari 도구 막대에서 공유 버튼(위쪽 화살표가 있는 사각형)을 탭합니다.',
  iosGuideStep2: '2. 아래로 스크롤하여 "홈 화면에 추가"를 탭합니다.',
  iosGuideStep3: '3. 오른쪽 상단의 "추가"를 탭하면 독립 오프라인 앱으로 실행됩니다.',
  desktopGuideTitle: '기기에 Quantum Engine 설치',
  desktopGuideDesc:
    'PWA는 .exe 또는 .apk 파일을 다운로드하지 않고 브라우저에서 직접 설치됩니다. 메뉴(Chrome / Edge / Android의 ⋮)에서 "Quantum Engine 설치"를 선택하세요. 미리보기/iframe 내부인 경우 먼저 별도의 브라우저 탭에서 앱을 열어주세요.',
  closeModal: '닫기',

  bannerHeading: '제로 지식 보안 아키텍처 및 완전 오프라인 자율 실행',
  point1Title: '진정한 제로 지식 (서버 전송 없음)',
  point1Body:
    '파일, 비밀번호 및 키는 기기를 절대 벗어나지 않습니다. 모든 처리는 오직 로컬 임시 메모리(RAM) 내에서만 수행됩니다.',
  point2Title: '이중 양자 내성 잠금장치',
  point2Body:
    'NIST 인증 하이브리드 보호(ML-KEM-768 + AES-256-GCM)와 비밀번호 키 파생(PBKDF2-SHA512)을 결합하여 고도화된 AI 공격을 방어하고 NIS2 요구사항을 충족합니다.',
  point3Title: '오프라인에서도 완벽 작동',
  point3Body:
    '기기에 앱을 설치하면 인터넷 연결이 전혀 없는 상태에서도 완벽하게 독립적으로 파일을 암호화하거나 잠금 해제할 수 있습니다.',

  lockerSecurityNoteTitle: '보안 안내',
  lockerSecurityNoteBody:
    '보안 안내: 당사 서버에는 사용자의 비밀번호나 키를 일절 저장하지 않으므로, 분실 시 당사를 포함해 전 세계 누구도 파일을 복구할 수 없습니다. 안전하게 보관하세요.',
};

const PACKS: Record<ClassicalLang, PwaLocalePack> = {
  it: IT,
  en: EN,
  fr: FR,
  de: DE,
  es: ES,
  ru: RU,
  uk: UK,
  zh: ZH,
  ja: JA,
  ko: KO,
};

export function getPwaUi(lang: string): PwaLocalePack {
  return PACKS[resolveClassicalLang(lang)] ?? IT;
}
