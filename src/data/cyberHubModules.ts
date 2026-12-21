export type CyberTabId =
  | 'panoramica'
  | 'quantum_crypto'
  | 'grc_legal'
  | 'soc_antifrode'
  | 'identity_pay'
  | 'managed_academy';

export type CyberUrgency = 'Urgente Adesso' | 'Prossimi 2–4 Anni' | 'Medio-Lungo Termine';

export type CyberModuleStatus = 'ATTIVO' | 'SU RICHIESTA' | 'ROADMAP';

export type CyberRegulation =
  | 'DORA & TIBER'
  | 'AI Act'
  | 'PSD3 / FIDA'
  | 'EUDI Wallet'
  | 'NIS2 / ISO 27001';

export type CyberInternalTarget =
  | 'pqc_cbom'
  | 'pqc_locker'
  | 'pqc_keygen'
  | 'pqc_chat'
  | 'send_to_ibm'
  | 'send_to_dama'
  | 'agent_ai';

export interface CyberHubModule {
  id: number;
  code: string;
  title: string;
  tab: Exclude<CyberTabId, 'panoramica'>;
  urgency: CyberUrgency;
  status: CyberModuleStatus;
  regulations: CyberRegulation[];
  node: string;
  description: string;
  acronyms?: string[];
  routeKind: 'existing' | 'subpage';
  targetSectorId?: CyberInternalTarget;
  technicalScope: string;
  deliverables: string[];
}

export const CYBER_HUB_TABS: Array<{ id: CyberTabId; label: string; count?: number }> = [
  { id: 'panoramica', label: 'Panoramica' },
  { id: 'quantum_crypto', label: 'Quantum & Crypto', count: 15 },
  { id: 'grc_legal', label: 'GRC & Legal', count: 9 },
  { id: 'soc_antifrode', label: 'SOC & Antifrode', count: 5 },
  { id: 'identity_pay', label: 'Identity & Pay', count: 4 },
  { id: 'managed_academy', label: 'Managed & Academy', count: 3 },
];

export const CYBER_REGULATION_OPTIONS: Array<'Tutte le normative' | CyberRegulation> = [
  'Tutte le normative',
  'DORA & TIBER',
  'AI Act',
  'PSD3 / FIDA',
  'EUDI Wallet',
  'NIS2 / ISO 27001',
];

export const CYBER_HUB_MODULES: CyberHubModule[] = [
  // TAB: Quantum & Crypto (11 moduli)
  {
    id: 1,
    code: 'QC-01',
    title: 'SCANNER CBOM & INVENTARIO',
    tab: 'quantum_crypto',
    urgency: 'Urgente Adesso',
    status: 'ATTIVO',
    regulations: ['DORA & TIBER', 'NIS2 / ISO 27001'],
    node: 'Crittografia PQC → Scanner CBOM',
    description:
      'Analizza package.json, certificati PEM e codice sorgente per mappare gli algoritmi vulnerabili e pianificare la migrazione PQC.',
    acronyms: ['CBOM', 'CycloneDX', 'RSA', 'ECDSA', 'PQC'],
    routeKind: 'existing',
    targetSectorId: 'pqc_cbom',
    technicalScope: 'Scansione offline Zero-Upload con esportazione CycloneDX 1.7 (export 1.6 disponibile per compatibilità) e stima esposizione Shor/Grover.',
    deliverables: ['Inventario asset crittografici', 'Export JSON CycloneDX 1.7 (1.6 per compatibilità)', 'Matrice priorità di migrazione'],
  },
  {
    id: 2,
    code: 'QC-02',
    title: 'ANALISI RISCHIO HNDL (HARVEST NOW, DECRYPT LATER)',
    tab: 'quantum_crypto',
    urgency: 'Urgente Adesso',
    status: 'ATTIVO',
    regulations: ['DORA & TIBER', 'NIS2 / ISO 27001'],
    node: 'Calcolatore HNDL / Crittografia PQC',
    description:
      'Classifica dati a lunga conservazione (contratti, mutui, dati sanitari e legali) esposti ad attacchi Harvest Now, Decrypt Later.',
    acronyms: ['HNDL', 'CBOM', 'Shor', 'Data Lake'],
    routeKind: 'subpage',
    targetSectorId: 'pqc_cbom',
    technicalScope: 'Calcolatore interattivo esposizione HNDL su durata segretezza 1–30 anni e algoritmo crittografico corrente.',
    deliverables: ['Indice di rischio HNDL', 'Tabella priorità ricifratura', 'Accesso diretto a Crittografia PQC'],
  },
  {
    id: 3,
    code: 'QC-03',
    title: 'MIGRAZIONE POST-QUANTISTICA (PQC)',
    tab: 'quantum_crypto',
    urgency: 'Prossimi 2–4 Anni',
    status: 'ATTIVO',
    regulations: ['NIS2 / ISO 27001'],
    node: 'Crittografia PQC → Chat PQC',
    description:
      'Transizione verso FIPS 203 (ML-KEM), FIPS 204 (ML-DSA) e FIPS 205 (SLH-DSA) secondo il rapporto finale NIST IR 8547 (27 ottobre 2026): deprecazione degli algoritmi classici vulnerabili dopo il 31/12/2030 e divieto dopo il 31/12/2035. Nota: le scadenze 2030/2031 riguardano i sistemi federali USA e non sono obblighi diretti per i clienti italiani.',
    acronyms: ['PQC', 'NIST IR 8547', 'ML-KEM-768', 'ML-DSA', 'SLH-DSA', 'FIPS 203', 'FIPS 204', 'FIPS 205', 'TLS'],
    routeKind: 'existing',
    targetSectorId: 'pqc_chat',
    technicalScope:
      'Protocollo ibrido X25519 + ML-KEM-768 con firme ML-DSA-65 / SLH-DSA e AES-256-GCM. Allineato a NIST IR 8547 finale (27/10/2026), che rimuove le eccezioni per chiavi lunghe (RSA-3072/ECC P-256/Ed25519): deprecazione dopo 31/12/2030, disallowance dopo 31/12/2035; sistemi federali USA ad alto impatto (EO 14412 / OMB M-26-15): KEM PQC entro fine 2030 e firme PQC entro fine 2031 (non costituiscono obblighi normativi diretti per i clienti italiani).',
    deliverables: [
      'Canali E2EE ibridi attivi (FIPS 203/204/205)',
      'Roadmap scadenze NIST IR 8547 (2030 / 2035)',
      'Validazione interoperabilità & Crypto-Agility',
    ],
  },
  {
    id: 4,
    code: 'QC-04',
    title: 'NUOVA PKI & CHIAVI PQC',
    tab: 'quantum_crypto',
    urgency: 'Prossimi 2–4 Anni',
    status: 'ATTIVO',
    regulations: ['NIS2 / ISO 27001'],
    node: 'Crittografia PQC → Chiavi PQC',
    description:
      'Generazione di coppie di chiavi asimmetriche su reticoli quantistico-resistenti (ML-KEM-768), gestione certificati brevi e HSM.',
    acronyms: ['PKI', 'PEM', 'ML-KEM-768', 'HSM', 'SPKI'],
    routeKind: 'existing',
    targetSectorId: 'pqc_keygen',
    technicalScope: 'Generazione coppie ibride o pure su reticoli MLWE con esportazione bundle PKI `.pem` e zeroizzazione RAM.',
    deliverables: ['Coppie chiavi ML-KEM-768', 'Bundle PKI X.509 `.pem`', 'Backup cifrato PBKDF2-SHA512'],
  },
  {
    id: 5,
    code: 'QC-05',
    title: 'DSPM & RICIFRATURA DATA LAKE',
    tab: 'quantum_crypto',
    urgency: 'Prossimi 2–4 Anni',
    status: 'ATTIVO',
    regulations: ['DORA & TIBER', 'NIS2 / ISO 27001'],
    node: 'Crittografia PQC → Cassaforte PQC',
    description:
      'Discovery dei dati critici e cifratura locale Zero-Knowledge (ML-KEM-768 + AES-256-GCM) per archivi storici e backup aziendali.',
    acronyms: ['DSPM', 'Zero-Knowledge', 'AES-256-GCM', 'Confidential Computing'],
    routeKind: 'existing',
    targetSectorId: 'pqc_locker',
    technicalScope: 'Confidential Computing in RAM locale con ricifratura immediata di archivi storici, data lake e backup.',
    deliverables: ['Archivi cifrati QFV1', 'Zero persistenza lato server', 'Verifica integrità AEAD'],
  },
  {
    id: 6,
    code: 'QC-06',
    title: 'CRYPTO-AGILITY AS A SERVICE',
    tab: 'quantum_crypto',
    urgency: 'Prossimi 2–4 Anni',
    status: 'ROADMAP',
    regulations: ['DORA & TIBER'],
    node: 'Architettura Core',
    description:
      'Livello di astrazione crittografica per aggiornare algoritmi e protocolli senza riscrivere il codice delle applicazioni bancarie.',
    acronyms: ['Crypto-Agility', 'KMS', 'SDK', 'JSON', 'YAML'],
    routeKind: 'subpage',
    technicalScope: 'Console di astrazione crittografica con generazione in tempo reale di policy JSON/YAML per profili bancari.',
    deliverables: ['Policy JSON/YAML esportabile', 'Profilo Bancario / Alta Sicurezza / Ibrido', 'Matrice adapter KMS'],
  },
  {
    id: 7,
    code: 'QC-07',
    title: 'SISTEMI LEGACY & PAGAMENTI',
    tab: 'quantum_crypto',
    urgency: 'Prossimi 2–4 Anni',
    status: 'SU RICHIESTA',
    regulations: ['DORA & TIBER', 'PSD3 / FIDA'],
    node: 'Consulenza Specialistica',
    description:
      'Assessment e adeguamento crittografico per mainframe, reti interbancarie, sportelli ATM e terminali POS.',
    acronyms: ['ATM', 'POS', 'Mainframe', 'z/OS', 'SWIFT', 'SEPA', 'HSM'],
    routeKind: 'subpage',
    technicalScope: 'Assessment interattivo compatibilità HSM e piano di aggiornamento hardware/firmware per mainframe e reti pagamenti.',
    deliverables: ['Checklist compatibilità HSM', 'Piano upgrade ATM/POS', 'Roadmap z/OS & SWIFT/SEPA'],
  },
  {
    id: 8,
    code: 'QC-08',
    title: 'FIRMA CODICE & FIRMWARE',
    tab: 'quantum_crypto',
    urgency: 'Prossimi 2–4 Anni',
    status: 'ROADMAP',
    regulations: ['NIS2 / ISO 27001'],
    node: 'DevSecOps',
    description:
      "Firme digitali post-quantistiche per garantire l'integrità degli aggiornamenti software su dispositivi, IoT e terminali di pagamento.",
    acronyms: ['ML-DSA-65', 'SLH-DSA', 'CI/CD', 'IoT', 'Firmware'],
    routeKind: 'subpage',
    technicalScope: 'Simulatore di firma digitale post-quantistica ML-DSA-65 per artefatti software e firmware con verifica integrità.',
    deliverables: ['Firma simulata ML-DSA-65', 'Timestamp crittografico', 'Verifica integrità pacchetto'],
  },
  {
    id: 9,
    code: 'QC-09',
    title: 'QKD & RETI QUANTISTICHE',
    tab: 'quantum_crypto',
    urgency: 'Medio-Lungo Termine',
    status: 'SU RICHIESTA',
    regulations: ['NIS2 / ISO 27001'],
    node: 'Infrastruttura Ottica',
    description:
      'Progettazione di collegamenti punto-punto a distribuzione quantistica di chiavi tra data center, sedi critiche e banche centrali.',
    acronyms: ['QKD', 'BB84', 'ETSI GS QKD'],
    routeKind: 'subpage',
    technicalScope: 'Configuratore tratte ottiche QKD per distanza in km e topologia punto-punto o nodo fidato.',
    deliverables: ['Analisi link budget in km', 'Stima key rate & attenuazione', 'Requisiti hardware QKD'],
  },
  {
    id: 10,
    code: 'QC-10',
    title: 'GENERATORI QUANTISTICI (QRNG)',
    tab: 'quantum_crypto',
    urgency: 'Medio-Lungo Termine',
    status: 'ATTIVO',
    regulations: ['NIS2 / ISO 27001'],
    node: 'Chiavi PQC (IBM / CINECA QPU)',
    description:
      'Generazione di entropia e numeri casuali certificati tramite circuiti quantistici reali (IBM QPU / CINECA NOx & Soul) per chiavi critiche.',
    acronyms: ['QRNG', 'IBM', 'CINECA', 'NOx', 'Soul', 'QPU'],
    routeKind: 'existing',
    targetSectorId: 'pqc_keygen',
    technicalScope: 'Estrazione da conteggi QPU Hadamard con debiasing Von Neumann e condizionamento HKDF-SHA512.',
    deliverables: ['Circuiti QRNG OpenQASM/Qiskit', 'Seed estratti da QPU reali', 'Report min-entropy SP 800-90B'],
  },
  {
    id: 11,
    code: 'QC-11',
    title: 'DUE DILIGENCE CRITTOGRAFICA (M&A)',
    tab: 'quantum_crypto',
    urgency: 'Medio-Lungo Termine',
    status: 'ATTIVO',
    regulations: ['DORA & TIBER'],
    node: 'Crittografia PQC → Scanner CBOM',
    description:
      'Audit tecnico pre-acquisizione per stimare il debito crittografico e i costi di adeguamento PQC degli asset target.',
    acronyms: ['M&A', 'CBOM', 'Due Diligence', 'HNDL'],
    routeKind: 'existing',
    targetSectorId: 'pqc_cbom',
    technicalScope: 'Preset dedicato M&A sullo Scanner CBOM per valutare dipendenze legacy, certificati e debito tecnico.',
    deliverables: ['Report esposizione target M&A', 'Stima costi remediation PQC', 'Export CycloneDX 1.7 per VDR (1.6 disponibile per compatibilità)'],
  },
  {
    id: 31,
    code: 'QC-12',
    title: 'PROCESSORI QUANTISTICI MODULARI & LINK INTER-CHIP',
    tab: 'quantum_crypto',
    urgency: 'Medio-Lungo Termine',
    status: 'ROADMAP',
    regulations: ['NIS2 / ISO 27001'],
    node: 'Osservatorio Hardware QPU',
    description:
      'Scheda informativa sui collegamenti modulari tra chip quantistici: esperimento IBM Nighthawk R1 (ottobre 2026, preprint non ancora revisionato) con fedeltà media di trasferimento stato 99,00% e porte CZ inter-chip 94,75%. Non dimostra ancora un computer quantistico universale tollerante agli errori (FTQC).',
    acronyms: ['IBM Nighthawk', 'l-coupler', 'Modular QPU', 'FTQC', 'CZ Gate'],
    routeKind: 'subpage',
    technicalScope:
      'Due processori IBM Nighthawk R1 da 120 qubit collegati tramite cavi coassiali superconduttori in alluminio (l-coupler), risultati riportati in preprint non ancora revisionato (ott. 2026): trasferimento di stato medio 99,00% (picco ~99,29%) e porte CZ inter-chip 94,75%. Cosa NON dimostra ancora: assenza di error correction universale fault-tolerant e nessuna minaccia immediata alla crittografia.',
    deliverables: [
      'Scheda tecnica IBM Nighthawk R1 (ott. 2026, preprint)',
      'Valutazione impatto su roadmap FTQC',
      'Analisi cosa è dimostrato e cosa no',
    ],
  },
  {
    id: 32,
    code: 'QC-13',
    title: 'CERTIFICATI HTTPS POST-QUANTISTICI, MAGNOLIA & CHROME 164',
    tab: 'quantum_crypto',
    urgency: 'Urgente Adesso',
    status: 'ATTIVO',
    regulations: ['NIS2 / ISO 27001', 'DORA & TIBER'],
    node: 'Crittografia PQC → Scanner CBOM',
    description:
      'Distingue scambio chiavi ibrido X25519MLKEM768 dalle firme certificato classiche (ECDSA/RSA), analizza Merkle Tree Certificates (MTC) e Geomys Magnolia (sede a Roma, ACME gratuito, trust browser atteso nel 2027), e segnala l’avviso Chrome 164 sulle CA ECDSA P-256 (blocco previsto il 15 marzo 2027).',
    acronyms: ['MTC', 'Magnolia', 'ML-DSA-44', 'Chrome 164', 'P-256', 'X25519MLKEM768'],
    routeKind: 'subpage',
    targetSectorId: 'pqc_cbom',
    technicalScope:
      'Dimensioni ML-DSA-44 (PK 1.312 B, firma 2.420 B vs ~70 B ECDSA P-256) e riduzione catena MTC (~13,3 KB → ~2.300 B). Avviso Chrome del 3 dic 2026: blocco catene con CA P-256 dal 15 marzo 2027 (~330 CA subordinate e 3 root al 2 dic; certificati da 90 gg emessi dal 15 dic 2026 interessati prima della scadenza). La sola chiave leaf P-256 non fa scattare il blocco.',
    deliverables: [
      'Scheda MTC & Geomys Magnolia (Roma)',
      'Avviso operativo CA P-256 Chrome 164 (15/03/2027)',
      'Checklist verifica catena HTTPS e agilità ACME',
    ],
  },
  {
    id: 33,
    code: 'QC-14',
    title: 'VPN POST-QUANTISTICHE: IL CASO DAUSOS',
    tab: 'quantum_crypto',
    urgency: 'Prossimi 2–4 Anni',
    status: 'ATTIVO',
    regulations: ['NIS2 / ISO 27001'],
    node: 'Osservatorio Protocolli PQC',
    description:
      'Analisi del protocollo VPN open source Surfshark Dausos (rilasciato il 16 dicembre 2026, Apache 2.0 / CC-BY-4.0, domande di brevetto dichiarate): scambio chiavi ibrido ML-KEM-1024 + X25519, certificati ML-DSA-87 e audit Cure53 (feb–mar 2026) con zero finding high/critical ma design evoluto post-audit.',
    acronyms: ['Dausos', 'ML-KEM-1024', 'ML-DSA-87', 'X25519', 'Cure53', 'VPN'],
    routeKind: 'subpage',
    technicalScope:
      'Caso studio reale di transizione VPN verso FIPS 203/204 di livello NIST 5. Include la checklist delle domande tecniche da porre ai fornitori VPN (versione esatta post-audit, gestione ibrida, licenze e brevetti, crypto-agility).',
    deliverables: [
      'Scheda tecnica Dausos (ML-KEM-1024 + ML-DSA-87)',
      'Contesto audit Cure53 e licenze open source',
      'Domande chiave per vendor VPN',
    ],
  },
  {
    id: 34,
    code: 'QC-15',
    title: 'CASO REALE: CHIAVI ESPOSTE & MIGRAZIONE BITCOIN (DIC. 2026)',
    tab: 'quantum_crypto',
    urgency: 'Urgente Adesso',
    status: 'ATTIVO',
    regulations: ['DORA & TIBER', 'NIS2 / ISO 27001'],
    node: 'Crittografia PQC → Scanner CBOM',
    description:
      'Dopo l’avviso NSA del 2 dicembre 2026, oltre 30 miliardi di dollari in BTC sono stati spostati in circa una settimana da indirizzi con chiave pubblica esposta (secp256k1); la quota esposta è scesa dal 35,9% al 33% (Chainalysis, 11 dic 2026). Lezione enterprise: inventariare e ruotare le chiavi esposte prima di un allarme.',
    acronyms: ['secp256k1', 'Bitcoin', 'NSA', 'Chainalysis', 'Chiavi Esposte'],
    routeKind: 'subpage',
    targetSectorId: 'pqc_cbom',
    technicalScope:
      'Analisi del rischio operativo sulle chiavi pubbliche esposte a Shor (es. secp256k1, ECDSA, RSA). Nessun panico immediato su hardware attuale, ma forte impatto reputazionale e di congestione quando parte una migrazione d’emergenza.',
    deliverables: [
      'Cronologia evento dicembre 2026 (NSA / Chainalysis)',
      'Lezioni operative per imprese e banche',
      'Collegamento diretto a scansione CBOM secp256k1',
    ],
  },

  // TAB: GRC & Legal (7 moduli)
  {
    id: 12,
    code: 'GRC-01',
    title: 'CONFORMITÀ DORA, NIS2 & TLPT',
    tab: 'grc_legal',
    urgency: 'Urgente Adesso',
    status: 'ATTIVO',
    regulations: ['DORA & TIBER', 'NIS2 / ISO 27001'],
    node: 'Compliance DORA / TIBER-EU',
    description:
      'Crittografia ibrida conforme NIS2, raccolta evidenze per audit ISO 27001, registro ICT e supporto ai test avanzati TLPT / TIBER.',
    acronyms: ['DORA', 'NIS2', 'TLPT', 'TIBER', 'ISO 27001'],
    routeKind: 'subpage',
    technicalScope: 'Workspace interattivo con checklist DORA/NIS2, registro fornitori ICT critici, tabella TLPT ed export evidenze.',
    deliverables: ['Percentuale avanzamento DORA/NIS2', 'Registro fornitori ICT critici', 'Pacchetto evidenze audit'],
  },
  {
    id: 13,
    code: 'GRC-02',
    title: 'ADEGUAMENTO FORNITORI (TPRM)',
    tab: 'grc_legal',
    urgency: 'Prossimi 2–4 Anni',
    status: 'ATTIVO',
    regulations: ['DORA & TIBER', 'NIS2 / ISO 27001'],
    node: 'Crittografia PQC → Scanner CBOM',
    description:
      'Verifica tecnica della prontezza quantistica dei vendor software tramite scansione dei pacchetti e certificazione delle dipendenze.',
    acronyms: ['TPRM', 'SBOM', 'CBOM', 'Vendor'],
    routeKind: 'existing',
    targetSectorId: 'pqc_cbom',
    technicalScope: 'Analisi automatica di manifesti e certificati consegnati da fornitori ICT terze parti critiche.',
    deliverables: ['Scheda compliance vendor', 'Verifica librerie RSA/ECC', 'Clausole PQC contrattuali'],
  },
  {
    id: 14,
    code: 'GRC-03',
    title: 'GOVERNANCE AI (AI ACT)',
    tab: 'grc_legal',
    urgency: 'Prossimi 2–4 Anni',
    status: 'SU RICHIESTA',
    regulations: ['AI Act'],
    node: 'AI Governance',
    description:
      'Censimento dei modelli di intelligenza artificiale in banca, validazione algoritmica, spiegabilità e monitoraggio continuo dei rischi.',
    acronyms: ['AI Act', 'Risk Tier', 'Explainability'],
    routeKind: 'subpage',
    technicalScope: 'Registro interattivo modelli AI della banca con censimento, classe di rischio AI Act e checklist spiegabilità.',
    deliverables: ['Registro modelli AI censiti', 'Classificazione Alto/Limitato Rischio', 'Checklist spiegabilità'],
  },
  {
    id: 15,
    code: 'GRC-04',
    title: 'REPORTING REGOLAMENTARE',
    tab: 'grc_legal',
    urgency: 'Prossimi 2–4 Anni',
    status: 'ROADMAP',
    regulations: ['DORA & TIBER', 'AI Act'],
    node: 'Compliance Engine',
    description:
      'Generazione automatizzata e continua di report tecnici ed evidenze di conformità per autorità di vigilanza e comitati rischi.',
    acronyms: ['Banca d’Italia', 'BCE', 'CDA', 'DORA'],
    routeKind: 'subpage',
    technicalScope: 'Generatore report di sintesi per Banca d’Italia, BCE e CDA con anteprima formattata scaricabile.',
    deliverables: ['Report sintesi Banca d’Italia/BCE', 'Indicatori prontezza PQC/DORA/AI', 'Export formattato scaricabile'],
  },
  {
    id: 16,
    code: 'GRC-05',
    title: 'CYBER INSURANCE SPECIALIZZATA',
    tab: 'grc_legal',
    urgency: 'Medio-Lungo Termine',
    status: 'SU RICHIESTA',
    regulations: ['DORA & TIBER'],
    node: 'Risk Advisory',
    description:
      'Valutazione quantitativa del rischio AI e Quantum per la sottoscrizione di polizze cyber ad alta copertura.',
    acronyms: ['Cyber Insurance', 'Underwriting', 'HNDL'],
    routeKind: 'subpage',
    technicalScope: 'Simulatore underwriting assicurativo con calcolo score di assicurabilità e scontistica premio cyber.',
    deliverables: ['Score assicurabilità', 'Stima sconto premio cyber', 'Matrice requisiti underwriter'],
  },
  {
    id: 17,
    code: 'GRC-06',
    title: 'RESPONSABILITÀ LEGALE & DATI',
    tab: 'grc_legal',
    urgency: 'Medio-Lungo Termine',
    status: 'SU RICHIESTA',
    regulations: ['NIS2 / ISO 27001'],
    node: 'Legal Tech',
    description:
      'Analisi legale e contrattuale sulla tutela dei dati cifrati oggi contro il rischio di decifratura futura.',
    acronyms: ['GDPR', 'HNDL', 'Clausole PQC', 'Outsourcing'],
    routeKind: 'subpage',
    technicalScope: 'Generatore clausole contrattuali PQC su misura per Fornitore Software, Cloud Provider e Outsourcing Bancario.',
    deliverables: ['Clausole obbligo migrazione PQC', 'Tutela responsabilità HNDL', 'Testo pronto per contratti'],
  },
  {
    id: 18,
    code: 'GRC-07',
    title: 'RESILIENZA & CONTINUITÀ OPERATIVA',
    tab: 'grc_legal',
    urgency: 'Medio-Lungo Termine',
    status: 'ATTIVO',
    regulations: ['DORA & TIBER'],
    node: 'Crittografia PQC → Cassaforte PQC',
    description:
      "Operatività garantita anche in assenza di rete grazie all'architettura Zero-Server e piani di risposta a crisi quantistiche o AI.",
    acronyms: ['Zero-Server', 'BCP', 'DRP', 'Offline'],
    routeKind: 'existing',
    targetSectorId: 'pqc_locker',
    technicalScope: 'Esecuzione locale browser/PWA in assenza di connettività per cifratura, decifratura e verifica chiavi di emergenza.',
    deliverables: ['Playbook continuità offline', 'Cassaforte PQC Zero-Server', 'Test ripristino chiavi'],
  },
  {
    id: 35,
    code: 'GRC-08',
    title: 'QUANTUM ACT EUROPEO (PROPOSTA, NOVEMBRE 2026)',
    tab: 'grc_legal',
    urgency: 'Prossimi 2–4 Anni',
    status: 'ROADMAP',
    regulations: ['NIS2 / ISO 27001', 'DORA & TIBER'],
    node: 'Osservatorio Normativo UE',
    description:
      'Sintesi delle proposte UE sugli appalti pubblici quantistici (interoperabilità, supporto al ciclo di vita, sicurezza della supply chain e accesso limitato a entità controllate UE o ammesse da trattati). È una proposta non ancora legge in vigore e non modifica l’operatività degli strumenti.',
    acronyms: ['EU Quantum Act', 'Proposta', 'Appalti', 'Supply Chain'],
    routeKind: 'subpage',
    technicalScope:
      'Chiarimento stato legislativo: proposta normativa europea per gli appalti pubblici (novembre 2026), distinta dagli obblighi già vigenti (DORA, NIS2). Nessun impatto operativo diretto sull’esecuzione di Quantum Engine.',
    deliverables: [
      'Quadro requisiti appalti pubblici proposti',
      'Nota esplicita: proposta (non legge in vigore)',
      'Check di preparazione supply chain europea',
    ],
  },
  {
    id: 36,
    code: 'GRC-09',
    title: 'SERVIZI FIDUCIARI ITALIANI, EIDAS & EUCC VERSO PQC',
    tab: 'grc_legal',
    urgency: 'Prossimi 2–4 Anni',
    status: 'ROADMAP',
    regulations: ['NIS2 / ISO 27001', 'EUDI Wallet'],
    node: 'Compliance eIDAS / CERT-AgID',
    description:
      'Dati CERT-AgID (dic. 2026): oltre 33 milioni di certificati qualificati di firma attivi in Italia al 30 giugno 2026 (80,65% firma remota) e oltre 3,8 miliardi di firme remote nel S2 2025. Aggiornamento elenco meccanismi EUCC (ENISA/ECCG, 3 dic 2026) con meccanismi PQC. Non comporta una sostituzione obbligatoria immediata per i clienti.',
    acronyms: ['CERT-AgID', 'eIDAS', 'EUCC', 'ENISA', 'ECCG', 'QES'],
    routeKind: 'subpage',
    technicalScope:
      'Percorso di transizione RSA/ECDSA → ML-DSA / SLH-DSA su certificazione qualificata, dispositivi sicuri, verifica delle firme e archiviazione a lungo termine sotto eIDAS, affiancato dall’elenco EUCC aggiornato il 3 dicembre 2026. Nessun obbligo immediato di sostituzione forzata.',
    deliverables: [
      'Metriche CERT-AgID Italia (S2 2025 / H1 2026)',
      'Stato aggiornamento EUCC ENISA/ECCG (3 dic 2026)',
      'Nota di non obbligatorietà immediata',
    ],
  },

  // TAB: SOC & Antifrode (5 moduli)
  {
    id: 19,
    code: 'SOC-01',
    title: 'DIFESA DA FRODI AI & DEEPFAKE',
    tab: 'soc_antifrode',
    urgency: 'Urgente Adesso',
    status: 'ROADMAP',
    regulations: ['AI Act', 'PSD3 / FIDA'],
    node: 'AI Security',
    description:
      'Rilevamento in tempo reale di clonazione vocale, deepfake video e identità sintetiche nei canali di contatto con i clienti.',
    acronyms: ['Deepfake', 'Voice Cloning', 'Liveness', 'Anti-Fraud'],
    routeKind: 'subpage',
    technicalScope: 'Control room antifrode AI con soglie di rilevamento per Deepfake Vocali, Liveness Video e Identità Sintetiche.',
    deliverables: ['Configuratore soglie AI', 'Simulatore alert bloccati', 'Telemetria canali voce/video'],
  },
  {
    id: 20,
    code: 'SOC-02',
    title: 'MONITORAGGIO SOC CON AI',
    tab: 'soc_antifrode',
    urgency: 'Urgente Adesso',
    status: 'ATTIVO',
    regulations: ['DORA & TIBER', 'NIS2 / ISO 27001'],
    node: 'Agent AI / CINECA DAMA',
    description:
      'Analisi predittiva delle anomalie sui log e rilevamento minacce complesse tramite modelli classici, AI e quantistici (CINECA / IBM).',
    acronyms: ['SOC', 'SIEM', 'IBM', 'CINECA', 'NOx', 'Soul'],
    routeKind: 'existing',
    targetSectorId: 'send_to_dama',
    technicalScope: 'Correlazione ad alta dimensionalità e pipeline di ottimizzazione su QPU IBM e supercalcolatore CINECA DAMA.',
    deliverables: ['Modelli rilevamento anomalie', 'Job QPU / HPC CINECA', 'Triage prioritario alert SOC'],
  },
  {
    id: 21,
    code: 'SOC-03',
    title: 'SICUREZZA API & OPEN BANKING',
    tab: 'soc_antifrode',
    urgency: 'Urgente Adesso',
    status: 'ROADMAP',
    regulations: ['PSD3 / FIDA'],
    node: 'API Gateway',
    description:
      'Protezione avanzata delle interfacce API e dei flussi dati verso terze parti in conformità alle direttive PSD2/PSD3 e FIDA.',
    acronyms: ['API', 'Open Banking', 'PSD2', 'PSD3', 'FIDA', 'mTLS', 'FAPI'],
    routeKind: 'subpage',
    technicalScope: 'Checklist tecnica conformità API (mTLS, OAuth 2.1 / FAPI, Token Binding, Rate Limiting, TPP monitoring).',
    deliverables: ['Score conformità PSD3/FIDA', 'Verifica controlli FAPI/mTLS', 'Audit endpoint TPP'],
  },
  {
    id: 22,
    code: 'SOC-04',
    title: 'SICUREZZA MOBILE AVANZATA',
    tab: 'soc_antifrode',
    urgency: 'Prossimi 2–4 Anni',
    status: 'SU RICHIESTA',
    regulations: ['DORA & TIBER', 'PSD3 / FIDA'],
    node: 'Mobile App Shielding',
    description:
      'Protezione attiva delle app di Mobile Banking con anti-tampering, rilevamento root/jailbreak, blocco overlay e storage cifrato.',
    acronyms: ['RASP', 'App Shielding', 'iOS', 'Android', 'Trojan'],
    routeKind: 'subpage',
    technicalScope: 'Configuratore App Shielding per Mobile Banking con matrice controlli dedicati iOS e Android.',
    deliverables: ['Matrice shielding iOS/Android', 'Policy anti-tampering & root', 'Protezione overlay/storage'],
  },
  {
    id: 23,
    code: 'SOC-05',
    title: 'ANTIRICICLAGGIO (AML) CON AI',
    tab: 'soc_antifrode',
    urgency: 'Medio-Lungo Termine',
    status: 'ATTIVO',
    regulations: ['PSD3 / FIDA', 'AI Act'],
    node: 'Agent AI (IBM QPU / CINECA DAMA)',
    description:
      'Analisi di reti transazionali complesse e rilevamento schemi sospetti AML tramite scenari dati avanzati su IBM QPU e CINECA DAMA.',
    acronyms: ['AML', 'QML', 'IBM', 'CINECA', 'Anti-Money Laundering'],
    routeKind: 'existing',
    targetSectorId: 'agent_ai',
    technicalScope: 'Esecuzione scenari di analisi finanziaria, anomaly detection e clustering su Agent AI / IBM QPU / CINECA DAMA.',
    deliverables: ['Analisi grafi AML', 'Scenari dati quantistici', 'Riduzione falsi positivi'],
  },

  // TAB: Identity & Pay (4 moduli)
  {
    id: 24,
    code: 'ID-01',
    title: 'IDENTITÀ FORTE & ANTI-PHISHING',
    tab: 'identity_pay',
    urgency: 'Urgente Adesso',
    status: 'ROADMAP',
    regulations: ['PSD3 / FIDA', 'NIS2 / ISO 27001'],
    node: 'Passkey / FIDO2 Auth',
    description:
      'Dismissione progressiva di SMS/OTP vulnerabili e migrazione a Passkey / FIDO2 resistenti al phishing e alle frodi sui canali.',
    acronyms: ['FIDO2', 'Passkey', 'SMS OTP', 'ROI', 'Anti-Phishing'],
    routeKind: 'subpage',
    technicalScope: 'Calcolatore ROI migrazione SMS/OTP -> Passkey/FIDO2 con risparmio costi telco e calo stimato frodi phishing.',
    deliverables: ['Stima risparmio annuo OTP', 'Abbattimento rischio phishing', 'Business case migrazione FIDO2'],
  },
  {
    id: 25,
    code: 'ID-02',
    title: 'IDENTITÀ DIGITALE (EUDI WALLET)',
    tab: 'identity_pay',
    urgency: 'Urgente Adesso',
    status: 'ROADMAP',
    regulations: ['EUDI Wallet', 'PSD3 / FIDA'],
    node: 'EUDI Wallet Sandbox',
    description:
      'Integrazione EUDI Wallet (KYC con PID, IBAN) aggiornata a dic. 2026: scadenza 24 dic 2026 per ≥1 wallet per Stato, ma al 14–17 dic molti lanci sono in ritardo e i wallet nazionali non sono EUDI finché non certificati (IT/DK app nazionali; DE 2 gen 2027, cert. H2 2027; SE/NL dal 2028). Periodo ibrido consigliato con eID/QES.',
    acronyms: ['EUDI Wallet', 'PID', 'IBAN', 'KYC', 'eIDAS 2.0', 'VLOP'],
    routeKind: 'subpage',
    technicalScope:
      'Sandbox OpenID4VP/SD-JWT-VC + aggiornamento stato roll-out UE (14–17 dic 2026). Scadenze accettazione invariate: settore pubblico e VLOP dic 2026; settori regolamentati ad autenticazione forte dic 2027. Strategia raccomandata: coesistenza ibrida con eID e firme qualificate (QES) esistenti.',
    deliverables: [
      'Simulazione presentazione PID/IBAN',
      'Stato certificazione UE (IT/DK/DE/SE/NL)',
      'Piano periodo ibrido eID / QES',
    ],
  },
  {
    id: 26,
    code: 'ID-03',
    title: 'EURO DIGITALE & NUOVI PAGAMENTI',
    tab: 'identity_pay',
    urgency: 'Prossimi 2–4 Anni',
    status: 'SU RICHIESTA',
    regulations: ['PSD3 / FIDA', 'DORA & TIBER'],
    node: 'CBDC / Euro Digitale Core',
    description:
      "Architettura e preparazione operativa per l'Euro Digitale (CBDC) con privacy by design, pagamenti offline e antifrode real-time.",
    acronyms: ['CBDC', 'Euro Digitale', 'Offline Pay', 'Privacy by Design'],
    routeKind: 'subpage',
    technicalScope: 'Blueprint interattivo infrastruttura Euro Digitale con moduli Privacy, Pagamenti Offline, Wallet e Antifrode.',
    deliverables: ['Blueprint moduli CBDC', 'Requisiti pagamenti offline', 'Architettura antifrode real-time'],
  },
  {
    id: 27,
    code: 'ID-04',
    title: 'CONFIDENTIAL COMPUTING',
    tab: 'identity_pay',
    urgency: 'Prossimi 2–4 Anni',
    status: 'ATTIVO',
    regulations: ['DORA & TIBER', 'NIS2 / ISO 27001'],
    node: 'Crittografia PQC → Cassaforte PQC',
    description:
      'Elaborazione e cifratura sicura in memoria RAM locale Zero-Knowledge con zeroizzazione automatica e protezione dati sensibili.',
    acronyms: ['Confidential Computing', 'RAM Zero-Trace', 'Zero-Knowledge', 'ML-KEM-768'],
    routeKind: 'existing',
    targetSectorId: 'pqc_locker',
    technicalScope: 'Elaborazione locale cifrata in RAM browser con standard NIST ML-KEM-768 + AES-256-GCM senza persistenza.',
    deliverables: ['Cassaforte Zero-Knowledge', 'Scrubbing memoria RAM', 'Protezione payload sensibili'],
  },

  // TAB: Managed & Academy (3 moduli)
  {
    id: 28,
    code: 'MA-01',
    title: 'MANAGED PQC SERVICE',
    tab: 'managed_academy',
    urgency: 'Prossimi 2–4 Anni',
    status: 'SU RICHIESTA',
    regulations: ['DORA & TIBER', 'NIS2 / ISO 27001'],
    node: 'Managed Security / PKI',
    description:
      'Servizio gestito chiavi in mano per banche medie, BCC e fintech: inventario CBOM continuo, gestione PKI/chiavi e SLA dedicati.',
    acronyms: ['Managed PQC', 'BCC', 'Fintech', 'PKI', 'SLA'],
    routeKind: 'subpage',
    technicalScope: 'Configuratore servizio gestito PQC su dimensione banca, numero applicativi e gestione PKI esternalizzata.',
    deliverables: ['Profilo SLA chiavi in mano', 'Dimensionamento PKI esternalizzata', 'Piano onboarding BCC/Fintech'],
  },
  {
    id: 29,
    code: 'MA-02',
    title: 'RED TEAM QUANTISTICO & AI',
    tab: 'managed_academy',
    urgency: 'Medio-Lungo Termine',
    status: 'SU RICHIESTA',
    regulations: ['DORA & TIBER', 'AI Act'],
    node: 'Offensive Security / CINECA / IBM',
    description:
      'Campagne offensive mirate su modelli AI bancari, simulazioni deepfake, scenari di esfiltrazione HNDL e test di vulnerabilità NISQ.',
    acronyms: ['Red Team', 'Prompt Injection', 'Deepfake', 'HNDL', 'NISQ'],
    routeKind: 'subpage',
    technicalScope: 'Configuratore campagne offensive con selezione scenari AI/Quantum e generazione piano d’ingaggio.',
    deliverables: ['Piano d’ingaggio Red Team', 'Matrice scenari AI & HNDL', 'Deliverable remediation TIBER'],
  },
  {
    id: 30,
    code: 'MA-03',
    title: 'ACADEMY & RECRUITING SPECIALISTICO',
    tab: 'managed_academy',
    urgency: 'Medio-Lungo Termine',
    status: 'ATTIVO',
    regulations: ['AI Act', 'DORA & TIBER'],
    node: 'Academy / CINECA NOx & Soul',
    description:
      'Portale formazione avanzata e selezione talenti specialistici: PQC Engineer, QPU Analyst (IBM & CINECA NOx/Soul) e Auditor DORA/AI Act.',
    acronyms: ['Academy', 'Recruiting', 'IBM QPU', 'CINECA', 'NOx', 'Soul'],
    routeKind: 'subpage',
    technicalScope: 'Catalogo percorsi formativi e scheda competenze interattiva per valutazione e selezione profili quantistici/cyber.',
    deliverables: ['Catalogo corsi PQC/QPU/DORA', 'Matrice competenze profili', 'Richiesta sessioni & recruiting'],
  },
];
