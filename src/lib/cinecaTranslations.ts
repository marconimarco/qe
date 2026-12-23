import type { LanguageCode } from '../types';
import type { CategoryName } from './cinecaQuantumGenerator';
import type { WizardPresetId } from './cinecaWizardConfig';

export interface CinecaUiStrings {
  navDiagnostics: string;
  navSubtitle: string;
  headerTitle: string;
  headerSubtitle: string;
  accessTitle: string;
  accessLinkIscra: string;
  accessLinkCommercial: string;
  accessLinkIcsc: string;
  accessLinkDocs: string;
  accessDisclaimer: string;
  wizardAriaLabel: string;
  stepWord: string;
  stepTitles: [string, string, string, string];
  stepProgressAria: (step: number) => string;
  step1Intro: string;
  totalScenariosSuffix: string;
  quantumWord: string;
  classicalWord: string;
  categories: Record<CategoryName, { name: string; desc: string }>;
  legendTitle: string;
  badgeClassical: string;
  badgeSol: string;
  badgeNox: string;
  badgeEmulator: string;
  legendClassicalDesc: string;
  legendSolDesc: string;
  legendNoxDesc: string;
  legendEmulatorDesc: string;
  selectedCategoryLabel: string;
  scenariosWord: string;
  presetsHeading: string;
  presetDefaultLabel: string;
  presets: Record<WizardPresetId, { label: string; subtitle: string }>;
  summaryTitle: string;
  summaryCategory: string;
  summaryScenario: string;
  summaryMode: string;
  summaryPreset: string;
  summaryData: string;
  summaryParamsClassical: string;
  generateCodeBtn: string;
  backBtn: string;
  nextBtn: string;
  chooseAnotherScenarioBtn: string;
  commonErrorsTitle: string;
  commonErrorsSolTitle: string;
  commonErrorsNoxTitle: string;
  commonErrorsBothTitle: string;
  diagnosticsTitle: string;
  diagnosticsSubtitle: string;
  modeSolReal: string;
  modeNoxReal: string;
}

const IT: CinecaUiStrings = {
  navDiagnostics: 'Diagnostica',
  navSubtitle: 'CINECA Quantum · QPU reali NOX / SOL & HPC Leonardo',
  headerTitle: 'CINECA Quantum — Cosa vuoi calcolare?',
  headerSubtitle:
    'Percorso in 4 step: scegli scenario, configura parametri (QPU reale o emulatore CPU su Leonardo) e genera nel browser script Python/Slurm pronti per NOX, SOL o nodi HPC.',
  accessTitle: 'Accesso alle risorse CINECA',
  accessLinkIscra: 'Bandi ISCRA-C (NOX / SOL)',
  accessLinkCommercial: 'Accesso commerciale aziende',
  accessLinkIcsc: 'Centro Nazionale ICSC',
  accessLinkDocs: 'Documentazione CINECA',
  accessDisclaimer:
    'Per eseguire su QPU reali o partizioni HPC di Leonardo è necessario fare domanda tramite bandi CINECA o supporto commerciale.',
  wizardAriaLabel: 'Wizard guidato CINECA Quantum',
  stepWord: 'Step',
  stepTitles: [
    '1. Categoria applicativa',
    '2. Scelta dello scenario',
    '3. Parametri, modalità e guida',
    '4. Riepilogo e codice pronto',
  ],
  stepProgressAria: (s) => `Avanzamento wizard step ${s} di 4`,
  step1Intro:
    'Seleziona una delle 7 aree applicative per vedere gli scenari quantistici e classici corrispondenti.',
  totalScenariosSuffix: 'scenari totali',
  quantumWord: 'quantum',
  classicalWord: 'classici',
  categories: {
    'Finanza e Mercati': {
      name: 'Finanza e Mercati',
      desc: 'Ottimizzazione portafogli, pricing derivati, rischio e frodi.',
    },
    'Logistica e Supply Chain': {
      name: 'Logistica e Supply Chain',
      desc: 'Routing, scheduling, magazzino e pianificazione risorse.',
    },
    'Energia e Utilities': {
      name: 'Energia e Utilities',
      desc: 'Rete elettrica, ricarica EV, batterie e fonti rinnovabili.',
    },
    'Chimica, Farmaceutica e Materiali': {
      name: 'Chimica, Farmaceutica e Materiali',
      desc: 'Molecole, catalizzatori, farmaci e nuovi materiali.',
    },
    'Produzione e Manifattura': {
      name: 'Produzione e Manifattura',
      desc: 'Taglio materiali, linee produttive, manutenzione impianti.',
    },
    'Sicurezza, Telecomunicazioni e Reti': {
      name: 'Sicurezza, Telecomunicazioni e Reti',
      desc: 'Routing, frequenze, crittografia e cyber-difesa.',
    },
    'Sanità e Genomica': {
      name: 'Sanità e Genomica',
      desc: 'Diagnostica, farmacogenomica, imaging e gestione ospedaliera.',
    },
  },
  legendTitle: 'Legenda macchine e modalità',
  badgeClassical: '🟦 CLASSICO',
  badgeSol: '⚛️ QUANTISTICO (SOL)',
  badgeNox: '⚛️ QUANTISTICO (NOX)',
  badgeEmulator: '🧪 SIMULABILE HPC',
  legendClassicalDesc:
    'Metodo numerico/classico tradizionale su CPU/GPU (nessuna QPU). Eseguito su CPU/GPU di Leonardo usando un algoritmo matematico tradizionale (non quantistico).',
  legendSolDesc:
    'QPU reale SOL (Pasqal a 140 atomi neutri — calcolo quantistico su hardware con Pulser).',
  legendNoxDesc:
    'QPU reale NOX (IQM a 54 qubit superconduttori — calcolo quantistico su hardware con Qiskit).',
  legendEmulatorDesc:
    'Emulazione su CPU di Leonardo, senza QPU. Non è una terza macchina: è la modalità di test/debug dello stesso codice quantistico (Pulser o Qiskit), che esegue il calcolo quantistico su Leonardo tramite un emulatore su CPU.',
  selectedCategoryLabel: 'Categoria selezionata:',
  scenariosWord: 'scenari',
  presetsHeading: 'Preset consigliati per questo scenario',
  presetDefaultLabel: 'Personalizzato / Default',
  presets: {
    'debug-veloce': {
      label: 'Debug veloce',
      subtitle: 'Scala ridotta per verificare sintassi e flusso in pochi secondi.',
    },
    'test-realistico': {
      label: 'Test realistico',
      subtitle: 'Parametri bilanciati per valutare convergenza e qualità.',
    },
    produzione: {
      label: 'Produzione',
      subtitle: 'Statistica elevata e cicli completi per risultati affidabili.',
    },
  },
  summaryTitle: 'Riepilogo configurazione',
  summaryCategory: 'Categoria',
  summaryScenario: 'Scenario',
  summaryMode: 'Modalità selezionata',
  summaryPreset: 'Preset utilizzato',
  summaryData: 'Dati',
  summaryParamsClassical: 'Parametri',
  generateCodeBtn: 'Genera codice',
  backBtn: 'Indietro',
  nextBtn: 'Avanti',
  chooseAnotherScenarioBtn: 'Scegli un altro scenario',
  commonErrorsTitle: 'Errori comuni e come risolverli',
  commonErrorsSolTitle: 'Per SOL (Pasqal):',
  commonErrorsNoxTitle: 'Per NOX (IQM):',
  commonErrorsBothTitle: 'Per entrambi:',
  diagnosticsTitle: 'Diagnostica errori CINECA Quantum (post-esecuzione)',
  diagnosticsSubtitle:
    'Hai già lanciato lo script su Leonardo e hai ricevuto un errore dal terminale Slurm, Pulser, Qiskit, IQM o Pasqal? Incollalo qui per ottenere una spiegazione e un suggerimento operativo.',
  modeSolReal: 'QPU reale SOL — calcolo quantistico su hardware (Pasqal 140 qubit)',
  modeNoxReal: 'QPU reale NOX — calcolo quantistico su hardware (IQM 54 qubit)',
};

const EN: CinecaUiStrings = {
  navDiagnostics: 'Diagnostics',
  navSubtitle: 'CINECA Quantum · Real QPUs NOX / SOL & Leonardo HPC',
  headerTitle: 'CINECA Quantum — What do you want to compute?',
  headerSubtitle:
    '4-step wizard: pick a scenario, configure parameters (real QPU or Leonardo CPU emulator), and generate ready-to-run Python/Slurm scripts for NOX, SOL, or HPC nodes in your browser.',
  accessTitle: 'Access to CINECA resources',
  accessLinkIscra: 'ISCRA-C Calls (NOX / SOL)',
  accessLinkCommercial: 'Commercial enterprise access',
  accessLinkIcsc: 'ICSC National Centre',
  accessLinkDocs: 'CINECA Documentation',
  accessDisclaimer:
    'Running on real QPUs or Leonardo HPC partitions requires applying via CINECA calls or commercial support.',
  wizardAriaLabel: 'CINECA Quantum guided wizard',
  stepWord: 'Step',
  stepTitles: [
    '1. Application category',
    '2. Scenario selection',
    '3. Parameters, mode & guide',
    '4. Summary & ready code',
  ],
  stepProgressAria: (s) => `Wizard progress step ${s} of 4`,
  step1Intro:
    'Select one of the 7 application domains to explore matching quantum and classical scenarios.',
  totalScenariosSuffix: 'total scenarios',
  quantumWord: 'quantum',
  classicalWord: 'classical',
  categories: {
    'Finanza e Mercati': {
      name: 'Finance & Markets',
      desc: 'Portfolio optimization, derivatives pricing, risk, and fraud.',
    },
    'Logistica e Supply Chain': {
      name: 'Logistics & Supply Chain',
      desc: 'Routing, scheduling, warehousing, and resource planning.',
    },
    'Energia e Utilities': {
      name: 'Energy & Utilities',
      desc: 'Power grids, EV charging, batteries, and renewables.',
    },
    'Chimica, Farmaceutica e Materiali': {
      name: 'Chemistry, Pharma & Materials',
      desc: 'Molecules, catalysts, drugs, and novel materials.',
    },
    'Produzione e Manifattura': {
      name: 'Production & Manufacturing',
      desc: 'Cutting stock, assembly lines, and plant maintenance.',
    },
    'Sicurezza, Telecomunicazioni e Reti': {
      name: 'Security, Telecom & Networks',
      desc: 'Routing, spectrum, cryptography, and cyber defense.',
    },
    'Sanità e Genomica': {
      name: 'Healthcare & Genomics',
      desc: 'Diagnostics, pharmacogenomics, imaging, and hospital ops.',
    },
  },
  legendTitle: 'Machine & mode legend',
  badgeClassical: '🟦 CLASSICAL',
  badgeSol: '⚛️ QUANTUM (SOL)',
  badgeNox: '⚛️ QUANTUM (NOX)',
  badgeEmulator: '🧪 HPC EMULABLE',
  legendClassicalDesc:
    'Traditional numerical/classical method on CPU/GPU (no QPU). Runs on Leonardo CPU/GPU using a classical algorithm.',
  legendSolDesc:
    'Real SOL QPU (Pasqal 140 neutral atoms — hardware quantum computing with Pulser).',
  legendNoxDesc:
    'Real NOX QPU (IQM 54 superconducting qubits — hardware quantum computing with Qiskit).',
  legendEmulatorDesc:
    'CPU emulation on Leonardo without a QPU. Not a third machine: test/debug mode for the same quantum code (Pulser or Qiskit) executed on a CPU emulator.',
  selectedCategoryLabel: 'Selected category:',
  scenariosWord: 'scenarios',
  presetsHeading: 'Recommended presets for this scenario',
  presetDefaultLabel: 'Custom / Default',
  presets: {
    'debug-veloce': {
      label: 'Quick debug',
      subtitle: 'Reduced scale to verify syntax and flow in seconds.',
    },
    'test-realistico': {
      label: 'Realistic test',
      subtitle: 'Balanced parameters to evaluate convergence and quality.',
    },
    produzione: {
      label: 'Production',
      subtitle: 'High statistics and full cycles for reliable results.',
    },
  },
  summaryTitle: 'Configuration summary',
  summaryCategory: 'Category',
  summaryScenario: 'Scenario',
  summaryMode: 'Selected mode',
  summaryPreset: 'Preset used',
  summaryData: 'Data',
  summaryParamsClassical: 'Parameters',
  generateCodeBtn: 'Generate code',
  backBtn: 'Back',
  nextBtn: 'Next',
  chooseAnotherScenarioBtn: 'Choose another scenario',
  commonErrorsTitle: 'Common errors & how to fix them',
  commonErrorsSolTitle: 'For SOL (Pasqal):',
  commonErrorsNoxTitle: 'For NOX (IQM):',
  commonErrorsBothTitle: 'For both:',
  diagnosticsTitle: 'CINECA Quantum error diagnostics (post-execution)',
  diagnosticsSubtitle:
    'Already ran the script on Leonardo and received an error from Slurm, Pulser, Qiskit, IQM, or Pasqal? Paste it here for an explanation and actionable fix.',
  modeSolReal: 'Real SOL QPU — quantum hardware execution (Pasqal 140 qubits)',
  modeNoxReal: 'Real NOX QPU — quantum hardware execution (IQM 54 qubits)',
};

const FR: CinecaUiStrings = {
  ...EN,
  navDiagnostics: 'Diagnostic',
  navSubtitle: 'CINECA Quantum · QPU réelles NOX / SOL & HPC Leonardo',
  headerTitle: 'CINECA Quantum — Que souhaitez-vous calculer ?',
  headerSubtitle:
    'Parcours en 4 étapes : choisissez un scénario, configurez les paramètres (QPU réelle ou émulateur CPU Leonardo) et générez vos scripts Python/Slurm dans le navigateur.',
  accessTitle: 'Accès aux ressources CINECA',
  accessLinkIscra: 'Appels ISCRA-C (NOX / SOL)',
  accessLinkCommercial: 'Accès commercial entreprises',
  accessLinkIcsc: 'Centre national ICSC',
  accessLinkDocs: 'Documentation CINECA',
  accessDisclaimer:
    'L’exécution sur QPU réelles ou partitions HPC Leonardo requiert une demande via les appels CINECA ou le support commercial.',
  wizardAriaLabel: 'Assistant guidé CINECA Quantum',
  stepWord: 'Étape',
  stepTitles: [
    '1. Catégorie applicative',
    '2. Choix du scénario',
    '3. Paramètres, mode et guide',
    '4. Résumé et code prêt',
  ],
  stepProgressAria: (s) => `Progression étape ${s} sur 4`,
  step1Intro: 'Sélectionnez l’un des 7 domaines applicatifs pour voir les scénarios quantiques et classiques.',
  totalScenariosSuffix: 'scénarios au total',
  quantumWord: 'quantiques',
  classicalWord: 'classiques',
  categories: {
    'Finanza e Mercati': { name: 'Finance & Marchés', desc: 'Portefeuilles, dérivés, risque et fraude.' },
    'Logistica e Supply Chain': { name: 'Logistique & Supply Chain', desc: 'Routage, planification et stock.' },
    'Energia e Utilities': { name: 'Énergie & Utilitaires', desc: 'Réseaux, recharge VE, batteries et renouvelables.' },
    'Chimica, Farmaceutica e Materiali': { name: 'Chimie, Pharma & Matériaux', desc: 'Molécules, catalyseurs et matériaux.' },
    'Produzione e Manifattura': { name: 'Production & Industrie', desc: 'Découpe, lignes de production et maintenance.' },
    'Sicurezza, Telecomunicazioni e Reti': { name: 'Sécurité, Télécoms & Réseaux', desc: 'Routage, spectre, cryptographie et cyberdéfense.' },
    'Sanità e Genomica': { name: 'Santé & Génomique', desc: 'Diagnostic, pharmacogénomique et imagerie.' },
  },
  legendTitle: 'Légende des machines et modes',
  badgeClassical: '🟦 CLASSIQUE',
  badgeSol: '⚛️ QUANTIQUE (SOL)',
  badgeNox: '⚛️ QUANTIQUE (NOX)',
  badgeEmulator: '🧪 ÉMULABLE HPC',
  selectedCategoryLabel: 'Catégorie sélectionnée :',
  scenariosWord: 'scénarios',
  presetsHeading: 'Préréglages recommandés pour ce scénario',
  presetDefaultLabel: 'Personnalisé / Défaut',
  presets: {
    'debug-veloce': { label: 'Débogage rapide', subtitle: 'Échelle réduite pour vérifier syntaxe et flux en secondes.' },
    'test-realistico': { label: 'Test réaliste', subtitle: 'Paramètres équilibrés pour évaluer la convergence.' },
    produzione: { label: 'Production', subtitle: 'Statistiques élevées pour des résultats fiables.' },
  },
  summaryTitle: 'Résumé de la configuration',
  summaryCategory: 'Catégorie',
  summaryScenario: 'Scénario',
  summaryMode: 'Mode sélectionné',
  summaryPreset: 'Préréglage utilisé',
  summaryData: 'Données',
  summaryParamsClassical: 'Paramètres',
  generateCodeBtn: 'Générer le code',
  backBtn: 'Retour',
  nextBtn: 'Suivant',
  chooseAnotherScenarioBtn: 'Choisir un autre scénario',
  commonErrorsTitle: 'Erreurs fréquentes et solutions',
  commonErrorsSolTitle: 'Pour SOL (Pasqal) :',
  commonErrorsNoxTitle: 'Pour NOX (IQM) :',
  commonErrorsBothTitle: 'Pour les deux :',
  diagnosticsTitle: 'Diagnostic d’erreurs CINECA Quantum',
  diagnosticsSubtitle: 'Collez une erreur Slurm, Pulser, Qiskit, IQM ou Pasqal pour obtenir une explication.',
  modeSolReal: 'QPU réelle SOL — matériel quantique (Pasqal 140 qubits)',
  modeNoxReal: 'QPU réelle NOX — matériel quantique (IQM 54 qubits)',
};

const DE: CinecaUiStrings = {
  ...EN,
  navDiagnostics: 'Diagnose',
  navSubtitle: 'CINECA Quantum · Echte QPUs NOX / SOL & Leonardo HPC',
  headerTitle: 'CINECA Quantum — Was möchten Sie berechnen?',
  headerSubtitle:
    '4-Schritte-Assistent: Szenario wählen, Parameter konfigurieren (echte QPU oder Leonardo-CPU-Emulator) und fertige Python/Slurm-Skripte im Browser erzeugen.',
  accessTitle: 'Zugang zu CINECA-Ressourcen',
  accessLinkIscra: 'ISCRA-C-Ausschreibungen (NOX / SOL)',
  accessLinkCommercial: 'Kommerzieller Unternehmenszugang',
  accessLinkIcsc: 'Nationales Zentrum ICSC',
  accessLinkDocs: 'CINECA-Dokumentation',
  accessDisclaimer:
    'Für die Ausführung auf echten QPUs oder Leonardo-HPC-Partitionen ist ein Antrag über CINECA oder den kommerziellen Support erforderlich.',
  wizardAriaLabel: 'Geführter CINECA-Quantum-Assistent',
  stepWord: 'Schritt',
  stepTitles: [
    '1. Anwendungskategorie',
    '2. Szenarioauswahl',
    '3. Parameter, Modus & Hilfe',
    '4. Zusammenfassung & Code',
  ],
  stepProgressAria: (s) => `Assistent Schritt ${s} von 4`,
  step1Intro: 'Wählen Sie einen der 7 Anwendungsbereiche für passende Quanten- und klassische Szenarien.',
  totalScenariosSuffix: 'Szenarien gesamt',
  quantumWord: 'Quanten',
  classicalWord: 'klassisch',
  categories: {
    'Finanza e Mercati': { name: 'Finanzen & Märkte', desc: 'Portfoliooptimierung, Derivate, Risiko und Betrug.' },
    'Logistica e Supply Chain': { name: 'Logistik & Supply Chain', desc: 'Routing, Planung, Lager und Ressourcen.' },
    'Energia e Utilities': { name: 'Energie & Versorgung', desc: 'Stromnetz, E-Mobilität, Batterien und Erneuerbare.' },
    'Chimica, Farmaceutica e Materiali': { name: 'Chemie, Pharma & Werkstoffe', desc: 'Moleküle, Katalysatoren und neue Materialien.' },
    'Produzione e Manifattura': { name: 'Produktion & Fertigung', desc: 'Zuschnitt, Fertigungslinien und Wartung.' },
    'Sicurezza, Telecomunicazioni e Reti': { name: 'Sicherheit, Telekom & Netze', desc: 'Routing, Frequenzen, Kryptografie und Cyberabwehr.' },
    'Sanità e Genomica': { name: 'Gesundheit & Genomik', desc: 'Diagnostik, Pharmakogenomik und Bildgebung.' },
  },
  legendTitle: 'Maschinen- & Moduslegende',
  badgeClassical: '🟦 KLASSISCH',
  badgeSol: '⚛️ QUANTEN (SOL)',
  badgeNox: '⚛️ QUANTEN (NOX)',
  badgeEmulator: '🧪 HPC-EMULIERBAR',
  selectedCategoryLabel: 'Gewählte Kategorie:',
  scenariosWord: 'Szenarien',
  presetsHeading: 'Empfohlene Presets für dieses Szenario',
  presetDefaultLabel: 'Benutzerdefiniert / Standard',
  presets: {
    'debug-veloce': { label: 'Schneller Debug', subtitle: 'Kleine Skala für schnelle Syntaxprüfung.' },
    'test-realistico': { label: 'Realistischer Test', subtitle: 'Ausgewogene Parameter für Konvergenztests.' },
    produzione: { label: 'Produktion', subtitle: 'Hohe Statistik für verlässliche Ergebnisse.' },
  },
  summaryTitle: 'Konfigurationsübersicht',
  summaryCategory: 'Kategorie',
  summaryScenario: 'Szenario',
  summaryMode: 'Gewählter Modus',
  summaryPreset: 'Verwendetes Preset',
  summaryData: 'Daten',
  summaryParamsClassical: 'Parameter',
  generateCodeBtn: 'Code generieren',
  backBtn: 'Zurück',
  nextBtn: 'Weiter',
  chooseAnotherScenarioBtn: 'Anderes Szenario wählen',
  commonErrorsTitle: 'Häufige Fehler und Lösungen',
  commonErrorsSolTitle: 'Für SOL (Pasqal):',
  commonErrorsNoxTitle: 'Für NOX (IQM):',
  commonErrorsBothTitle: 'Für beide:',
  diagnosticsTitle: 'CINECA-Quantum-Fehlerdiagnose',
  diagnosticsSubtitle: 'Fügen Sie eine Slurm-, Pulser-, Qiskit-, IQM- oder Pasqal-Fehlermeldung ein.',
  modeSolReal: 'Echte SOL-QPU — Quantenhardware (Pasqal 140 Qubits)',
  modeNoxReal: 'Echte NOX-QPU — Quantenhardware (IQM 54 Qubits)',
};

const ES: CinecaUiStrings = {
  ...EN,
  navDiagnostics: 'Diagnóstico',
  navSubtitle: 'CINECA Quantum · QPUs reales NOX / SOL y HPC Leonardo',
  headerTitle: 'CINECA Quantum — ¿Qué deseas calcular?',
  headerSubtitle:
    'Asistente de 4 pasos: elige escenario, configura parámetros (QPU real o emulador CPU en Leonardo) y genera scripts Python/Slurm en el navegador.',
  accessTitle: 'Acceso a recursos CINECA',
  accessLinkIscra: 'Convocatorias ISCRA-C (NOX / SOL)',
  accessLinkCommercial: 'Acceso comercial empresas',
  accessLinkIcsc: 'Centro Nacional ICSC',
  accessLinkDocs: 'Documentación CINECA',
  accessDisclaimer:
    'Ejecutar en QPUs reales o particiones HPC de Leonardo requiere solicitud mediante convocatorias CINECA o soporte comercial.',
  wizardAriaLabel: 'Asistente guiado CINECA Quantum',
  stepWord: 'Paso',
  stepTitles: [
    '1. Categoría de aplicación',
    '2. Selección del escenario',
    '3. Parámetros, modo y guía',
    '4. Resumen y código listo',
  ],
  stepProgressAria: (s) => `Progreso del asistente paso ${s} de 4`,
  step1Intro: 'Selecciona una de las 7 áreas de aplicación para ver escenarios cuánticos y clásicos.',
  totalScenariosSuffix: 'escenarios en total',
  quantumWord: 'cuánticos',
  classicalWord: 'clásicos',
  categories: {
    'Finanza e Mercati': { name: 'Finanzas y Mercados', desc: 'Carteras, derivados, riesgo y fraude.' },
    'Logistica e Supply Chain': { name: 'Logística y Supply Chain', desc: 'Rutas, planificación y almacén.' },
    'Energia e Utilities': { name: 'Energía y Utilities', desc: 'Red eléctrica, VE, baterías y renovables.' },
    'Chimica, Farmaceutica e Materiali': { name: 'Química, Farma y Materiales', desc: 'Moléculas, catalizadores y nuevos materiales.' },
    'Produzione e Manifattura': { name: 'Producción y Manufactura', desc: 'Corte de materiales, líneas y mantenimiento.' },
    'Sicurezza, Telecomunicazioni e Reti': { name: 'Seguridad, Telecom y Redes', desc: 'Enrutamiento, espectro, criptografía y ciberdefensa.' },
    'Sanità e Genomica': { name: 'Salud y Genómica', desc: 'Diagnóstico, farmacogenómica e imagen médica.' },
  },
  legendTitle: 'Leyenda de máquinas y modos',
  badgeClassical: '🟦 CLÁSICO',
  badgeSol: '⚛️ CUÁNTICO (SOL)',
  badgeNox: '⚛️ CUÁNTICO (NOX)',
  badgeEmulator: '🧪 EMULABLE HPC',
  selectedCategoryLabel: 'Categoría seleccionada:',
  scenariosWord: 'escenarios',
  presetsHeading: 'Presets recomendados para este escenario',
  presetDefaultLabel: 'Personalizado / Predeterminado',
  presets: {
    'debug-veloce': { label: 'Depuración rápida', subtitle: 'Escala reducida para validar sintaxis en segundos.' },
    'test-realistico': { label: 'Prueba realista', subtitle: 'Parámetros equilibrados para evaluar convergencia.' },
    produzione: { label: 'Producción', subtitle: 'Alta estadística para resultados fiables.' },
  },
  summaryTitle: 'Resumen de configuración',
  summaryCategory: 'Categoría',
  summaryScenario: 'Escenario',
  summaryMode: 'Modo seleccionado',
  summaryPreset: 'Preset utilizado',
  summaryData: 'Datos',
  summaryParamsClassical: 'Parámetros',
  generateCodeBtn: 'Generar código',
  backBtn: 'Atrás',
  nextBtn: 'Siguiente',
  chooseAnotherScenarioBtn: 'Elegir otro escenario',
  commonErrorsTitle: 'Errores comunes y cómo resolverlos',
  commonErrorsSolTitle: 'Para SOL (Pasqal):',
  commonErrorsNoxTitle: 'Para NOX (IQM):',
  commonErrorsBothTitle: 'Para ambos:',
  diagnosticsTitle: 'Diagnóstico de errores CINECA Quantum',
  diagnosticsSubtitle: 'Pega un error de Slurm, Pulser, Qiskit, IQM o Pasqal para obtener una explicación.',
  modeSolReal: 'QPU real SOL — hardware cuántico (Pasqal 140 qubits)',
  modeNoxReal: 'QPU real NOX — hardware cuántico (IQM 54 qubits)',
};

const ZH: CinecaUiStrings = {
  ...EN,
  navDiagnostics: '诊断',
  navSubtitle: 'CINECA Quantum · 真实 QPU NOX / SOL 与 Leonardo HPC',
  headerTitle: 'CINECA Quantum — 您想计算什么？',
  headerSubtitle:
    '4 步向导：选择场景、配置参数（真实 QPU 或 Leonardo CPU 模拟器），并在浏览器中生成可直接运行的 Python/Slurm 脚本。',
  accessTitle: '申请 CINECA 资源',
  accessLinkIscra: 'ISCRA-C 申请 (NOX / SOL)',
  accessLinkCommercial: '企业商业接入',
  accessLinkIcsc: 'ICSC 国家中心',
  accessLinkDocs: 'CINECA 文档',
  accessDisclaimer: '在真实 QPU 或 Leonardo HPC 分区上运行需通过 CINECA 申请或商业支持。',
  wizardAriaLabel: 'CINECA Quantum 引导向导',
  stepWord: '步骤',
  stepTitles: ['1. 应用类别', '2. 选择场景', '3. 参数、模式与指南', '4. 摘要与生成代码'],
  stepProgressAria: (s) => `向导进度 第 ${s} / 4 步`,
  step1Intro: '选择 7 个应用领域之一以查看对应的量子与经典场景。',
  totalScenariosSuffix: '个场景',
  quantumWord: '量子',
  classicalWord: '经典',
  categories: {
    'Finanza e Mercati': { name: '金融与市场', desc: '投资组合优化、衍生品定价、风险与欺诈。' },
    'Logistica e Supply Chain': { name: '物流与供应链', desc: '路径规划、排程、仓储与资源分配。' },
    'Energia e Utilities': { name: '能源与公用事业', desc: '电网、EV 充电、电池与可再生能源。' },
    'Chimica, Farmaceutica e Materiali': { name: '化学、制药与材料', desc: '分子、催化剂、药物与新材料。' },
    'Produzione e Manifattura': { name: '生产与制造', desc: '下料优化、产线与设备维护。' },
    'Sicurezza, Telecomunicazioni e Reti': { name: '安全、电信与网络', desc: '路由、频谱、密码学与网络防御。' },
    'Sanità e Genomica': { name: '医疗与基因组学', desc: '诊断、药物基因组学与医学影像。' },
  },
  legendTitle: '设备与模式图例',
  badgeClassical: '🟦 经典',
  badgeSol: '⚛️ 量子 (SOL)',
  badgeNox: '⚛️ 量子 (NOX)',
  badgeEmulator: '🧪 HPC 可模拟',
  selectedCategoryLabel: '已选类别：',
  scenariosWord: '个场景',
  presetsHeading: '此场景推荐预设',
  presetDefaultLabel: '自定义 / 默认',
  presets: {
    'debug-veloce': { label: '快速调试', subtitle: '小规模快速验证语法与流程。' },
    'test-realistico': { label: '真实测试', subtitle: '均衡参数评估收敛性与质量。' },
    produzione: { label: '生产级', subtitle: '高统计量获得可靠结果。' },
  },
  summaryTitle: '配置摘要',
  summaryCategory: '类别',
  summaryScenario: '场景',
  summaryMode: '所选模式',
  summaryPreset: '使用预设',
  summaryData: '数据',
  summaryParamsClassical: '参数',
  generateCodeBtn: '生成代码',
  backBtn: '上一步',
  nextBtn: '下一步',
  chooseAnotherScenarioBtn: '选择其他场景',
  commonErrorsTitle: '常见错误及解决方法',
  commonErrorsSolTitle: 'SOL (Pasqal)：',
  commonErrorsNoxTitle: 'NOX (IQM)：',
  commonErrorsBothTitle: '通用：',
  diagnosticsTitle: 'CINECA Quantum 错误诊断',
  diagnosticsSubtitle: '粘贴 Slurm、Pulser、Qiskit、IQM 或 Pasqal 错误以获取说明与建议。',
  modeSolReal: '真实 SOL QPU — 硬件量子计算 (Pasqal 140 量子比特)',
  modeNoxReal: '真实 NOX QPU — 硬件量子计算 (IQM 54 量子比特)',
};

const JA: CinecaUiStrings = {
  ...EN,
  navDiagnostics: '診断',
  navSubtitle: 'CINECA Quantum · 実機 QPU NOX / SOL & Leonardo HPC',
  headerTitle: 'CINECA Quantum — 何を計算しますか？',
  headerSubtitle:
    '4ステップガイド：シナリオ選択・パラメータ設定（実機QPUまたはLeonardo CPUエミュレータ）・Python/Slurmスクリプト生成をブラウザ上で完結できます。',
  accessTitle: 'CINECA リソースへのアクセス',
  accessLinkIscra: 'ISCRA-C 公募 (NOX / SOL)',
  accessLinkCommercial: '法人向け商用アクセス',
  accessLinkIcsc: 'ICSC 国立センター',
  accessLinkDocs: 'CINECA ドキュメント',
  accessDisclaimer: '実機 QPU または Leonardo HPC の利用には CINECA 公募または商用サポートの申請が必要です。',
  wizardAriaLabel: 'CINECA Quantum ガイドウィザード',
  stepWord: 'ステップ',
  stepTitles: ['1. アプリケーション分野', '2. シナリオ選択', '3. パラメータ・モード・ガイド', '4. まとめとコード生成'],
  stepProgressAria: (s) => `ステップ ${s} / 4`,
  step1Intro: '7つの分野から選択して、対応する量子・古典シナリオを確認してください。',
  totalScenariosSuffix: '件のシナリオ',
  quantumWord: '量子',
  classicalWord: '古典',
  categories: {
    'Finanza e Mercati': { name: '金融・市場', desc: 'ポートフォリオ最適化、デリバティブ、リスク・不正検知。' },
    'Logistica e Supply Chain': { name: '物流・サプライチェーン', desc: '配送ルート、スケジュール、倉庫計画。' },
    'Energia e Utilities': { name: 'エネルギー・電力', desc: '電力網、EV充電、蓄電池、再エネ。' },
    'Chimica, Farmaceutica e Materiali': { name: '化学・製薬・材料', desc: '分子、触媒、創薬、新材料。' },
    'Produzione e Manifattura': { name: '生産・製造', desc: '切断最適化、生産ライン、保全計画。' },
    'Sicurezza, Telecomunicazioni e Reti': { name: 'セキュリティ・通信・網', desc: 'ルーティング、周波数、暗号、サイバー防御。' },
    'Sanità e Genomica': { name: '医療・ゲノム', desc: '診断、薬理ゲノミクス、画像解析。' },
  },
  legendTitle: 'マシンとモードの凡例',
  badgeClassical: '🟦 古典',
  badgeSol: '⚛️ 量子 (SOL)',
  badgeNox: '⚛️ 量子 (NOX)',
  badgeEmulator: '🧪 HPC エミュレーション可',
  selectedCategoryLabel: '選択中の分野：',
  scenariosWord: '件',
  presetsHeading: '推奨プリセット',
  presetDefaultLabel: 'カスタム / デフォルト',
  presets: {
    'debug-veloce': { label: '高速デバッグ', subtitle: '小規模で構文と動作を数秒で確認。' },
    'test-realistico': { label: '実践テスト', subtitle: '収束性と品質評価に適した均衡設定。' },
    produzione: { label: '本番', subtitle: '信頼性の高い結果のための高統計設定。' },
  },
  summaryTitle: '設定まとめ',
  summaryCategory: '分野',
  summaryScenario: 'シナリオ',
  summaryMode: '選択モード',
  summaryPreset: 'プリセット',
  summaryData: 'データ',
  summaryParamsClassical: 'パラメータ',
  generateCodeBtn: 'コードを生成',
  backBtn: '戻る',
  nextBtn: '次へ',
  chooseAnotherScenarioBtn: '別のシナリオを選択',
  commonErrorsTitle: 'よくあるエラーと対処法',
  commonErrorsSolTitle: 'SOL (Pasqal):',
  commonErrorsNoxTitle: 'NOX (IQM):',
  commonErrorsBothTitle: '共通:',
  diagnosticsTitle: 'CINECA Quantum エラー診断',
  diagnosticsSubtitle: 'Slurm・Pulser・Qiskit・IQM・Pasqal のエラーを貼り付けて原因と対処法を確認できます。',
  modeSolReal: '実機 SOL QPU — ハードウェア量子計算 (Pasqal 140量子ビット)',
  modeNoxReal: '実機 NOX QPU — ハードウェア量子計算 (IQM 54量子ビット)',
};

const KO: CinecaUiStrings = {
  ...EN,
  navDiagnostics: '진단',
  navSubtitle: 'CINECA Quantum · 실제 QPU NOX / SOL & Leonardo HPC',
  headerTitle: 'CINECA Quantum — 무엇을 계산하시겠습니까?',
  headerSubtitle:
    '4단계 마법사: 시나리오 선택, 파라미터 설정(실제 QPU 또는 Leonardo CPU 에뮬레이터), 브라우저에서 Python/Slurm 스크립트 즉시 생성.',
  accessTitle: 'CINECA 리소스 접근',
  accessLinkIscra: 'ISCRA-C 공모 (NOX / SOL)',
  accessLinkCommercial: '기업 상용 접근',
  accessLinkIcsc: 'ICSC 국립 센터',
  accessLinkDocs: 'CINECA 문서',
  accessDisclaimer: '실제 QPU 또는 Leonardo HPC 실행에는 CINECA 공모 또는 상용 지원 신청이 필요합니다.',
  wizardAriaLabel: 'CINECA Quantum 가이드 마법사',
  stepWord: '단계',
  stepTitles: ['1. 응용 분야', '2. 시나리오 선택', '3. 파라미터, 모드 및 가이드', '4. 요약 및 코드 생성'],
  stepProgressAria: (s) => `${s} / 4 단계 진행`,
  step1Intro: '7개 응용 분야 중 하나를 선택해 양자 및 고전 시나리오를 확인하세요.',
  totalScenariosSuffix: '개 시나리오',
  quantumWord: '양자',
  classicalWord: '고전',
  categories: {
    'Finanza e Mercati': { name: '금융 및 시장', desc: '포트폴리오 최적화, 파생상품, 리스크 및 사기 탐지.' },
    'Logistica e Supply Chain': { name: '물류 및 공급망', desc: '경로 최적화, 스케줄링, 창고 계획.' },
    'Energia e Utilities': { name: '에너지 및 유틸리티', desc: '전력망, EV 충전, 배터리, 재생에너지.' },
    'Chimica, Farmaceutica e Materiali': { name: '화학, 제약 및 소재', desc: '분자, 촉매, 신약 및 신소재.' },
    'Produzione e Manifattura': { name: '생산 및 제조', desc: '절단 최적화, 생산 라인 및 설비 유지보수.' },
    'Sicurezza, Telecomunicazioni e Reti': { name: '보안, 통신 및 네트워크', desc: '라우팅, 주파수, 암호학 및 사이버 방어.' },
    'Sanità e Genomica': { name: '의료 및 유전체학', desc: '진단, 약물유전체학 및 의료 영상.' },
  },
  legendTitle: '머신 및 모드 범례',
  badgeClassical: '🟦 고전',
  badgeSol: '⚛️ 양자 (SOL)',
  badgeNox: '⚛️ 양자 (NOX)',
  badgeEmulator: '🧪 HPC 에뮬레이션 가능',
  selectedCategoryLabel: '선택된 분야:',
  scenariosWord: '개',
  presetsHeading: '추천 프리셋',
  presetDefaultLabel: '사용자 지정 / 기본값',
  presets: {
    'debug-veloce': { label: '빠른 디버그', subtitle: '구문과 흐름을 빠르게 확인하는 소규모 설정.' },
    'test-realistico': { label: '현실 테스트', subtitle: '수렴성과 품질을 평가하는 균형 설정.' },
    produzione: { label: '운영(프로덕션)', subtitle: '신뢰할 수 있는 결과를 위한 높은 통계 설정.' },
  },
  summaryTitle: '설정 요약',
  summaryCategory: '분야',
  summaryScenario: '시나리오',
  summaryMode: '선택 모드',
  summaryPreset: '사용 프리셋',
  summaryData: '데이터',
  summaryParamsClassical: '파라미터',
  generateCodeBtn: '코드 생성',
  backBtn: '이전',
  nextBtn: '다음',
  chooseAnotherScenarioBtn: '다른 시나리오 선택',
  commonErrorsTitle: '자주 발생하는 오류 및 해결 방법',
  commonErrorsSolTitle: 'SOL (Pasqal):',
  commonErrorsNoxTitle: 'NOX (IQM):',
  commonErrorsBothTitle: '공통:',
  diagnosticsTitle: 'CINECA Quantum 오류 진단',
  diagnosticsSubtitle: 'Slurm, Pulser, Qiskit, IQM, Pasqal 오류를 붙여넣어 원인과 해결책을 확인하세요.',
  modeSolReal: '실제 SOL QPU — 양자 하드웨어 실행 (Pasqal 140큐비트)',
  modeNoxReal: '실제 NOX QPU — 양자 하드웨어 실행 (IQM 54큐비트)',
};

const RU: CinecaUiStrings = {
  ...EN,
  navDiagnostics: 'Диагностика',
  navSubtitle: 'CINECA Quantum · Реальные QPU NOX / SOL и HPC Leonardo',
  headerTitle: 'CINECA Quantum — Что вы хотите рассчитать?',
  headerSubtitle:
    'Мастер из 4 шагов: выберите сценарий, настройте параметры (реальная QPU или CPU-эмулятор Leonardo) и сгенерируйте скрипты Python/Slurm прямо в браузере.',
  accessTitle: 'Доступ к ресурсам CINECA',
  accessLinkIscra: 'Заявки ISCRA-C (NOX / SOL)',
  accessLinkCommercial: 'Коммерческий доступ',
  accessLinkIcsc: 'Национальный центр ICSC',
  accessLinkDocs: 'Документация CINECA',
  accessDisclaimer:
    'Для запуска на реальных QPU или HPC-разделах Leonardo требуется заявка через программы CINECA или коммерческую поддержку.',
  wizardAriaLabel: 'Мастер CINECA Quantum',
  stepWord: 'Шаг',
  stepTitles: [
    '1. Категория задач',
    '2. Выбор сценария',
    '3. Параметры, режим и справка',
    '4. Сводка и готовый код',
  ],
  stepProgressAria: (s) => `Шаг ${s} из 4`,
  step1Intro: 'Выберите одну из 7 прикладных областей для просмотра квантовых и классических сценариев.',
  totalScenariosSuffix: 'сценариев всего',
  quantumWord: 'квантовых',
  classicalWord: 'классических',
  categories: {
    'Finanza e Mercati': { name: 'Финансы и рынки', desc: 'Портфели, деривативы, риски и антифрод.' },
    'Logistica e Supply Chain': { name: 'Логистика и цепи поставок', desc: 'Маршрутизация, расписания и склады.' },
    'Energia e Utilities': { name: 'Энергетика и сети', desc: 'Электросети, зарядка EV, батареи и ВИЭ.' },
    'Chimica, Farmaceutica e Materiali': { name: 'Химия, фарма и материалы', desc: 'Молекулы, катализаторы и новые материалы.' },
    'Produzione e Manifattura': { name: 'Производство и промышленность', desc: 'Раскрой, линии и обслуживание.' },
    'Sicurezza, Telecomunicazioni e Reti': { name: 'Безопасность, телеком и сети', desc: 'Маршрутизация, спектр, криптография.' },
    'Sanità e Genomica': { name: 'Медицина и геномика', desc: 'Диагностика, фармакогеномика и визуализация.' },
  },
  legendTitle: 'Легенда машин и режимов',
  badgeClassical: '🟦 КЛАССИЧЕСКИЙ',
  badgeSol: '⚛️ КВАНТОВЫЙ (SOL)',
  badgeNox: '⚛️ КВАНТОВЫЙ (NOX)',
  badgeEmulator: '🧪 ЭМУЛЯЦИЯ HPC',
  selectedCategoryLabel: 'Выбранная категория:',
  scenariosWord: 'сценариев',
  presetsHeading: 'Рекомендуемые пресеты',
  presetDefaultLabel: 'Пользовательский / По умолчанию',
  presets: {
    'debug-veloce': { label: 'Быстрая отладка', subtitle: 'Малый масштаб для быстрой проверки синтаксиса.' },
    'test-realistico': { label: 'Реалистичный тест', subtitle: 'Сбалансированные параметры для оценки сходимости.' },
    produzione: { label: 'Продакшн', subtitle: 'Высокая статистика для надёжных результатов.' },
  },
  summaryTitle: 'Сводка конфигурации',
  summaryCategory: 'Категория',
  summaryScenario: 'Сценарий',
  summaryMode: 'Выбранный режим',
  summaryPreset: 'Используемый пресет',
  summaryData: 'Данные',
  summaryParamsClassical: 'Параметры',
  generateCodeBtn: 'Сгенерировать код',
  backBtn: 'Назад',
  nextBtn: 'Далее',
  chooseAnotherScenarioBtn: 'Выбрать другой сценарий',
  commonErrorsTitle: 'Частые ошибки и решения',
  commonErrorsSolTitle: 'Для SOL (Pasqal):',
  commonErrorsNoxTitle: 'Для NOX (IQM):',
  commonErrorsBothTitle: 'Для обоих:',
  diagnosticsTitle: 'Диагностика ошибок CINECA Quantum',
  diagnosticsSubtitle: 'Вставьте ошибку Slurm, Pulser, Qiskit, IQM или Pasqal для разбора.',
  modeSolReal: 'Реальная QPU SOL — квантовое оборудование (Pasqal 140 кубитов)',
  modeNoxReal: 'Реальная QPU NOX — квантовое оборудование (IQM 54 кубита)',
};

const UK: CinecaUiStrings = {
  ...EN,
  navDiagnostics: 'Діагностика',
  navSubtitle: 'CINECA Quantum · Реальні QPU NOX / SOL та HPC Leonardo',
  headerTitle: 'CINECA Quantum — Що ви хочете обчислити?',
  headerSubtitle:
    'Майстер із 4 кроків: виберіть сценарій, налаштуйте параметри (реальна QPU або CPU-емулятор Leonardo) та згенеруйте скрипти Python/Slurm у браузері.',
  accessTitle: 'Доступ до ресурсів CINECA',
  accessLinkIscra: 'Конкурси ISCRA-C (NOX / SOL)',
  accessLinkCommercial: 'Комерційний доступ',
  accessLinkIcsc: 'Національний центр ICSC',
  accessLinkDocs: 'Документація CINECA',
  accessDisclaimer:
    'Для запуску на реальних QPU або HPC-розділах Leonardo потрібна заявка через програми CINECA або комерційну підтримку.',
  wizardAriaLabel: 'Майстер CINECA Quantum',
  stepWord: 'Крок',
  stepTitles: [
    '1. Категорія завдань',
    '2. Вибір сценарію',
    '3. Параметри, режим і довідка',
    '4. Підсумок і готовий код',
  ],
  stepProgressAria: (s) => `Крок ${s} з 4`,
  step1Intro: 'Оберіть одну із 7 прикладних сфер для перегляду квантових і класичних сценаріїв.',
  totalScenariosSuffix: 'сценаріїв усього',
  quantumWord: 'квантових',
  classicalWord: 'класичних',
  categories: {
    'Finanza e Mercati': { name: 'Фінанси та ринки', desc: 'Портфелі, деривативи, ризики та антифрод.' },
    'Logistica e Supply Chain': { name: 'Логістика та ланцюги постачання', desc: 'Маршрутизація, планування та склади.' },
    'Energia e Utilities': { name: 'Енергетика та мережі', desc: 'Електромережі, зарядка EV, батареї та ВДЕ.' },
    'Chimica, Farmaceutica e Materiali': { name: 'Хімія, фарма та матеріали', desc: 'Молекули, каталізатори та нові матеріали.' },
    'Produzione e Manifattura': { name: 'Виробництво та промисловість', desc: 'Розкрій, лінії та обслуговування.' },
    'Sicurezza, Telecomunicazioni e Reti': { name: 'Безпека, телеком і мережі', desc: 'Маршрутизація, спектр, криптографія.' },
    'Sanità e Genomica': { name: 'Медицина та геноміка', desc: 'Діагностика, фармакогеноміка та візуалізація.' },
  },
  legendTitle: 'Легенда машин і режимів',
  badgeClassical: '🟦 КЛАСИЧНИЙ',
  badgeSol: '⚛️ КВАНТОВИЙ (SOL)',
  badgeNox: '⚛️ КВАНТОВИЙ (NOX)',
  badgeEmulator: '🧪 ЕМУЛЯЦІЯ HPC',
  selectedCategoryLabel: 'Вибрана категорія:',
  scenariosWord: 'сценаріїв',
  presetsHeading: 'Рекомендовані пресети',
  presetDefaultLabel: 'Користувацький / За замовчуванням',
  presets: {
    'debug-veloce': { label: 'Швидке налагодження', subtitle: 'Малий масштаб для перевірки синтаксису.' },
    'test-realistico': { label: 'Реалістичний тест', subtitle: 'Збалансовані параметри для оцінки збіжності.' },
    produzione: { label: 'Продакшн', subtitle: 'Висока статистика для надійних результатів.' },
  },
  summaryTitle: 'Підсумок конфігурації',
  summaryCategory: 'Категорія',
  summaryScenario: 'Сценарій',
  summaryMode: 'Обраний режим',
  summaryPreset: 'Використаний пресет',
  summaryData: 'Дані',
  summaryParamsClassical: 'Параметри',
  generateCodeBtn: 'Згенерувати код',
  backBtn: 'Назад',
  nextBtn: 'Далі',
  chooseAnotherScenarioBtn: 'Обрати інший сценарій',
  commonErrorsTitle: 'Типові помилки та рішення',
  commonErrorsSolTitle: 'Для SOL (Pasqal):',
  commonErrorsNoxTitle: 'Для NOX (IQM):',
  commonErrorsBothTitle: 'Для обох:',
  diagnosticsTitle: 'Діагностика помилок CINECA Quantum',
  diagnosticsSubtitle: 'Вставте помилку Slurm, Pulser, Qiskit, IQM або Pasqal для пояснення.',
  modeSolReal: 'Реальна QPU SOL — квантове обладнання (Pasqal 140 кубітів)',
  modeNoxReal: 'Реальна QPU NOX — квантове обладнання (IQM 54 кубіти)',
};

const CINECA_UI_MAP: Record<LanguageCode, CinecaUiStrings> = {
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

export function getCinecaUi(language: LanguageCode | string): CinecaUiStrings {
  return CINECA_UI_MAP[language as LanguageCode] ?? EN;
}
