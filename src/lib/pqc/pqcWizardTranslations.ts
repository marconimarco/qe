import { ClassicalLang, resolveClassicalLang } from '../classicalExecutionTranslations';

export interface PqcWizardOptionText {
  title: string;
  desc: string;
  meta?: string;
}

export interface PqcWizardLocalePack {
  // Shared shell
  openWizardBtn: string;
  collapseWizardBtn: string;
  stepOf: (current: number, total: number) => string;
  backBtn: string;
  nextBtn: string;
  applyBtn: string;
  resetWizardBtn: string;
  summaryTitle: string;
  recommendedMeta: string;
  appliedBannerPrefix: string;

  // Chiavi PQC Wizard
  keygenTitle: string;
  keygenSubtitle: string;
  keygenStepGoalLabel: string;
  keygenStepGoalTitle: string;
  keygenGoalKem: PqcWizardOptionText;
  keygenGoalSign: PqcWizardOptionText;
  keygenGoalUnlock: PqcWizardOptionText;

  keygenStepSchemeLabel: string;
  keygenStepSchemeTitle: string;
  keygenSchemeHybrid: PqcWizardOptionText;
  keygenSchemePqcOnly: PqcWizardOptionText;

  keygenStepEntropyLabel: string;
  keygenStepEntropyTitle: string;
  keygenEntropyHybrid: PqcWizardOptionText;
  keygenEntropyVacuum: PqcWizardOptionText;
  keygenEntropyHardware: PqcWizardOptionText;
  keygenEntropyQpu: PqcWizardOptionText;

  keygenStepBackupLabel: string;
  keygenStepBackupTitle: string;
  keygenBackupProtected: PqcWizardOptionText;
  keygenBackupPlain: PqcWizardOptionText;

  keygenStepSigAlgoLabel: string;
  keygenStepSigAlgoTitle: string;
  keygenSigMlDsa65: PqcWizardOptionText;
  keygenSigSlh128s: PqcWizardOptionText;
  keygenSigSlh192s: PqcWizardOptionText;

  keygenStepSummaryLabel: string;
  keygenApplyKemBtn: string;
  keygenApplySignBtn: string;
  keygenApplyUnlockBtn: string;
  keygenAppliedKemMsg: (scheme: string, entropy: string) => string;
  keygenAppliedSignMsg: (algo: string) => string;
  keygenAppliedUnlockMsg: string;

  // Chiavi PQC Module Picker (separates KEM vs Digital Signature clearly)
  keygenPickerTitle: string;
  keygenPickerSubtitle: string;
  keygenPickerNote: string;
  keygenModuleKemTitle: string;
  keygenModuleKemDesc: string;
  keygenModuleKemMeta: string;
  keygenModuleSignTitle: string;
  keygenModuleSignDesc: string;
  keygenModuleSignMeta: string;
  keygenModuleKemCta: string;
  keygenModuleSignCta: string;
  keygenTabKem: string;
  keygenTabSign: string;
  keygenChangeModuleBtn: string;
  keygenKemWizardTitle: string;
  keygenKemWizardSubtitle: string;
  keygenSignWizardTitle: string;
  keygenSignWizardSubtitle: string;
  keygenKemStepActionTitle: string;
  keygenKemActionNew: PqcWizardOptionText;
  keygenKemActionUnlock: PqcWizardOptionText;

  // Cassaforte PQC Wizard
  lockerTitle: string;
  lockerSubtitle: string;
  lockerStepActionLabel: string;
  lockerStepActionTitle: string;
  lockerActionEncrypt: PqcWizardOptionText;
  lockerActionDecrypt: PqcWizardOptionText;

  lockerStepContentLabel: string;
  lockerStepContentTitle: string;
  lockerContentText: PqcWizardOptionText;
  lockerContentFile: PqcWizardOptionText;
  lockerContentBoth: PqcWizardOptionText;

  lockerStepSchemeLabel: string;
  lockerStepSchemeTitle: string;
  lockerSchemeHybrid: PqcWizardOptionText;
  lockerSchemePqcOnly: PqcWizardOptionText;

  lockerStepPasswordLabel: string;
  lockerStepPasswordTitle: string;
  lockerPwYes: PqcWizardOptionText;
  lockerPwNo: PqcWizardOptionText;

  lockerStepSourceLabel: string;
  lockerStepSourceTitle: string;
  lockerSourceLast: PqcWizardOptionText;
  lockerSourceFile: PqcWizardOptionText;
  lockerSourcePaste: PqcWizardOptionText;

  lockerStepDecPwLabel: string;
  lockerStepDecPwTitle: string;
  lockerDecPwYes: PqcWizardOptionText;
  lockerDecPwNo: PqcWizardOptionText;
  lockerDecPwUnsure: PqcWizardOptionText;

  lockerStepSummaryLabel: string;
  lockerApplyEncryptBtn: string;
  lockerApplyDecryptBtn: string;
  lockerAppliedEncryptMsg: (scheme: string) => string;
  lockerAppliedDecryptMsg: string;

  // Scanner CBOM Wizard
  cbomTitle: string;
  cbomSubtitle: string;
  cbomStepInputLabel: string;
  cbomStepInputTitle: string;
  cbomInputUpload: PqcWizardOptionText;
  cbomInputPaste: PqcWizardOptionText;
  cbomInputPreset: PqcWizardOptionText;

  cbomStepFocusLabel: string;
  cbomStepFocusTitle: string;
  cbomFocusAll: PqcWizardOptionText;
  cbomFocusCritical: PqcWizardOptionText;
  cbomFocusHttps: PqcWizardOptionText;

  cbomStepPasteTypeLabel: string;
  cbomStepPasteTypeTitle: string;
  cbomPastePackage: PqcWizardOptionText;
  cbomPastePem: PqcWizardOptionText;
  cbomPasteTls: PqcWizardOptionText;
  cbomPasteCode: PqcWizardOptionText;

  cbomStepPresetLabel: string;
  cbomStepPresetTitle: string;
  cbomPresetLegacy: PqcWizardOptionText;
  cbomPresetTlsPem: PqcWizardOptionText;
  cbomPresetVendor: PqcWizardOptionText;
  cbomPresetPqcReady: PqcWizardOptionText;
  cbomPresetHttpsChain: PqcWizardOptionText;

  cbomStepExportLabel: string;
  cbomStepExportTitle: string;
  cbomExport17: PqcWizardOptionText;
  cbomExport16: PqcWizardOptionText;

  cbomStepSummaryLabel: string;
  cbomApplyUploadBtn: string;
  cbomApplyPasteBtn: string;
  cbomApplyPresetBtn: string;
  cbomAppliedUploadMsg: (format: string) => string;
  cbomAppliedPasteMsg: (fileName: string, format: string) => string;
  cbomAppliedPresetMsg: (presetName: string, format: string) => string;

  // Remaining wizard & keygen labels
  lockerStepHexKeysLabel: string;
  lockerStepHexKeysTitle: string;
  keygenWrongPassword: string;
  keygenDownloadJson: string;
  keygenExportPkiPem: string;
}

const IT: PqcWizardLocalePack = {
  openWizardBtn: 'Apri guida passo-passo',
  collapseWizardBtn: 'Nascondi guida',
  stepOf: (c, t) => `Passo ${c} di ${t}`,
  backBtn: 'Indietro',
  nextBtn: 'Avanti',
  applyBtn: 'Applica configurazione',
  resetWizardBtn: 'Ricomincia',
  summaryTitle: 'Riepilogo delle scelte',
  recommendedMeta: 'Consigliato',
  appliedBannerPrefix: 'Configurazione applicata:',

  keygenTitle: 'Guida rapida Chiavi PQC',
  keygenSubtitle: 'Rispondi a 3–4 domande brevi per impostare subito schema, entropia o firma senza dover cercare tra le opzioni avanzate.',
  keygenStepGoalLabel: 'Obiettivo',
  keygenStepGoalTitle: 'Che cosa vuoi fare con le chiavi?',
  keygenGoalKem: {
    title: 'Creare chiavi per cifrare dati o backup',
    desc: 'Genera una coppia di chiavi di scambio (KEM) compatibile con la Cassaforte PQC e i certificati PKI.',
    meta: 'ML-KEM-768 · FIPS 203',
  },
  keygenGoalSign: {
    title: 'Firmare o verificare documenti e firmware',
    desc: 'Apri la suite di firma digitale post-quantistica con ML-DSA-65 o SLH-DSA.',
    meta: 'FIPS 204 / FIPS 205',
  },
  keygenGoalUnlock: {
    title: 'Sbloccare o verificare un backup JSON esistente',
    desc: 'Carica un file JSON protetto da password (MLKEM768-KDF-V1) per recuperare la chiave privata in RAM.',
    meta: 'Verifica locale',
  },
  keygenStepSchemeLabel: 'Schema',
  keygenStepSchemeTitle: 'Quale schema crittografico preferisci?',
  keygenSchemeHybrid: {
    title: 'Modalità ibrida (X25519 + ML-KEM-768)',
    desc: 'Combina sicurezza classica e post-quantistica. Scelta indicata da ENISA, BSI e ANSSI per la transizione.',
    meta: 'Consigliato · Doppia protezione',
  },
  keygenSchemePqcOnly: {
    title: 'Solo post-quantistico (ML-KEM-768)',
    desc: 'Usa esclusivamente lo standard NIST FIPS 203 puro, senza curva classica X25519.',
    meta: 'NIST FIPS 203 puro',
  },
  keygenStepEntropyLabel: 'Entropia',
  keygenStepEntropyTitle: 'Da quale sorgente vuoi generare la casualità iniziale?',
  keygenEntropyHybrid: {
    title: 'Ibrida NIST (locale + server/ANU)',
    desc: 'Bilancia praticità e robustezza miscelando WebCrypto locale con entropia esterna quando raggiungibile.',
    meta: 'Consigliato',
  },
  keygenEntropyVacuum: {
    title: 'Vuoto quantistico ANU',
    desc: 'Preferisce campioni di entropia quantistica ottica dal servizio ANU (tramite backend protetto).',
    meta: 'Ottica QRNG',
  },
  keygenEntropyHardware: {
    title: 'Solo hardware locale (CSPRNG)',
    desc: 'Resta interamente sul tuo dispositivo senza alcuna chiamata esterna.',
    meta: 'Massimo isolamento',
  },
  keygenEntropyQpu: {
    title: 'Importa seed da QPU reale (IBM / CINECA)',
    desc: 'Apre il pannello dedicato per caricare conteggi JSON reali o estrarre un seed SHA-512.',
    meta: 'Avanzato · IBM / CINECA',
  },
  keygenStepBackupLabel: 'Backup',
  keygenStepBackupTitle: 'Come vuoi proteggere il file JSON di esportazione?',
  keygenBackupProtected: {
    title: 'Protetto con password (PBKDF2-SHA512)',
    desc: 'Imposta una password personale per cifrare la chiave privata prima di scaricare il backup.',
    meta: 'Consigliato',
  },
  keygenBackupPlain: {
    title: 'Esportazione diretta senza password',
    desc: 'Adatto solo a test rapidi o ambienti già cifrati: la chiave privata resta in chiaro nel JSON.',
    meta: 'Solo test / archivi cifrati',
  },
  keygenStepSigAlgoLabel: 'Algoritmo firma',
  keygenStepSigAlgoTitle: 'Quale priorità conta di più per le firme?',
  keygenSigMlDsa65: {
    title: 'Velocità e uso quotidiano (ML-DSA-65)',
    desc: 'Firme rapide, ideali per API, token e certificati aziendali standard.',
    meta: 'Consigliato · FIPS 204 · L3',
  },
  keygenSigSlh128s: {
    title: 'Conservazione lunga e firma compatta (SLH-DSA-SHAKE-128s)',
    desc: 'Basato solo su hash senza reticoli. Firma piccola (~7,8 KB), ma generazione più lenta (~5 s).',
    meta: 'FIPS 205 · L1 · Archivi',
  },
  keygenSigSlh192s: {
    title: 'Margine massimo hash-based (SLH-DSA-SHAKE-192s)',
    desc: 'Livello di sicurezza superiore per firmware critici. Firma ~16 KB e tempi molto più lunghi.',
    meta: 'FIPS 205 · L3 · Critico',
  },
  keygenStepSummaryLabel: 'Conferma',
  keygenApplyKemBtn: 'Applica e prepara generazione',
  keygenApplySignBtn: 'Apri suite di firma',
  keygenApplyUnlockBtn: 'Apri sblocco backup',
  keygenAppliedKemMsg: (s, e) => `${s} · ${e}. Ora premi "Genera" oppure inserisci prima la password.`,
  keygenAppliedSignMsg: (a) => `Suite di firma pronta su ${a}. Genera la coppia di chiavi di firma qui sotto.`,
  keygenAppliedUnlockMsg: 'Pannello di sblocco backup JSON aperto: carica il file protetto e inserisci la password.',

  keygenPickerTitle: 'Scegli quale modulo vuoi usare',
  keygenPickerSubtitle: 'La pagina Chiavi PQC contiene due strumenti distinti. Scegli prima quale ti serve per avviare il suo percorso guidato dedicato.',
  keygenPickerNote: 'I due moduli sono indipendenti e usano coppie di chiavi separate: non procedono insieme.',
  keygenModuleKemTitle: 'Generatore Chiavi KEM',
  keygenModuleKemDesc: 'Crea chiavi per cifrare e decifrare dati, archivi o backup (compatibili con Cassaforte PQC e certificati PKI), oppure sblocca un backup JSON protetto.',
  keygenModuleKemMeta: 'ML-KEM-768 / Ibrido X25519 · FIPS 203',
  keygenModuleSignTitle: 'Suite Firma Digitale',
  keygenModuleSignDesc: 'Genera chiavi dedicate per firmare e verificare documenti, release o firmware in locale con algoritmi post-quantistici.',
  keygenModuleSignMeta: 'ML-DSA-65 / SLH-DSA · FIPS 204 e 205',
  keygenModuleKemCta: 'Apri percorso chiavi KEM',
  keygenModuleSignCta: 'Apri percorso firma digitale',
  keygenTabKem: 'Chiavi KEM (cifratura)',
  keygenTabSign: 'Firma digitale',
  keygenChangeModuleBtn: 'Cambia modulo',
  keygenKemWizardTitle: 'Guida rapida · Chiavi KEM (cifratura)',
  keygenKemWizardSubtitle: 'Imposta operazione, schema crittografico, sorgente di entropia e protezione del backup JSON.',
  keygenSignWizardTitle: 'Guida rapida · Firma Digitale',
  keygenSignWizardSubtitle: 'Scegli l’algoritmo post-quantistico più adatto tra velocità quotidiana e massima prudenza per archivi a lunga vita.',
  keygenKemStepActionTitle: 'Che operazione vuoi fare nel generatore KEM?',
  keygenKemActionNew: {
    title: 'Generare una nuova coppia di chiavi KEM',
    desc: 'Configura schema, entropia/QPU e protezione JSON per cifratura o certificati PKI.',
    meta: 'Consigliato',
  },
  keygenKemActionUnlock: {
    title: 'Sbloccare o verificare un backup JSON esistente',
    desc: 'Apri direttamente il pannello locale per decifrare un file MLKEM768-KDF-V1 con password.',
    meta: 'Verifica locale',
  },

  lockerTitle: 'Guida rapida Cassaforte PQC',
  lockerSubtitle: 'Scegli l’operazione, il tipo di contenuto e il livello di protezione: la cassaforte viene impostata automaticamente in RAM locale.',
  lockerStepActionLabel: 'Operazione',
  lockerStepActionTitle: 'Vuoi proteggere nuovi dati o aprire una cassaforte?',
  lockerActionEncrypt: {
    title: 'Cifra testo o file',
    desc: 'Crea un payload cifrato (.vault) con chiavi post-quantistiche in RAM locale.',
    meta: 'Modalità Encrypt',
  },
  lockerActionDecrypt: {
    title: 'Decifra una cassaforte esistente',
    desc: 'Recupera testo o file originali usando il payload cifrato e le chiavi salvate.',
    meta: 'Modalità Decrypt',
  },
  lockerStepContentLabel: 'Contenuto',
  lockerStepContentTitle: 'Che cosa devi cifrare?',
  lockerContentText: {
    title: 'Solo testo, note o chiavi segrete',
    desc: 'Scrittura o incolla diretta nell’area di testo.',
    meta: 'Veloce',
  },
  lockerContentFile: {
    title: 'Un file o un’immagine',
    desc: 'Imballato nel contenitore QFV1 con nome e tipo MIME preservati.',
    meta: 'QFV1 lossless',
  },
  lockerContentBoth: {
    title: 'Un file più una nota testuale associata',
    desc: 'Cifra insieme il documento e le istruzioni o il testo di accompagnamento.',
    meta: 'File + nota',
  },
  lockerStepSchemeLabel: 'Schema',
  lockerStepSchemeTitle: 'Quale protezione vuoi salvare nell’intestazione QFV1?',
  lockerSchemeHybrid: {
    title: 'Ibrido X25519 + ML-KEM-768',
    desc: 'Doppia barriera classica + post-quantistica indicata da BSI/ANSSI per archivi sensibili.',
    meta: 'Consigliato per lunga conservazione',
  },
  lockerSchemePqcOnly: {
    title: 'Solo ML-KEM-768',
    desc: 'Standard post-quantistico NIST FIPS 203 puro, più leggero e lineare.',
    meta: 'NIST FIPS 203',
  },
  lockerStepPasswordLabel: 'Password',
  lockerStepPasswordTitle: 'Vuoi aggiungere una password personale (PQKDF1)?',
  lockerPwYes: {
    title: 'Sì, aggiungi una password personale',
    desc: 'Senza la password corretta nessuno può decifrare il file, nemmeno avendo le chiavi KEM.',
    meta: 'Consigliato · Doppia chiave',
  },
  lockerPwNo: {
    title: 'No, usa solo le chiavi KEM',
    desc: 'Più veloce per prove o archivi protetti esclusivamente tramite gestione chiavi.',
    meta: 'Senza passphrase',
  },
  lockerStepSourceLabel: 'Origine dati',
  lockerStepSourceTitle: 'Da dove carichi il payload da decifrare?',
  lockerSourceLast: {
    title: 'Usa l’ultima cassaforte appena cifrata',
    desc: 'Compila automaticamente payload, chiave incapsulata e chiave privata in un clic.',
    meta: 'Pronta ora',
  },
  lockerSourceFile: {
    title: 'Carico un file .vault dal dispositivo',
    desc: 'Apre il selettore file per leggere localmente il payload salvato.',
    meta: '.vault / .txt',
  },
  lockerSourcePaste: {
    title: 'Incollo payload Base64 e chiavi HEX',
    desc: 'Porta il cursore direttamente nei campi di decifratura manuale.',
    meta: 'Manuale',
  },
  lockerStepDecPwLabel: 'Password',
  lockerStepDecPwTitle: 'La cassaforte è protetta anche da una password personale?',
  lockerDecPwYes: {
    title: 'Sì, è un vault con password (PQKDF1)',
    desc: 'Ti porteremo al campo password prima dello sblocco.',
    meta: 'Richiede passphrase',
  },
  lockerDecPwNo: {
    title: 'No, ho solo le chiavi HEX',
    desc: 'Bastano payload, chiave incapsulata e chiave di sblocco.',
    meta: 'Solo KEM',
  },
  lockerDecPwUnsure: {
    title: 'Non sono sicuro',
    desc: 'Nessun problema: appena inserisci il payload il sistema rileva da solo PQKDF1 e lo schema usato.',
    meta: 'Rilevamento automatico',
  },
  lockerStepSummaryLabel: 'Conferma',
  lockerApplyEncryptBtn: 'Imposta cassaforte',
  lockerApplyDecryptBtn: 'Vai alla decifratura',
  lockerAppliedEncryptMsg: (s) => `Modalità cifratura pronta (${s}). Completa i campi evidenziati qui sotto.`,
  lockerAppliedDecryptMsg: 'Modalità decifratura pronta. Controlla payload, chiavi e avvia lo sblocco.',

  cbomTitle: 'Guida rapida Scanner CBOM',
  cbomSubtitle: 'Non sai quale modalità, preset o formato CycloneDX scegliere? Segui 3 passaggi per avviare la scansione corretta (100% offline in RAM).',
  cbomStepInputLabel: 'Sorgente',
  cbomStepInputTitle: 'Che cosa vuoi analizzare?',
  cbomInputUpload: {
    title: 'Carico i miei file locali',
    desc: 'Seleziona package.json, certificati .pem/.crt, codice sorgente o config TLS/VPN.',
    meta: 'Zero-Upload · Max 5 MB/file',
  },
  cbomInputPaste: {
    title: 'Incollo un frammento di codice o PEM',
    desc: 'Utile per controllare rapidamente un certificato, una dipendenza o una riga Nginx.',
    meta: 'Controllo rapido',
  },
  cbomInputPreset: {
    title: 'Provo con un progetto di esempio',
    desc: 'Carica subito uno dei 5 scenari pronti per vedere come funziona l’inventario CBOM.',
    meta: '1 clic',
  },
  cbomStepFocusLabel: 'Obiettivo',
  cbomStepFocusTitle: 'Su cosa vuoi concentrarti subito nei risultati?',
  cbomFocusAll: {
    title: 'Inventario completo di tutti gli algoritmi',
    desc: 'Mostra critici, da migrare e quantum-safe in un’unica tabella esportabile.',
    meta: 'Consigliato',
  },
  cbomFocusCritical: {
    title: 'Solo urgenze critiche e rischi HNDL',
    desc: 'Pre-imposta il filtro su elementi vulnerabili da sostituire per primi.',
    meta: 'Filtro Critici',
  },
  cbomFocusHttps: {
    title: 'Certificati TLS e catena HTTPS',
    desc: 'Evidenzia separatamente scambio chiavi (es. X25519MLKEM768) e firme CA/leaf.',
    meta: 'Include verifica Chrome 164',
  },
  cbomStepPasteTypeLabel: 'Tipo testo',
  cbomStepPasteTypeTitle: 'Che tipo di contenuto stai per incollare?',
  cbomPastePackage: {
    title: 'Dipendenze Node.js (package.json)',
    desc: 'Riconosce librerie critiche o PQC-ready come @noble/post-quantum.',
    meta: 'package.json',
  },
  cbomPastePem: {
    title: 'Certificato o chiave PEM X.509',
    desc: 'Legge gli OID ASN.1 DER reali, curve P-256/secp256k1 e ruolo CA.',
    meta: 'cert.pem',
  },
  cbomPasteTls: {
    title: 'Configurazione TLS / Nginx / VPN',
    desc: 'Separa scambio chiavi ibrido dalle firme certificato classiche.',
    meta: 'tls.conf',
  },
  cbomPasteCode: {
    title: 'Codice sorgente generico',
    desc: 'Individua chiamate RSA, ECDSA, AES, MD5, SHA-1, ML-KEM, ML-DSA o SLH-DSA.',
    meta: 'crypto.ts',
  },
  cbomStepPresetLabel: 'Scenario',
  cbomStepPresetTitle: 'Quale progetto di prova vuoi caricare?',
  cbomPresetLegacy: {
    title: 'App Node.js Legacy',
    desc: 'Dipendenze e codice con RSA, MD5 e AES-128 da migrare.',
    meta: 'Rischio alto',
  },
  cbomPresetTlsPem: {
    title: 'Certificato TLS X.509 (RSA)',
    desc: 'Certificato PEM RSA-2048 abbinato a TLS 1.1/1.2.',
    meta: 'ASN.1 DER',
  },
  cbomPresetVendor: {
    title: 'Audit Fornitore / M&A',
    desc: 'SDK esterno con ECDH-P256 e RSA-2048 esposti a HNDL.',
    meta: 'Due diligence',
  },
  cbomPresetPqcReady: {
    title: 'Progetto Ibrido PQC-Ready',
    desc: 'Esempio già migrato a X25519 + ML-KEM-768 e ML-DSA-65.',
    meta: 'Riferimento conforme',
  },
  cbomPresetHttpsChain: {
    title: 'Catena HTTPS ibrida + CA P-256 (Chrome 164)',
    desc: 'Mostra scambio chiavi ibrido separato da firma leaf/CA, ML-KEM-1024, ML-DSA-87 e secp256k1.',
    meta: 'Dicembre 2026',
  },
  cbomStepExportLabel: 'Export',
  cbomStepExportTitle: 'Quale versione CycloneDX ti serve per l’esportazione?',
  cbomExport17: {
    title: 'CycloneDX 1.7 (standard corrente)',
    desc: 'Versione di ottobre 2025 per audit e conformità, con algorithmFamily ed ellipticCurve canoniche.',
    meta: 'Consigliato',
  },
  cbomExport16: {
    title: 'CycloneDX 1.6 (compatibilità legacy)',
    desc: 'Solo se il tool di importazione non supporta ancora CycloneDX 1.7.',
    meta: 'Compatibilità',
  },
  cbomStepSummaryLabel: 'Conferma',
  cbomApplyUploadBtn: 'Imposta e carica file',
  cbomApplyPasteBtn: 'Vai all’area incolla',
  cbomApplyPresetBtn: 'Carica scenario di prova',
  cbomAppliedUploadMsg: (fmt) => `Export impostato su CycloneDX ${fmt}. Seleziona ora i file dal tuo computer.`,
  cbomAppliedPasteMsg: (name, fmt) => `Pronto per incollare "${name}" (export CycloneDX ${fmt}).`,
  cbomAppliedPresetMsg: (preset, fmt) => `Scenario "${preset}" analizzato in RAM (export CycloneDX ${fmt}).`,
  lockerStepHexKeysLabel: 'Chiavi HEX',
  lockerStepHexKeysTitle: 'Inserisci le due chiavi HEX ricevute',
  keygenWrongPassword: 'Password errata.',
  keygenDownloadJson: 'Scarica JSON',
  keygenExportPkiPem: 'Esporta PKI (.pem)',
};

const EN: PqcWizardLocalePack = {
  openWizardBtn: 'Open guided wizard',
  collapseWizardBtn: 'Hide guide',
  stepOf: (c, t) => `Step ${c} of ${t}`,
  backBtn: 'Back',
  nextBtn: 'Next',
  applyBtn: 'Apply configuration',
  resetWizardBtn: 'Start over',
  summaryTitle: 'Selection summary',
  recommendedMeta: 'Recommended',
  appliedBannerPrefix: 'Configuration applied:',

  keygenTitle: 'PQC Keys Guided Wizard',
  keygenSubtitle: 'Answer 3–4 short questions to set scheme, entropy, or signing options without digging through advanced menus.',
  keygenStepGoalLabel: 'Goal',
  keygenStepGoalTitle: 'What do you want to do with your keys?',
  keygenGoalKem: {
    title: 'Create keys to encrypt data or backups',
    desc: 'Generate a key encapsulation pair (KEM) compatible with PQC Locker and PKI certificates.',
    meta: 'ML-KEM-768 · FIPS 203',
  },
  keygenGoalSign: {
    title: 'Sign or verify documents and firmware',
    desc: 'Jump to the post-quantum digital signature suite with ML-DSA-65 or SLH-DSA.',
    meta: 'FIPS 204 / FIPS 205',
  },
  keygenGoalUnlock: {
    title: 'Unlock or verify an existing JSON backup',
    desc: 'Load a password-protected JSON backup (MLKEM768-KDF-V1) to recover the private key in RAM.',
    meta: 'Local verification',
  },
  keygenStepSchemeLabel: 'Scheme',
  keygenStepSchemeTitle: 'Which cryptographic scheme do you prefer?',
  keygenSchemeHybrid: {
    title: 'Hybrid mode (X25519 + ML-KEM-768)',
    desc: 'Combines classical and post-quantum protection. Recommended by ENISA, BSI, and ANSSI for transition.',
    meta: 'Recommended · Dual protection',
  },
  keygenSchemePqcOnly: {
    title: 'Post-quantum only (ML-KEM-768)',
    desc: 'Uses pure NIST FIPS 203 without classical X25519.',
    meta: 'Pure NIST FIPS 203',
  },
  keygenStepEntropyLabel: 'Entropy',
  keygenStepEntropyTitle: 'Where should the initial randomness come from?',
  keygenEntropyHybrid: {
    title: 'Hybrid NIST (local + server/ANU)',
    desc: 'Mixes local WebCrypto CSPRNG with external quantum entropy when available.',
    meta: 'Recommended',
  },
  keygenEntropyVacuum: {
    title: 'ANU Optical Quantum Vacuum',
    desc: 'Prefers optical quantum entropy samples via the protected backend proxy.',
    meta: 'Optical QRNG',
  },
  keygenEntropyHardware: {
    title: 'Local hardware only (CSPRNG)',
    desc: 'Stays strictly on your device with zero external calls.',
    meta: 'Maximum isolation',
  },
  keygenEntropyQpu: {
    title: 'Import seed from real QPU (IBM / CINECA)',
    desc: 'Opens the panel to load real measurement counts JSON or extract a SHA-512 seed.',
    meta: 'Advanced · IBM / CINECA',
  },
  keygenStepBackupLabel: 'Backup',
  keygenStepBackupTitle: 'How should the exported JSON file be protected?',
  keygenBackupProtected: {
    title: 'Password-protected (PBKDF2-SHA512)',
    desc: 'Encrypts the private key with your passphrase before saving the JSON backup.',
    meta: 'Recommended',
  },
  keygenBackupPlain: {
    title: 'Direct export without password',
    desc: 'Use only for quick tests or already-encrypted storage: private key stays plaintext in JSON.',
    meta: 'Tests only',
  },
  keygenStepSigAlgoLabel: 'Algorithm',
  keygenStepSigAlgoTitle: 'What matters most for your signatures?',
  keygenSigMlDsa65: {
    title: 'Speed and daily use (ML-DSA-65)',
    desc: 'Fast signing suited for APIs, tokens, and standard enterprise certificates.',
    meta: 'Recommended · FIPS 204 · L3',
  },
  keygenSigSlh128s: {
    title: 'Long-term hash-based, compact signature (SLH-DSA-SHAKE-128s)',
    desc: 'Hash-only security with no lattice assumptions. ~7.8 KB signature, slower (~5 s).',
    meta: 'FIPS 205 · L1 · Archives',
  },
  keygenSigSlh192s: {
    title: 'Maximum hash-based margin (SLH-DSA-SHAKE-192s)',
    desc: 'Higher security level for critical firmware. ~16 KB signature and much slower signing.',
    meta: 'FIPS 205 · L3 · Critical',
  },
  keygenStepSummaryLabel: 'Confirm',
  keygenApplyKemBtn: 'Apply and prepare key generation',
  keygenApplySignBtn: 'Open signature suite',
  keygenApplyUnlockBtn: 'Open backup unlock',
  keygenAppliedKemMsg: (s, e) => `${s} · ${e}. Now press "Generate" or enter a password first.`,
  keygenAppliedSignMsg: (a) => `Signature suite ready on ${a}. Generate your signing keypair below.`,
  keygenAppliedUnlockMsg: 'JSON backup unlock panel opened: load the protected file and enter your password.',

  keygenPickerTitle: 'Choose which module to use',
  keygenPickerSubtitle: 'PQC Keys contains two separate tools. Pick the one you need first to launch its dedicated guided wizard.',
  keygenPickerNote: 'Both modules are independent and use separate keypairs — they do not run together.',
  keygenModuleKemTitle: 'KEM Key Generator',
  keygenModuleKemDesc: 'Create keys to encrypt/decrypt data, archives, or backups (for PQC Locker and PKI certificates), or unlock a protected JSON backup.',
  keygenModuleKemMeta: 'ML-KEM-768 / Hybrid X25519 · FIPS 203',
  keygenModuleSignTitle: 'Digital Signature Suite',
  keygenModuleSignDesc: 'Generate dedicated keys to sign and verify documents, releases, or firmware locally with post-quantum algorithms.',
  keygenModuleSignMeta: 'ML-DSA-65 / SLH-DSA · FIPS 204 & 205',
  keygenModuleKemCta: 'Start KEM key wizard',
  keygenModuleSignCta: 'Start signature wizard',
  keygenTabKem: 'KEM keys (encryption)',
  keygenTabSign: 'Digital signature',
  keygenChangeModuleBtn: 'Change module',
  keygenKemWizardTitle: 'Guided Wizard · KEM Keys (encryption)',
  keygenKemWizardSubtitle: 'Configure action, scheme, entropy source, and JSON backup protection.',
  keygenSignWizardTitle: 'Guided Wizard · Digital Signature',
  keygenSignWizardSubtitle: 'Pick the best post-quantum signing algorithm between daily speed and long-term hash-based assurance.',
  keygenKemStepActionTitle: 'What do you want to do in the KEM generator?',
  keygenKemActionNew: {
    title: 'Generate a new KEM keypair',
    desc: 'Configure scheme, entropy/QPU seed, and JSON backup protection for encryption or PKI.',
    meta: 'Recommended',
  },
  keygenKemActionUnlock: {
    title: 'Unlock or verify an existing JSON backup',
    desc: 'Open the local unlock panel to decrypt an MLKEM768-KDF-V1 file with your password.',
    meta: 'Local verification',
  },

  lockerTitle: 'PQC Locker Guided Wizard',
  lockerSubtitle: 'Choose your action, content type, and protection level to configure the vault cleanly in local RAM.',
  lockerStepActionLabel: 'Action',
  lockerStepActionTitle: 'Do you want to lock new data or open a vault?',
  lockerActionEncrypt: {
    title: 'Encrypt text or file',
    desc: 'Create an encrypted .vault payload using post-quantum keys in local RAM.',
    meta: 'Encrypt mode',
  },
  lockerActionDecrypt: {
    title: 'Decrypt an existing vault',
    desc: 'Recover the original text or file from the encrypted payload and saved keys.',
    meta: 'Decrypt mode',
  },
  lockerStepContentLabel: 'Content',
  lockerStepContentTitle: 'What are you encrypting?',
  lockerContentText: {
    title: 'Text, notes, or secret keys only',
    desc: 'Type or paste directly into the text area.',
    meta: 'Quick',
  },
  lockerContentFile: {
    title: 'A file or image',
    desc: 'Packed inside QFV1 preserving original filename and MIME type.',
    meta: 'QFV1 lossless',
  },
  lockerContentBoth: {
    title: 'A file plus an associated text note',
    desc: 'Locks both the document and accompanying instructions together.',
    meta: 'File + note',
  },
  lockerStepSchemeLabel: 'Scheme',
  lockerStepSchemeTitle: 'Which scheme should be saved in the QFV1 header?',
  lockerSchemeHybrid: {
    title: 'Hybrid X25519 + ML-KEM-768',
    desc: 'Dual classical + post-quantum layer recommended by BSI/ANSSI for sensitive archives.',
    meta: 'Recommended for archives',
  },
  lockerSchemePqcOnly: {
    title: 'ML-KEM-768 only',
    desc: 'Pure NIST FIPS 203 post-quantum standard.',
    meta: 'NIST FIPS 203',
  },
  lockerStepPasswordLabel: 'Password',
  lockerStepPasswordTitle: 'Add a personal password (PQKDF1)?',
  lockerPwYes: {
    title: 'Yes, add a personal password',
    desc: 'Without the correct password nobody can decrypt the vault, even with the KEM keys.',
    meta: 'Recommended · Dual factor',
  },
  lockerPwNo: {
    title: 'No, use KEM keys only',
    desc: 'Simpler for testing or workflows backed purely by key management.',
    meta: 'No passphrase',
  },
  lockerStepSourceLabel: 'Source',
  lockerStepSourceTitle: 'Where is the encrypted payload coming from?',
  lockerSourceLast: {
    title: 'Use the last vault encrypted here',
    desc: 'Auto-fills payload, encapsulated key, and private unlock key in one click.',
    meta: 'Ready now',
  },
  lockerSourceFile: {
    title: 'Load a .vault file from my device',
    desc: 'Opens the file picker to read the saved payload locally.',
    meta: '.vault / .txt',
  },
  lockerSourcePaste: {
    title: 'Paste Base64 payload and HEX keys',
    desc: 'Jumps directly to the manual decryption fields.',
    meta: 'Manual',
  },
  lockerStepDecPwLabel: 'Password',
  lockerStepDecPwTitle: 'Was this vault also protected with a personal password?',
  lockerDecPwYes: {
    title: 'Yes, it is a PQKDF1 password vault',
    desc: 'We will focus the password field before unlocking.',
    meta: 'Passphrase required',
  },
  lockerDecPwNo: {
    title: 'No, I only have the HEX keys',
    desc: 'Payload, encapsulated key, and unlock key are sufficient.',
    meta: 'KEM only',
  },
  lockerDecPwUnsure: {
    title: 'I am not sure',
    desc: 'No problem: loading the payload auto-detects PQKDF1 and the KEM scheme.',
    meta: 'Auto-detect',
  },
  lockerStepSummaryLabel: 'Confirm',
  lockerApplyEncryptBtn: 'Set up locker',
  lockerApplyDecryptBtn: 'Go to decrypt',
  lockerAppliedEncryptMsg: (s) => `Encryption mode ready (${s}). Complete the highlighted fields below.`,
  lockerAppliedDecryptMsg: 'Decryption mode ready. Check payload, keys, and unlock.',

  cbomTitle: 'CBOM Scanner Guided Wizard',
  cbomSubtitle: 'Not sure which input mode, preset, or CycloneDX format to pick? Follow 3 short steps (100% offline in RAM).',
  cbomStepInputLabel: 'Source',
  cbomStepInputTitle: 'What do you want to analyze?',
  cbomInputUpload: {
    title: 'Upload my local files',
    desc: 'Select package.json, .pem/.crt certificates, source code, or TLS/VPN configs.',
    meta: 'Zero-Upload · Max 5 MB/file',
  },
  cbomInputPaste: {
    title: 'Paste a code or PEM snippet',
    desc: 'Great for quickly checking a certificate, dependency list, or Nginx rule.',
    meta: 'Quick check',
  },
  cbomInputPreset: {
    title: 'Try a sample project',
    desc: 'Load one of 5 ready-made scenarios to explore the CBOM inventory immediately.',
    meta: '1 click',
  },
  cbomStepFocusLabel: 'Focus',
  cbomStepFocusTitle: 'What should results highlight first?',
  cbomFocusAll: {
    title: 'Complete inventory of all algorithms',
    desc: 'Shows critical, to-migrate, and quantum-safe assets in one exportable table.',
    meta: 'Recommended',
  },
  cbomFocusCritical: {
    title: 'Only critical & HNDL-exposed assets',
    desc: 'Pre-filters results to the highest-priority replacements.',
    meta: 'Critical filter',
  },
  cbomFocusHttps: {
    title: 'TLS certificates & HTTPS chain',
    desc: 'Splits key exchange (e.g. X25519MLKEM768) from CA/leaf certificate signatures.',
    meta: 'Includes Chrome 164 check',
  },
  cbomStepPasteTypeLabel: 'Content',
  cbomStepPasteTypeTitle: 'What kind of snippet are you pasting?',
  cbomPastePackage: {
    title: 'Node.js dependencies (package.json)',
    desc: 'Detects legacy or PQC-ready packages like @noble/post-quantum.',
    meta: 'package.json',
  },
  cbomPastePem: {
    title: 'X.509 PEM certificate or key',
    desc: 'Parses real ASN.1 DER OIDs, P-256/secp256k1 curves, and CA role.',
    meta: 'cert.pem',
  },
  cbomPasteTls: {
    title: 'TLS / Nginx / VPN configuration',
    desc: 'Separates hybrid key exchange from classical certificate signatures.',
    meta: 'tls.conf',
  },
  cbomPasteCode: {
    title: 'General source code',
    desc: 'Finds RSA, ECDSA, AES, MD5, SHA-1, ML-KEM, ML-DSA, or SLH-DSA usage.',
    meta: 'crypto.ts',
  },
  cbomStepPresetLabel: 'Scenario',
  cbomStepPresetTitle: 'Which sample project should we load?',
  cbomPresetLegacy: {
    title: 'Legacy Node.js App',
    desc: 'Dependencies and code using RSA, MD5, and AES-128.',
    meta: 'High risk',
  },
  cbomPresetTlsPem: {
    title: 'TLS X.509 Certificate (RSA)',
    desc: 'PEM RSA-2048 certificate paired with TLS 1.1/1.2.',
    meta: 'ASN.1 DER',
  },
  cbomPresetVendor: {
    title: 'Vendor / M&A Audit',
    desc: 'Third-party SDK with ECDH-P256 and RSA-2048 exposed to HNDL.',
    meta: 'Due diligence',
  },
  cbomPresetPqcReady: {
    title: 'Hybrid PQC-Ready Project',
    desc: 'Reference setup migrated to X25519 + ML-KEM-768 and ML-DSA-65.',
    meta: 'Compliant sample',
  },
  cbomPresetHttpsChain: {
    title: 'Hybrid HTTPS chain + CA P-256 (Chrome 164)',
    desc: 'Separates hybrid KEX from leaf/CA signatures, ML-KEM-1024, ML-DSA-87, and secp256k1.',
    meta: 'December 2026',
  },
  cbomStepExportLabel: 'Export',
  cbomStepExportTitle: 'Which CycloneDX export format do you need?',
  cbomExport17: {
    title: 'CycloneDX 1.7 (current standard)',
    desc: 'October 2025 version for audits and compliance with canonical algorithmFamily and ellipticCurve.',
    meta: 'Recommended',
  },
  cbomExport16: {
    title: 'CycloneDX 1.6 (legacy compatibility)',
    desc: 'Use only if your downstream tool does not yet support CycloneDX 1.7.',
    meta: 'Compatibility',
  },
  cbomStepSummaryLabel: 'Confirm',
  cbomApplyUploadBtn: 'Apply and pick files',
  cbomApplyPasteBtn: 'Go to paste area',
  cbomApplyPresetBtn: 'Load sample scenario',
  cbomAppliedUploadMsg: (fmt) => `Export set to CycloneDX ${fmt}. Choose files from your computer now.`,
  cbomAppliedPasteMsg: (name, fmt) => `Ready to paste "${name}" (CycloneDX ${fmt} export).`,
  cbomAppliedPresetMsg: (preset, fmt) => `Scenario "${preset}" scanned in RAM (CycloneDX ${fmt} export).`,
  lockerStepHexKeysLabel: 'HEX Keys',
  lockerStepHexKeysTitle: 'Enter the two HEX keys you received',
  keygenWrongPassword: 'Incorrect password.',
  keygenDownloadJson: 'Download JSON',
  keygenExportPkiPem: 'Export PKI (.pem)',
};

const FR: PqcWizardLocalePack = {
  ...EN,
  openWizardBtn: 'Ouvrir l’assistant guidé',
  collapseWizardBtn: 'Masquer le guide',
  stepOf: (c, t) => `Étape ${c} sur ${t}`,
  backBtn: 'Retour',
  nextBtn: 'Suivant',
  applyBtn: 'Appliquer la configuration',
  resetWizardBtn: 'Recommencer',
  summaryTitle: 'Résumé des choix',
  recommendedMeta: 'Recommandé',
  appliedBannerPrefix: 'Configuration appliquée :',
  keygenTitle: 'Assistant Clés PQC',
  keygenSubtitle: 'Répondez à 3–4 questions pour choisir schéma, entropie ou signature sans fouiller dans les options avancées.',
  keygenStepGoalLabel: 'Objectif',
  keygenStepGoalTitle: 'Que souhaitez-vous faire ?',
  keygenStepSchemeLabel: 'Schéma',
  keygenStepSchemeTitle: 'Quel schéma cryptographique préférez-vous ?',
  keygenStepEntropyLabel: 'Entropie',
  keygenStepEntropyTitle: 'Quelle source d’entropie utiliser ?',
  keygenStepBackupLabel: 'Sauvegarde',
  keygenStepBackupTitle: 'Comment protéger le fichier JSON exporté ?',
  keygenStepSigAlgoLabel: 'Signature',
  keygenStepSigAlgoTitle: 'Quelle priorité pour la signature ?',
  keygenStepSummaryLabel: 'Confirmer',
  keygenApplyKemBtn: 'Appliquer et préparer la génération',
  keygenApplySignBtn: 'Ouvrir la suite de signature',
  keygenApplyUnlockBtn: 'Ouvrir le déverrouillage',
  lockerTitle: 'Assistant Coffre PQC',
  lockerSubtitle: 'Choisissez l’action, le contenu et le niveau de protection en RAM locale.',
  lockerStepActionLabel: 'Action',
  lockerStepActionTitle: 'Chiffrer ou déchiffrer un coffre ?',
  lockerStepContentLabel: 'Contenu',
  lockerStepContentTitle: 'Que souhaitez-vous chiffrer ?',
  lockerStepSchemeLabel: 'Schéma',
  lockerStepSchemeTitle: 'Quel schéma enregistrer dans l’en-tête QFV1 ?',
  lockerStepPasswordLabel: 'Mot de passe',
  lockerStepPasswordTitle: 'Ajouter un mot de passe personnel (PQKDF1) ?',
  lockerStepSourceLabel: 'Source',
  lockerStepSourceTitle: 'D’où provient le coffre chiffré ?',
  lockerStepDecPwLabel: 'Mot de passe',
  lockerStepDecPwTitle: 'Le coffre est-il protégé par mot de passe ?',
  lockerStepSummaryLabel: 'Confirmer',
  lockerApplyEncryptBtn: 'Configurer le coffre',
  lockerApplyDecryptBtn: 'Aller au déchiffrement',
  cbomTitle: 'Assistant Scanner CBOM',
  cbomSubtitle: 'Suivez 3 étapes simples pour lancer l’inventaire CycloneDX (100 % hors ligne en RAM).',
  cbomStepInputLabel: 'Source',
  cbomStepInputTitle: 'Que voulez-vous analyser ?',
  cbomStepFocusLabel: 'Priorité',
  cbomStepFocusTitle: 'Que mettre en avant dans les résultats ?',
  cbomStepPasteTypeLabel: 'Type',
  cbomStepPasteTypeTitle: 'Quel contenu allez-vous coller ?',
  cbomStepPresetLabel: 'Scénario',
  cbomStepPresetTitle: 'Quel projet de démonstration charger ?',
  cbomStepExportLabel: 'Export',
  cbomStepExportTitle: 'Quel format CycloneDX exporter ?',
  cbomStepSummaryLabel: 'Confirmer',
  cbomApplyUploadBtn: 'Appliquer et choisir les fichiers',
  cbomApplyPasteBtn: 'Aller à la zone de collage',
  cbomApplyPresetBtn: 'Charger le scénario',
  lockerStepHexKeysLabel: 'Clés HEX',
  lockerStepHexKeysTitle: 'Saisissez les deux clés HEX reçues',
  keygenWrongPassword: 'Mot de passe incorrect.',
  keygenDownloadJson: 'Télécharger JSON',
  keygenExportPkiPem: 'Exporter PKI (.pem)',
};

const DE: PqcWizardLocalePack = {
  ...EN,
  openWizardBtn: 'Assistenten öffnen',
  collapseWizardBtn: 'Hilfe ausblenden',
  stepOf: (c, t) => `Schritt ${c} von ${t}`,
  backBtn: 'Zurück',
  nextBtn: 'Weiter',
  applyBtn: 'Konfiguration anwenden',
  resetWizardBtn: 'Neu starten',
  summaryTitle: 'Auswahlübersicht',
  recommendedMeta: 'Empfohlen',
  appliedBannerPrefix: 'Konfiguration übernommen:',
  keygenTitle: 'PQC-Schlüssel-Assistent',
  keygenSubtitle: 'Beantworten Sie 3–4 kurze Fragen für Schema, Entropie oder Signatur.',
  keygenStepGoalLabel: 'Ziel',
  keygenStepGoalTitle: 'Was möchten Sie tun?',
  keygenStepSchemeLabel: 'Schema',
  keygenStepSchemeTitle: 'Welches kryptografische Schema bevorzugen Sie?',
  keygenStepEntropyLabel: 'Entropie',
  keygenStepEntropyTitle: 'Welche Entropiequelle soll genutzt werden?',
  keygenStepBackupLabel: 'Backup',
  keygenStepBackupTitle: 'Wie soll die exportierte JSON-Datei geschützt werden?',
  keygenStepSigAlgoLabel: 'Signatur',
  keygenStepSigAlgoTitle: 'Was ist bei der Signatur am wichtigsten?',
  keygenStepSummaryLabel: 'Bestätigen',
  keygenApplyKemBtn: 'Anwenden & Generierung vorbereiten',
  keygenApplySignBtn: 'Signatur-Suite öffnen',
  keygenApplyUnlockBtn: 'Backup-Entsperrung öffnen',
  lockerTitle: 'PQC-Tresor-Assistent',
  lockerSubtitle: 'Wählen Sie Aktion, Inhalt und Schutzniveau für die lokale RAM-Verschlüsselung.',
  lockerStepActionLabel: 'Aktion',
  lockerStepActionTitle: 'Möchten Sie Daten verschlüsseln oder entschlüsseln?',
  lockerStepContentLabel: 'Inhalt',
  lockerStepContentTitle: 'Was möchten Sie verschlüsseln?',
  lockerStepSchemeLabel: 'Schema',
  lockerStepSchemeTitle: 'Welches Schema soll im QFV1-Header gespeichert werden?',
  lockerStepPasswordLabel: 'Passwort',
  lockerStepPasswordTitle: 'Persönliches Passwort (PQKDF1) hinzufügen?',
  lockerStepSourceLabel: 'Quelle',
  lockerStepSourceTitle: 'Woher stammt der verschlüsselte Tresor?',
  lockerStepDecPwLabel: 'Passwort',
  lockerStepDecPwTitle: 'Ist dieser Tresor zusätzlich passwortgeschützt?',
  lockerStepSummaryLabel: 'Bestätigen',
  lockerApplyEncryptBtn: 'Tresor einrichten',
  lockerApplyDecryptBtn: 'Zur Entschlüsselung',
  cbomTitle: 'CBOM-Scanner-Assistent',
  cbomSubtitle: 'In 3 kurzen Schritten zum passenden CycloneDX-Scan (100 % offline im RAM).',
  cbomStepInputLabel: 'Quelle',
  cbomStepInputTitle: 'Was möchten Sie analysieren?',
  cbomStepFocusLabel: 'Fokus',
  cbomStepFocusTitle: 'Worauf sollen die Ergebnisse zuerst fokussieren?',
  cbomStepPasteTypeLabel: 'Typ',
  cbomStepPasteTypeTitle: 'Welche Art Inhalt fügen Sie ein?',
  cbomStepPresetLabel: 'Szenario',
  cbomStepPresetTitle: 'Welches Beispielprojekt soll geladen werden?',
  cbomStepExportLabel: 'Export',
  cbomStepExportTitle: 'Welches CycloneDX-Format wird benötigt?',
  cbomStepSummaryLabel: 'Bestätigen',
  cbomApplyUploadBtn: 'Anwenden & Dateien wählen',
  cbomApplyPasteBtn: 'Zum Eingabefeld',
  cbomApplyPresetBtn: 'Szenario laden',
  lockerStepHexKeysLabel: 'HEX-Schlüssel',
  lockerStepHexKeysTitle: 'Geben Sie die beiden erhaltenen HEX-Schlüssel ein',
  keygenWrongPassword: 'Falsches Passwort.',
  keygenDownloadJson: 'JSON herunterladen',
  keygenExportPkiPem: 'PKI exportieren (.pem)',
};

const ES: PqcWizardLocalePack = {
  ...EN,
  openWizardBtn: 'Abrir asistente guiado',
  collapseWizardBtn: 'Ocultar guía',
  stepOf: (c, t) => `Paso ${c} de ${t}`,
  backBtn: 'Atrás',
  nextBtn: 'Siguiente',
  applyBtn: 'Aplicar configuración',
  resetWizardBtn: 'Reiniciar',
  summaryTitle: 'Resumen de selección',
  recommendedMeta: 'Recomendado',
  appliedBannerPrefix: 'Configuración aplicada:',
  keygenTitle: 'Asistente de Claves PQC',
  keygenSubtitle: 'Responde 3–4 preguntas breves para elegir esquema, entropía o firma.',
  keygenStepGoalLabel: 'Objetivo',
  keygenStepGoalTitle: '¿Qué deseas hacer con las claves?',
  keygenStepSchemeLabel: 'Esquema',
  keygenStepSchemeTitle: '¿Qué esquema criptográfico prefieres?',
  keygenStepEntropyLabel: 'Entropía',
  keygenStepEntropyTitle: '¿Qué fuente de entropía quieres usar?',
  keygenStepBackupLabel: 'Respaldo',
  keygenStepBackupTitle: '¿Cómo proteger el archivo JSON exportado?',
  keygenStepSigAlgoLabel: 'Firma',
  keygenStepSigAlgoTitle: '¿Qué prioridad es más importante al firmar?',
  keygenStepSummaryLabel: 'Confirmar',
  keygenApplyKemBtn: 'Aplicar y preparar generación',
  keygenApplySignBtn: 'Abrir suite de firma',
  keygenApplyUnlockBtn: 'Abrir desbloqueo JSON',
  lockerTitle: 'Asistente Caja Fuerte PQC',
  lockerSubtitle: 'Elige acción, contenido y nivel de protección en RAM local.',
  lockerStepActionLabel: 'Acción',
  lockerStepActionTitle: '¿Deseas cifrar o descifrar una caja fuerte?',
  lockerStepContentLabel: 'Contenido',
  lockerStepContentTitle: '¿Qué vas a cifrar?',
  lockerStepSchemeLabel: 'Esquema',
  lockerStepSchemeTitle: '¿Qué esquema guardar en la cabecera QFV1?',
  lockerStepPasswordLabel: 'Contraseña',
  lockerStepPasswordTitle: '¿Añadir una contraseña personal (PQKDF1)?',
  lockerStepSourceLabel: 'Origen',
  lockerStepSourceTitle: '¿De dónde cargas los datos cifrados?',
  lockerStepDecPwLabel: 'Contraseña',
  lockerStepDecPwTitle: '¿La caja fuerte requiere contraseña?',
  lockerStepSummaryLabel: 'Confirmar',
  lockerApplyEncryptBtn: 'Configurar caja fuerte',
  lockerApplyDecryptBtn: 'Ir a descifrado',
  cbomTitle: 'Asistente Escáner CBOM',
  cbomSubtitle: 'Sigue 3 pasos breves para iniciar el inventario CycloneDX (100 % offline en RAM).',
  cbomStepInputLabel: 'Fuente',
  cbomStepInputTitle: '¿Qué deseas analizar?',
  cbomStepFocusLabel: 'Enfoque',
  cbomStepFocusTitle: '¿Qué quieres destacar primero?',
  cbomStepPasteTypeLabel: 'Tipo',
  cbomStepPasteTypeTitle: '¿Qué contenido vas a pegar?',
  cbomStepPresetLabel: 'Escenario',
  cbomStepPresetTitle: '¿Qué proyecto de ejemplo quieres cargar?',
  cbomStepExportLabel: 'Exportación',
  cbomStepExportTitle: '¿Qué versión CycloneDX necesitas?',
  cbomStepSummaryLabel: 'Confirmar',
  cbomApplyUploadBtn: 'Aplicar y elegir archivos',
  cbomApplyPasteBtn: 'Ir al área de pegado',
  cbomApplyPresetBtn: 'Cargar escenario',
  lockerStepHexKeysLabel: 'Claves HEX',
  lockerStepHexKeysTitle: 'Introduce las dos claves HEX recibidas',
  keygenWrongPassword: 'Contraseña incorrecta.',
  keygenDownloadJson: 'Descargar JSON',
  keygenExportPkiPem: 'Exportar PKI (.pem)',
};

const ZH: PqcWizardLocalePack = {
  ...EN,
  openWizardBtn: '打开引导向导',
  collapseWizardBtn: '隐藏向导',
  stepOf: (c, t) => `第 ${c} / ${t} 步`,
  backBtn: '上一步',
  nextBtn: '下一步',
  applyBtn: '应用配置',
  resetWizardBtn: '重新开始',
  summaryTitle: '配置摘要',
  recommendedMeta: '推荐',
  appliedBannerPrefix: '已应用配置：',
  keygenTitle: 'PQC 密钥快速向导',
  keygenSubtitle: '回答 3–4 个简单问题，即可完成算法模式、熵源或签名选项配置。',
  keygenStepGoalLabel: '目标',
  keygenStepGoalTitle: '您想执行什么操作？',
  keygenStepSchemeLabel: '方案',
  keygenStepSchemeTitle: '选择哪种密码方案？',
  keygenStepEntropyLabel: '熵源',
  keygenStepEntropyTitle: '选择初始随机性来源',
  keygenStepBackupLabel: '备份',
  keygenStepBackupTitle: '如何保护导出的 JSON 文件？',
  keygenStepSigAlgoLabel: '签名',
  keygenStepSigAlgoTitle: '您更看重哪种签名特性？',
  keygenStepSummaryLabel: '确认',
  keygenApplyKemBtn: '应用并准备生成',
  keygenApplySignBtn: '打开签名套件',
  keygenApplyUnlockBtn: '打开备份解锁',
  lockerTitle: 'PQC 保险箱向导',
  lockerSubtitle: '在本地内存中快速设置操作类型、内容与保护级别。',
  lockerStepActionLabel: '操作',
  lockerStepActionTitle: '加密新数据还是解密现有保险箱？',
  lockerStepContentLabel: '内容',
  lockerStepContentTitle: '您要加密什么内容？',
  lockerStepSchemeLabel: '方案',
  lockerStepSchemeTitle: 'QFV1 文件头保存哪种算法？',
  lockerStepPasswordLabel: '密码',
  lockerStepPasswordTitle: '是否添加个人密码（PQKDF1）？',
  lockerStepSourceLabel: '来源',
  lockerStepSourceTitle: '从哪里导入密文？',
  lockerStepDecPwLabel: '密码',
  lockerStepDecPwTitle: '该保险箱是否设置了个人密码？',
  lockerStepSummaryLabel: '确认',
  lockerApplyEncryptBtn: '配置保险箱',
  lockerApplyDecryptBtn: '前往解密',
  cbomTitle: 'CBOM 扫描器向导',
  cbomSubtitle: '只需 3 步即可发起离线 RAM 中的 CycloneDX 扫描。',
  cbomStepInputLabel: '来源',
  cbomStepInputTitle: '您要分析什么？',
  cbomStepFocusLabel: '重点',
  cbomStepFocusTitle: '结果中优先展示什么？',
  cbomStepPasteTypeLabel: '类型',
  cbomStepPasteTypeTitle: '您将粘贴哪种内容？',
  cbomStepPresetLabel: '示例',
  cbomStepPresetTitle: '加载哪个示例项目？',
  cbomStepExportLabel: '导出',
  cbomStepExportTitle: '需要哪种 CycloneDX 版本？',
  cbomStepSummaryLabel: '确认',
  cbomApplyUploadBtn: '应用并选择文件',
  cbomApplyPasteBtn: '前往粘贴区域',
  cbomApplyPresetBtn: '加载示例',
  lockerStepHexKeysLabel: 'HEX 密钥',
  lockerStepHexKeysTitle: '输入您收到的两个 HEX 密钥',
  keygenWrongPassword: '密码错误。',
  keygenDownloadJson: '下载 JSON',
  keygenExportPkiPem: '导出 PKI (.pem)',
};

const JA: PqcWizardLocalePack = {
  ...EN,
  openWizardBtn: 'ガイドを開く',
  collapseWizardBtn: 'ガイドを閉じる',
  stepOf: (c, t) => `ステップ ${c} / ${t}`,
  backBtn: '戻る',
  nextBtn: '次へ',
  applyBtn: '設定を適用',
  resetWizardBtn: 'やり直す',
  summaryTitle: '選択内容のまとめ',
  recommendedMeta: '推奨',
  appliedBannerPrefix: '設定を適用しました:',
  keygenTitle: 'PQC鍵 ガイドウィザード',
  keygenSubtitle: '3〜4つの質問に答えるだけで、方式・エントロピー・署名を簡単に設定できます。',
  keygenStepGoalLabel: '目的',
  keygenStepGoalTitle: '何を行いますか？',
  keygenStepSchemeLabel: '方式',
  keygenStepSchemeTitle: 'どの暗号方式を使いますか？',
  keygenStepEntropyLabel: '乱数源',
  keygenStepEntropyTitle: 'エントロピー源を選択してください',
  keygenStepBackupLabel: '保存',
  keygenStepBackupTitle: 'JSONバックアップをどう保護しますか？',
  keygenStepSigAlgoLabel: '署名',
  keygenStepSigAlgoTitle: '署名で重視する点は？',
  keygenStepSummaryLabel: '確認',
  keygenApplyKemBtn: '適用して生成準備',
  keygenApplySignBtn: '署名スイートを開く',
  keygenApplyUnlockBtn: 'バックアップ復号を開く',
  lockerTitle: 'PQCロッカー ガイド',
  lockerSubtitle: '操作・対象・保護レベルをローカルRAM内で簡単に設定します。',
  lockerStepActionLabel: '操作',
  lockerStepActionTitle: '暗号化と復号のどちらを行いますか？',
  lockerStepContentLabel: '対象',
  lockerStepContentTitle: '何を暗号化しますか？',
  lockerStepSchemeLabel: '方式',
  lockerStepSchemeTitle: 'QFV1ヘッダーに保存する方式は？',
  lockerStepPasswordLabel: 'パスワード',
  lockerStepPasswordTitle: '個人パスワード（PQKDF1）を追加しますか？',
  lockerStepSourceLabel: '入力元',
  lockerStepSourceTitle: '暗号化データはどこにありますか？',
  lockerStepDecPwLabel: 'パスワード',
  lockerStepDecPwTitle: 'パスワード保護されたロッカーですか？',
  lockerStepSummaryLabel: '確認',
  lockerApplyEncryptBtn: 'ロッカーを設定',
  lockerApplyDecryptBtn: '復号へ進む',
  cbomTitle: 'CBOMスキャナー ガイド',
  cbomSubtitle: '3ステップでオフラインRAM上のCycloneDXスキャンを設定できます。',
  cbomStepInputLabel: '入力',
  cbomStepInputTitle: '何を分析しますか？',
  cbomStepFocusLabel: '重点',
  cbomStepFocusTitle: '結果で最初に確認したい項目は？',
  cbomStepPasteTypeLabel: '種類',
  cbomStepPasteTypeTitle: '何を貼り付けますか？',
  cbomStepPresetLabel: 'サンプル',
  cbomStepPresetTitle: 'どのサンプルを読み込みますか？',
  cbomStepExportLabel: '出力',
  cbomStepExportTitle: '必要なCycloneDX形式は？',
  cbomStepSummaryLabel: '確認',
  cbomApplyUploadBtn: '適用してファイル選択',
  cbomApplyPasteBtn: '貼り付け欄へ移動',
  cbomApplyPresetBtn: 'サンプルを読込',
  lockerStepHexKeysLabel: 'HEX 鍵',
  lockerStepHexKeysTitle: '受け取った2つの HEX 鍵を入力してください',
  keygenWrongPassword: 'パスワードが正しくありません。',
  keygenDownloadJson: 'JSON をダウンロード',
  keygenExportPkiPem: 'PKI をエクスポート (.pem)',
};

const KO: PqcWizardLocalePack = {
  ...EN,
  openWizardBtn: '가이드 마법사 열기',
  collapseWizardBtn: '가이드 숨기기',
  stepOf: (c, t) => `${c} / ${t} 단계`,
  backBtn: '이전',
  nextBtn: '다음',
  applyBtn: '설정 적용',
  resetWizardBtn: '처음부터',
  summaryTitle: '선택 요약',
  recommendedMeta: '권장',
  appliedBannerPrefix: '적용됨:',
  keygenTitle: 'PQC 키 마법사',
  keygenSubtitle: '3~4개의 간단한 질문으로 방식, 엔트로피, 서명 옵션을 빠르게 설정하세요.',
  keygenStepGoalLabel: '목적',
  keygenStepGoalTitle: '어떤 작업을 하시겠습니까?',
  keygenStepSchemeLabel: '방식',
  keygenStepSchemeTitle: '어떤 암호화 방식을 사용하시겠습니까?',
  keygenStepEntropyLabel: '엔트로피',
  keygenStepEntropyTitle: '초기 난수 출처를 선택하세요',
  keygenStepBackupLabel: '백업',
  keygenStepBackupTitle: 'JSON 백업 파일을 어떻게 보호할까요?',
  keygenStepSigAlgoLabel: '서명',
  keygenStepSigAlgoTitle: '서명에서 가장 중요한 요소는?',
  keygenStepSummaryLabel: '확인',
  keygenApplyKemBtn: '적용 및 생성 준비',
  keygenApplySignBtn: '서명 도구 열기',
  keygenApplyUnlockBtn: '백업 잠금 해제 열기',
  lockerTitle: 'PQC 금고 마법사',
  lockerSubtitle: '로컬 RAM에서 작업 유형, 콘텐츠, 보호 수준을 간편하게 선택하세요.',
  lockerStepActionLabel: '작업',
  lockerStepActionTitle: '암호화 또는 복호화 중 무엇을 하시겠습니까?',
  lockerStepContentLabel: '콘텐츠',
  lockerStepContentTitle: '무엇을 암호화하시겠습니까?',
  lockerStepSchemeLabel: '방식',
  lockerStepSchemeTitle: 'QFV1 헤더에 어떤 방식을 저장할까요?',
  lockerStepPasswordLabel: '비밀번호',
  lockerStepPasswordTitle: '개인 비밀번호(PQKDF1)를 추가할까요?',
  lockerStepSourceLabel: '출처',
  lockerStepSourceTitle: '암호화된 데이터를 어디서 가져오나요?',
  lockerStepDecPwLabel: '비밀번호',
  lockerStepDecPwTitle: '비밀번호가 설정된 금고인가요?',
  lockerStepSummaryLabel: '확인',
  lockerApplyEncryptBtn: '금고 설정',
  lockerApplyDecryptBtn: '복호화로 이동',
  cbomTitle: 'CBOM 스캐너 마법사',
  cbomSubtitle: '3단계로 오프라인 RAM CycloneDX 스캔을 빠르게 시작하세요.',
  cbomStepInputLabel: '입력',
  cbomStepInputTitle: '무엇을 분석하시겠습니까?',
  cbomStepFocusLabel: '초점',
  cbomStepFocusTitle: '결과에서 무엇을 먼저 볼까요?',
  cbomStepPasteTypeLabel: '유형',
  cbomStepPasteTypeTitle: '어떤 내용을 붙여넣으시겠습니까?',
  cbomStepPresetLabel: '예제',
  cbomStepPresetTitle: '어떤 예제 프로젝트를 불러올까요?',
  cbomStepExportLabel: '내보내기',
  cbomStepExportTitle: '어느 CycloneDX 버전이 필요하신가요?',
  cbomStepSummaryLabel: '확인',
  cbomApplyUploadBtn: '적용 후 파일 선택',
  cbomApplyPasteBtn: '붙여넣기 영역으로',
  cbomApplyPresetBtn: '예제 불러오기',
  lockerStepHexKeysLabel: 'HEX 키',
  lockerStepHexKeysTitle: '전달받은 두 개의 HEX 키를 입력하세요',
  keygenWrongPassword: '비밀번호가 올바르지 않습니다.',
  keygenDownloadJson: 'JSON 다운로드',
  keygenExportPkiPem: 'PKI 내보내기 (.pem)',
};

const RU: PqcWizardLocalePack = {
  ...EN,
  openWizardBtn: 'Открыть мастер настройки',
  collapseWizardBtn: 'Скрыть мастер',
  stepOf: (c, t) => `Шаг ${c} из ${t}`,
  backBtn: 'Назад',
  nextBtn: 'Далее',
  applyBtn: 'Применить настройки',
  resetWizardBtn: 'Начать заново',
  summaryTitle: 'Итог выбора',
  recommendedMeta: 'Рекомендуется',
  appliedBannerPrefix: 'Применено:',
  keygenTitle: 'Мастер ключей PQC',
  keygenSubtitle: 'Ответьте на 3–4 вопроса, чтобы выбрать схему, энтропию или алгоритм подписи.',
  keygenStepGoalLabel: 'Цель',
  keygenStepGoalTitle: 'Что вы хотите сделать?',
  keygenStepSchemeLabel: 'Схема',
  keygenStepSchemeTitle: 'Какую криптосхему вы предпочитаете?',
  keygenStepEntropyLabel: 'Энтропия',
  keygenStepEntropyTitle: 'Какой источник энтропии использовать?',
  keygenStepBackupLabel: 'Бэкап',
  keygenStepBackupTitle: 'Как защитить экспортируемый JSON?',
  keygenStepSigAlgoLabel: 'Подпись',
  keygenStepSigAlgoTitle: 'Что важнее при подписании?',
  keygenStepSummaryLabel: 'Готово',
  keygenApplyKemBtn: 'Применить и подготовить генерацию',
  keygenApplySignBtn: 'Открыть панель подписи',
  keygenApplyUnlockBtn: 'Открыть расшифровку бэкапа',
  lockerTitle: 'Мастер хранилища PQC',
  lockerSubtitle: 'Выберите действие, тип данных и уровень защиты в локальной ОЗУ.',
  lockerStepActionLabel: 'Действие',
  lockerStepActionTitle: 'Зашифровать новые данные или открыть хранилище?',
  lockerStepContentLabel: 'Данные',
  lockerStepContentTitle: 'Что нужно зашифровать?',
  lockerStepSchemeLabel: 'Схема',
  lockerStepSchemeTitle: 'Какую схему сохранить в заголовке QFV1?',
  lockerStepPasswordLabel: 'Пароль',
  lockerStepPasswordTitle: 'Добавить личный пароль (PQKDF1)?',
  lockerStepSourceLabel: 'Источник',
  lockerStepSourceTitle: 'Откуда загружаются зашифрованные данные?',
  lockerStepDecPwLabel: 'Пароль',
  lockerStepDecPwTitle: 'Хранилище защищено личным паролем?',
  lockerStepSummaryLabel: 'Готово',
  lockerApplyEncryptBtn: 'Настроить хранилище',
  lockerApplyDecryptBtn: 'Перейти к расшифровке',
  cbomTitle: 'Мастер сканера CBOM',
  cbomSubtitle: '3 простых шага для запуска офлайн-сканирования CycloneDX в ОЗУ.',
  cbomStepInputLabel: 'Источник',
  cbomStepInputTitle: 'Что нужно проанализировать?',
  cbomStepFocusLabel: 'Фокус',
  cbomStepFocusTitle: 'Что показать в первую очередь?',
  cbomStepPasteTypeLabel: 'Тип',
  cbomStepPasteTypeTitle: 'Какой фрагмент вы вставляете?',
  cbomStepPresetLabel: 'Пример',
  cbomStepPresetTitle: 'Какой тестовый проект загрузить?',
  cbomStepExportLabel: 'Экспорт',
  cbomStepExportTitle: 'Какой формат CycloneDX нужен?',
  cbomStepSummaryLabel: 'Готово',
  cbomApplyUploadBtn: 'Применить и выбрать файлы',
  cbomApplyPasteBtn: 'Перейти к вставке',
  cbomApplyPresetBtn: 'Загрузить пример',
  lockerStepHexKeysLabel: 'HEX-ключи',
  lockerStepHexKeysTitle: 'Введите два полученных HEX-ключа',
  keygenWrongPassword: 'Неверный пароль.',
  keygenDownloadJson: 'Скачать JSON',
  keygenExportPkiPem: 'Экспорт PKI (.pem)',
};

const UK: PqcWizardLocalePack = {
  ...EN,
  openWizardBtn: 'Відкрити майстер налаштування',
  collapseWizardBtn: 'Сховати майстер',
  stepOf: (c, t) => `Крок ${c} з ${t}`,
  backBtn: 'Назад',
  nextBtn: 'Далі',
  applyBtn: 'Застосувати налаштування',
  resetWizardBtn: 'Почати спочатку',
  summaryTitle: 'Підсумок вибору',
  recommendedMeta: 'Рекомендовано',
  appliedBannerPrefix: 'Застосовано:',
  keygenTitle: 'Майстер ключів PQC',
  keygenSubtitle: 'Дайте відповідь на 3–4 запитання, щоб вибрати схему, ентропію або підпис.',
  keygenStepGoalLabel: 'Ціль',
  keygenStepGoalTitle: 'Що ви хочете зробити?',
  keygenStepSchemeLabel: 'Схема',
  keygenStepSchemeTitle: 'Яку криптосхему обрати?',
  keygenStepEntropyLabel: 'Ентропія',
  keygenStepEntropyTitle: 'Яке джерело ентропії використати?',
  keygenStepBackupLabel: 'Резервна копія',
  keygenStepBackupTitle: 'Як захистити експортований JSON?',
  keygenStepSigAlgoLabel: 'Підпис',
  keygenStepSigAlgoTitle: 'Що важливіше для підпису?',
  keygenStepSummaryLabel: 'Готово',
  keygenApplyKemBtn: 'Застосувати та підготувати генерацію',
  keygenApplySignBtn: 'Відкрити панель підпису',
  keygenApplyUnlockBtn: 'Відкрити розблокування JSON',
  lockerTitle: 'Майстер сховища PQC',
  lockerSubtitle: 'Виберіть дію, тип даних і рівень захисту в локальній ОЗП.',
  lockerStepActionLabel: 'Дія',
  lockerStepActionTitle: 'Зашифрувати нові дані чи відкрити сховище?',
  lockerStepContentLabel: 'Вміст',
  lockerStepContentTitle: 'Що потрібно зашифрувати?',
  lockerStepSchemeLabel: 'Схема',
  lockerStepSchemeTitle: 'Яку схему зберегти у заголовку QFV1?',
  lockerStepPasswordLabel: 'Пароль',
  lockerStepPasswordTitle: 'Додати особистий пароль (PQKDF1)?',
  lockerStepSourceLabel: 'Джерело',
  lockerStepSourceTitle: 'Звідки беруться зашифровані дані?',
  lockerStepDecPwLabel: 'Пароль',
  lockerStepDecPwTitle: 'Сховище захищене паролем?',
  lockerStepSummaryLabel: 'Готово',
  lockerApplyEncryptBtn: 'Налаштувати сховище',
  lockerApplyDecryptBtn: 'Перейти до розшифрування',
  cbomTitle: 'Майстер сканера CBOM',
  cbomSubtitle: '3 кроки до офлайн-сканування CycloneDX в ОЗП.',
  cbomStepInputLabel: 'Джерело',
  cbomStepInputTitle: 'Що потрібно проаналізувати?',
  cbomStepFocusLabel: 'Фокус',
  cbomStepFocusTitle: 'Що показати насамперед?',
  cbomStepPasteTypeLabel: 'Тип',
  cbomStepPasteTypeTitle: 'Який вміст ви вставляєте?',
  cbomStepPresetLabel: 'Приклад',
  cbomStepPresetTitle: 'Який тестовий проєкт завантажити?',
  cbomStepExportLabel: 'Експорт',
  cbomStepExportTitle: 'Який формат CycloneDX потрібен?',
  cbomStepSummaryLabel: 'Готово',
  cbomApplyUploadBtn: 'Застосувати та вибрати файли',
  cbomApplyPasteBtn: 'Перейти до вставлення',
  cbomApplyPresetBtn: 'Завантажити приклад',
  lockerStepHexKeysLabel: 'HEX-ключі',
  lockerStepHexKeysTitle: 'Введіть два отримані HEX-ключі',
  keygenWrongPassword: 'Невірний пароль.',
  keygenDownloadJson: 'Завантажити JSON',
  keygenExportPkiPem: 'Експорт PKI (.pem)',
};

const PACKS: Record<ClassicalLang, PqcWizardLocalePack> = {
  it: IT,
  en: EN,
  fr: FR,
  de: DE,
  es: ES,
  zh: ZH,
  ja: JA,
  ko: KO,
  ru: RU,
  uk: UK,
};

export function getPqcWizardUi(lang?: string): PqcWizardLocalePack {
  return PACKS[resolveClassicalLang(lang)];
}
