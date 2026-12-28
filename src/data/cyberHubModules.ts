import {
  type CyberProfileRelevanceMap,
  getModuleRelevanceMap,
} from './cyberHubProfiles';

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

export interface CyberHubActionPlan {
  whatToDo: string;
  deadline: string;
  owner: string;
  evidence: string;
  riskIfSkipped?: string;
}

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
  actionPlan: CyberHubActionPlan;
  expectedDate?: string;
  consultingPath?: string;
  profileRelevance?: CyberProfileRelevanceMap;
}

export const CYBER_HUB_TABS: Array<{ id: CyberTabId; label: string; count?: number }> = [
  { id: 'panoramica', label: 'Panoramica' },
  { id: 'quantum_crypto', label: 'Quantum & Crypto', count: 21 },
  { id: 'grc_legal', label: 'GRC & Legal', count: 13 },
  { id: 'soc_antifrode', label: 'SOC & Antifrode', count: 9 },
  { id: 'identity_pay', label: 'Identity & Pay', count: 4 },
  { id: 'managed_academy', label: 'Managed & Academy', count: 5 },
];

export const CYBER_REGULATION_OPTIONS: Array<'Tutte le normative' | CyberRegulation> = [
  'Tutte le normative',
  'DORA & TIBER',
  'AI Act',
  'PSD3 / FIDA',
  'EUDI Wallet',
  'NIS2 / ISO 27001',
];

const RAW_CYBER_HUB_MODULES: CyberHubModule[] = [
  // TAB: Quantum & Crypto (19 moduli)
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
    technicalScope:
      'Scansione offline Zero-Upload con esportazione CycloneDX 1.7 (export 1.6 disponibile per compatibilità) e stima esposizione Shor/Grover.',
    deliverables: [
      'Inventario asset crittografici',
      'Export JSON CycloneDX 1.7 (1.6 per compatibilità)',
      'Matrice priorità di migrazione',
    ],
    actionPlan: {
      whatToDo: 'Esegui una scansione locale sui manifesti, certificati e sorgenti principali per elencare tutti gli algoritmi in uso.',
      deadline: 'Entro 30 giorni per il primo inventario (cadenza semestrale consigliata)',
      owner: 'IT Security / DevSecOps',
      evidence: 'File CBOM esportato (.cdx.json) datato e archiviato con elenco priorità.',
    },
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
    technicalScope:
      'Calcolatore interattivo esposizione HNDL su durata segretezza 1–30 anni e algoritmo crittografico corrente.',
    deliverables: ['Indice di rischio HNDL', 'Tabella priorità ricifratura', 'Accesso diretto a Crittografia PQC'],
    actionPlan: {
      whatToDo: 'Identifica gli archivi che devono restare segreti per molti anni e valuta se usano crittografia classica esposta.',
      deadline: 'Entro 60 giorni dall’inventario CBOM',
      owner: 'CISO / Data Governance / DPO',
      evidence: 'Tabella classificazione archivi con durata di segretezza e ordine di priorità.',
    },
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
    actionPlan: {
      whatToDo: 'Definisci un piano graduale di passaggio ad algoritmi ibridi e PQC per i canali critici e le comunicazioni riservate.',
      deadline: 'Pianificazione entro 12 mesi; obblighi applicabili da verificare con consulente/audit',
      owner: 'Architettura IT / CISO',
      evidence: 'Roadmap di migrazione approvata con tappe tecniche e risultati dei test ibridi.',
    },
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
    actionPlan: {
      whatToDo: 'Avvia test controllati di generazione e custodia di chiavi post-quantistiche (ML-KEM, ML-DSA, SLH-DSA) nei flussi pilota.',
      deadline: 'Pilota entro 12–24 mesi; verifica compatibilità HSM con il fornitore',
      owner: 'PKI Manager / IT Security',
      evidence: 'Procedura gestione chiavi aggiornata, certificati di test e backup cifrati verificati.',
    },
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
    actionPlan: {
      whatToDo: 'Mappa dove risiedono i documenti sensibili e proteggi i pacchetti più delicati con cifratura forte prima della conservazione.',
      deadline: 'Entro 12–24 mesi sui data lake prioritari',
      owner: 'Data Engineering / Security Operations',
      evidence: 'Registro archivi cifrati e verbale di verifica apertura/integrità.',
    },
  },
  {
    id: 6,
    code: 'QC-06',
    title: 'CRYPTO-AGILITY AS A SERVICE',
    tab: 'quantum_crypto',
    urgency: 'Prossimi 2–4 Anni',
    status: 'ATTIVO',
    regulations: ['DORA & TIBER'],
    node: 'Crittografia PQC → Scanner CBOM / Policy JSON-YAML',
    description:
      'Guida attiva e checklist per sostituire gli algoritmi crittografici senza riscrivere le applicazioni (inventario CBOM, interfacce configurabili, doppia operatività ibrida X25519+ML-KEM-768, blocco del downgrade silenzioso, test e rollback). Eventuali servizi consulenziali restano separati e SU RICHIESTA.',
    acronyms: ['Crypto-Agility', 'CBOM', 'KMS', 'X25519+ML-KEM-768', 'JSON', 'YAML'],
    routeKind: 'subpage',
    targetSectorId: 'pqc_cbom',
    technicalScope:
      'Guida operativa ATTIVA in piattaforma con console JSON/YAML e checklist sui 7 pilastri: sostituzione algoritmica senza riscrittura, inventario continuo via Scanner CBOM, astrazione/configurazione centralizzata, doppia operatività classico+PQC (es. X25519+ML-KEM-768), divieto di ritorno silenzioso ad algoritmi deboli, test e rollback, domande chiave per fornitori e sviluppatori. Servizi di affiancamento e integrazione consulenziale: disponibili separatamente (SU RICHIESTA).',
    deliverables: [
      'Guida & checklist Crypto-Agility attiva nel Hub',
      'Policy JSON/YAML esportabile (ibrida / PQC / transitoria)',
      'Questionario fornitori (algoritmi, tempi update, roadmap PQC)',
    ],
    actionPlan: {
      whatToDo:
        'Mantieni aggiornato l’inventario tramite Scanner CBOM, separa scelta algoritmi e parametri dal codice tramite interfacce/configurazioni, prevedi doppia operatività ibrida (es. X25519+ML-KEM-768), vieta il downgrade silenzioso, prepara test e rollback e chiedi ai fornitori algoritmi supportati, tempi di aggiornamento e roadmap PQC.',
      deadline: 'Avvio nei nuovi sviluppi e rinnovi contrattuali; scadenze applicabili da verificare con consulente/audit',
      owner: 'Enterprise Architect / Lead Developer / CISO',
      evidence:
        'Inventario CBOM datato, policy crittografica versionata (JSON/YAML), esito test di cambio algoritmo e rollback, risposte scritte dei fornitori.',
      riskIfSkipped:
        'Costi e tempi elevati per riscrivere applicazioni rigide, rischio di downgrade silenzioso ad algoritmi deboli e ritardi nel rispondere a future vulnerabilità.',
    },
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
    actionPlan: {
      whatToDo: 'Richiedi ai fornitori di ATM, POS, HSM e mainframe la roadmap di supporto a nuovi algoritmi e aggiornamenti firmware.',
      deadline: 'Entro 18–24 mesi; scadenze di settore da verificare con consulente/audit',
      owner: 'Responsabile Sistemi Core & Pagamenti',
      evidence: 'Checklist compatibilità firmata dai fornitori e piano di ricambio hardware.',
    },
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
    actionPlan: {
      whatToDo: 'Verifica che ogni rilascio software o firmware sia firmato digitalmente e pianifica il supporto a firme resistenti al quantum.',
      deadline: 'Entro 18–36 mesi sui prodotti ad alta criticità',
      owner: 'DevSecOps / Release Manager',
      evidence: 'Pipeline di build con firma verificabile e registro chiavi di firma.',
    },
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
    actionPlan: {
      whatToDo: 'Valuta solo per tratte ottiche tra data center critici se ha senso uno studio di fattibilità affiancato alla crittografia PQC.',
      deadline: 'Orizzonte 3–5 anni (opzionale, da verificare con architettura di rete)',
      owner: 'Network Architect / Infrastruttura',
      evidence: 'Studio di fattibilità tecnico-economico su tratte in fibra.',
    },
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
    actionPlan: {
      whatToDo: 'Documenta da dove proviene la casualità usata per generare le chiavi critiche e testa fonti ibride di entropia dove opportuno.',
      deadline: 'Revisione annuale nell’ambito della gestione chiavi',
      owner: 'Security Engineer / PKI Team',
      evidence: 'Report di qualità dell’entropia e procedura di generazione seed.',
    },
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
    deliverables: [
      'Report esposizione target M&A',
      'Stima costi remediation PQC',
      'Export CycloneDX 1.7 per VDR (1.6 disponibile per compatibilità)',
    ],
    actionPlan: {
      whatToDo: 'Prima di acquisizioni o integrazioni IT, includi una scansione crittografica nella due diligence tecnica.',
      deadline: 'Ad ogni operazione di acquisizione o integrazione fornitori critici',
      owner: 'M&A Team / CISO / Legal',
      evidence: 'Report CBOM della target e stima dei costi di adeguamento allegati al fascicolo.',
    },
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
    actionPlan: {
      whatToDo: 'Monitora una volta l’anno i progressi hardware per aggiornare le tempistiche interne di rischio senza decisioni affrettate.',
      deadline: 'Revisione semestrale/annuale nell’osservatorio rischi',
      owner: 'CISO / R&D Team',
      evidence: 'Verbale periodico di aggiornamento sullo scenario tecnologico.',
    },
  },
  {
    id: 32,
    code: 'QC-13',
    title: 'CERTIFICATI HTTPS PQC, CURVE 256-BIT, MAGNOLIA & BROWSER 2027',
    tab: 'quantum_crypto',
    urgency: 'Urgente Adesso',
    status: 'ATTIVO',
    regulations: ['NIS2 / ISO 27001', 'DORA & TIBER'],
    node: 'Crittografia PQC → Scanner CBOM',
    description:
      'Distingue scambio chiavi ibrido X25519MLKEM768 dalle firme certificato classiche, analizza MTC/Geomys Magnolia e aggiorna le indicazioni sulle curve ellittiche a 256 bit: BSI e ANSSI (18 dic 2026) consigliano P-384 o RSA ≥ 3.072 bit come ponte; stop trust CA ECDSA P-256 su Windows dal 23 febbraio 2027 e su Chrome, Edge, Firefox e Apple dal 15 marzo 2027.',
    acronyms: ['P-256', 'X25519', 'Ed25519', 'P-384', 'RSA-3072', 'BSI/ANSSI', 'Chrome 164', 'MTC', 'Magnolia'],
    routeKind: 'subpage',
    targetSectorId: 'pqc_cbom',
    technicalScope:
      'Dimensioni ML-DSA-44 (PK 1.312 B, firma 2.420 B vs ~70 B ECDSA P-256) e riduzione catena MTC (~13,3 KB → ~2.300 B). Indicazione congiunta BSI e ANSSI (18 dic 2026): dove non si migra subito a PQC, adottare P-384 o RSA almeno 3.072 bit come ponte temporaneo. Calendario stop trust CA ECDSA P-256: Windows dal 23 febbraio 2027; Chrome (164), Edge, Firefox e Apple dal 15 marzo 2027. La sola chiave leaf P-256 non fa scattare il blocco browser sulle CA.',
    deliverables: [
      'Avviso CA ECDSA P-256: Windows (23/02/2027) & Browser (15/03/2027)',
      'Guida ponte BSI/ANSSI (18/12/2026): P-384 o RSA ≥ 3.072 bit',
      'Censimento P-256 / X25519 / Ed25519 in TLS, SSH, VPN, certificati e firme',
    ],
    actionPlan: {
      whatToDo:
        'Censisci subito P-256, X25519 ed Ed25519 in TLS, SSH, VPN, certificati e firme tramite Scanner CBOM. Controlla con le CA l’assenza di root/intermedie ECDSA P-256 e pianifica sostituzione ponte (P-384 o RSA ≥ 3.072 bit) o migrazione diretta a ML-KEM/ML-DSA.',
      deadline: 'Priorità Windows: 23 febbraio 2027 · Chrome, Edge, Firefox e Apple: 15 marzo 2027',
      owner: 'IT Infrastructure / Web Operations / PKI Manager',
      evidence: 'Export CBOM datato con censimento P-256/X25519/Ed25519, verifica catene TLS e piano di sostituzione/migrazione ACME.',
      riskIfSkipped:
        'Errori di trust HTTPS sui client Windows dal 23 febbraio 2027 e sui principali browser dal 15 marzo 2027, oltre a debito crittografico prolungato sulle curve a 256 bit.',
    },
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
    actionPlan: {
      whatToDo: 'Chiedi al fornitore VPN la roadmap di supporto a scambio chiavi ibrido/PQC, gli audit indipendenti eseguiti e eventuali limiti di licenza.',
      deadline: 'Al prossimo rinnovo contrattuale o entro 12–18 mesi',
      owner: 'Network Security / Procurement',
      evidence: 'Risposte scritte del fornitore VPN archiviate nella documentazione vendor.',
    },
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
    actionPlan: {
      whatToDo: 'Controlla se hai chiavi pubbliche esposte a lungo (es. wallet, firme legacy o API esterne) e definisci un piano ordinato di rotazione.',
      deadline: 'Entro 60 giorni per la verifica di eventuali chiavi esposte',
      owner: 'Security Lead / Treasury (se applicabile)',
      evidence: 'Esito controllo esposizione chiavi e calendario di rotazione documentato.',
    },
  },
  // Nuove schede Quantum & Crypto (Prossimi 2–4 Anni)
  {
    id: 44,
    code: 'QC-16',
    title: 'SBOM & SICUREZZA DELLA SUPPLY CHAIN SOFTWARE',
    tab: 'quantum_crypto',
    urgency: 'Prossimi 2–4 Anni',
    status: 'ROADMAP',
    regulations: ['NIS2 / ISO 27001', 'DORA & TIBER'],
    node: 'DevSecOps / CycloneDX SBOM',
    description:
      'Affianca al CBOM un inventario aggiornato di tutte le librerie e dipendenze software (SBOM CycloneDX), con controllo continuo delle vulnerabilità e clausole di sicurezza nei contratti dei fornitori (in linea con il Cyber Resilience Act UE).',
    acronyms: ['SBOM', 'CBOM', 'CycloneDX', 'CRA', 'Supply Chain'],
    routeKind: 'subpage',
    technicalScope:
      'Generazione automatica di elenchi componenti software (SBOM CycloneDX) accanto agli asset crittografici (CBOM), verifica vulnerabilità note sulle librerie di terze parti e requisiti contrattuali per lo sviluppo sicuro dei fornitori.',
    deliverables: [
      'Inventario SBOM CycloneDX per ogni app critica',
      'Monitoraggio continuo dipendenze vulnerabili',
      'Clausole sicurezza supply chain nei contratti',
    ],
    actionPlan: {
      whatToDo: 'Genera e aggiorna la distinta base del software (SBOM CycloneDX) per ogni applicazione critica, controlla le librerie vulnerabili e richiedila ai fornitori.',
      deadline: 'Entro 12–24 mesi; scadenze ufficiali CRA da verificare con consulente/audit',
      owner: 'DevSecOps / Procurement IT',
      evidence: 'File SBOM aggiornati per release, report vulnerabilità librerie e clausole firmate dai vendor.',
      riskIfSkipped: 'Rischio di subire attacchi tramite librerie compromesse o fornitori software senza riuscire a individuare rapidamente i sistemi colpiti.',
    },
  },
  {
    id: 45,
    code: 'QC-17',
    title: 'SICUREZZA CLOUD & CONFIGURAZIONI',
    tab: 'quantum_crypto',
    urgency: 'Prossimi 2–4 Anni',
    status: 'ROADMAP',
    regulations: ['DORA & TIBER', 'NIS2 / ISO 27001'],
    node: 'Cloud Security / CSPM',
    description:
      'Controllo continuo delle configurazioni cloud (CSPM), rimozione di password e chiavi dal codice sorgente, raccolta centralizzata dei log con tempi di conservazione definiti e revisione periodica dei permessi cloud (IAM).',
    acronyms: ['CSPM', 'IAM', 'Secret Scanning', 'SIEM', 'Cloud'],
    routeKind: 'subpage',
    technicalScope:
      'Presidi base per ambienti cloud pubblici e ibridi: rilevamento errori di configurazione (bucket pubblici, porte aperte), blocco di chiavi/segreti nel codice, logging centralizzato immutabile e controllo trimestrale dei ruoli privilegiati IAM.',
    deliverables: [
      'Report controlli CSPM su account cloud',
      'Verifica assenza chiavi/segreti nei repository',
      'Policy logging centralizzato e revisione IAM',
    ],
    actionPlan: {
      whatToDo: 'Attiva controlli automatici sulle configurazioni cloud, elimina chiavi e password dal codice, centralizza i log con conservazione definita e rivedi i permessi IAM.',
      deadline: 'Avvio entro 6–12 mesi sui servizi esposti; revisione permessi trimestrale/semestrale',
      owner: 'Cloud Architect / IT Security',
      evidence: 'Report CSPM senza criticità aperte, esito secret scanning e verbali revisione IAM.',
      riskIfSkipped: 'Esposizione accidentale di database o backup su Internet, abuso di chiavi trafugate e impossibilità di ricostruire un incidente per mancanza di log.',
    },
  },
  {
    id: 46,
    code: 'QC-18',
    title: 'BANCHE & MIGRAZIONE POST-QUANTISTICA: L’ALLARME NSA',
    tab: 'quantum_crypto',
    urgency: 'Urgente Adesso',
    status: 'ATTIVO',
    regulations: ['DORA & TIBER', 'NIS2 / ISO 27001'],
    node: 'Crittografia PQC → Scanner CBOM',
    description:
      'Lettura pratica dell’annuncio NSA del 2 dicembre 2026 sulla necessità di accelerare l’adozione PQC anche rispetto a possibili indebolimenti indotti da AI avanzate. Nessuna prova pubblica di violazione degli standard attuali: è un invito ad accelerare i piani, non un allarme di compromissione in corso.',
    acronyms: ['NSA', 'PQC', 'HNDL', 'CBOM', 'FIPS 203', 'FIPS 204', 'FIPS 205'],
    routeKind: 'subpage',
    targetSectorId: 'pqc_cbom',
    technicalScope:
      'Guida informativa per banche e aziende regolamentate sull’avviso NSA del 2 dicembre 2026: chiarimento onesto tra accelerazione preventiva e assenza di compromissione pubblica, priorità operative (CBOM, classificazione durata riservatezza/HNDL, NIST FIPS 203/204/205 dove disponibili, crypto-agility, fornitori, budget e responsabili). I grandi gruppi bancari italiani hanno già avviato piani autonomi: la scheda aiuta a capire cosa chiedere alla propria banca o fornitore.',
    deliverables: [
      'Sintesi operativa dell’avviso NSA (2 dicembre 2026)',
      'Checklist di allineamento per banche e fornitori critici',
      'Collegamento diretto allo Scanner CBOM locale Zero-Upload',
    ],
    actionPlan: {
      whatToDo:
        'Mappa sistemi e algoritmi con Scanner CBOM, classifica i dati per durata di riservatezza e rischio HNDL, adotta gli standard NIST FIPS 203/204/205 dove disponibili, mantieni crypto-agility, includi i fornitori nei piani e assegna budget e responsabili.',
      deadline: 'Avvio immediato del censimento CBOM e governance; scadenze regolamentari da verificare con consulente/audit',
      owner: 'CISO / CIO / Procurement ICT / Direzione Rischi',
      evidence:
        'Export CBOM (.cdx.json) datato, classificazione HNDL degli archivi, risposte scritte di banche/fornitori sulla roadmap PQC e piano budget approvato.',
      riskIfSkipped:
        'Esposizione ritardata a rischi HNDL sui dati a lunga riservatezza, dipendenze non mappate dai fornitori e rincorsa emergenziale in caso di accelerazione normativa o tecnologica.',
    },
  },
  {
    id: 47,
    code: 'QC-19',
    title: 'QUANTUM NELLA FARMACEUTICA ITALIANA: IL CASO DOMPÉ',
    tab: 'quantum_crypto',
    urgency: 'Medio-Lungo Termine',
    status: 'ATTIVO',
    regulations: [],
    node: 'Osservatorio Applicazioni Quantistiche',
    description:
      'Caso studio italiano senza hype su Dompé, Exscalate e progetto MoSeGad con CINECA: VQE su 12 qubit simulati (geometria molecolare) e quantum annealing su D-Wave (8 complessi proteina-ligando: 6 validi, 2 ottimi). Nessun vantaggio industriale dimostrato rispetto ai metodi classici.',
    acronyms: ['Dompé', 'Exscalate', 'MoSeGad', 'CINECA', 'VQE', 'D-Wave (caso studio)'],
    routeKind: 'subpage',
    technicalScope:
      'Analisi divulgativa e neutra della sperimentazione Dompé/Exscalate con CINECA (progetto MoSeGad): distinzione netta tra ricerca preliminare e pipeline industriale validata, e tra circuiti emulati su computer classici (12 qubit simulati per piccole molecole) ed esperimenti su processore fisico di quantum annealing D-Wave (citato solo nel caso studio, non come provider integrabile in piattaforma). Nessun farmaco scoperto più rapidamente o a costi inferiori grazie al quantum.',
    deliverables: [
      'Scheda caso studio Dompé / Exscalate / MoSeGad',
      'Distinzione tecnica: emulazione classica vs hardware fisico',
      'Checklist di valutazione prima di investire in progetti quantum',
    ],
    actionPlan: {
      whatToDo:
        'Prima di investire, scegli problemi reali e ben delimitati e confronta sempre la soluzione quantistica o ibrida con il miglior metodo classico a parità di qualità, tempi e costi (includendo preparazione dei dati e interpretazione dei risultati).',
      deadline: 'Solo valutazione esplorativa; nessuna urgenza normativa o industriale obbligatoria (da verificare caso per caso)',
      owner: 'R&D / Innovation Lead / CIO / Responsabile Budget',
      evidence:
        'Documento di benchmark comparativo quantum vs classico con metriche omogenee, stima costi end-to-end e distinzione tra risultati di ricerca e uso in produzione.',
      riskIfSkipped:
        'Investimenti sovradimensionati basati su aspettative non dimostrate, confusione tra emulazione e vantaggio reale su hardware e mancato confronto con alternative classiche già mature.',
    },
  },
  {
    id: 49,
    code: 'QC-20',
    title: 'QUANTO COSTA MIGRARE ALLA CRITTOGRAFIA POST-QUANTISTICA (STIME BCG)',
    tab: 'quantum_crypto',
    urgency: 'Urgente Adesso',
    status: 'ATTIVO',
    regulations: ['DORA & TIBER', 'NIS2 / ISO 27001'],
    node: 'Crittografia PQC → Scanner CBOM / Crypto-Agility (QC-06)',
    description:
      'Stime di consulenza Boston Consulting Group (su oltre 200 grandi aziende, non obblighi di legge) sul mercato quantistico e sul costo della transizione PQC: 2,5%–5% della spesa IT annuale (1,1–2,2 mld € in Italia in 5–7 anni). Include mini-calcolatore di budget solo nel browser.',
    acronyms: ['BCG', 'Budget PQC', '2,5%–5% IT', '2030/2035', 'Italia'],
    routeKind: 'subpage',
    technicalScope:
      'Sintesi informativa dello studio Boston Consulting Group (stima di consulenza, non obbligo normativo) su oltre 200 grandi aziende: mercato computer quantistici (550 mln $ nel 2025, possibile 2,5 mld $ nel 2030 e fino a 5 mld $ con accelerazione), spesa imprese superiore a università e governi, adozione per settore (92% finanza/assicurazioni, 56% sanità/biofarmaceutica, 52% industria), quota algoritmi/software dal 21% al 40% (2022–2024), valore economico stimato di lungo periodo 450–850 mld $ entro il 2040. Costi di migrazione PQC stimati al 2,5%–5% della spesa IT annuale e 1,1–2,2 mld € in Italia in 5–7 anni. Collegamenti incrociati a Scanner CBOM e QC-06 (Crypto-Agility) senza duplicarne i contenuti.',
    deliverables: [
      'Sintesi indicatori e adozione settoriale (fonte: stima BCG)',
      'Intervalli indicativi di costo PQC e stima Italia (5–7 anni)',
      'Mini-calcolatore di budget locale nel browser (nessun dato inviato)',
    ],
    actionPlan: {
      whatToDo:
        'Usa la stima BCG (2,5%–5% del budget IT annuo) come punto di partenza per una prima riserva di budget pluriennale, abbinala all’inventario reale con Scanner CBOM e ai requisiti di Crypto-Agility (QC-06) e verifica ogni voce con fornitori e team tecnici interni.',
      deadline:
        'Raccomandazione BCG (non obbligo di legge): sistemi con dati critici adeguati entro il 2030, migrazione degli altri completata entro il 2035. Scadenze normative effettive da verificare con consulente/audit',
      owner: 'CFO / CIO / CISO / Responsabile Budget IT',
      evidence:
        'Nota budget pluriennale approvata con ipotesi esplicitate (fonte stima BCG), export inventario CBOM datato e piano di priorità basato sui sistemi effettivi.',
      riskIfSkipped:
        'Sottostima dei costi pluriennali di migrazione, ritardi nell’avvio dei progetti su dati critici e interventi d’emergenza più costosi rispetto a una transizione pianificata.',
    },
  },

  // Nuova scheda Quantum & Crypto (52)
  {
    id: 52,
    code: 'QC-21',
    title: 'SICUREZZA PQC: NOTA ONESTA SU ML-KEM & ML-DSA',
    tab: 'quantum_crypto',
    urgency: 'Urgente Adesso',
    status: 'ATTIVO',
    regulations: ['NIS2 / ISO 27001', 'DORA & TIBER'],
    node: 'Crittografia PQC → Scanner CBOM & Suite PQC',
    description:
      'Nota onesta e senza allarmismi: ML-KEM (FIPS 203) e ML-DSA (FIPS 204) NON risultano rotti; i risultati teorici recenti sulla crittografia a reticoli non costituiscono un attacco pratico. Accelerare inventario CBOM e migrazione ordinata, evitando il panico.',
    acronyms: ['ML-KEM', 'ML-DSA', 'SLH-DSA', 'FIPS 203', 'FIPS 204', 'CBOM'],
    routeKind: 'subpage',
    targetSectorId: 'pqc_cbom',
    technicalScope:
      'Chiarimento sullo stato reale della sicurezza post-quantistica: nessuna violazione pratica nota su ML-KEM o ML-DSA. I lavori teorici recenti riguardano ipotesi matematiche o analisi esplorative e vanno monitorati con rigore, senza sospendere la transizione né creare panico. Include nodi collegati interni allo Scanner CBOM e agli strumenti della Suite PQC (Chiavi, Cassaforte, Chat) restando nel percorso Hub.',
    deliverables: [
      'Nota di sintesi onesta su ML-KEM / ML-DSA',
      'Distinzione tra risultato teorico e attacco pratico',
      'Accesso diretto a Scanner CBOM e Suite PQC nel Hub',
    ],
    actionPlan: {
      whatToDo:
        'Mantieni la rotta senza panico: esegui e aggiorna l’inventario crittografico con Scanner CBOM, avvia test pilota ibridi con ML-KEM/ML-DSA nella Suite PQC e prevedi crypto-agility per poter aggiornare i parametri in caso di evoluzioni future.',
      deadline: 'Avvio immediato e revisione semestrale dello stato degli standard',
      owner: 'CISO / Security Architect / DevSecOps',
      evidence: 'Inventario CBOM aggiornato, nota tecnica interna sullo stato PQC e risultati dei test pilota ibridi.',
      riskIfSkipped:
        'Paralisi decisionale dovuta a falsi allarmi oppure ritardi ingiustificati nella preparazione di inventario e crypto-agility.',
    },
  },

  // TAB: GRC & Legal (13 moduli)
  {
    id: 12,
    code: 'GRC-01',
    title: 'CONFORMITÀ DORA, NIS2 & TLPT',
    tab: 'grc_legal',
    urgency: 'Urgente Adesso',
    status: 'ATTIVO',
    regulations: ['DORA & TIBER', 'NIS2 / ISO 27001'],
    node: 'Compliance DORA / TIBER-EU / ACN',
    description:
      'Crittografia ibrida conforme NIS2, evidenze ISO 27001, registro ICT e test TLPT / TIBER. Aggiornata con i decreti italiani del 22 dicembre 2026: vigilanza ACN sugli obblighi NIS2 e sui prodotti digitali, notifiche e coordinamento tramite CSIRT Italia.',
    acronyms: ['DORA', 'NIS2', 'ACN', 'CSIRT Italia', 'TLPT', 'TIBER', '22/12/2026'],
    routeKind: 'subpage',
    technicalScope:
      'Workspace interattivo con checklist DORA/NIS2, registro fornitori ICT critici, tabella TLPT ed export evidenze. Aggiornato ai decreti italiani del 22 dicembre 2026: ACN esercita vigilanza sugli obblighi NIS2 e sulla sicurezza dei prodotti digitali; CSIRT Italia riceve le notifiche di incidente e coordina il polo nazionale di risposta.',
    deliverables: [
      'Percentuale avanzamento DORA/NIS2',
      'Registro fornitori ICT critici & flusso ACN/CSIRT Italia',
      'Pacchetto evidenze audit',
    ],
    actionPlan: {
      whatToDo:
        'Compila la checklist DORA/NIS2, aggiorna il registro fornitori ICT critici, allinea le procedure di notifica verso CSIRT Italia secondo i decreti del 22 dicembre 2026 e raccogli le evidenze tecniche per la vigilanza ACN.',
      deadline: 'Controllo continuo; verificare perimetro esatto e decreti attuativi del 22 dicembre 2026 con consulente/audit',
      owner: 'Compliance Officer / CISO',
      evidence: 'Registro fornitori ICT, stato checklist datato, procedure CSIRT Italia/ACN e pacchetto evidenze per revisori.',
      riskIfSkipped:
        'Mancata conformità ai controlli ACN, ritardi nelle notifiche obbligatorie a CSIRT Italia ed esposizione a sanzioni NIS2/DORA.',
    },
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
    actionPlan: {
      whatToDo: 'Valuta ogni fornitore ICT critico richiedendo informazioni su sicurezza, algoritmi crittografici e gestione degli incidenti.',
      deadline: 'Ciclo annuale e prima di ogni nuovo contratto critico',
      owner: 'Procurement / Risk Management',
      evidence: 'Scheda di valutazione vendor, questionari firmati ed eventuali clausole contrattuali.',
    },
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
    actionPlan: {
      whatToDo: 'Crea un elenco di tutti gli strumenti AI usati in azienda e classifica il livello di rischio prima dell’adozione.',
      deadline: 'Entro 6–12 mesi per il censimento; scadenze AI Act da verificare con consulente/audit',
      owner: 'AI Governance Lead / Legal / DPO',
      evidence: 'Registro sistemi AI aggiornato con valutazione d’impatto e responsabile di processo.',
    },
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
    actionPlan: {
      whatToDo: 'Prepara un modello trimestrale chiaro per il CdA con rischi principali, azioni chiuse e punti ancora scoperti.',
      deadline: 'Revisione trimestrale o semestrale secondo governance interna',
      owner: 'CISO / Risk Committee Secretary',
      evidence: 'Report PDF presentati al CdA e verbali delle decisioni prese.',
    },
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
    actionPlan: {
      whatToDo: 'Verifica massimali, esclusioni e requisiti tecnici richiesti dalla polizza cyber (backup, MFA, EDR, tempi di notifica).',
      deadline: 'Almeno 60 giorni prima del rinnovo annuale della polizza',
      owner: 'CFO / Risk Manager / Broker',
      evidence: 'Polizza vigente, questionario assicurativo compilato e verifica esclusioni.',
    },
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
    actionPlan: {
      whatToDo: 'Fai rivedere dal legale i contratti cloud e outsourcing inserendo obblighi di aggiornamento crittografico e notifica incidenti.',
      deadline: 'Ad ogni nuovo contratto o rinnovo; testi da verificare con consulente/audit',
      owner: 'Legal Counsel / DPO',
      evidence: 'Template contrattuali aggiornati e addenda sottoscritti dai fornitori.',
    },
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
    actionPlan: {
      whatToDo: 'Mantieni copie offline sicure dei playbook di emergenza e prova periodicamente le procedure di continuità operativa senza rete.',
      deadline: 'Test di continuità almeno una volta all’anno',
      owner: 'Business Continuity Manager / IT',
      evidence: 'Piano BCP/DRP aggiornato e verbale dell’ultimo test effettuato.',
    },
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
    actionPlan: {
      whatToDo: 'Segui l’iter legislativo se partecipi a gare pubbliche o progetti europei sul calcolo quantistico.',
      deadline: 'Monitoraggio periodico (proposta non in vigore, da verificare con consulente/audit)',
      owner: 'Legal / Public Affairs',
      evidence: 'Nota di monitoraggio normativo aggiornata in vista di eventuali bandi.',
    },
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
    actionPlan: {
      whatToDo: 'Chiedi al tuo fornitore di firma digitale qualificata e conservazione sostitutiva la roadmap di adeguamento a firme PQC.',
      deadline: 'Revisione annuale; nessun obbligo immediato di cambio (da verificare con consulente/audit)',
      owner: 'Responsabile Conservazione / Legal',
      evidence: 'Comunicazione roadmap del TSP (Trust Service Provider) archiviata.',
    },
  },
  // Nuova scheda GRC & Legal (Prossimi 2–4 Anni)
  {
    id: 43,
    code: 'GRC-10',
    title: 'PRIVACY GDPR & PROTEZIONE DATI',
    tab: 'grc_legal',
    urgency: 'Prossimi 2–4 Anni',
    status: 'SU RICHIESTA',
    regulations: ['NIS2 / ISO 27001', 'DORA & TIBER'],
    node: 'Data Protection / DPO',
    description:
      'Gestione concreta degli obblighi quotidiani sui dati personali: registro dei trattamenti (RoPA), valutazioni d’impatto (DPIA), procedura per notificare un data breach entro 72 ore, minimizzazione e tempi di conservazione, gestione dei diritti degli interessati.',
    acronyms: ['GDPR', 'RoPA', 'DPIA', 'Data Breach 72h', 'DPO'],
    routeKind: 'subpage',
    technicalScope:
      'Struttura operativa essenziale per dimostrare responsabilità sui dati personali: aggiornamento Registro dei Trattamenti, screening quando serve una DPIA, procedura di escalation data breach in 72 ore, regole di conservazione/cancellazione e registro richieste interessati.',
    deliverables: [
      'Registro dei trattamenti (RoPA) aggiornato',
      'Procedura operativa data breach 72h e DPIA',
      'Registro diritti interessati e tempi conservazione',
    ],
    actionPlan: {
      whatToDo: 'Mantieni aggiornato il registro dei trattamenti, esegui le DPIA per trattamenti a rischio, prepara la procedura data breach (72h) e definisci regole chiare di conservazione e risposta agli interessati.',
      deadline: 'Revisione semestrale; notifica data breach entro 72 ore dalla scoperta (da verificare con DPO/consulente)',
      owner: 'DPO / Legal / Responsabili di Processo',
      evidence: 'RoPA firmato, DPIA archiviate, registro incidenti/data breach e log richieste degli interessati.',
      riskIfSkipped: 'Sanzioni economiche elevate, blocchi ai trattamenti, contenziosi e danno reputazionale in caso di perdita o abuso di dati personali.',
    },
  },
  {
    id: 48,
    code: 'GRC-11',
    title: 'CYBER SOLIDARITY ACT: AIUTI EUROPEI IN CASO DI INCIDENTE GRAVE',
    tab: 'grc_legal',
    urgency: 'Prossimi 2–4 Anni',
    status: 'ATTIVO',
    regulations: ['NIS2 / ISO 27001', 'DORA & TIBER'],
    node: 'Risposta agli incidenti (SOC-06)',
    description:
      'Regolamento UE 2025/38 (in vigore dal 4 febbraio 2025) e decreti italiani del 22 dicembre 2026: ACN vigilanza NIS2 e prodotti, CSIRT Italia notifiche, gestione incidenti e polo nazionale di risposta con raccordo territoriale e Riserva europea su richiesta. Non è un fondo di rimborso danni e l’accesso non è automatico.',
    acronyms: ['EU 2025/38', 'CSIRT Italia', 'ACN', 'Riserva UE', '22/12/2026'],
    routeKind: 'subpage',
    technicalScope:
      'Guida informativa al Regolamento UE 2025/38 (sistema europeo di allerta, meccanismo per le emergenze, riesame incidenti) aggiornata con i decreti italiani del 22 dicembre 2026: vigilanza ACN su obblighi NIS2 e prodotti digitali, ruolo di CSIRT Italia per notifiche, gestione incidenti e polo nazionale di risposta con raccordo territoriale, e Riserva europea per la cyber sicurezza su richiesta delle autorità competenti (risposta entro 48 ore, non completamento intervento). Collegamento incrociato con SOC-06.',
    deliverables: [
      'Quadro Regolamento UE 2025/38 e decreti italiani 22 dic 2026',
      'Tabella confronto: NIS2 vs Cyber Resilience Act vs Cyber Solidarity Act',
      'Checklist di integrazione con il piano di risposta agli incidenti (SOC-06)',
    ],
    actionPlan: {
      whatToDo:
        'Aggiorna il piano di incident response (vedi SOC-06) con i canali di notifica ed escalation verso CSIRT Italia/ACN e il polo nazionale di risposta con raccordo territoriale (decreti italiani 22 dicembre 2026), verifica i fornitori specialistici ed esercita le procedure per eventuale richiesta alla Riserva UE.',
      deadline: 'Revisione immediata nei cicli annuali di incident response; dettagli operativi da verificare con consulente/audit',
      owner: 'CISO / Responsabile Incident Response / Legal / Privacy (DPO)',
      evidence:
        'Piano IR aggiornato con canali ACN/CSIRT Italia, verifica contratti fornitori IR, verbali esercitazioni e procedura di condivisione threat intelligence.',
      riskIfSkipped:
        'Preparazione incompleta ai canali pubblici di escalation durante incidenti gravi, aspettative errate sui tempi/garanzie della Riserva UE o confusione rispetto agli obblighi NIS2/GDPR.',
    },
  },
  {
    id: 50,
    code: 'GRC-12',
    title: 'ROADMAP PQC EUROPEA (2026–2035)',
    tab: 'grc_legal',
    urgency: 'Urgente Adesso',
    status: 'ATTIVO',
    regulations: ['NIS2 / ISO 27001', 'DORA & TIBER'],
    node: 'Crittografia PQC → Scanner CBOM',
    description:
      'Roadmap europea di coordinamento per la transizione PQC: piani nazionali e piloti alto/medio rischio entro il 31 dicembre 2026, migrazione sistemi ad alto rischio entro il 2030 e medio rischio entro il 2035. Impatto pratico per aziende, banche e PA in Italia. Non costituisce garanzia di conformità.',
    acronyms: ['PQC Roadmap UE', '31/12/2026', '2030', '2035', 'CBOM', 'Italia'],
    routeKind: 'subpage',
    targetSectorId: 'pqc_cbom',
    technicalScope:
      'Quadro informativo della roadmap PQC europea di coordinamento (NON è una garanzia automatica di conformità normativa): entro il 31 dicembre 2026 avvio dei piani nazionali e dei piloti per casi d’uso ad alto e medio rischio; entro il 2030 migrazione dei sistemi ad alto rischio; entro il 2035 migrazione dei sistemi a medio rischio. Spiega le ricadute pratiche per aziende private, banche/intermediari finanziari e Pubblica Amministrazione in Italia.',
    deliverables: [
      'Cronoprogramma UE: 31 dic 2026 / 2030 / 2035',
      'Impatto per aziende, banche e PA in Italia',
      'Checklist operativa: inventario crittografico, CBOM e piloti',
    ],
    actionPlan: {
      whatToDo:
        'Avvia subito l’inventario crittografico completo tramite Scanner CBOM, classifica gli asset in alto/medio rischio in base alla durata di riservatezza (HNDL) e definisci progetti pilota PQC/ibridi per essere allineato alla scadenza del 31 dicembre 2026.',
      deadline: 'Piani e piloti entro 31 dicembre 2026 · Alto rischio entro 2030 · Medio rischio entro 2035',
      owner: 'CISO / CIO / Compliance Officer / Direzione Rischi',
      evidence:
        'Export CBOM (.cdx.json) datato, classificazione sistemi alto/medio rischio, piano pilota approvato e verbali di governance.',
      riskIfSkipped:
        'Accumulo di debito crittografico, ritardo rispetto ai piani nazionali e ai bandi pubblici, e migrazioni d’urgenza molto più costose verso il 2030/2035.',
    },
  },
  {
    id: 51,
    code: 'GRC-13',
    title: 'CYBER RESILIENCE ACT (CRA) & PRODOTTI DIGITALI',
    tab: 'grc_legal',
    urgency: 'Urgente Adesso',
    status: 'ATTIVO',
    regulations: ['NIS2 / ISO 27001'],
    node: 'Vigilanza ACN / Decreto 22 dic 2026',
    description:
      'Obblighi del Cyber Resilience Act per fabbricanti di software e prodotti con elementi digitali, sicurezza e manutenzione nel ciclo di vita, doveri di importatori e distributori, vigilanza ACN e organismi di valutazione in Italia secondo il decreto italiano del 22 dicembre 2026.',
    acronyms: ['CRA', 'ACN', '22/12/2026', 'SBOM', 'Prodotti Digitali', 'CE'],
    routeKind: 'subpage',
    technicalScope:
      'Scheda informativa sul Cyber Resilience Act europeo integrata con il decreto italiano del 22 dicembre 2026: requisiti di sicurezza by design per fabbricanti di software e prodotti con elementi digitali, gestione vulnerabilità e manutenzione per l’intero ciclo di vita, responsabilità di importatori e distributori, vigilanza dell’Agenzia per la Cybersicurezza Nazionale (ACN) e ruolo degli organismi di valutazione della conformità in Italia. Guida divulgativa, da verificare con consulente legale/audit.',
    deliverables: [
      'Mappa obblighi: fabbricanti, importatori e distributori',
      'Quadro vigilanza ACN & organismi di valutazione (decreto 22 dic 2026)',
      'Checklist ciclo di vita sicuro, SBOM/CBOM e patch',
    ],
    actionPlan: {
      whatToDo:
        'Identifica i prodotti software/hardware con elementi digitali che sviluppi, importi o distribuisci; predisponi sicurezza by design, distinta base SBOM/CBOM, processo continuo di patch e gestione vulnerabilità, documentazione tecnica e verifica dell’iter di valutazione di conformità.',
      deadline: 'Adeguamento progressivo; verifica scadenze applicabili e decreto italiano 22 dicembre 2026 con consulente/audit',
      owner: 'Product Security / CTO / Legal & Compliance / Import-Distribution Manager',
      evidence:
        'Documentazione tecnica del prodotto, SBOM/CBOM aggiornata per release, policy di supporto e patch nel ciclo di vita, e rapporti di valutazione conformità.',
      riskIfSkipped:
        'Non conformità ai controlli ACN, ritiro o blocco della commercializzazione dei prodotti digitali nell’UE, sanzioni e perdita di fiducia dei clienti.',
    },
  },

  // TAB: SOC & Antifrode (9 moduli)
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
    actionPlan: {
      whatToDo: 'Introduci verifiche su un secondo canale (callback o approvazione in app) per bonifici o richieste urgenti ricevute via voce/video.',
      deadline: 'Entro 30 giorni per procedure manuali di verifica; adozione tool da pianificare',
      owner: 'Antifrode / Finance / HR',
      evidence: 'Procedura scritta di verifica doppio canale e registro tentativi segnalati.',
    },
    expectedDate: 'In roadmap (data da definire)',
    consultingPath: 'Avvia subito verifiche doppio canale e formazione antifrode con il team interno o consulente',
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
    actionPlan: {
      whatToDo: 'Raccogli i log dei sistemi principali in un punto centrale e definisci regole di allerta chiare per accessi insoliti o picchi anomali.',
      deadline: 'Operatività continua con revisione trimestrale delle regole di rilevamento',
      owner: 'SOC Manager / IT Security',
      evidence: 'Report periodico alert gestiti, tempi medi di risposta e log di chiusura.',
    },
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
    actionPlan: {
      whatToDo: 'Censisci tutte le API esposte verso l’esterno, verifica autenticazione forte e limiti di traffico, e disattiva gli endpoint non più usati.',
      deadline: 'Entro 60–90 giorni per inventario e controlli base; requisiti PSD3/FIDA da verificare con consulente',
      owner: 'API Platform Lead / Security Engineer',
      evidence: 'Inventario API aggiornato, test sicurezza periodici e report rate-limiting.',
    },
    expectedDate: 'In roadmap (data da definire)',
    consultingPath: 'Esegui un assessment API esterno con il team DevSecOps o partner specializzato',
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
    actionPlan: {
      whatToDo: 'Proteggi le app mobili aziendali o di home banking con controlli anti-manomissione, cifratura locale e verifiche di sicurezza pre-rilascio.',
      deadline: 'Entro 12 mesi sui rilasci principali delle app esposte ai clienti',
      owner: 'Mobile Team Lead / AppSec',
      evidence: 'Report penetration test mobile e checklist protezioni attive per release.',
    },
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
    actionPlan: {
      whatToDo: 'Affianca ai controlli AML tradizionali test controllati di rilevamento anomalie mantenendo sempre revisione umana sulle segnalazioni.',
      deadline: 'Orizzonte evolutivo 12–36 mesi; conformità AML da verificare con Compliance',
      owner: 'AML Officer / Data Science',
      evidence: 'Documentazione modelli, metriche falsi positivi e verbali di validazione umana.',
    },
  },
  // 4 nuove schede SOC & Antifrode (Urgente Adesso)
  {
    id: 37,
    code: 'SOC-06',
    title: 'RISPOSTA AGLI INCIDENTI & NOTIFICHE NIS2/DORA',
    tab: 'soc_antifrode',
    urgency: 'Urgente Adesso',
    status: 'SU RICHIESTA',
    regulations: ['DORA & TIBER', 'NIS2 / ISO 27001'],
    node: 'Incident Response / CSIRT Italia',
    description:
      'Piano pratico per incidenti e notifiche NIS2/DORA aggiornato con i decreti italiani del 22 dicembre 2026 e le scadenze italiane 2026–2027: soggetti in elenco 2026 con referente CSIRT entro 31 dicembre 2026, notifiche dal 1 gennaio 2027 (24h pre-notifica, 72h notifica, 1 mese relazione finale), registrazione ACN 1 gennaio–28 febbraio 2027 e misure di base entro 31 luglio 2027. Chi è in elenco dal 2025 notifica già; entità finanziarie DORA esentate dalla designazione referente salvo adesione volontaria.',
    acronyms: ['Incident Response', 'CSIRT Italia', 'ACN', 'NIS2', 'DORA', '22/12/2026'],
    routeKind: 'subpage',
    technicalScope:
      'Ruoli di reperibilità, contenimento, conservazione prove ed esercitazione annuale tabletop con scadenze NIS2 verificate: (1) soggetti entrati in elenco nel 2026: referente CSIRT designato sul Portale ACN entro il 31 dicembre 2026; notifica incidenti significativi dal 1° gennaio 2027 (pre-notifica entro 24 ore, notifica entro 72 ore, relazione finale entro 1 mese); registrazione ACN dal 1° gennaio al 28 febbraio 2027; misure di base entro il 31 luglio 2027. (2) Soggetti in elenco dal 2025: obbligo di notifica già attivo. (3) Entità finanziarie DORA: esentate dalla designazione del referente CSIRT salvo adesione volontaria. Allineato ai decreti italiani del 22 dicembre 2026 (polo nazionale di risposta con raccordo territoriale e Riserva UE su richiesta).',
    deliverables: [
      'Designazione referente CSIRT (Portale ACN) e registro scadenze 2026–2027',
      'Modelli di notifica verso CSIRT Italia: 24h pre-notifica, 72h notifica, 1 mese finale',
      'Piano IR approvato, verbale esercitazione tabletop e verifica esenzione DORA',
    ],
    actionPlan: {
      whatToDo:
        'Per soggetti in elenco 2026: designa il referente CSIRT sul Portale ACN entro 31 dicembre 2026, prepara il flusso notifiche 24h/72h/1 mese attivo dal 1 gennaio 2027, completa la registrazione ACN tra 1 gennaio e 28 febbraio 2027 e pianifica le misure di base entro 31 luglio 2027. Chi è in elenco dal 2025 mantiene la notifica già attiva; verifica l’eventuale esenzione DORA per la designazione referente salvo adesione volontaria.',
      deadline: 'Referente CSIRT: 31 dic 2026 · Notifiche (24h/72h/1 mese): dal 1 gen 2027 · Registrazione ACN: 1 gen–28 feb 2027 · Misure base: 31 lug 2027',
      owner: 'CISO / Referente CSIRT / Responsabile IT / Legal',
      evidence: 'Ricevuta nomina referente su Portale ACN, registrazione ACN 2027, piano IR con modelli 24h/72h/1 mese, verbale tabletop e valutazione perimetro DORA.',
      riskIfSkipped: 'Ritardi nel blocco dell’attacco, perdita prove forensi, mancata nomina referente/registrazione ACN o notifiche tardive a CSIRT Italia con sanzioni NIS2/DORA.',
    },
    expectedDate: 'Attivazione su richiesta',
    consultingPath: 'Predisponi subito il playbook IR allineato ai decreti del 22 dicembre 2026 e alle scadenze NIS2 2026–2027. Per il quadro europeo degli aiuti pubblici su incidenti gravi, consulta la scheda collegata Cyber Solidarity Act (GRC-11).',
  },
  {
    id: 39,
    code: 'SOC-07',
    title: 'GESTIONE VULNERABILITÀ & PATCH',
    tab: 'soc_antifrode',
    urgency: 'Urgente Adesso',
    status: 'SU RICHIESTA',
    regulations: ['NIS2 / ISO 27001', 'DORA & TIBER'],
    node: 'Vulnerability Management',
    description:
      'Inventario aggiornato di server, PC e servizi esposti su Internet, scansioni periodiche delle falle note, tempi chiari per applicare gli aggiornamenti (SLA per gravità) e registro delle eccezioni approvate quando una patch non si può installare subito.',
    acronyms: ['Patch', 'SLA', 'CVE', 'Attack Surface', 'Inventario'],
    routeKind: 'subpage',
    technicalScope:
      'Censimento completo degli asset, scansioni automatiche interne ed esterne (verifica servizi esposti su Internet), classificazione criticità con SLA di patching e gestione formale delle eccezioni temporanee con misure compensative.',
    deliverables: [
      'Inventario asset e servizi esposti su Internet',
      'Policy SLA aggiornamento per gravità (critica/alta/media)',
      'Registro eccezioni firmate e report scansioni',
    ],
    actionPlan: {
      whatToDo: 'Aggiorna l’elenco di tutti i dispositivi e software, controlla cosa è esposto su Internet, esegui scansioni regolari e applica le patch rispettando scadenze chiare (registrando ogni eccezione motivata).',
      deadline: 'Subito sui sistemi esposti; scansioni almeno mensili (scadenze normative da verificare con consulente/audit)',
      owner: 'IT Operations / System Administrator',
      evidence: 'Inventario asset, report scansioni vulnerabilità, ticket chiusura patch e registro eccezioni approvate.',
      riskIfSkipped: 'Sfruttamento rapido di falle già note e pubbliche per entrare in rete, rubare dati o installare ransomware.',
    },
    expectedDate: 'Attivazione su richiesta',
    consultingPath: 'Avvia scansioni periodiche e policy patch con il team IT o un servizio gestito',
  },
  {
    id: 40,
    code: 'SOC-08',
    title: 'SICUREZZA EMAIL & ANTI-PHISHING',
    tab: 'soc_antifrode',
    urgency: 'Urgente Adesso',
    status: 'SU RICHIESTA',
    regulations: ['NIS2 / ISO 27001', 'DORA & TIBER'],
    node: 'Email Security / DMARC',
    description:
      'Protezione della casella aziendale contro truffe e falsi mittenti: configurazione SPF, DKIM e DMARC in modalità blocco, difesa da domini simili (look-alike), filtri anti-phishing e un pulsante chiaro per segnalare email sospette.',
    acronyms: ['SPF', 'DKIM', 'DMARC', 'Look-alike', 'Anti-Phishing'],
    routeKind: 'subpage',
    technicalScope:
      'Hardening dei domini di posta (SPF/DKIM/DMARC con passaggio a quarantine/reject), monitoraggio domini imitazione del brand, filtri allegati/link pericolosi e flusso semplice di segnalazione interna da parte dei dipendenti.',
    deliverables: [
      'Record DNS SPF, DKIM e DMARC verificati (enforcement)',
      'Monitoraggio domini look-alike e filtri anti-phishing',
      'Procedura/pulsante interno per segnalare email sospette',
    ],
    actionPlan: {
      whatToDo: 'Attiva e verifica SPF, DKIM e DMARC in blocco su tutti i domini, monitora i domini simili al tuo, attiva filtri anti-phishing e metti un pulsante semplice per segnalare le email sospette.',
      deadline: 'Entro 30–60 giorni per la verifica DNS e l’avvio verso DMARC reject',
      owner: 'IT Messaging / Security Operations',
      evidence: 'Screenshot/export record DNS SPF/DKIM/DMARC, report DMARC e statistiche email segnalate/bloccate.',
      riskIfSkipped: 'Email false a nome dell’azienda verso clienti e fornitori, truffe su fatture/IBAN e compromissione degli account aziendali.',
    },
    expectedDate: 'Attivazione su richiesta',
    consultingPath: 'Chiedi al gestore email/DNS la verifica SPF/DKIM/DMARC e dei filtri anti-phishing',
  },
  {
    id: 41,
    code: 'SOC-09',
    title: 'ENDPOINT, EDR & ACCESSI PRIVILEGIATI',
    tab: 'soc_antifrode',
    urgency: 'Urgente Adesso',
    status: 'SU RICHIESTA',
    regulations: ['NIS2 / ISO 27001', 'DORA & TIBER'],
    node: 'Endpoint & IAM Hardening',
    description:
      'Difesa attiva su tutti i computer e server aziendali (EDR), autenticazione forte (MFA o passkey) per accessi remoti e amministratori, permessi minimi necessari, controllo periodico degli account e gestione sicura dei telefoni aziendali (MDM).',
    acronyms: ['EDR', 'MFA', 'Passkey', 'Least Privilege', 'MDM'],
    routeKind: 'subpage',
    technicalScope:
      'Copertura EDR su 100% di endpoint e server, MFA resistente al phishing o passkey per VPN/cloud/admin, principio del privilegio minimo, revisione trimestrale o semestrale degli account attivi/disattivati e policy MDM sui dispositivi mobili aziendali.',
    deliverables: [
      'Report copertura EDR su PC, laptop e server',
      'Verifica MFA/passkey su accessi remoti e admin',
      'Verbale revisione account privilegiati e stato MDM',
    ],
    actionPlan: {
      whatToDo: 'Installa un sistema EDR su tutti i PC e server, rendi obbligatoria MFA/passkey su accessi remoti e amministratori, limita i permessi al minimo necessario, rivedi periodicamente gli account e proteggi i dispositivi mobili con MDM.',
      deadline: 'Immediato per MFA admin/remoti (entro 15–30 giorni); copertura EDR/MDM entro 60 giorni',
      owner: 'IT Infrastructure / IAM Manager',
      evidence: 'Console copertura EDR, report stato MFA obbligatoria, verbale revisione accessi e inventario MDM.',
      riskIfSkipped: 'Un solo computer infetto o una password rubata consente agli attaccanti di muoversi liberamente con diritti di amministratore su tutta la rete.',
    },
    expectedDate: 'Attivazione su richiesta',
    consultingPath: 'Valuta subito la copertura EDR/MFA con il tuo team IT o fornitore MSP',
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
    actionPlan: {
      whatToDo: 'Sostituisci gradualmente gli OTP via SMS con app autenticatore sicure, chiavi fisiche FIDO2 o passkey partendo da amministratori e finance.',
      deadline: 'Priorità immediata per account critici (entro 60 giorni); estensione progressiva ai clienti',
      owner: 'IAM Lead / Product Security',
      evidence: 'Percentuale utenti protetti da MFA forte/passkey e piano di dismissione SMS OTP.',
    },
    expectedDate: 'In roadmap (data da definire)',
    consultingPath: 'Avvia la migrazione a passkey/FIDO2 sui sistemi interni con il team IAM',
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
      'Aggiornamento al 25 dicembre 2026: la scadenza del 24 dicembre 2026 (≥1 wallet per Stato membro) è passata senza wallet certificati. L’elenco ufficiale della Commissione europea risulta vuoto; i candidati Spagna, Lussemburgo, Finlandia e Croazia non sono ancora certificati. L’IT-Wallet italiano nell’app IO è un’app nazionale, NON un wallet EUDI certificato. Introduzione attesa nel 2027; accettazione settori regolati fissata al 24 dicembre 2027.',
    acronyms: ['EUDI Wallet', 'IT-Wallet', 'PID', 'Passkey', 'eIDAS 2.0', '24/12/2027'],
    routeKind: 'subpage',
    technicalScope:
      'Sandbox OpenID4VP/SD-JWT-VC + stato verificato al 25 dicembre 2026: nessun wallet EUDI certificato nell’elenco ufficiale della Commissione UE (candidati non ancora certificati: Spagna, Lussemburgo, Finlandia, Croazia). L’IT-Wallet nell’app IO è un’app nazionale, non un wallet EUDI certificato. Indicazioni operative per banche, PA e aziende: non promettere integrazioni EUDI come già disponibili, preparare identità/passkey e processi interni, mantenere eID/QES e monitorare l’elenco ufficiale certificazioni UE in vista del 2027 e dell’obbligo per i settori regolati del 24 dicembre 2027.',
    deliverables: [
      'Nota stato UE al 25 dic 2026 (0 certificati; IT-Wallet ≠ EUDI certificato)',
      'Simulazione sandbox PID/IBAN e check pronti per passkey/eID',
      'Piano transizione 2027 verso scadenza settori regolati 24 dic 2027',
    ],
    actionPlan: {
      whatToDo:
        'Banche, PA e aziende: non promettere ai clienti integrazioni EUDI Wallet come già disponibili; prepara adesso architetture identità/passkey e processi di onboarding, mantieni attivi SPID/CIE/eID e firme qualificate (QES) e monitora periodicamente l’elenco ufficiale delle certificazioni della Commissione europea.',
      deadline: 'Monitoraggio continuo nel 2027 · Accettazione settori regolati: 24 dicembre 2027',
      owner: 'Digital Identity Lead / Product & Compliance / Legal',
      evidence: 'Verifica periodica datata dell’elenco ufficiale UE, policy commerciale che evita promesse premature, roadmap identità/passkey e piano ibrido eID/QES.',
      riskIfSkipped: 'Promesse commerciali inesatte, ritardi nell’adeguamento di identità/passkey e rischi di non conformità in vista del 24 dicembre 2027 per i settori regolati.',
    },
    expectedDate: 'Introduzione attesa 2027 · Settori regolati 24 dic 2027',
    consultingPath: 'Segui esclusivamente l’elenco ufficiale delle certificazioni della Commissione europea con il team Compliance e un integratore eIDAS.',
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
    actionPlan: {
      whatToDo: 'Monitora i requisiti tecnici BCE sull’Euro Digitale per valutare eventuali impatti futuri su app di pagamento e sistemi core.',
      deadline: 'Monitoraggio 2027–2029 (tempistiche ufficiali BCE da verificare con consulente/audit)',
      owner: 'Payments Strategy / Architettura IT',
      evidence: 'Nota di impatto architetturale aggiornata.',
    },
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
    actionPlan: {
      whatToDo: 'Utilizza strumenti locali senza salvataggio remoto quando devi cifrare o scambiare file ad altissima riservatezza.',
      deadline: 'Adozione continua nelle procedure per dati sensibili',
      owner: 'Security Lead / Team Operativi',
      evidence: 'Linea guida interna d’uso per la cifratura locale dei documenti riservati.',
    },
  },

  // TAB: Managed & Academy (5 moduli)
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
    actionPlan: {
      whatToDo: 'Valuta un servizio gestito esterno se il team interno non ha specialisti dedicati per mantenere inventario CBOM e chiavi nel tempo.',
      deadline: 'Valutazione entro 12 mesi in base al budget e al personale IT interno',
      owner: 'CIO / CISO / Procurement',
      evidence: 'Confronto costi Make vs Buy e proposta SLA del fornitore.',
    },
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
    actionPlan: {
      whatToDo: 'Dopo aver chiuso i presidi base, programma test avanzati simulati su applicazioni AI, frodi e scenari critici.',
      deadline: 'Orizzonte 12–24 mesi o secondo obblighi TLPT (da verificare con consulente/audit)',
      owner: 'CISO / Offensive Security Team',
      evidence: 'Report di test red team e piano di chiusura delle criticità trovate.',
    },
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
    actionPlan: {
      whatToDo: 'Definisci un piano di crescita per le figure tecniche e di compliance su sicurezza AI, normative e crittografia moderna.',
      deadline: 'Pianificazione formativa annuale',
      owner: 'HR / CISO / IT Manager',
      evidence: 'Piano corsi approvato e attestati di partecipazione dei collaboratori.',
    },
  },
  // 2 nuove schede Managed & Academy (Urgente Adesso)
  {
    id: 38,
    code: 'MA-04',
    title: 'BACKUP, RIPRISTINO & DIFESA RANSOMWARE',
    tab: 'managed_academy',
    urgency: 'Urgente Adesso',
    status: 'SU RICHIESTA',
    regulations: ['DORA & TIBER', 'NIS2 / ISO 27001'],
    node: 'Backup 3-2-1 & Immutabilità',
    description:
      'Protezione concreta per ripartire anche dopo un attacco ransomware: regola 3-2-1, copie immutabili o scollegate dalla rete (offline), cifratura dei backup e prove reali periodiche di ripristino con tempi target misurati (RTO e RPO).',
    acronyms: ['Backup 3-2-1', 'Immutabile', 'Offline', 'Ransomware', 'RTO/RPO'],
    routeKind: 'subpage',
    technicalScope:
      'Architettura backup resiliente al ransomware: 3 copie dei dati su 2 supporti diversi di cui 1 offline o immutabile (non modificabile/cancellabile dagli attaccanti), cifratura robusta con chiavi separate e test regolari di ripristino completo verificando tempi RTO/RPO.',
    deliverables: [
      'Schema backup 3-2-1 con copia immutabile/offline',
      'Verifica cifratura e separazione chiavi di backup',
      'Verbale test di ripristino reale con RTO/RPO misurati',
    ],
    actionPlan: {
      whatToDo: 'Applica la regola 3-2-1 con almeno una copia offline o immutabile, cifra i backup tenendo le chiavi separate e fai prove reali di ripristino misurando quanto tempo serve a ripartire (RTO/RPO).',
      deadline: 'Subito: verifica copie immutabili entro 30 giorni; test di ripristino almeno semestrale',
      owner: 'IT Infrastructure / Disaster Recovery Owner',
      evidence: 'Schema architettura backup, report integrità/immutabilità e verbali dei test di ripristino con tempi reali.',
      riskIfSkipped: 'In caso di ransomware i backup possono essere cifrati o cancellati insieme ai server, rischiando fermo operativo prolungato o perdita definitiva dei dati.',
    },
    expectedDate: 'Attivazione su richiesta',
    consultingPath: 'Verifica subito con il reparto IT o provider backup l’esistenza di almeno una copia immutabile e testata',
  },
  {
    id: 42,
    code: 'MA-05',
    title: 'FORMAZIONE & SIMULAZIONI PHISHING',
    tab: 'managed_academy',
    urgency: 'Urgente Adesso',
    status: 'SU RICHIESTA',
    regulations: ['NIS2 / ISO 27001', 'DORA & TIBER'],
    node: 'Security Awareness',
    description:
      'Percorsi pratici su misura per ruolo per aiutare le persone a riconoscere email e messaggi truffa, simulazioni periodiche di phishing con indicatori di miglioramento e sessioni dedicate a dirigenti e amministrazione contro frodi CEO e deepfake.',
    acronyms: ['Awareness', 'Phishing', 'CEO Fraud', 'Deepfake', 'Formazione'],
    routeKind: 'subpage',
    technicalScope:
      'Programma continuativo di sensibilizzazione cyber: moduli brevi per reparto (operativi, IT, HR, finance, executive), campagne periodiche di phishing simulato con coaching immediato, metriche di miglioramento nel tempo e formazione mirata sulle truffe telefoniche/video.',
    deliverables: [
      'Calendario formazione differenziata per ruolo',
      'Report simulazioni phishing e andamento errori',
      'Moduli antifrode CEO/deepfake per dirigenti e finance',
    ],
    actionPlan: {
      whatToDo: 'Organizza formazione breve per ruolo, avvia simulazioni periodiche di phishing misurando i miglioramenti e prepara dirigenti e ufficio amministrazione a riconoscere truffe CEO e deepfake.',
      deadline: 'Avvio entro 30–60 giorni; sessioni e simulazioni ricorrenti (trimestrali/semestrali)',
      owner: 'HR / CISO / Responsabile Formazione',
      evidence: 'Registri presenze e test completati, report aggregati delle simulazioni e trend di miglioramento.',
      riskIfSkipped: 'Le persone restano l’anello più esposto a email truffa, furti di credenziali e bonifici autorizzati per errore verso conti fraudolenti.',
    },
    expectedDate: 'Attivazione su richiesta',
    consultingPath: 'Avvia un ciclo trimestrale di sensibilizzazione e simulazioni con HR o partner specializzato',
  },
];

export const CYBER_HUB_MODULES: CyberHubModule[] = RAW_CYBER_HUB_MODULES.map((mod) => ({
  ...mod,
  profileRelevance: getModuleRelevanceMap(mod.code),
}));
