export interface HelpSubmoduleItem {
  id: string;
  title: string;
  summary: string;
  steps: string[];
  targetSection?: string;
}

export interface HelpModuleGuide {
  id: string;
  title: string;
  tag: string;
  description: string;
  quickAction?: string;
  submodules: HelpSubmoduleItem[];
}

export interface HelpSubjectOption {
  value: string;
  label: string;
}

export interface HelpCenterPack {
  subjects: HelpSubjectOption[];
  modules: HelpModuleGuide[];
  unresolvedTitle: string;
  unresolvedDesc: string;
  unresolvedCta: string;
  selectModuleHint: string;
  backToModules: string;
  inlineMessageError: string;
  allModulesHeading: string;
  submodulesHeading: string;
}

const IT_MODULES: HelpModuleGuide[] = [
  {
    id: 'agent_ai',
    title: 'Agent AI & Ottimizzazione',
    tag: 'AI / BI',
    description: 'Importa dataset CSV/Excel, formula problemi combinatori e lancia risoluzioni ibride o simulate.',
    quickAction: 'agent_ai',
    submodules: [
      {
        id: 'ai_csv',
        title: 'Caricamento Dataset & Validazione',
        summary: 'Cosa controllare se il CSV non viene letto correttamente.',
        steps: [
          'Verifica che il file sia in UTF-8 con intestazioni sulla prima riga.',
          'Controlla il separatore (virgola o punto e virgola) e rimuovi righe vuote finali.',
          'Se il file supera la soglia locale, campiona le righe più rilevanti prima dell’analisi.',
        ],
        targetSection: 'agent_ai',
      },
      {
        id: 'ai_formulation',
        title: 'Formulazione QUBO / Ottimizzazione',
        summary: 'Come ottenere risultati coerenti scegliendo vincoli e obiettivi chiari.',
        steps: [
          'Indica chiaramente la variabile obiettivo (es. minimizza costi o ritardi).',
          'Limita i vincoli obbligatori alle sole regole inderogabili per ridurre le dimensioni del problema.',
          'Confronta sempre lo scenario classico di riferimento con il risultato quantistico.',
        ],
        targetSection: 'agent_ai',
      },
    ],
  },
  {
    id: 'cineca_dama',
    title: 'CINECA DAMA & HPC',
    tag: 'HPC / QPU',
    description: 'Preparazione ed esecuzione di workflow quantistici e ibridi su infrastruttura CINECA.',
    quickAction: 'send_to_dama',
    submodules: [
      {
        id: 'dama_setup',
        title: 'Configurazione Job & Bundle',
        summary: 'Controllo parametri prima dell’invio su code HPC o QPU.',
        steps: [
          'Segui i passaggi del wizard scegliendo lo scenario classico o quantistico.',
          'Verifica che il numero di shots e il backend (SOL/NOX o simulatore) corrispondano al budget previsto.',
          'Conserva sempre l’ID job generato per recuperare i risultati o estrarre seed QRNG.',
        ],
        targetSection: 'send_to_dama',
      },
      {
        id: 'dama_results',
        title: 'Lettura Risultati & Errori di Coda',
        summary: 'Come interpretare stati in attesa o interruzioni temporanee.',
        steps: [
          'Uno stato in coda può richiedere più tempo durante i picchi HPC.',
          'Esporta il file JSON dei conteggi (`qrmi_results.json`) per riutilizzarlo anche nello strumento Chiavi PQC.',
          'In caso di errore persistente di autorizzazione, contatta l’admin indicando l’ID del job.',
        ],
        targetSection: 'send_to_dama',
      },
    ],
  },
  {
    id: 'ibm_gateway',
    title: 'IBM Quantum Gateway',
    tag: 'IBM QPU',
    description: 'Invio circuiti su hardware reale IBM Quantum, monitoraggio job e gestione code.',
    quickAction: 'send_to_ibm',
    submodules: [
      {
        id: 'ibm_jobs',
        title: 'Esecuzione & Stato Job',
        summary: 'Controllare i job inviati e scaricare i conteggi di misura.',
        steps: [
          'Verifica la disponibilità del backend prima di inviare circuiti complessi.',
          'Riduci la profondità del circuito se il rumore degrada la fedeltà dei risultati.',
          'I job completati con conteggi possono essere importati in Chiavi PQC come seed entropico.',
        ],
        targetSection: 'send_to_ibm',
      },
      {
        id: 'ibm_noise',
        title: 'Gestione Rumore NISQ',
        summary: 'Applicare mitigazione degli errori sui dispositivi rumorosi.',
        steps: [
          'Usa tecniche di mitigazione degli errori di lettura/gate quando disponibili nel flusso IBM.',
          'Confronta esecuzione simulata senza rumore ed esecuzione reale su QPU.',
        ],
        targetSection: 'realq',
      },
    ],
  },
  {
    id: 'pqc_keys',
    title: 'Chiavi PQC (KEM & Firma Digitale)',
    tag: 'FIPS 203/204/205',
    description: 'Generazione zero-knowledge nel browser di chiavi ML-KEM-768, ibride X25519 e firme ML-DSA-65 / SLH-DSA.',
    quickAction: 'pqc_group',
    submodules: [
      {
        id: 'keys_kem',
        title: 'Generatore Chiavi KEM',
        summary: 'Creazione guidata di coppie ibride o pure ML-KEM-768 e sblocco backup JSON.',
        steps: [
          'Scegli nel wizard se generare una nuova coppia o sbloccare un backup JSON `MLKEM768-KDF-V1`.',
          'La modalità Ibrida (`X25519 + ML-KEM-768`) è raccomandata per la transizione.',
          'Se proteggi il backup con password, salvala in un gestore sicuro: non è recuperabile.',
        ],
        targetSection: 'pqc_group',
      },
      {
        id: 'keys_qpu',
        title: 'Entropia & Seed QPU (IBM/CINECA/ANU)',
        summary: 'Integrazione opzionale di conteggi quantistici reali con WebCrypto CSPRNG.',
        steps: [
          'Seleziona "Seed da QPU" nel passo Entropia del wizard KEM.',
          'Importa i conteggi JSON reali o cattura entropia ottica ANU tramite il proxy backend.',
          'Il seed viene sottoposto a debiasing Von Neumann e miscelato via HKDF-SHA512.',
        ],
        targetSection: 'pqc_group',
      },
      {
        id: 'keys_sign',
        title: 'Suite Firma Digitale (ML-DSA-65 & SLH-DSA)',
        summary: 'Firma e verifica documenti localmente senza inviare dati al server.',
        steps: [
          'Usa `ML-DSA-65` (FIPS 204) per firme rapide e compatte.',
          'Usa `SLH-DSA-SHAKE-128s/192s` (FIPS 205) per sicurezza hash-based conservativa con firme più grandi.',
        ],
        targetSection: 'pqc_group',
      },
    ],
  },
  {
    id: 'pqc_locker',
    title: 'Cassaforte PQC (Locker QFV1)',
    tag: 'AES-256-GCM',
    description: 'Cifra e decifra messaggi e file interamente nella RAM del browser con schema QFV1.',
    quickAction: 'pqc_group',
    submodules: [
      {
        id: 'locker_enc',
        title: 'Cifratura Testi e File',
        summary: 'Procedura guidata per creare pacchetti `.vault` protetti.',
        steps: [
          'Nel wizard seleziona Cifra, poi scegli se proteggere testo, file o entrambi.',
          'Imposta lo schema (consigliato Ibrido `X25519 + ML-KEM-768`) e una password opzionale PQKDF1.',
          'Salva sempre sia il payload `.vault` che le due chiavi HEX (`encKey` e `unlockKey`).',
        ],
        targetSection: 'pqc_group',
      },
      {
        id: 'locker_dec',
        title: 'Decifra & Errori Comuni',
        summary: 'Cosa verificare se la decifra fallisce.',
        steps: [
          'Controlla di non aver troncato spazi o caratteri finali nelle due chiavi HEX.',
          'Se il payload è contrassegnato come protetto da password, inserisci la password esatta usata in cifratura.',
          'Tutta la decifra avviene in locale: i file non vengono mai caricati su server esterni.',
        ],
        targetSection: 'pqc_group',
      },
    ],
  },
  {
    id: 'cbom_scanner',
    title: 'Scanner CBOM & CycloneDX',
    tag: 'CDX 1.7 / 1.6',
    description: 'Analisi offline zero-upload di file, codice sorgente, configurazioni TLS e certificati PEM.',
    quickAction: 'pqc_group',
    submodules: [
      {
        id: 'cbom_input',
        title: 'Caricamento File, Incolla Codice/PEM o Preset',
        summary: 'Scegli l’origine dentro il wizard per vedere solo il pannello che ti serve.',
        steps: [
          'Al Passo 1 del wizard scegli tra Carica file, Incolla testo/PEM o Progetti di prova.',
          'Nessun file viene memorizzato o trasmesso a server esterni: l’analisi avviene solo nel browser.',
          'Il riepilogo aggregato aggiorna localmente gli indicatori del Cyber Quantum Hub.',
        ],
        targetSection: 'pqc_group',
      },
      {
        id: 'cbom_export',
        title: 'Export CycloneDX 1.7 vs 1.6 & CA P-256',
        summary: 'Quale standard scegliere e come leggere gli avvisi TLS/HTTPS.',
        steps: [
          'Usa `CycloneDX 1.7` (preselezionato) per audit moderni e campi crittografici standardizzati.',
          'Usa `CycloneDX 1.6` solo se devi importare il file in strumenti legacy non aggiornati.',
          'Controlla eventuali avvisi separati sulle catene CA `ECDSA P-256` per la compatibilità browser.',
        ],
        targetSection: 'pqc_group',
      },
    ],
  },
  {
    id: 'cyber_hub',
    title: 'Cyber Quantum Hub & Report CDA',
    tag: 'GRC / NIS2',
    description: 'Catalogo informativo di moduli operativi cybersecurity, piani d’azione e export PDF.',
    quickAction: 'cyber_hub',
    submodules: [
      {
        id: 'hub_guide',
        title: 'Indicatori Reali vs Valori Dimostrativi',
        summary: 'Come interpretare la Control Room e l’avviso Guida informativa.',
        steps: [
          'Quando non è presente una scansione CBOM locale recente, gli indicatori sono contrassegnati come "Valori dimostrativi".',
          'Esegui prima una scansione nello Scanner CBOM per aggiornare i KPI aggregati in locale.',
          'I contenuti hanno scopo informativo e non sostituiscono audit, certificazioni o pareri legali.',
        ],
        targetSection: 'cyber_hub',
      },
      {
        id: 'hub_pdf',
        title: 'Export Report CDA in PDF',
        summary: 'Contenuti inclusi nel riepilogo esecutivo PDF.',
        steps: [
          'Il PDF riporta in pagina 1 la nota "Guida informativa" con la data di aggiornamento.',
          'Include il riepilogo moduli attivi, urgenti attivi e urgenti non ancora attivi.',
          'Termina con la sezione "Prossime azioni consigliate" ordinata per urgenza.',
        ],
        targetSection: 'cyber_hub',
      },
    ],
  },
  {
    id: 'pqc_chat',
    title: 'Chat E2EE Post-Quantistica',
    tag: 'E2EE',
    description: 'Messaggistica cifrata end-to-end basata su chiavi post-quantistiche.',
    quickAction: 'pqc_group',
    submodules: [
      {
        id: 'chat_keys',
        title: 'Scambio Chiavi & Sessioni',
        summary: 'Come avviare una sessione cifrata in sicurezza.',
        steps: [
          'Condividi esclusivamente la chiave pubblica, mai la chiave privata.',
          'Verifica l’impronta della chiave su un canale secondario prima di scambiare dati sensibili.',
        ],
        targetSection: 'pqc_group',
      },
    ],
  },
];

const EN_MODULES: HelpModuleGuide[] = [
  {
    id: 'agent_ai',
    title: 'Agent AI & Optimization',
    tag: 'AI / BI',
    description: 'Import CSV/Excel datasets, formulate combinatorial problems, and run hybrid or simulated solvers.',
    quickAction: 'agent_ai',
    submodules: [
      {
        id: 'ai_csv',
        title: 'Dataset Upload & Validation',
        summary: 'What to check if your CSV fails to parse cleanly.',
        steps: [
          'Ensure the file is UTF-8 encoded with headers on the first row.',
          'Check the delimiter (comma or semicolon) and remove trailing blank rows.',
          'If the file exceeds local thresholds, sample the most relevant rows first.',
        ],
        targetSection: 'agent_ai',
      },
      {
        id: 'ai_formulation',
        title: 'QUBO / Optimization Formulation',
        summary: 'How to achieve coherent results with clear objectives and constraints.',
        steps: [
          'State the target variable clearly (e.g., minimize cost or delay).',
          'Keep hard constraints strictly minimal to avoid exploding problem size.',
          'Always compare the classical baseline against the quantum-inspired result.',
        ],
        targetSection: 'agent_ai',
      },
    ],
  },
  {
    id: 'cineca_dama',
    title: 'CINECA DAMA & HPC',
    tag: 'HPC / QPU',
    description: 'Prepare and execute quantum and hybrid workflows on CINECA infrastructure.',
    quickAction: 'send_to_dama',
    submodules: [
      {
        id: 'dama_setup',
        title: 'Job & Bundle Setup',
        summary: 'Parameter checks before submitting to HPC or QPU queues.',
        steps: [
          'Follow the guided wizard steps (it always restarts at Step 1 when re-opened from Home).',
          'Confirm shots and backend target (SOL/NOX or emulator) match your allocation.',
          'Keep the generated job ID to retrieve results or extract QRNG entropy seeds.',
        ],
        targetSection: 'send_to_dama',
      },
      {
        id: 'dama_results',
        title: 'Reading Results & Queue Errors',
        summary: 'Understanding queued states or transient interruptions.',
        steps: [
          'Queued jobs may wait longer during peak HPC utilization.',
          'Export the JSON counts (`qrmi_results.json`) to reuse them inside PQC Keys.',
          'If authorization errors persist, contact the admin with the job ID.',
        ],
        targetSection: 'send_to_dama',
      },
    ],
  },
  {
    id: 'ibm_gateway',
    title: 'IBM Quantum Gateway',
    tag: 'IBM QPU',
    description: 'Submit circuits to real IBM Quantum hardware, monitor jobs, and manage queues.',
    quickAction: 'send_to_ibm',
    submodules: [
      {
        id: 'ibm_jobs',
        title: 'Execution & Job Status',
        summary: 'Monitor submitted jobs and download measurement counts.',
        steps: [
          'Check backend availability before submitting deep circuits.',
          'Reduce circuit depth if noise degrades result fidelity.',
          'Completed jobs with counts can be imported into PQC Keys as entropy seeds.',
        ],
        targetSection: 'send_to_ibm',
      },
      {
        id: 'ibm_noise',
        title: 'NISQ Noise Management',
        summary: 'Apply error mitigation strategies on noisy quantum hardware.',
        steps: [
          'Enable readout/gate error mitigation where available in the IBM workflow.',
          'Compare ideal noiseless simulation with real QPU execution.',
        ],
        targetSection: 'realq',
      },
    ],
  },
  {
    id: 'pqc_keys',
    title: 'PQC Keys (KEM & Digital Signature)',
    tag: 'FIPS 203/204/205',
    description: 'Zero-knowledge in-browser key generation for ML-KEM-768, hybrid X25519, and ML-DSA-65 / SLH-DSA signatures.',
    quickAction: 'pqc_group',
    submodules: [
      {
        id: 'keys_kem',
        title: 'KEM Key Generator',
        summary: 'Guided hybrid or pure ML-KEM-768 keypair generation and JSON backup unlock.',
        steps: [
          'Choose in the wizard whether to generate a new pair or unlock an `MLKEM768-KDF-V1` JSON backup.',
          'Hybrid mode (`X25519 + ML-KEM-768`) is recommended for transition safety.',
          'Store any backup password in a secure manager: it cannot be recovered.',
        ],
        targetSection: 'pqc_group',
      },
      {
        id: 'keys_qpu',
        title: 'Entropy & QPU Seed (IBM/CINECA/ANU)',
        summary: 'Optional blending of real quantum counts with WebCrypto CSPRNG.',
        steps: [
          'Select "QPU Seed" during the Entropy step of the KEM wizard.',
          'Import real JSON counts or fetch ANU optical entropy via the backend proxy.',
          'The seed goes through Von Neumann debiasing and HKDF-SHA512 conditioning.',
        ],
        targetSection: 'pqc_group',
      },
      {
        id: 'keys_sign',
        title: 'Digital Signature Suite (ML-DSA-65 & SLH-DSA)',
        summary: 'Sign and verify documents locally without uploading data.',
        steps: [
          'Use `ML-DSA-65` (FIPS 204) for fast, compact signatures.',
          'Use `SLH-DSA-SHAKE-128s/192s` (FIPS 205) for conservative hash-based security with larger signatures.',
        ],
        targetSection: 'pqc_group',
      },
    ],
  },
  {
    id: 'pqc_locker',
    title: 'PQC Locker (QFV1)',
    tag: 'AES-256-GCM',
    description: 'Encrypt and decrypt messages and files entirely in browser RAM using QFV1.',
    quickAction: 'pqc_group',
    submodules: [
      {
        id: 'locker_enc',
        title: 'Encrypting Text & Files',
        summary: 'Guided workflow to create protected `.vault` packages.',
        steps: [
          'Choose Encrypt in the wizard, then pick text, file, or both.',
          'Select the scheme (Hybrid `X25519 + ML-KEM-768` recommended) and optional PQKDF1 password.',
          'Always save both the `.vault` payload and both HEX keys (`encKey` and `unlockKey`).',
        ],
        targetSection: 'pqc_group',
      },
      {
        id: 'locker_dec',
        title: 'Decrypt & Common Errors',
        summary: 'What to verify if decryption fails.',
        steps: [
          'Ensure no characters or trailing spaces were truncated in either HEX key.',
          'If the payload requires a password, enter the exact password used during encryption.',
          'All decryption runs locally: files are never uploaded to external servers.',
        ],
        targetSection: 'pqc_group',
      },
    ],
  },
  {
    id: 'cbom_scanner',
    title: 'CBOM Scanner & CycloneDX',
    tag: 'CDX 1.7 / 1.6',
    description: 'Zero-upload offline scanning of files, source code, TLS configs, and PEM certificates.',
    quickAction: 'pqc_group',
    submodules: [
      {
        id: 'cbom_input',
        title: 'Upload File, Paste Code/PEM or Presets',
        summary: 'Pick the input source inside the wizard to show only the relevant panel.',
        steps: [
          'In Step 1 pick Upload file, Paste code/PEM, or Sample projects.',
          'No files are stored or sent to external servers: scanning runs strictly in your browser.',
          'Aggregate scan counts update the Cyber Quantum Hub indicators locally.',
        ],
        targetSection: 'pqc_group',
      },
      {
        id: 'cbom_export',
        title: 'CycloneDX 1.7 vs 1.6 Export & CA P-256',
        summary: 'Which spec version to pick and how to read TLS/HTTPS notices.',
        steps: [
          'Use `CycloneDX 1.7` (preselected) for modern audits and standardized crypto properties.',
          'Use `CycloneDX 1.6` only for legacy tooling compatibility.',
          'Review separate CA `ECDSA P-256` chain warnings for browser compatibility.',
        ],
        targetSection: 'pqc_group',
      },
    ],
  },
  {
    id: 'cyber_hub',
    title: 'Cyber Quantum Hub & Board Report',
    tag: 'GRC / NIS2',
    description: 'Informational catalog of operational cybersecurity modules, action plans, and PDF export.',
    quickAction: 'cyber_hub',
    submodules: [
      {
        id: 'hub_guide',
        title: 'Real Indicators vs Demo Values',
        summary: 'How to read the Control Room KPIs and informational guide box.',
        steps: [
          'Without a recent local CBOM scan, indicators are clearly labeled as "Demo values".',
          'Run a scan inside the CBOM Scanner first to populate local aggregate KPIs.',
          'Contents are informational only and do not replace audits, certifications, or legal advice.',
        ],
        targetSection: 'cyber_hub',
      },
      {
        id: 'hub_pdf',
        title: 'Board Report PDF Export',
        summary: 'What is included in the executive PDF summary.',
        steps: [
          'Page 1 opens with the "Informational Guide" box and update date before indicators.',
          'Includes summary counts for active, active-urgent, and urgent-not-yet-active modules.',
          'Ends with "Recommended next actions" ordered by urgency.',
        ],
        targetSection: 'cyber_hub',
      },
    ],
  },
  {
    id: 'pqc_chat',
    title: 'Post-Quantum E2EE Chat',
    tag: 'E2EE',
    description: 'End-to-end encrypted messaging backed by post-quantum keys.',
    quickAction: 'pqc_group',
    submodules: [
      {
        id: 'chat_keys',
        title: 'Key Exchange & Sessions',
        summary: 'How to start an encrypted session safely.',
        steps: [
          'Share only your public key, never your private key.',
          'Verify key fingerprints on a secondary channel before sending sensitive data.',
        ],
        targetSection: 'pqc_group',
      },
    ],
  },
];

const EN_SUBJECTS: HelpSubjectOption[] = [
  { value: 'agent_ai', label: 'Agent AI / Optimization & CSV Datasets' },
  { value: 'cineca_dama', label: 'CINECA DAMA / HPC & QPU Execution' },
  { value: 'ibm_gateway', label: 'IBM Quantum Gateway / Jobs & Tokens' },
  { value: 'pqc_kem', label: 'PQC KEM Keys (ML-KEM-768 / Hybrid X25519)' },
  { value: 'pqc_sign', label: 'PQC Digital Signature Suite (ML-DSA-65 / SLH-DSA)' },
  { value: 'pqc_locker', label: 'PQC Locker (QFV1 / Encrypt & Decrypt)' },
  { value: 'cbom_scanner', label: 'CBOM Scanner / CycloneDX 1.7 & 1.6 Export' },
  { value: 'pqc_chat', label: 'Post-Quantum E2EE Chat' },
  { value: 'cyber_hub', label: 'Cyber Quantum Hub / Board PDF Report' },
  { value: 'nisq_noise', label: 'NISQ Noise Management & Error Mitigation' },
  { value: 'account_license', label: 'Account, Licenses, Roles & Access' },
  { value: 'bug_report', label: 'Bug Report / Technical Error' },
  { value: 'feature_consulting', label: 'Feature Request / Consulting' },
  { value: 'other', label: 'Other topic' },
];

const PACKS: Record<string, HelpCenterPack> = {
  it: {
    subjects: [
      { value: 'agent_ai', label: 'Agent AI / Ottimizzazione e Dataset CSV' },
      { value: 'cineca_dama', label: 'CINECA DAMA / Esecuzione HPC & QPU' },
      { value: 'ibm_gateway', label: 'IBM Quantum Gateway / Job & Token' },
      { value: 'pqc_kem', label: 'Chiavi PQC KEM (ML-KEM-768 / Ibrido X25519)' },
      { value: 'pqc_sign', label: 'Suite Firma Digitale PQC (ML-DSA-65 / SLH-DSA)' },
      { value: 'pqc_locker', label: 'Cassaforte PQC (QFV1 / Cifratura & Decifra)' },
      { value: 'cbom_scanner', label: 'Scanner CBOM / Export CycloneDX 1.7 e 1.6' },
      { value: 'pqc_chat', label: 'Chat E2EE Post-Quantistica' },
      { value: 'cyber_hub', label: 'Cyber Quantum Hub / Report CDA PDF' },
      { value: 'nisq_noise', label: 'Gestione Rumore NISQ & Mitigazione Errori' },
      { value: 'account_license', label: 'Account, Licenze, Ruoli e Accessi' },
      { value: 'bug_report', label: 'Segnalazione Bug / Errore Tecnico' },
      { value: 'feature_consulting', label: 'Richiesta Nuova Funzionalità / Consulenza' },
      { value: 'other', label: 'Altro argomento' },
    ],
    modules: IT_MODULES,
    unresolvedTitle: 'Non hai risolto il problema?',
    unresolvedDesc:
      'Se la guida qui sopra non è bastata a chiarire il dubbio o hai trovato un errore, scrivi direttamente all’amministratore indicando il modulo e i dettagli del problema.',
    unresolvedCta: 'Vai a Contatta Admin',
    selectModuleHint: 'Clicca un modulo per esplorare i sottomoduli e le soluzioni guidate.',
    backToModules: 'Tutti i moduli',
    inlineMessageError: 'Inserisci una descrizione del problema o della richiesta prima di inviare.',
    allModulesHeading: 'Moduli della piattaforma',
    submodulesHeading: 'Sottomoduli e guide rapide',
  },
  en: {
    subjects: EN_SUBJECTS,
    modules: EN_MODULES,
    unresolvedTitle: 'Still need help?',
    unresolvedDesc:
      'If the module guides did not solve your issue, switch to Contact Admin and share the module name and details.',
    unresolvedCta: 'Go to Contact Admin',
    selectModuleHint: 'Click a module to expand its submodules and guided steps.',
    backToModules: 'All modules',
    inlineMessageError: 'Please describe your issue or request before sending.',
    allModulesHeading: 'Platform Modules',
    submodulesHeading: 'Submodules & Quick Guides',
  },
  zh: {
    subjects: EN_SUBJECTS.map((s) => {
      const m: Record<string, string> = {
        agent_ai: 'Agent AI / 优化与 CSV 数据集',
        cineca_dama: 'CINECA DAMA / HPC 与 QPU 执行',
        ibm_gateway: 'IBM Quantum 网关 / 任务与令牌',
        pqc_kem: 'PQC KEM 密钥（ML-KEM-768 / 混合 X25519）',
        pqc_sign: 'PQC 数字签名套件（ML-DSA-65 / SLH-DSA）',
        pqc_locker: 'PQC 保险箱（QFV1 / 加密与解密）',
        cbom_scanner: 'CBOM 扫描器 / CycloneDX 1.7 与 1.6 导出',
        pqc_chat: '后量子 E2EE 聊天',
        cyber_hub: 'Cyber Quantum Hub / 董事会 PDF 报告',
        nisq_noise: 'NISQ 噪声管理与错误缓解',
        account_license: '账号、许可证、角色与权限',
        bug_report: '错误反馈 / 技术问题',
        feature_consulting: '新功能需求 / 咨询服务',
        other: '其他主题',
      };
      return { value: s.value, label: m[s.value] ?? s.label };
    }),
    modules: EN_MODULES,
    unresolvedTitle: '问题仍未解决？',
    unresolvedDesc: '如果上述模块指南未能解决您的问题，请切换至“联系管理员”并说明模块名称及详细情况。',
    unresolvedCta: '前往联系管理员',
    selectModuleHint: '点击任意模块以展开子模块与操作指南。',
    backToModules: '所有模块',
    inlineMessageError: '发送前请先描述您的问题或需求。',
    allModulesHeading: '平台模块',
    submodulesHeading: '子模块与快速指南',
  },
  ja: {
    subjects: EN_SUBJECTS.map((s) => {
      const m: Record<string, string> = {
        agent_ai: 'Agent AI / 最適化と CSV データセット',
        cineca_dama: 'CINECA DAMA / HPC・QPU 実行',
        ibm_gateway: 'IBM Quantum ゲートウェイ / ジョブとトークン',
        pqc_kem: 'PQC KEM 鍵（ML-KEM-768 / ハイブリッド X25519）',
        pqc_sign: 'PQC 電子署名スイート（ML-DSA-65 / SLH-DSA）',
        pqc_locker: 'PQC 金庫（QFV1 / 暗号化と復号）',
        cbom_scanner: 'CBOM スキャナー / CycloneDX 1.7・1.6 出力',
        pqc_chat: '耐量子 E2EE チャット',
        cyber_hub: 'Cyber Quantum Hub / 監査 PDF レポート',
        nisq_noise: 'NISQ ノイズ管理とエラー軽減',
        account_license: 'アカウント・ライセンス・権限',
        bug_report: 'バグ報告 / 技術エラー',
        feature_consulting: '新機能要望 / コンサルティング',
        other: 'その他のトピック',
      };
      return { value: s.value, label: m[s.value] ?? s.label };
    }),
    modules: EN_MODULES,
    unresolvedTitle: '解決しませんでしたか？',
    unresolvedDesc: 'ガイドで解決しない場合は、「管理者へ連絡」からモジュール名と詳細をお知らせください。',
    unresolvedCta: '管理者へ連絡を開く',
    selectModuleHint: 'モジュールをクリックしてサブモジュールと手順を表示します。',
    backToModules: 'すべてのモジュール',
    inlineMessageError: '送信前に問題またはリクエストの内容を入力してください。',
    allModulesHeading: 'プラットフォームモジュール',
    submodulesHeading: 'サブモジュールとクイックガイド',
  },
  ko: {
    subjects: EN_SUBJECTS.map((s) => {
      const m: Record<string, string> = {
        agent_ai: 'Agent AI / 최적화 및 CSV 데이터셋',
        cineca_dama: 'CINECA DAMA / HPC 및 QPU 실행',
        ibm_gateway: 'IBM Quantum 게이트웨이 / 작업 및 토큰',
        pqc_kem: 'PQC KEM 키 (ML-KEM-768 / 하이브리드 X25519)',
        pqc_sign: 'PQC 전자서명 스위트 (ML-DSA-65 / SLH-DSA)',
        pqc_locker: 'PQC 금고 (QFV1 / 암호화 및 복호화)',
        cbom_scanner: 'CBOM 스캐너 / CycloneDX 1.7 & 1.6 내보내기',
        pqc_chat: '양자내성 E2EE 채팅',
        cyber_hub: 'Cyber Quantum Hub / 이사회 PDF 보고서',
        nisq_noise: 'NISQ 노이즈 관리 및 오류 완화',
        account_license: '계정, 라이선스, 역할 및 접근 권한',
        bug_report: '버그 신고 / 기술 오류',
        feature_consulting: '신규 기능 요청 / 컨설팅',
        other: '기타 주제',
      };
      return { value: s.value, label: m[s.value] ?? s.label };
    }),
    modules: EN_MODULES,
    unresolvedTitle: '아직 해결되지 않으셨나요?',
    unresolvedDesc: '위 가이드로 해결되지 않은 경우, 관리자 문의에서 모듈명과 세부 내용을 보내주세요.',
    unresolvedCta: '관리자 문의로 이동',
    selectModuleHint: '모듈을 클릭하면 하위 모듈과 단계별 안내가 표시됩니다.',
    backToModules: '전체 모듈',
    inlineMessageError: '보내기 전에 문제 또는 요청 내용을 입력하세요.',
    allModulesHeading: '플랫폼 모듈',
    submodulesHeading: '하위 모듈 및 빠른 가이드',
  },
  de: {
    subjects: EN_SUBJECTS.map((s) => {
      const m: Record<string, string> = {
        agent_ai: 'Agent AI / Optimierung & CSV-Datensätze',
        cineca_dama: 'CINECA DAMA / HPC- & QPU-Ausführung',
        ibm_gateway: 'IBM Quantum Gateway / Jobs & Token',
        pqc_kem: 'PQC KEM-Schlüssel (ML-KEM-768 / Hybrid X25519)',
        pqc_sign: 'PQC Signatur-Suite (ML-DSA-65 / SLH-DSA)',
        pqc_locker: 'PQC Tresor (QFV1 / Ver- & Entschlüsselung)',
        cbom_scanner: 'CBOM Scanner / CycloneDX 1.7 & 1.6 Export',
        pqc_chat: 'Post-Quanten-E2EE-Chat',
        cyber_hub: 'Cyber Quantum Hub / Vorstands-PDF-Bericht',
        nisq_noise: 'NISQ-Rauschmanagement & Fehlerminderung',
        account_license: 'Konto, Lizenzen, Rollen & Zugriff',
        bug_report: 'Fehlermeldung / Technisches Problem',
        feature_consulting: 'Funktionswunsch / Beratung',
        other: 'Anderes Thema',
      };
      return { value: s.value, label: m[s.value] ?? s.label };
    }),
    modules: EN_MODULES,
    unresolvedTitle: 'Noch keine Lösung gefunden?',
    unresolvedDesc: 'Wenn die Modulleitfäden nicht geholfen haben, kontaktieren Sie den Admin mit Modulname und Details.',
    unresolvedCta: 'Admin kontaktieren',
    selectModuleHint: 'Klicken Sie auf ein Modul, um Untermodule und Schritte anzuzeigen.',
    backToModules: 'Alle Module',
    inlineMessageError: 'Bitte beschreiben Sie Ihr Anliegen vor dem Senden.',
    allModulesHeading: 'Plattform-Module',
    submodulesHeading: 'Untermodule & Kurzanleitungen',
  },
  fr: {
    subjects: EN_SUBJECTS.map((s) => {
      const m: Record<string, string> = {
        agent_ai: 'Agent AI / Optimisation & jeux CSV',
        cineca_dama: 'CINECA DAMA / Exécution HPC & QPU',
        ibm_gateway: 'IBM Quantum Gateway / Jobs & Jetons',
        pqc_kem: 'Clés PQC KEM (ML-KEM-768 / Hybride X25519)',
        pqc_sign: 'Suite de signature PQC (ML-DSA-65 / SLH-DSA)',
        pqc_locker: 'Coffre PQC (QFV1 / Chiffrement & Déchiffrement)',
        cbom_scanner: 'Scanner CBOM / Export CycloneDX 1.7 & 1.6',
        pqc_chat: 'Chat E2EE post-quantique',
        cyber_hub: 'Cyber Quantum Hub / Rapport PDF Conseil',
        nisq_noise: 'Gestion du bruit NISQ & atténuation d’erreurs',
        account_license: 'Compte, licences, rôles et accès',
        bug_report: 'Signalement de bug / Erreur technique',
        feature_consulting: 'Nouvelle fonctionnalité / Conseil',
        other: 'Autre sujet',
      };
      return { value: s.value, label: m[s.value] ?? s.label };
    }),
    modules: EN_MODULES,
    unresolvedTitle: 'Problème non résolu ?',
    unresolvedDesc: 'Si les guides n’ont pas suffi, écrivez à l’administrateur en indiquant le module et les détails.',
    unresolvedCta: 'Contacter l’Admin',
    selectModuleHint: 'Cliquez sur un module pour explorer ses sous-modules et guides.',
    backToModules: 'Tous les modules',
    inlineMessageError: 'Veuillez décrire votre problème ou demande avant l’envoi.',
    allModulesHeading: 'Modules de la plateforme',
    submodulesHeading: 'Sous-modules & guides rapides',
  },
  es: {
    subjects: EN_SUBJECTS.map((s) => {
      const m: Record<string, string> = {
        agent_ai: 'Agent AI / Optimización y CSV',
        cineca_dama: 'CINECA DAMA / Ejecución HPC y QPU',
        ibm_gateway: 'IBM Quantum Gateway / Trabajos y tokens',
        pqc_kem: 'Claves PQC KEM (ML-KEM-768 / Híbrido X25519)',
        pqc_sign: 'Suite de firma digital PQC (ML-DSA-65 / SLH-DSA)',
        pqc_locker: 'Caja fuerte PQC (QFV1 / Cifrado y descifrado)',
        cbom_scanner: 'Escáner CBOM / Exportación CycloneDX 1.7 y 1.6',
        pqc_chat: 'Chat E2EE postcuántico',
        cyber_hub: 'Cyber Quantum Hub / Informe PDF Consejo',
        nisq_noise: 'Gestión de ruido NISQ y mitigación de errores',
        account_license: 'Cuenta, licencias, roles y acceso',
        bug_report: 'Informe de error / Fallo técnico',
        feature_consulting: 'Solicitud de función / Consultoría',
        other: 'Otro tema',
      };
      return { value: s.value, label: m[s.value] ?? s.label };
    }),
    modules: EN_MODULES,
    unresolvedTitle: '¿Sigues necesitando ayuda?',
    unresolvedDesc: 'Si las guías no resolvieron tu duda, escribe al administrador indicando el módulo y los detalles.',
    unresolvedCta: 'Ir a Contactar Admin',
    selectModuleHint: 'Haz clic en un módulo para ver sus submódulos y pasos guiados.',
    backToModules: 'Todos los módulos',
    inlineMessageError: 'Describe tu problema o solicitud antes de enviar.',
    allModulesHeading: 'Módulos de la plataforma',
    submodulesHeading: 'Submódulos y guías rápidas',
  },
  ru: {
    subjects: EN_SUBJECTS.map((s) => {
      const m: Record<string, string> = {
        agent_ai: 'Agent AI / Оптимизация и CSV-наборы',
        cineca_dama: 'CINECA DAMA / Выполнение HPC и QPU',
        ibm_gateway: 'IBM Quantum Gateway / Задачи и токены',
        pqc_kem: 'Ключи PQC KEM (ML-KEM-768 / Гибридный X25519)',
        pqc_sign: 'Пакет ЭП PQC (ML-DSA-65 / SLH-DSA)',
        pqc_locker: 'Сейф PQC (QFV1 / Шифрование и расшифровка)',
        cbom_scanner: 'Сканер CBOM / Экспорт CycloneDX 1.7 и 1.6',
        pqc_chat: 'Постквантовый E2EE-чат',
        cyber_hub: 'Cyber Quantum Hub / PDF-отчет для совета',
        nisq_noise: 'Управление шумом NISQ и коррекция ошибок',
        account_license: 'Аккаунт, лицензии, роли и доступ',
        bug_report: 'Сообщение об ошибке / Технический сбой',
        feature_consulting: 'Запрос новой функции / Консалтинг',
        other: 'Другая тема',
      };
      return { value: s.value, label: m[s.value] ?? s.label };
    }),
    modules: EN_MODULES,
    unresolvedTitle: 'Проблема не решена?',
    unresolvedDesc: 'Если инструкции не помогли, перейдите в раздел связи с администратором и укажите модуль и детали.',
    unresolvedCta: 'Связаться с администратором',
    selectModuleHint: 'Нажмите на модуль, чтобы открыть подмодули и пошаговые инструкции.',
    backToModules: 'Все модули',
    inlineMessageError: 'Опишите проблему или запрос перед отправкой.',
    allModulesHeading: 'Модули платформы',
    submodulesHeading: 'Подмодули и краткие руководства',
  },
  uk: {
    subjects: EN_SUBJECTS.map((s) => {
      const m: Record<string, string> = {
        agent_ai: 'Agent AI / Оптимізація та CSV-набори',
        cineca_dama: 'CINECA DAMA / Виконання HPC та QPU',
        ibm_gateway: 'IBM Quantum Gateway / Завдання та токени',
        pqc_kem: 'Ключі PQC KEM (ML-KEM-768 / Гібридний X25519)',
        pqc_sign: 'Пакет ЕП PQC (ML-DSA-65 / SLH-DSA)',
        pqc_locker: 'Сейф PQC (QFV1 / Шифрування та розшифрування)',
        cbom_scanner: 'Сканер CBOM / Експорт CycloneDX 1.7 і 1.6',
        pqc_chat: 'Постквантовий E2EE-чат',
        cyber_hub: 'Cyber Quantum Hub / PDF-звіт для ради',
        nisq_noise: 'Керування шумом NISQ та пом’якшення помилок',
        account_license: 'Обліковий запис, ліцензії, ролі та доступ',
        bug_report: 'Звіт про помилку / Технічний збій',
        feature_consulting: 'Запит нової функції / Консалтинг',
        other: 'Інша тема',
      };
      return { value: s.value, label: m[s.value] ?? s.label };
    }),
    modules: EN_MODULES,
    unresolvedTitle: 'Проблема ще не вирішена?',
    unresolvedDesc: 'Якщо посібники не допомогли, зверніться до адміністратора, вказавши модуль і деталі проблеми.',
    unresolvedCta: 'Зв’язатися з адміністратором',
    selectModuleHint: 'Натисніть модуль, щоб відкрити підмодулі та покрокові поради.',
    backToModules: 'Усі модулі',
    inlineMessageError: 'Опишіть проблему або запит перед надсиланням.',
    allModulesHeading: 'Модулі платформи',
    submodulesHeading: 'Підмодулі та швидкі довідки',
  },
};

export function getHelpCenterPack(language: string): HelpCenterPack {
  return PACKS[language] ?? PACKS.en;
}
