export interface AgentAiExtraScenario {
  id: string;
  name: string;
  type: 'quantum' | 'classical';
  modelCode: string;
  focus: string;
  description: string;
}

/**
 * 129 scenari aggiuntivi per Agent AI importati dalla lista utente
 * (allineati al catalogo Esplorazione e Ricerca, zero doppioni esatti rispetto
 * ai 113 scenari preesistenti di Agent AI).
 *
 * Ogni scenario riusa modelCode e focus esistenti così da garantire subito:
 * - generazione deterministica OpenQASM 3.0 e script Python Qiskit
 * - traduzione automatica del badge focus in tutte e 10 le lingue
 */
export const AGENT_AI_EXTRA_SCENARIOS: Record<string, AgentAiExtraScenario[]> = {
  "Finanza e Mercati": [
    {
      id: "fin-q-20",
      name: "Antiriciclaggio a grafo: reti di prestanome",
      type: "quantum",
      modelCode: "Qiskit_AML",
      focus: "Analisi Grafi",
      description: "Individuazione cluster su grafi e reti di prestanome AML tramite embedding quantistici e regole (confronto GNN/RF)."
    },
    {
      id: "fin-q-21",
      name: "Derivati esotici e path-dependent",
      type: "quantum",
      modelCode: "Qiskit_Pricing",
      focus: "Pricing Derivati",
      description: "Stima QAE di payoff path-dependent e copertura dinamica opzioni rispetto a Monte Carlo classico."
    },
    {
      id: "fin-q-22",
      name: "Routing pagamenti transfrontalieri",
      type: "quantum",
      modelCode: "Qiskit_GraphTheory",
      focus: "Ottimizzazione",
      description: "Classificazione QML e instradamento intelligente dei flussi di pagamento cross-border con riduzione latenza e costi FX."
    },
    {
      id: "fin-q-23",
      name: "Immobili commerciali: valutazione di massa",
      type: "quantum",
      modelCode: "Qiskit_QML",
      focus: "Quantum ML",
      description: "Automated valuation model (AVM) con kernel quantistici per portafogli immobiliari commerciali multi-mercato."
    },
    {
      id: "fin-q-24",
      name: "Assicurazioni telematiche: selezione anti-frode",
      type: "quantum",
      modelCode: "Qiskit_QML",
      focus: "Machine Learning",
      description: "Pricing assicurativo telematico equo e individuazione anomalie sinistri da telemetria veicolo con classificazione QML."
    },
    {
      id: "fin-q-25",
      name: "KYC: documenti e società opache",
      type: "quantum",
      modelCode: "Qiskit_AML",
      focus: "Stima Rischio",
      description: "Triage KYC documentale con NLP classico a supporto e screening quantistico su catene societarie opache."
    },
    {
      id: "fin-q-26",
      name: "Mutui: rischio di rimborso anticipato",
      type: "quantum",
      modelCode: "Qiskit_VaR",
      focus: "Credit Risk",
      description: "Previsione QML del rischio di prepayment su mutui a tasso fisso e impatto sui flussi di cassa cartolarizzati."
    },
    {
      id: "fin-q-27",
      name: "Frodi carte in tempo reale",
      type: "quantum",
      modelCode: "Qiskit_AML",
      focus: "Quantum ML",
      description: "Rilevamento rapido di transazioni fraudolente su carte tramite feature map quantistiche a bassa latenza."
    },
    {
      id: "fin-q-28",
      name: "Contratti PPA rinnovabili",
      type: "quantum",
      modelCode: "Qiskit_Pricing",
      focus: "Sostenibilità",
      description: "Pricing QAE e valutazione del profilo rischio-rendimento per contratti Power Purchase Agreement su fonti rinnovabili."
    },
    {
      id: "fin-q-29",
      name: "Crediti di carbonio",
      type: "quantum",
      modelCode: "Qiskit_QML",
      focus: "Sostenibilità",
      description: "Valutazione qualità, rischio di reversal e integrità dei crediti di carbonio su dataset ambientali multi-fonte."
    },
    {
      id: "fin-q-30",
      name: "Volatilità implicita",
      type: "quantum",
      modelCode: "Qiskit_AngleOpt",
      focus: "Pricing Derivati",
      description: "Calibrazione della superficie di volatilità implicita arbitrage-free con approccio variazionale VQE vs ottimizzazione classica."
    },
    {
      id: "fin-q-31",
      name: "Greenwashing",
      type: "quantum",
      modelCode: "Qiskit_QML",
      focus: "Sostenibilità",
      description: "Analisi di coerenza tra dichiarazioni ESG ed evidenze operative/satellitari tramite classificatore QML."
    },
    {
      id: "fin-q-32",
      name: "Dynamic discounting e supply chain finance",
      type: "quantum",
      modelCode: "Qiskit_Pricing",
      focus: "Ottimizzazione",
      description: "Ottimizzazione dinamica degli sconti pagamento anticipato ai fornitori e liquidità di filiera."
    },
    {
      id: "fin-q-33",
      name: "BNPL",
      type: "quantum",
      modelCode: "Qiskit_QML",
      focus: "Credit Risk",
      description: "Pricing Buy Now Pay Later responsabile e previsione micro-insolvenze su dati comportamentali ad alta frequenza."
    },
    {
      id: "fin-q-34",
      name: "Perdite operative",
      type: "quantum",
      modelCode: "Qiskit_QAE",
      focus: "Stima Rischio",
      description: "Stima QAE delle perdite operative rare e coda distributiva rispetto alla simulazione Monte Carlo classica."
    },
    {
      id: "fin-q-35",
      name: "Market surveillance",
      type: "quantum",
      modelCode: "Qiskit_AML",
      focus: "Analisi Grafi",
      description: "Surveillance insider trading pre-annuncio multi-fonte con quantum kernel su grafi e anomaly detection compliance."
    },
    {
      id: "fin-q-36",
      name: "Covenant",
      type: "quantum",
      modelCode: "Qiskit_QML",
      focus: "Credit Risk",
      description: "Early warning su violazioni di covenant finanziari corporate tramite modelli QML multi-indicatore."
    },
    {
      id: "fin-q-37",
      name: "Sinistri salute",
      type: "quantum",
      modelCode: "Qiskit_QML",
      focus: "Machine Learning",
      description: "Triage automatizzato e priorizzazione dei sinistri assicurativi sanitari con riduzione falsi positivi."
    },
    {
      id: "fin-q-38",
      name: "Chargeback",
      type: "quantum",
      modelCode: "Qiskit_QML",
      focus: "Stima Rischio",
      description: "Prevenzione proattiva dei chargeback e-commerce mediante scoring comportamentale con kernel quantistici."
    },
    {
      id: "fin-q-39",
      name: "Crediti biodiversità",
      type: "quantum",
      modelCode: "Qiskit_QML",
      focus: "Sostenibilità",
      description: "Classificazione e verifica di crediti biodiversità investibili integrando metriche ecologiche e geospaziali."
    },
    {
      id: "fin-q-40",
      name: "Magazzino a garanzia",
      type: "quantum",
      modelCode: "Qiskit_QML",
      focus: "Credit Risk",
      description: "Warehouse inventory financing con monitoraggio del collaterale merce basato su dati/feature IoT classiche e QML."
    },
    {
      id: "fin-q-41",
      name: "Cyber insurance",
      type: "quantum",
      modelCode: "Qiskit_Pricing",
      focus: "Stima Rischio",
      description: "Pricing dinamico di polizze cyber insurance in funzione di postura sicurezza, esposizione fornitori e minacce attive."
    },
    {
      id: "fin-q-42",
      name: "Credit scoring challenger",
      type: "quantum",
      modelCode: "Qiskit_QML",
      focus: "Credit Risk",
      description: "Validazione challenger model rispetto ai modelli IRB/XGBoost tradizionali per equità, stabilità e potere discriminante."
    },
    {
      id: "fin-q-43",
      name: "Regimi di mercato nascosti",
      type: "quantum",
      modelCode: "Qiskit_QML",
      focus: "Quantum ML",
      description: "Scoperta di regimi di mercato latenti tramite quantum kernel/QSVT-inspired affiancato a modelli HMM classici."
    },
    {
      id: "fin-q-44",
      name: "Rischio di credito: code congiunte",
      type: "quantum",
      modelCode: "Qiskit_QAE",
      focus: "Value at Risk",
      description: "Stima QAE delle perdite di coda su portafoglio crediti correlato tramite modello fattore vs Monte Carlo classico."
    },
    {
      id: "fin-q-45",
      name: "Frode pagamenti ad anelli",
      type: "quantum",
      modelCode: "Qiskit_AML",
      focus: "Analisi Grafi",
      description: "Quantum kernel su embedding di grafo e community detection per smascherare anelli collusivi nei pagamenti."
    }
  ],
  "Logistica e Supply Chain": [
    {
      id: "log-q-15",
      name: "Ultimo miglio con locker",
      type: "quantum",
      modelCode: "Qiskit_QML",
      focus: "Routing Flotte",
      description: "Gestione locker saturi, probabilità di ritiro e integrazione crowd delivery sull'ultimo miglio."
    },
    {
      id: "log-q-16",
      name: "Rottura catena del freddo alimentare",
      type: "quantum",
      modelCode: "Qiskit_QML",
      focus: "Catena del Freddo",
      description: "Rilevamento precoce escursioni termiche e rischio rottura della catena del freddo alimentare da sensori IoT."
    },
    {
      id: "log-q-17",
      name: "Resi e-commerce: triage visivo",
      type: "quantum",
      modelCode: "Qiskit_QML",
      focus: "Computer Vision",
      description: "Classificazione e triage visivo dei resi e-commerce (rigenerabile, rivendibile, scarto) con feature map quantistiche."
    },
    {
      id: "log-q-18",
      name: "Dogana: selezione controlli",
      type: "quantum",
      modelCode: "Qiskit_SupplyRisk",
      focus: "Supply Risk",
      description: "Selezione mirata delle spedizioni doganali a rischio per ottimizzare i controlli e ridurre i tempi di sdoganamento."
    },
    {
      id: "log-q-19",
      name: "Classificazione doganale HS",
      type: "quantum",
      modelCode: "Qiskit_QML",
      focus: "Machine Learning",
      description: "Assegnazione automatica codici doganali Harmonized System (HS) su descrizioni merce complesse."
    },
    {
      id: "log-q-20",
      name: "Rifiuti urbani",
      type: "quantum",
      modelCode: "Qiskit_QML",
      focus: "Ottimizzazione",
      description: "Previsione riempimento cassonetti e pianificazione dinamica della raccolta differenziata urbana."
    },
    {
      id: "log-q-21",
      name: "Agricoltura ortofrutta",
      type: "quantum",
      modelCode: "Qiskit_PrevisioneDomanda",
      focus: "Quantum ML",
      description: "Stima resa, deperibilità e finestre logistiche per filiere agricole ortofrutticole anti-spreco."
    },
    {
      id: "log-q-22",
      name: "Moda riassortimento",
      type: "quantum",
      modelCode: "Qiskit_PrevisioneDomanda",
      focus: "Gestione Scorte",
      description: "Riassortimento stagionale per taglia, colore e punto vendita riducendo invenduto e rotture di stock."
    },
    {
      id: "log-q-23",
      name: "Manutenzione predittiva flotte",
      type: "quantum",
      modelCode: "Qiskit_QML",
      focus: "Manutenzione",
      description: "Previsione guasti e fermo mezzi su flotte logistiche da telemetria OBD/CAN-bus multi-veicolo."
    },
    {
      id: "log-q-24",
      name: "Pallet pooling",
      type: "quantum",
      modelCode: "Qiskit_QML",
      focus: "Gestione Scorte",
      description: "Previsione rientri, bilanciamento depositi e riduzione perdite nei circuiti di pallet pooling."
    },
    {
      id: "log-q-25",
      name: "Congestione valichi alpini",
      type: "quantum",
      modelCode: "Qiskit_QML",
      focus: "Intermodalità",
      description: "Previsione code e finestre di attraversamento sui valichi alpini per riprogrammare i transiti merci."
    },
    {
      id: "log-q-26",
      name: "Spedizioni DDP",
      type: "quantum",
      modelCode: "Qiskit_SupplyRisk",
      focus: "Supply Risk",
      description: "Stima dazi, oneri accessori e variabilità lead time per spedizioni internazionali Delivered Duty Paid (DDP)."
    },
    {
      id: "log-q-27",
      name: "Domanda intermittente",
      type: "quantum",
      modelCode: "Qiskit_PrevisioneDomanda",
      focus: "Gestione Scorte",
      description: "Previsione di ricambi e SKU a domanda sporadica/intermittente con modelli ibridi QML."
    },
    {
      id: "log-q-28",
      name: "Qualità fornitori",
      type: "quantum",
      modelCode: "Qiskit_SupplyRisk",
      focus: "Supply Risk",
      description: "Valutazione affidabilità, difettosità storica e rischio di ritardo dei fornitori tier-1/tier-2."
    },
    {
      id: "log-q-29",
      name: "Anti-furto cargo",
      type: "quantum",
      modelCode: "Qiskit_SupplyRisk",
      focus: "Supply Risk",
      description: "Rilevamento deviazioni di rotta, soste anomale e rischio furto su trasporti cargo ad alto valore."
    }
  ],
  "Energia e Utilities": [
    {
      id: "ene-q-8",
      name: "Prezzi nodali e congestioni",
      type: "quantum",
      modelCode: "Qiskit_QML",
      focus: "Gestione Rete",
      description: "Previsione prezzi nodali zonali (LMP) e congestioni di trasmissione su reti elettriche multi-nodo."
    },
    {
      id: "ene-q-9",
      name: "Bidding mercati energia",
      type: "quantum",
      modelCode: "Qiskit_QML",
      focus: "Dispacciamento",
      description: "Supporto alle strategie di offerta sui mercati del giorno prima e bilanciamento intraday."
    },
    {
      id: "ene-q-10",
      name: "Batterie second-life",
      type: "quantum",
      modelCode: "Qiskit_BatteryAging",
      focus: "Simulazione Chimica",
      description: "Stima dello stato di salute (SoH) e vita residua per batterie EV destinate ad accumulo stazionario second-life."
    },
    {
      id: "ene-q-11",
      name: "Manutenzione trasformatori",
      type: "quantum",
      modelCode: "Qiskit_QML",
      focus: "Manutenzione",
      description: "Diagnostica predittiva di guasti su trasformatori AT/MT combinando gas disciolti (DGA) e profili termici."
    },
    {
      id: "ene-q-12",
      name: "Smart meter furti",
      type: "quantum",
      modelCode: "Qiskit_QML",
      focus: "Sensoristica",
      description: "Rilevamento perdite non tecniche e manomissioni smart meter su curve di carico ad alta risoluzione."
    },
    {
      id: "ene-q-13",
      name: "Coperture meteo rinnovabili",
      type: "quantum",
      modelCode: "Qiskit_QAE",
      focus: "Stima Rischio",
      description: "Valutazione coperture volumetriche e rischio meteo per portafogli eolici e fotovoltaici."
    },
    {
      id: "ene-q-14",
      name: "Produzione solare da nuvole",
      type: "quantum",
      modelCode: "Qiskit_QML",
      focus: "Quantum ML",
      description: "Nowcasting produzione fotovoltaica da dinamica nuvolosa, immagini cielo/satellite e ramp-rate rapidi."
    },
    {
      id: "ene-q-15",
      name: "Soiling fotovoltaico",
      type: "quantum",
      modelCode: "Qiskit_QML",
      focus: "Manutenzione",
      description: "Stima perdite di rendimento da sporcamento moduli PV per pianificare lavaggi ottimali."
    },
    {
      id: "ene-q-16",
      name: "Perovskiti stabili",
      type: "quantum",
      modelCode: "Qiskit_VQE",
      focus: "Scienza Materiali",
      description: "Simulazione elettronica VQE per individuare composizioni di perovskiti fotovoltaiche stabili a lungo termine."
    },
    {
      id: "ene-q-17",
      name: "Agrivoltaico",
      type: "quantum",
      modelCode: "Qiskit_QML",
      focus: "Sostenibilità",
      description: "Bilanciamento ombreggiamento, resa agricola e produzione elettrica in impianti agrivoltaici dual-use."
    },
    {
      id: "ene-q-18",
      name: "Compressione idrogeno",
      type: "quantum",
      modelCode: "Qiskit_HydrogenElectr",
      focus: "Idrogeno Verde",
      description: "Analisi efficienza termodinamica e anomalie meccaniche negli stadi di compressione dell'idrogeno."
    },
    {
      id: "ene-q-19",
      name: "Ammoniaca verde",
      type: "quantum",
      modelCode: "Qiskit_CatalystSim",
      focus: "Idrogeno Verde",
      description: "Modellazione processi catalitici per sintesi di ammoniaca verde alimentata da fonti rinnovabili intermittenti."
    },
    {
      id: "ene-q-20",
      name: "Solventi carbon capture",
      type: "quantum",
      modelCode: "Qiskit_CO2Capture",
      focus: "Cattura Carbonio",
      description: "Screening molecolare VQE di solventi ad alta selettività e bassa energia di rigenerazione per cattura CO2."
    },
    {
      id: "ene-q-21",
      name: "Geotermia siti e pozzi",
      type: "quantum",
      modelCode: "Qiskit_QML",
      focus: "Quantum ML",
      description: "Selezione siti geotermici e posizionamento pozzi integrando dati sismici, termici e litologici."
    },
    {
      id: "ene-q-22",
      name: "Geotermia profonda",
      type: "quantum",
      modelCode: "Qiskit_QML",
      focus: "Simulazione",
      description: "Previsione produttività e stabilità termica dei serbatoi geotermici profondi ad alta entalpia."
    },
    {
      id: "ene-q-23",
      name: "Perdite idriche",
      type: "quantum",
      modelCode: "Qiskit_QML",
      focus: "Sensoristica",
      description: "Localizzazione perdite occulte in reti idriche urbane da pressione, portata e sensori acustici."
    },
    {
      id: "ene-q-24",
      name: "Qualità acqua",
      type: "quantum",
      modelCode: "Qiskit_QML",
      focus: "Sensoristica",
      description: "Rilevamento rapido contaminazioni e deriva chimico-biologica nei bacini e acquedotti."
    },
    {
      id: "ene-q-25",
      name: "Fughe metano",
      type: "quantum",
      modelCode: "Qiskit_QML",
      focus: "Sostenibilità",
      description: "Identificazione fughe di metano da telemetria multi-sensore, droni e dati spettrali atmosferici."
    },
    {
      id: "ene-q-26",
      name: "Corrosione condotte",
      type: "quantum",
      modelCode: "Qiskit_QML",
      focus: "Manutenzione",
      description: "Previsione velocità di corrosione interna ed esterna su condotte energetiche e idriche critiche."
    },
    {
      id: "ene-q-27",
      name: "Controllo plasma fusione",
      type: "quantum",
      modelCode: "Qiskit_QML",
      focus: "Simulazione",
      description: "Rilevamento instabilità e supporto al controllo magnetico real-time del plasma in reattori a fusione."
    },
    {
      id: "ene-q-28",
      name: "Materiali pareti fusione",
      type: "quantum",
      modelCode: "Qiskit_VQE",
      focus: "Scienza Materiali",
      description: "Analisi quantistica VQE dei danni da radiazione neutronica su leghe e materiali per pareti di fusione."
    }
  ],
  "Chimica, Farmaceutica e Materiali": [
    {
      id: "chem-q-9",
      name: "Active-space builder + VQE vs CASCI",
      type: "quantum",
      modelCode: "Qiskit_VQE",
      focus: "Chimica Computazionale",
      description: "Costruzione guidata dello spazio attivo molecolare e benchmark VQE rispetto a riferimento classico CASCI/FCI."
    },
    {
      id: "chem-q-10",
      name: "SQD/Ext-SQD frammento correlato",
      type: "quantum",
      modelCode: "Qiskit_VQE",
      focus: "Chimica Computazionale",
      description: "Sample-based Quantum Diagonalization (SQD/Ext-SQD) per frammenti elettronici fortemente correlati."
    },
    {
      id: "chem-q-11",
      name: "Spettri stati eccitati qEOM/VQE",
      type: "quantum",
      modelCode: "Qiskit_VQE",
      focus: "Chimica Computazionale",
      description: "Calcolo delle energie di eccitazione e spettri ottici molecolari tramite estensione qEOM su ansatz VQE."
    },
    {
      id: "chem-q-12",
      name: "Materiali correlati Hubbard/DMET",
      type: "quantum",
      modelCode: "Qiskit_Superconduct",
      focus: "Fisica dello Stato Solido",
      description: "Embedding DMET del modello di Hubbard per studiare fasi quantistiche e materiali fortemente correlati."
    }
  ],
  "Produzione e Manifattura": [
    {
      id: "man-q-6",
      name: "Difetti stocastici EUV",
      type: "quantum",
      modelCode: "Qiskit_QML",
      focus: "Quantum ML",
      description: "Classificazione QML dei difetti stocastici in litografia EUV rispetto a modelli stocastici classici."
    },
    {
      id: "man-q-7",
      name: "Vuoti compositi aerospaziali",
      type: "quantum",
      modelCode: "Qiskit_QML",
      focus: "Scienza Materiali",
      description: "Rilevamento porosità e vuoti interni in laminati compositi aerospaziali da scansioni ultrasoniche NDT."
    },
    {
      id: "man-q-8",
      name: "Presa robotica deformabili",
      type: "quantum",
      modelCode: "Qiskit_QML",
      focus: "Robotica",
      description: "Stima forza e stabilità di presa robotica per oggetti deformabili e flessibili in linea di assemblaggio."
    },
    {
      id: "man-q-9",
      name: "Porosità TIG",
      type: "quantum",
      modelCode: "Qiskit_QML",
      focus: "Computer Vision",
      description: "Predizione porosità in saldature TIG da segnali arco, termografia e parametri di processo."
    },
    {
      id: "man-q-10",
      name: "Endpoint granulazione pharma",
      type: "quantum",
      modelCode: "Qiskit_QML",
      focus: "Sensoristica",
      description: "Individuazione del punto finale nella granulazione farmaceutica tramite spettri NIR e sensori di coppia."
    },
    {
      id: "man-q-11",
      name: "Forno ceramica",
      type: "quantum",
      modelCode: "Qiskit_QML",
      focus: "Ottimizzazione",
      description: "Ottimizzazione curve termiche e riduzione difetti/consumi nei forni industriali per ceramica."
    },
    {
      id: "man-q-12",
      name: "Coating elettrodi gigafactory",
      type: "quantum",
      modelCode: "Qiskit_QML",
      focus: "Scienza Materiali",
      description: "Controllo spessore e uniformità di rivestimento elettrodi nelle linee gigafactory per batterie litio."
    },
    {
      id: "man-q-13",
      name: "Manutenzione asset critici",
      type: "quantum",
      modelCode: "Qiskit_QML",
      focus: "Manutenzione",
      description: "Priorizzazione interventi predittivi su asset produttivi critici riducendo fermi non pianificati."
    },
    {
      id: "man-q-14",
      name: "Gemello pressa idraulica",
      type: "quantum",
      modelCode: "Qiskit_QML",
      focus: "Simulazione",
      description: "Digital twin predittivo di presse idrauliche per anticipare usura valvole, deriva pressione e picchi di carico."
    },
    {
      id: "man-q-15",
      name: "Rivestimento termico turbine",
      type: "quantum",
      modelCode: "Qiskit_QML",
      focus: "Scienza Materiali",
      description: "Stima degrado delle barriere termiche (TBC) su pale di turbina in esercizio ad alta temperatura."
    },
    {
      id: "man-q-16",
      name: "Friction stir dissimilar",
      type: "quantum",
      modelCode: "Qiskit_QML",
      focus: "Ottimizzazione",
      description: "Previsione integrità meccanica nelle giunzioni friction stir welding tra leghe metalliche dissimili."
    },
    {
      id: "man-q-17",
      name: "Fouling scambiatori UHT",
      type: "quantum",
      modelCode: "Qiskit_QML",
      focus: "Manutenzione",
      description: "Rilevamento incrostazioni (fouling) su scambiatori termici UHT alimentari per pianificare cicli CIP mirati."
    },
    {
      id: "man-q-18",
      name: "Rottura fili telai",
      type: "quantum",
      modelCode: "Qiskit_QML",
      focus: "Sensoristica",
      description: "Prevenzione rotture ordito/trama su telai tessili ad alta velocità tramite analisi vibrazioni e tensione."
    },
    {
      id: "man-q-19",
      name: "Crepe sanitari ceramici",
      type: "quantum",
      modelCode: "Qiskit_QML",
      focus: "Computer Vision",
      description: "Identificazione micro-crepe post-cottura su sanitari ceramici con ispezione visiva e kernel quantistici."
    },
    {
      id: "man-q-20",
      name: "Ugelli stampa industriale",
      type: "quantum",
      modelCode: "Qiskit_QML",
      focus: "Manutenzione",
      description: "Rilevamento precoce occlusioni e deriva portata su ugelli di stampa industriale inkjet e 3D."
    },
    {
      id: "man-q-21",
      name: "Gemello laminatoio",
      type: "quantum",
      modelCode: "Qiskit_QML",
      focus: "Simulazione",
      description: "Digital twin del laminatoio per stabilizzare spessore, planarità e proprietà metallurgiche del nastro."
    },
    {
      id: "man-q-22",
      name: "Tombstoning PCB",
      type: "quantum",
      modelCode: "Qiskit_QML",
      focus: "Computer Vision",
      description: "Previsione del difetto tombstoning su saldature SMD/PCB da profilo termico reflow e geometria pad."
    },
    {
      id: "man-q-23",
      name: "Bioreattori enzimi",
      type: "quantum",
      modelCode: "Qiskit_QML",
      focus: "Biochimica",
      description: "Controllo predittivo resa e stabilità in bioreattori enzimatici da pH, ossigeno disciolto e temperatura."
    },
    {
      id: "man-q-24",
      name: "Qualità visione difetti rari",
      type: "quantum",
      modelCode: "Qiskit_QML",
      focus: "Computer Vision",
      description: "Few-shot anomaly detection su immagini industriali per scovare difetti rari con pochi campioni etichettati."
    },
    {
      id: "man-q-25",
      name: "Tracciabilità difetti supply chain",
      type: "quantum",
      modelCode: "Qiskit_SupplyRisk",
      focus: "Supply Risk",
      description: "Root-cause analysis su lotti difettosi lungo la filiera produttiva multi-stabilimento."
    }
  ],
  "Sicurezza, Telecomunicazioni e Reti": [
    {
      id: "sec-q-6",
      name: "Correlazione allarmi SOC",
      type: "quantum",
      modelCode: "Qiskit_DDoSQCorr",
      focus: "Analisi Log & Eventi",
      description: "Correlazione multi-sorgente degli allarmi SOC per ridurre alert fatigue e isolare campagne d'attacco reali."
    },
    {
      id: "sec-q-7",
      name: "Threat hunting",
      type: "quantum",
      modelCode: "Qiskit_DDoSQCorr",
      focus: "Cybersecurity",
      description: "Ricerca proattiva di pattern deboli e movimenti laterali sfuggiti alle regole SIEM statiche."
    },
    {
      id: "sec-q-8",
      name: "Deduplica threat intel STIX",
      type: "quantum",
      modelCode: "Qiskit_QML",
      focus: "Cybersecurity",
      description: "Entity resolution e deduplica automatica degli indicatori di compromissione (STIX) tramite QML."
    },
    {
      id: "sec-q-9",
      name: "Impronta IoT industriale",
      type: "quantum",
      modelCode: "Qiskit_QML",
      focus: "Network Security",
      description: "Fingerprinting comportamentale di dispositivi IoT industriali per individuare spoofing o nodi non autorizzati."
    },
    {
      id: "sec-q-10",
      name: "Anomalie OT/ICS",
      type: "quantum",
      modelCode: "Qiskit_QML",
      focus: "Cybersecurity",
      description: "Rilevamento anomalie sui protocolli OT/ICS industriali senza interferire con la latenza di impianto."
    },
    {
      id: "sec-q-11",
      name: "Compressione telemetria inverter",
      type: "quantum",
      modelCode: "Qiskit_QML",
      focus: "Signal Processing",
      description: "Rilevamento derive e compressione selettiva della telemetria inverter preservando firme di anomalia."
    },
    {
      id: "sec-q-12",
      name: "SIM swap a grafo",
      type: "quantum",
      modelCode: "Qiskit_GraphTheory",
      focus: "Analisi Grafi",
      description: "Individuazione schemi coordinati di SIM swap tramite analisi relazionale su grafi telecom."
    },
    {
      id: "sec-q-13",
      name: "Anomalie eSIM",
      type: "quantum",
      modelCode: "Qiskit_QML",
      focus: "Telecomunicazioni",
      description: "Monitoraggio attivazioni e migrazioni eSIM anomale per contrastare compromissioni remote."
    },
    {
      id: "sec-q-14",
      name: "Frodi telecom",
      type: "quantum",
      modelCode: "Qiskit_QML",
      focus: "Telecomunicazioni",
      description: "Rilevamento Wangiri, IRSF e traffico fraudolento inter-operatore con classificazione QML."
    },
    {
      id: "sec-q-15",
      name: "Botnet credential stuffing difensiva",
      type: "quantum",
      modelCode: "Qiskit_DDoSQCorr",
      focus: "Network Security",
      description: "Identificazione difensiva di campagne di credential stuffing distribuite da botnet multi-IP."
    },
    {
      id: "sec-q-16",
      name: "Autenticazione passkey",
      type: "quantum",
      modelCode: "Qiskit_QML",
      focus: "Cybersecurity",
      description: "Valutazione adattiva del rischio sulle sessioni passkey/WebAuthn per rilevare abusi post-autenticazione."
    },
    {
      id: "sec-q-17",
      name: "Parametri QKD decoy-state",
      type: "quantum",
      modelCode: "Qiskit_QKD",
      focus: "Crittografia Quantistica",
      description: "Stima parametri operativi e derive ottiche per protocolli QKD decoy-state con supporto QML."
    },
    {
      id: "sec-q-18",
      name: "Amplificatori ottici EDFA",
      type: "quantum",
      modelCode: "Qiskit_QML",
      focus: "Telecomunicazioni",
      description: "Stima non lineare del guadagno e previsione rumore ASE in amplificatori ottici EDFA su tratte DWDM."
    },
    {
      id: "sec-q-19",
      name: "Cavi sottomarini",
      type: "quantum",
      modelCode: "Qiskit_QML",
      focus: "Network Security",
      description: "Monitoraggio integrità e anomalie acustiche/ottiche su dorsali e cavi sottomarini critici."
    },
    {
      id: "sec-q-20",
      name: "Congestione data center",
      type: "quantum",
      modelCode: "Qiskit_QML",
      focus: "Routing di Rete",
      description: "Previsione micro-burst e congestioni interne su fabric data center ad alta densità."
    },
    {
      id: "sec-q-21",
      name: "Anycast CDN",
      type: "quantum",
      modelCode: "Qiskit_QML",
      focus: "Routing di Rete",
      description: "Ribilanciamento intelligente del traffico anycast CDN in base a latenza percepita e degrado PoP."
    },
    {
      id: "sec-q-22",
      name: "Sensing spettro droni",
      type: "quantum",
      modelCode: "Qiskit_QML",
      focus: "Signal Processing",
      description: "Classificazione segnali RF e rilevamento droni non autorizzati mediante spectrum sensing."
    },
    {
      id: "sec-q-23",
      name: "Handover radio ferroviario",
      type: "quantum",
      modelCode: "Qiskit_QML",
      focus: "Telecomunicazioni",
      description: "Ottimizzazione predittiva degli handover radio su linee ferroviarie ad alta velocità (GSM-R/FRMCS)."
    },
    {
      id: "sec-q-24",
      name: "Integrità AIS",
      type: "quantum",
      modelCode: "Qiskit_QML",
      focus: "Network Security",
      description: "Rilevamento spoofing, dark vessel e manipolazioni delle rotte marittime nei segnali AIS."
    },
    {
      id: "sec-q-25",
      name: "Posizionamento LEO Doppler",
      type: "quantum",
      modelCode: "Qiskit_QML",
      focus: "Signal Processing",
      description: "Stima posizione resiliente da shift Doppler di costellazioni satellitari LEO in scenari GNSS-denied."
    },
    {
      id: "sec-q-26",
      name: "Posizionamento UWB indoor",
      type: "quantum",
      modelCode: "Qiskit_QML",
      focus: "Signal Processing",
      description: "Mitigazione errori multipath e NLoS per localizzazione indoor UWB ad alta precisione."
    },
    {
      id: "sec-q-27",
      name: "Navigazione indoor magnetica",
      type: "quantum",
      modelCode: "Qiskit_QML",
      focus: "Signal Processing",
      description: "Matching di mappe del campo magnetico ambientale per navigazione indoor senza infrastruttura radio."
    }
  ],
  "Sanità e Genomica": [
    {
      id: "san-q-19",
      name: "Neoantigeni tumorali",
      type: "quantum",
      modelCode: "Qiskit_QML",
      focus: "Genomica",
      description: "Prioritizzazione QML di neoantigeni tumorali personalizzati per immunoterapia vs predittori classici."
    },
    {
      id: "san-q-20",
      name: "Varianti VUS",
      type: "quantum",
      modelCode: "Qiskit_QML",
      focus: "Genomica",
      description: "Classificazione di varianti genomiche di significato incerto (VUS) integrando annotazioni strutturali ed evolutive."
    },
    {
      id: "san-q-21",
      name: "Beta-lattamasi resistenti",
      type: "quantum",
      modelCode: "Qiskit_VQE",
      focus: "Farmacologia",
      description: "Simulazione quantistica VQE del sito catalitico di beta-lattamasi resistenti per guidare inibitori mirati."
    },
    {
      id: "san-q-22",
      name: "Resistenza antibiotica",
      type: "quantum",
      modelCode: "Qiskit_Antibiotics",
      focus: "Genomica",
      description: "Previsione QML di profili di antibiotico-resistenza batterica da sequenziamento genomico."
    },
    {
      id: "san-q-23",
      name: "Adiuvanti vaccinali",
      type: "quantum",
      modelCode: "Qiskit_QML",
      focus: "Farmacologia",
      description: "Screening formulazioni di adiuvanti vaccinali bilanciando immunogenicità e tollerabilità."
    },
    {
      id: "san-q-24",
      name: "Tasche druggable",
      type: "quantum",
      modelCode: "Qiskit_VQE",
      focus: "Drug Discovery",
      description: "Identificazione VQE di tasche leganti druggable su target proteici complessi e difficili."
    },
    {
      id: "san-q-25",
      name: "Drug repurposing omics",
      type: "quantum",
      modelCode: "Qiskit_QML",
      focus: "Bioinformatica",
      description: "Riposizionamento di farmaci esistenti combinando profili multi-omici e reti di interazione biologica."
    },
    {
      id: "san-q-26",
      name: "Enzimi lisosomiali",
      type: "quantum",
      modelCode: "Qiskit_VQE",
      focus: "Biochimica",
      description: "Analisi VQE di meccanismi catalitici e stabilità di enzimi lisosomiali in patologie genetiche rare."
    },
    {
      id: "san-q-27",
      name: "Transtiretina",
      type: "quantum",
      modelCode: "Qiskit_VQE",
      focus: "Drug Discovery",
      description: "Simulazione VQE di molecole stabilizzatrici del tetramero della transtiretina per prevenire amiloidosi."
    },
    {
      id: "san-q-28",
      name: "CFTR",
      type: "quantum",
      modelCode: "Qiskit_QML",
      focus: "Genomica",
      description: "Valutazione risposta a modulatori della proteina CFTR in relazione a specifiche mutazioni genetiche."
    },
    {
      id: "san-q-29",
      name: "Microambiente tumorale",
      type: "quantum",
      modelCode: "Qiskit_QML",
      focus: "Biologia Molecolare",
      description: "Caratterizzazione delle interazioni cellulari nel microambiente tumorale per stratificare terapie."
    },
    {
      id: "san-q-30",
      name: "Imaging difetti rari",
      type: "quantum",
      modelCode: "Qiskit_QMRI",
      focus: "Imaging Medico",
      description: "Rilevamento di reperti patologici rari in imaging medico diagnostico ad alta risoluzione."
    },
    {
      id: "san-q-31",
      name: "PET bassa dose",
      type: "quantum",
      modelCode: "Qiskit_QMRI",
      focus: "Imaging Medico",
      description: "Denoising e ricostruzione diagnostica di immagini PET a bassa dose di radiofarmaco."
    },
    {
      id: "san-q-32",
      name: "Placca coronarica",
      type: "quantum",
      modelCode: "Qiskit_QML",
      focus: "Imaging Medico",
      description: "Classificazione vulnerabilità della placca coronarica da angio-TC e biomarcatori cardiovascolari."
    },
    {
      id: "san-q-33",
      name: "Scompenso cardiaco",
      type: "quantum",
      modelCode: "Qiskit_QML",
      focus: "Biomarcatori",
      description: "Previsione di riacutizzazione e scompenso cardiaco acuto da serie temporali ECG e sensori indossabili."
    },
    {
      id: "san-q-34",
      name: "Sepsi precoce",
      type: "quantum",
      modelCode: "Qiskit_QML",
      focus: "Terapia Intensiva",
      description: "Allerta precoce del rischio sepsi in terapia intensiva da parametri vitali continui ed esami di laboratorio."
    },
    {
      id: "san-q-35",
      name: "Tubercolosi latente",
      type: "quantum",
      modelCode: "Qiskit_QML",
      focus: "Biomarcatori",
      description: "Stratificazione rischio di progressione della tubercolosi latente tramite firme trascrittomiche e cliniche."
    },
    {
      id: "san-q-36",
      name: "HLA e farmaci",
      type: "quantum",
      modelCode: "Qiskit_HLA",
      focus: "Farmacogenomica",
      description: "Valutazione del legame tra alleli HLA e reazioni avverse gravi ai farmaci in ambito farmacogenomico."
    },
    {
      id: "san-q-37",
      name: "Risposta glicemica",
      type: "quantum",
      modelCode: "Qiskit_QML",
      focus: "Dispositivi Medici",
      description: "Previsione personalizzata della risposta glicemica post-prandiale da dati CGM e profilo metabolico."
    },
    {
      id: "san-q-38",
      name: "Salute mentale e sonno",
      type: "quantum",
      modelCode: "Qiskit_QML",
      focus: "Biomarcatori",
      description: "Rilevamento correlazioni tra frammentazione del sonno e ricadute in salute mentale da dati passivi."
    },
    {
      id: "san-q-39",
      name: "Protesi mioelettriche",
      type: "quantum",
      modelCode: "Qiskit_QML",
      focus: "Signal Processing",
      description: "Decodifica intenzioni motorie da segnali EMG di superficie per il controllo adattivo di protesi mioelettriche."
    }
  ]
};
