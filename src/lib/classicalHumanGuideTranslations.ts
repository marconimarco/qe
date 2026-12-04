import { ClassicalLang, resolveClassicalLang } from './classicalExecutionTranslations';

export interface ClassicalHumanLocalePack {
  sectionTitle: string;
  sectionSubtitle: string;
  whatAnalyzedLabel: string;
  meaningLabel: string;
  actionsLabel: string;
  // Common everyday building blocks
  cautiousStyle: string;
  growthStyle: string;
  // Scenario human builders
  cfdWhat: (n: number, days: number) => string;
  cfdMean: (avgT: string, hotCount: number) => string;
  cfdAct: (hotCount: number, days: number, topItem: string) => string[];

  optWhat: (n: number, days: number) => string;
  optMean: (avgUp: string, avgProt: string) => string;
  optAct: (topItem: string, days: number) => string[];

  trendWhat: (n: number, days: number) => string;
  trendMean: (pos: number, neg: number, total: number) => string;
  trendAct: (neg: number, focusItem: string) => string[];

  matchWhat: (buys: number, sells: number) => string;
  matchMean: (matched: number, qty: number) => string;
  matchAct: (qty: number) => string[];

  histTestWhat: (n: number, days: number) => string;
  histTestMean: (bestName: string, bestVal: string, avgVal: string) => string;
  histTestAct: (bestName: string, attentionCount: number) => string[];

  travelWhat: (legs: number) => string;
  travelMean: (totalMin: string, slowCount: number) => string;
  travelAct: (slowCount: number, firstLeg: string) => string[];

  queueWhat: (n: number) => string;
  queueMean: (totalTime: string, avgTime: string, slowCount: number) => string;
  queueAct: (slowCount: number, slowItem: string) => string[];

  vibWhat: (n: number) => string;
  vibMean: (alerts: number, n: number) => string;
  vibAct: (alerts: number, alertItem: string) => string[];

  orderWhat: (n: number) => string;
  orderMean: (firstItem: string, hours: string) => string;
  orderAct: (firstItem: string, hours: string) => string[];

  cutWhat: (n: number) => string;
  cutMean: (bars: number, wasteCm: string) => string;
  cutAct: (bars: number) => string[];

  lineWhat: (n: number) => string;
  lineMean: (bottleneck: string, meanMin: string) => string;
  lineAct: (bottleneck: string) => string[];

  maintWhat: (n: number) => string;
  maintMean: (urgent: number, topItem: string, pct: string) => string;
  maintAct: (urgent: number, topItem: string) => string[];

  routeWhat: (n: number) => string;
  routeMean: (dist: string, startName: string) => string;
  routeAct: (startName: string, routePreview: string) => string[];

  powerWhat: (n: number, days: number) => string;
  powerMean: (produced: string, demand: number) => string;
  powerAct: (activeCount: number, standbyCount: number) => string[];

  windWhat: (n: number, days: number) => string;
  windMean: (meanDist: string, closeWarning: boolean, mwh: number) => string;
  windAct: (closeWarning: boolean, mwh: number) => string[];

  chargeWhat: (n: number, days: number) => string;
  chargeMean: (firstName: string, hours: string) => string;
  chargeAct: (firstName: string, hours: string) => string[];

  hydroWhat: (n: number, days: number) => string;
  hydroMean: (totalMwh: string, topName: string) => string;
  hydroAct: (topName: string, days: number) => string[];

  battWhat: (n: number, days: number) => string;
  battMean: (avgHealth: string, wornCount: number) => string;
  battAct: (wornCount: number, wornName: string) => string[];

  packWhat: (n: number, days: number) => string;
  packMean: (bins: number, lastPct: string) => string;
  packAct: (bins: number, firstName: string) => string[];

  healthAreaWhat: (n: number, days: number) => string;
  healthAreaMean: (active: number, recovered: number, alertAreas: number) => string;
  healthAreaAct: (alertAreas: number, topArea: string) => string[];

  netWhat: (n: number) => string;
  netMean: (topName: string, pct: string, connectedCount: number) => string;
  netAct: (topName: string) => string[];

  choiceWhat: (n: number, days: number) => string;
  choiceMean: (actCount: number, waitCount: number) => string;
  choiceAct: (firstAct: string, waitCount: number, days: number) => string[];

  filterWhat: (n: number, days: number) => string;
  filterMean: (hits: number, n: number, threshPct: string) => string;
  filterAct: (topName: string, hits: number, n: number) => string[];

  allocWhat: (n: number, days: number, styleLabel: string) => string;
  allocMean: (topName: string, topPct: string, expectedPct: string, swingPct: string, styleLabel: string) => string;
  allocAct: (topName: string, topPct: string, secondName: string | null, days: number, isPrudente: boolean) => string[];
}

const IT: ClassicalHumanLocalePack = {
  sectionTitle: 'Spiegazione in Parole Semplici & Azioni Pratiche',
  sectionSubtitle: 'Traduzione quotidiana dei risultati ottenuti dai tuoi dati, senza termini tecnici',
  whatAnalyzedLabel: 'Che cosa abbiamo analizzato',
  meaningLabel: 'Cosa significa per te questo risultato',
  actionsLabel: 'Cosa ti conviene fare adesso',
  cautiousStyle: 'prudente e orientata alla sicurezza',
  growthStyle: 'dinamica e orientata al risultato',

  cfdWhat: (n, d) => `Abbiamo osservato come si scaldano nel tempo i ${n} punti presenti nelle tue tabelle lungo un periodo di ${d} giorni.`,
  cfdMean: (avg, hot) => hot > 0
    ? `Alla fine del periodo la temperatura media arriva intorno a ${avg} gradi Kelvin, ma ${hot} punti salgono oltre la soglia di attenzione.`
    : `Alla fine del periodo la temperatura media si stabilizza intorno a ${avg} gradi Kelvin e tutti i punti restano in una fascia sicura.`,
  cfdAct: (hot, _d, top) => hot > 0
    ? [
        `Controlla subito "${top}" e gli altri ${hot} punti più caldi prima di aumentare il carico di lavoro.`,
        'Prevedi una pausa di raffreddamento o una maggiore ventilazione nei passaggi più caldi.',
        'Ripeti questo controllo dopo aver applicato le correzioni per verificare che le temperature scendano.',
      ]
    : [
        'Puoi mantenere le impostazioni attuali perché nessun punto mostra rischi di surriscaldamento.',
        `Tieni comunque d’occhio "${top}" come riferimento principale durante i picchi di utilizzo.`,
      ],

  optWhat: (n, d) => `Abbiamo confrontato ${n} voci delle tue tabelle per capire quanto conviene puntare sulla crescita oppure proteggersi dai cali nei prossimi ${d} giorni.`,
  optMean: (up, prot) => `In media, il margine legato a una salita vale ${up} mentre il costo per proteggersi da una discesa vale ${prot}.`,
  optAct: (top, d) => [
    `Dai priorità a "${top}", che offre il miglior equilibrio tra opportunità di guadagno e protezione.`,
    `Imposta fin da ora una soglia massima di perdita accettabile per coprire l’intero arco dei ${d} giorni.`,
    'Rivaluta le quote a metà percorso se i prezzi o i costi dovessero cambiare molto.',
  ],

  trendWhat: (n, d) => `Abbiamo seguito l’andamento di ${n} serie di numeri dai tuoi file per capire come potrebbero muoversi nei prossimi ${d} giorni.`,
  trendMean: (pos, neg, tot) => `Su ${tot} voci analizzate, ${pos} mostrano una tendenza positiva o stabile, mentre ${neg} mostrano segnali di rallentamento.`,
  trendAct: (neg, focus) => neg > 0
    ? [
        `Dedica attenzione alle ${neg} voci in calo, a partire da "${focus}", per capire se ridurre l’esposizione o intervenire sui costi.`,
        'Consolida le risorse sulle voci con andamento positivo o stabile.',
        'Aggiorna le tabelle tra qualche settimana per confermare se il rallentamento continua.',
      ]
    : [
        'Tutte le voci mostrano un buon andamento: puoi proseguire con il piano previsto.',
        `Usa "${focus}" come voce trainante principale nel periodo considerato.`,
      ],

  matchWhat: (buys, sells) => `Abbiamo incrociato ${buys} richieste di acquisto con ${sells} proposte di vendita presenti nei tuoi dati.`,
  matchMean: (m, qty) => qty > 0
    ? `Sono stati trovati ${m} abbinamenti immediati tra domanda e offerta, per un totale di ${qty} unità scambiabili subito.`
    : 'Nessuna richiesta di acquisto e nessuna proposta di vendita si incontrano ai valori attuali: i prezzi richiesti sono ancora distanti.',
  matchAct: (qty) => qty > 0
    ? [
        'Conferma e chiudi per primi gli abbinamenti già compatibili indicati nella tabella.',
        'Verifica se puoi riallineare leggermente i prezzi delle richieste rimaste fuori.',
      ]
    : [
        'Rivedi leggermente verso l’alto le offerte di acquisto o verso il basso i prezzi di vendita per sbloccare gli scambi.',
        'Ricarica i dati aggiornati una volta riviste le condizioni.',
      ],

  histTestWhat: (n, d) => `Abbiamo simulato come si sarebbero comportate le tue ${n} voci se fossi partito con un budget di 1.000 per ciascuna lungo ${d} giorni.`,
  histTestMean: (best, bestVal, avgVal) => `Alla fine della prova, il risultato medio è stato ${avgVal} e la voce migliore è risultata "${best}" arrivando a ${bestVal}.`,
  histTestAct: (best, att) => [
    `Prendi "${best}" come esempio principale per impostare le tue prossime scelte.`,
    att > 0
      ? `Riduci il peso o rivedi le regole sulle ${att} voci che hanno chiuso sotto quota 1.000.`
      : 'Tutte le voci hanno mantenuto almeno il valore iniziale: continua con questo criterio.',
  ],

  travelWhat: (legs) => `Abbiamo calcolato tempi e distanze di viaggio lungo le ${legs} tratte ricavate dai tuoi elenchi.`,
  travelMean: (min, slow) => slow > 0
    ? `L’intero tragitto richiede circa ${min} minuti, ma ${slow} tratte superano l’ora di percorrenza e possono causare ritardi.`
    : `L’intero tragitto richiede circa ${min} minuti complessivi e tutte le tratte hanno tempi scorrevoli sotto l’ora.`,
  travelAct: (slow, first) => slow > 0
    ? [
        `Aggiungi un margine di tempo extra sulle ${slow} tratte segnalate come più lunghe.`,
        `Organizza la partenza dalla tratta "${first}" verificando eventuali soste intermedie.`,
      ]
    : [
        `Avvia le spedizioni seguendo l’ordine a partire da "${first}".`,
        'I tempi risultano equilibrati: non servono deviazioni urgenti.',
      ],

  queueWhat: (n) => `Abbiamo misurato quanto tempo resta fermo un lavoro o un cliente passando attraverso tutte le ${n} postazioni dei tuoi dati.`,
  queueMean: (tot, avg, slow) => slow > 0
    ? `Il percorso completo richiede ${tot} unità di tempo (media ${avg}), con ${slow} postazioni che rallentano più delle altre.`
    : `Il percorso completo richiede ${tot} unità di tempo (media ${avg}) e nessuna postazione crea blocchi evidenti.`,
  queueAct: (slow, slowItem) => slow > 0
    ? [
        `Sposta supporto o personale verso "${slowItem}" per sbloccare la coda.`,
        'Semplifica i passaggi nelle postazioni segnalate come più lente.',
      ]
    : [
        'Il flusso scorre in modo regolare: mantieni l’organizzazione attuale.',
        `Monitora comunque "${slowItem}" se i volumi dovessero crescere.`,
      ],

  vibWhat: (n) => `Abbiamo controllato i livelli di vibrazione e sforzo registrati su ${n} sensori o macchinari dei tuoi file.`,
  vibMean: (alerts, n) => alerts > 0
    ? `Su ${n} unità controllate, ${alerts} mostrano vibrazioni più forti del normale e meritano un controllo preventivo.`
    : `Tutte le ${n} unità lavorano in modo regolare senza vibrazioni anomale.`,
  vibAct: (alerts, item) => alerts > 0
    ? [
        `Programma al più presto un controllo meccanico su "${item}" e sulle altre unità segnalate.`,
        'Evita di spingere al massimo i macchinari segnalati finché non vengono verificati.',
      ]
    : [
        'Non servono fermi macchina immediati: prosegui con i controlli periodici ordinari.',
      ],

  orderWhat: (n) => `Abbiamo ordinato le ${n} attività presenti nei tuoi dati dalla più veloce alla più lunga per ridurre al minimo le attese.`,
  orderMean: (first, hours) => `Partendo da "${first}", tutte le attività si completano in ${hours} ore totali riducendo al minimo i tempi morti.`,
  orderAct: (first, hours) => [
    `Metti subito in lavorazione "${first}" per liberare rapidamente la coda.`,
    `Comunica ai reparti o ai clienti una chiusura complessiva stimata in ${hours} ore.`,
    'Rispetta l’ordine numerato della tabella dall’alto verso il basso.',
  ],

  cutWhat: (n) => `Abbiamo cercato il modo più conveniente per ricavare tutti i ${n} pezzi richiesti dai tuoi dati da barre standard da 5 metri.`,
  cutMean: (bars, waste) => `Servono in tutto ${bars} barre complete, con uno scarto complessivo di ${waste} cm.`,
  cutAct: (bars) => [
    `Prepara in magazzino almeno ${bars} barre prima di iniziare i tagli.`,
    'Raggruppa i tagli secondo la tabella per ridurre al minimo gli avanzi.',
    'Conserva i ritagli più lunghi per piccoli lavori futuri anziché buttarli.',
  ],

  lineWhat: (n) => `Abbiamo confrontato i tempi di lavoro di tutte le ${n} postazioni della tua linea per capire dove si rallenta.`,
  lineMean: (bn, mean) => `Il tempo medio per postazione è ${mean} minuti, ma la postazione "${bn}" è il punto più lento che frena tutto il resto.`,
  lineAct: (bn) => [
    `Concentra i miglioramenti su "${bn}": velocizzando questa postazione acceleri tutta la linea.`,
    'Valuta di spostare un piccolo compito da questa postazione a una più veloce.',
  ],

  maintWhat: (n) => `Abbiamo messo in ordine di priorità tutti i ${n} impianti o componenti dei tuoi dati dal più a rischio al più sano.`,
  maintMean: (urg, top, pct) => urg > 0
    ? `Ci sono ${urg} interventi urgenti da non rimandare: la priorità numero uno è "${top}" (livello di rischio ${pct}%).`
    : `Nessun impianto è in emergenza critica (il più sollecitato è "${top}" al ${pct}%), basta seguire la manutenzione programmata.`,
  maintAct: (urg, top) => urg > 0
    ? [
        `Intervieni subito su "${top}" prima di ogni altro lavoro di routine.`,
        `Pianifica nella settimana i controlli per tutti i ${urg} impianti contrassegnati come urgenti.`,
        'Lascia gli altri impianti ai controlli ordinari già previsti.',
      ]
    : [
        `Inserisci "${top}" come primo controllo nella prossima finestra di manutenzione ordinaria.`,
        'Non servono interventi straordinari immediati.',
      ],

  routeWhat: (n) => `Abbiamo trovato il percorso più corto per toccare tutte le ${n} tappe indicate nei tuoi file.`,
  routeMean: (dist, start) => `Partendo da "${start}" e seguendo l’ordine proposto, la distanza complessiva scende a ${dist}.`,
  routeAct: (start, preview) => [
    `Inizia il giro da "${start}" e segui esattamente la sequenza: ${preview}.`,
    'Evita di invertire le tappe centrali per non allungare inutilmente i chilometri.',
  ],

  powerWhat: (n, d) => `Abbiamo scelto quali tra le tue ${n} fonti o centrali accendere per coprire il fabbisogno dei prossimi ${d} giorni spendendo il meno possibile.`,
  powerMean: (prod, dem) => `Le fonti selezionate coprono ${prod} unità di energia rispetto a una richiesta prevista di ${dem}, attivando prima quelle più economiche.`,
  powerAct: (act, sb) => [
    `Mantieni attive le ${act} fonti principali elencate con valore positivo in tabella.`,
    sb > 0
      ? `Tieni le restanti ${sb} fonti spente o di riserva da accendere solo in caso di picchi imprevisti.`
      : 'Tutte le fonti disponibili sono necessarie per coprire la richiesta del periodo.',
  ],

  windWhat: (n, d) => `Abbiamo verificato le distanze tra ${n} turbine e stimato quanta energia possono produrre nei prossimi ${d} giorni.`,
  windMean: (dist, warn, mwh) => warn
    ? `La distanza media è ${dist} metri (alcune turbine sono un po’ troppo vicine e possono disturbarsi a vicenda), con una produzione stimata di ${mwh} unità di energia.`
    : `Le turbine sono ben distanziate (media ${dist} metri) e possono produrre circa ${mwh} unità di energia nel periodo.`,
  windAct: (warn, mwh) => warn
    ? [
        'Allarga leggermente la distanza tra le turbine contrassegnate in giallo per evitare perdite di vento.',
        `Usa ${mwh} come stima prudente di produzione finché la disposizione non viene ottimizzata.`,
      ]
    : [
        `Conferma la disposizione attuale: la resa attesa di ${mwh} è ben bilanciata.`,
      ],

  chargeWhat: (n, d) => `Abbiamo organizzato l’ordine di ricarica per ${n} veicoli o dispositivi nell’arco di ${d} giorni.`,
  chargeMean: (first, hours) => `Conviene collegare per primo "${first}"; un ciclo completo dell’intera flotta richiede ${hours} ore.`,
  chargeAct: (first, hours) => [
    `Metti subito in carica "${first}" per averlo pronto nel minor tempo possibile.`,
    `Distribuisci gli altri collegamenti dentro la finestra di ${hours} ore evitando di caricare tutto insieme nei momenti costosi.`,
  ],

  hydroWhat: (n, d) => `Abbiamo stimato quanta energia riesce a produrre ciascuno dei ${n} bacini nei prossimi ${d} giorni.`,
  hydroMean: (tot, top) => `La produzione complessiva stimata è ${tot} unità di energia e il contributo principale arriva da "${top}".`,
  hydroAct: (top, d) => [
    `Sfrutta "${top}" nei momenti di maggiore richiesta nei prossimi ${d} giorni.`,
    'Usa i momenti di bassa richiesta per riempire nuovamente i bacini minori.',
  ],

  battWhat: (n, d) => `Abbiamo stimato quanto si consumano ${n} batterie dopo l’uso previsto nei prossimi ${d} giorni.`,
  battMean: (avg, worn) => worn > 0
    ? `La salute media finale scende al ${avg}%, ma ${worn} batterie mostrano un consumo più rapido e scendono sotto il 92%.`
    : `La salute media resta al ${avg}%: tutte le batterie mantengono ottime condizioni lungo il periodo.`,
  battAct: (worn, wornName) => worn > 0
    ? [
        `Riduci gli sforzi intensi su "${wornName}" e sulle altre ${worn} batterie più usurate.`,
        'Alterna le batterie più fresche sui turni più pesanti per allungarne la durata.',
      ]
    : [
        'Continua con gli attuali turni di carica e scarica: nessuna batteria mostra usura precoce.',
      ],

  packWhat: (n, d) => `Abbiamo sistemato tutti i ${n} colli dei tuoi dati nel minor numero possibile di contenitori lungo ${d} giorni.`,
  packMean: (bins, lastPct) => `Bastano ${bins} contenitori in tutto (l’ultimo risulta pieno al ${lastPct}%).`,
  packAct: (bins, first) => [
    `Prepara esattamente ${bins} contenitori per la spedizione ed evita di aprirne di extra.`,
    `Carica per primo "${first}" e gli altri colli più grandi seguendo la numerazione della tabella.`,
  ],

  healthAreaWhat: (n, d) => `Abbiamo simulato come cambia la diffusione tra ${n} zone o gruppi nei prossimi ${d} giorni.`,
  healthAreaMean: (act, rec, alerts) => `A fine periodo risultano circa ${act} casi ancora attivi e ${rec} recuperati; ${alerts} zone richiedono maggiore attenzione.`,
  healthAreaAct: (alerts, top) => alerts > 0
    ? [
        `Concentra subito controlli e prevenzione su "${top}" e sulle ${alerts} zone segnalate.`,
        'Mantieni monitoraggio quotidiano fino a quando i casi attivi non iniziano a scendere stabilmente.',
      ]
    : [
        'La situazione tende a stabilizzarsi in tutte le zone: prosegui con i normali controlli.',
      ],

  netWhat: (n) => `Abbiamo esaminato come sono collegati tra loro tutti i ${n} elementi delle tue tabelle per capire quali contano di più.`,
  netMean: (top, pct, conn) => `"${top}" è il punto più centrale e influente di tutta la rete (peso ${pct}%) e ci sono ${conn} collegamenti sensibili che possono trasmettere problemi a catena.`,
  netAct: (top) => [
    `Proteggi e controlla prima di tutto "${top}", perché un suo rallentamento si rifletterebbe su tutto il resto.`,
    'Prepara un piano di riserva per i nodi con più collegamenti così da evitare effetti domino.',
  ],

  choiceWhat: (n, d) => `Abbiamo valutato su quali delle tue ${n} voci conviene agire subito e su quali è meglio aspettare nei prossimi ${d} giorni.`,
  choiceMean: (act, wait) => `Il calcolo suggerisce di attivare subito ${act} voci e di tenere in attesa le restanti ${wait}.`,
  choiceAct: (first, wait, d) => [
    `Avvia subito le azioni consigliate partendo da "${first}".`,
    wait > 0
      ? `Rimanda le ${wait} voci in attesa e rivalutale alla fine dei ${d} giorni.`
      : 'Tutte le voci sono pronte per essere attivate senza ulteriori rinvii.',
  ],

  filterWhat: (n, d) => `Abbiamo passato al setaccio tutte le ${n} voci dei tuoi dati su un orizzonte di ${d} giorni per separare quelle più promettenti da quelle più deboli.`,
  filterMean: (hits, n, th) => `Su ${n} elementi analizzati, ${hits} superano la soglia di qualità fissata al ${th}%.`,
  filterAct: (top, hits, n) => [
    `Concentrati sui ${hits} elementi promossi, a partire da "${top}".`,
    hits < n
      ? `Scarta o correggi i ${n - hits} elementi rimasti sotto soglia prima di investire altro tempo o budget.`
      : 'Tutti gli elementi hanno superato la prova: procedi con il piano completo.',
  ],

  allocWhat: (n, d, style) => `Abbiamo cercato come dividere nel modo più equilibrato il 100% delle tue risorse tra le ${n} voci dei tuoi file per i prossimi ${d} giorni, seguendo la tua preferenza ${style}.`,
  allocMean: (top, topPct, expPct, swingPct, style) => `Con questa impostazione ${style}, la quota maggiore (${topPct}%) va a "${top}". Nel periodo di riferimento puoi aspettarti un andamento medio intorno a +${expPct}%, con possibili oscillazioni attorno al ${swingPct}%.`,
  allocAct: (top, topPct, second, d, isPrudente) => {
    const acts = [
      `Assegna la fetta principale (${topPct}%) a "${top}", che offre il miglior rapporto tra risultato e stabilità.`,
    ];
    if (second) {
      acts.push(`Non mettere tutto su una sola voce: usa "${second}" e le voci secondarie in tabella per distribuire meglio il rischio.`);
    }
    acts.push(
      isPrudente
        ? `Ricontrolla la suddivisione tra ${d} giorni: l’impostazione prudente serve a limitare eventuali scossoni imprevisti.`
        : `Controlla i risultati a metà dei ${d} giorni per verificare se le voci principali stanno mantenendo il passo atteso.`
    );
    return acts;
  },
};

const EN: ClassicalHumanLocalePack = {
  sectionTitle: 'Plain-Language Explanation & Practical Next Steps',
  sectionSubtitle: 'Everyday translation of what your uploaded data produced, with zero technical jargon',
  whatAnalyzedLabel: 'What we analyzed',
  meaningLabel: 'What this result means for you',
  actionsLabel: 'Practical actions to take next',
  cautiousStyle: 'cautious and safety-focused',
  growthStyle: 'growth-focused and dynamic',

  cfdWhat: (n, d) => `We tracked how temperatures evolve across the ${n} points in your tables over a ${d}-day window.`,
  cfdMean: (avg, hot) => hot > 0
    ? `By the end of the period, average temperature settles around ${avg} K, with ${hot} points rising above the comfort threshold.`
    : `By the end of the period, average temperature stays around ${avg} K and all points remain within a safe range.`,
  cfdAct: (hot, _d, top) => hot > 0
    ? [
        `Inspect "${top}" and the other ${hot} warmest points before increasing workload.`,
        'Add cooling breaks or extra airflow around the warmest stages.',
        'Re-run the check after adjustments to confirm temperatures drop back into the green zone.',
      ]
    : [
        'Current operating settings are safe with no overheating warning.',
        `Keep "${top}" as your main reference point during peak load.`,
      ],

  optWhat: (n, d) => `We compared ${n} items from your data to measure upside opportunity versus downside protection over the next ${d} days.`,
  optMean: (up, prot) => `On average, the upside value stands at ${up} while the cost to protect against a drop is ${prot}.`,
  optAct: (top, d) => [
    `Prioritize "${top}", which shows the strongest balance between reward and protection.`,
    `Set a clear safety limit now to cover the full ${d}-day horizon.`,
    'Review shares halfway through if costs or market prices shift sharply.',
  ],

  trendWhat: (n, d) => `We followed ${n} data series from your files to see how each one is likely to move over the next ${d} days.`,
  trendMean: (pos, neg, tot) => `Out of ${tot} items checked, ${pos} show steady or upward momentum while ${neg} show signs of slowing down.`,
  trendAct: (neg, focus) => neg > 0
    ? [
        `Review the ${neg} slowing items—starting with "${focus}"—to see where to trim exposure or reduce cost.`,
        'Keep resources focused on the steady or rising items.',
        'Check updated numbers in a couple of weeks to see if the slowdown continues.',
      ]
    : [
        'Every item looks healthy: you can proceed smoothly with your planned schedule.',
        `Use "${focus}" as your main driver over this period.`,
      ],

  matchWhat: (buys, sells) => `We paired ${buys} buy requests against ${sells} sell offers from your records.`,
  matchMean: (m, qty) => qty > 0
    ? `We found ${m} immediate matches totaling ${qty} units ready to clear right away.`
    : 'No buy request meets a sell offer at current levels—asked prices are still too far apart.',
  matchAct: (qty) => qty > 0
    ? [
        'Confirm and settle the matched pairs listed in the table first.',
        'Adjust prices slightly on remaining unmatched requests if you want them filled.',
      ]
    : [
        'Nudge buy offers slightly higher or sell prices slightly lower to unlock trades.',
        'Re-upload updated numbers once prices are adjusted.',
      ],

  histTestWhat: (n, d) => `We tested how each of your ${n} items would have performed starting with 1,000 units over ${d} days.`,
  histTestMean: (best, bestVal, avgVal) => `At the end of the test, the average ending value was ${avgVal}, and "${best}" led the pack at ${bestVal}.`,
  histTestAct: (best, att) => [
    `Use "${best}" as your main benchmark for upcoming decisions.`,
    att > 0
      ? `Trim exposure or revise rules for the ${att} items that finished below 1,000.`
      : 'Every item preserved at least its starting value: stick with this setup.',
  ],

  travelWhat: (legs) => `We calculated driving times and distances across the ${legs} trip legs in your tables.`,
  travelMean: (min, slow) => slow > 0
    ? `The entire trip takes about ${min} minutes, with ${slow} legs taking over an hour where delays could build up.`
    : `The entire trip takes about ${min} minutes total and all legs run smoothly under an hour.`,
  travelAct: (slow, first) => slow > 0
    ? [
        `Add extra buffer time to the ${slow} longer legs highlighted in yellow.`,
        `Begin dispatch with "${first}" and plan rest stops along the longest stretch.`,
      ]
    : [
        `Launch routes in the exact order starting from "${first}".`,
        'Travel times are well balanced with no urgent detours needed.',
      ],

  queueWhat: (n) => `We measured how long work or customers wait as they pass through all ${n} stations in your data.`,
  queueMean: (tot, avg, slow) => slow > 0
    ? `Total passage time is ${tot} units (average ${avg}), with ${slow} stations slowing down the flow.`
    : `Total passage time is ${tot} units (average ${avg}) and no single station creates a bottleneck.`,
  queueAct: (slow, slowItem) => slow > 0
    ? [
        `Assign extra help to "${slowItem}" to clear waiting lines faster.`,
        'Simplify handoffs at any flagged station.',
      ]
    : [
        'The flow moves smoothly: keep the current setup.',
        `Keep an eye on "${slowItem}" if overall volume increases.`,
      ],

  vibWhat: (n) => `We inspected vibration and stress levels across ${n} sensors or machines in your tables.`,
  vibMean: (alerts, n) => alerts > 0
    ? `Out of ${n} units checked, ${alerts} show higher-than-normal shaking and need a checkup.`
    : `All ${n} units are running smoothly with no unusual vibration.`,
  vibAct: (alerts, item) => alerts > 0
    ? [
        `Schedule an inspection soon for "${item}" and the other flagged units.`,
        'Avoid pushing flagged equipment at full speed until checked.',
      ]
    : [
        'No urgent shutdowns needed: continue normal routine checks.',
      ],

  orderWhat: (n) => `We sorted all ${n} jobs in your data from quickest to longest to keep waiting times as short as possible.`,
  orderMean: (first, hours) => `Starting with "${first}", all work wraps up in ${hours} hours total with minimal idle time.`,
  orderAct: (first, hours) => [
    `Start immediately with "${first}" to clear the queue quickly.`,
    `Set an expected total completion target of ${hours} hours for teams or clients.`,
    'Follow the numbered order from top to bottom.',
  ],

  cutWhat: (n) => `We worked out how to cut all ${n} needed pieces from standard 5-meter stock bars with minimum waste.`,
  cutMean: (bars, waste) => `You need ${bars} full bars in total, leaving ${waste} cm of leftover scraps.`,
  cutAct: (bars) => [
    `Stage at least ${bars} stock bars before cutting begins.`,
    'Follow the table groupings so scraps stay as small as possible.',
    'Save longer offcuts for smaller future jobs instead of discarding them.',
  ],

  lineWhat: (n) => `We compared work times across all ${n} workstations to see where your line slows down.`,
  lineMean: (bn, mean) => `Average station time is ${mean} minutes, while "${bn}" is the slowest step holding back the whole line.`,
  lineAct: (bn) => [
    `Focus improvements on "${bn}" first—speeding up this single step speeds up everything.`,
    'Move a small task from that station to a faster neighbor if possible.',
  ],

  maintWhat: (n) => `We ranked all ${n} machines or assets from highest wear to healthiest.`,
  maintMean: (urg, top, pct) => urg > 0
    ? `${urg} items need urgent attention soon; top priority is "${top}" (${pct}% risk level).`
    : `No asset is in critical danger (highest load is "${top}" at ${pct}%): regular scheduled care is enough.`,
  maintAct: (urg, top) => urg > 0
    ? [
        `Service "${top}" first before routine tasks.`,
        `Book checks this week for all ${urg} items marked urgent.`,
        'Keep remaining items on their standard maintenance calendar.',
      ]
    : [
        `Put "${top}" first in line at the next scheduled maintenance window.`,
        'No emergency repair is required right now.',
      ],

  routeWhat: (n) => `We found the shortest order to visit all ${n} stops listed in your files.`,
  routeMean: (dist, start) => `Starting at "${start}" and following the suggested sequence brings total travel distance down to ${dist}.`,
  routeAct: (start, preview) => [
    `Begin at "${start}" and follow this exact sequence: ${preview}.`,
    'Avoid reordering middle stops so distance stays minimal.',
  ],

  powerWhat: (n, d) => `We picked which of your ${n} power sources to run over the next ${d} days at the lowest cost.`,
  powerMean: (prod, dem) => `The selected sources deliver ${prod} units of power to meet expected demand of ${dem}, turning on cheapest sources first.`,
  powerAct: (act, sb) => [
    `Keep the ${act} active sources running as listed.`,
    sb > 0
      ? `Leave the remaining ${sb} sources on standby for unexpected demand spikes.`
      : 'All available sources are needed to cover demand for this period.',
  ],

  windWhat: (n, d) => `We checked spacing across ${n} wind turbines and estimated output over the next ${d} days.`,
  windMean: (dist, warn, mwh) => warn
    ? `Average spacing is ${dist} m (some turbines sit close enough to steal wind from neighbors), with expected output of ${mwh} units of energy.`
    : `Turbines are nicely spaced (${dist} m average) and can generate around ${mwh} units of energy.`,
  windAct: (warn, mwh) => warn
    ? [
        'Widen spacing slightly around flagged turbines so wind flows cleanly.',
        `Use ${mwh} as a conservative production target until spacing is adjusted.`,
      ]
    : [
        `Keep the current layout: expected yield of ${mwh} is well balanced.`,
      ],

  chargeWhat: (n, d) => `We organized the charging schedule for ${n} vehicles or batteries across ${d} days.`,
  chargeMean: (first, hours) => `Plug in "${first}" first; a full cycle for the whole group takes ${hours} hours.`,
  chargeAct: (first, hours) => [
    `Start charging "${first}" right away so it finishes earliest.`,
    `Spread remaining plug-ins across the ${hours}-hour window to avoid overloading peak hours.`,
  ],

  hydroWhat: (n, d) => `We estimated how much clean energy each of your ${n} reservoirs can produce over ${d} days.`,
  hydroMean: (tot, top) => `Estimated total output is ${tot} units of energy, led mainly by "${top}".`,
  hydroAct: (top, d) => [
    `Rely on "${top}" during peak demand across the next ${d} days.`,
    'Refill smaller reservoirs during quiet, low-demand hours.',
  ],

  battWhat: (n, d) => `We checked how ${n} batteries wear down under planned use over ${d} days.`,
  battMean: (avg, worn) => worn > 0
    ? `Average battery health settles at ${avg}%, with ${worn} batteries wearing faster and dipping below 92%.`
    : `Average battery health stays strong at ${avg}% with no premature wear.`,
  battAct: (worn, wornName) => worn > 0
    ? [
        `Ease heavy loads on "${wornName}" and the other ${worn} faster-wearing batteries.`,
        'Rotate fresher batteries into demanding shifts to extend pack life.',
      ]
    : [
        'Current charging and usage habits look great—keep the same rotation.',
      ],

  packWhat: (n, d) => `We packed all ${n} items from your tables into the fewest containers over ${d} days.`,
  packMean: (bins, lastPct) => `Only ${bins} containers are needed in total (the last one is ${lastPct}% full).`,
  packAct: (bins, first) => [
    `Stage exactly ${bins} containers before packing starts to avoid wasted space.`,
    `Load "${first}" and the largest items first following the table numbering.`,
  ],

  healthAreaWhat: (n, d) => `We simulated how conditions spread and recover across ${n} areas over ${d} days.`,
  healthAreaMean: (act, rec, alerts) => `By the end of the period, roughly ${act} active cases remain alongside ${rec} recoveries; ${alerts} areas need closer care.`,
  healthAreaAct: (alerts, top) => alerts > 0
    ? [
        `Focus support and preventive steps on "${top}" and the ${alerts} flagged areas.`,
        'Keep tracking daily numbers until active counts fall steadily.',
      ]
    : [
        'Conditions look stable across all areas—stay with routine monitoring.',
      ],

  netWhat: (n) => `We mapped how all ${n} items in your tables connect to see which ones carry the most influence.`,
  netMean: (top, pct, conn) => `"${top}" sits at the center of the network (${pct}% influence), with ${conn} tightly linked points that could pass delays along.`,
  netAct: (top) => [
    `Protect and monitor "${top}" first—any issue there ripples across everything else.`,
    'Keep a backup option ready for tightly connected hubs.',
  ],

  choiceWhat: (n, d) => `We evaluated which of your ${n} items should be activated now versus held back over the next ${d} days.`,
  choiceMean: (act, wait) => `The calculation recommends acting immediately on ${act} items and holding ${wait} for later.`,
  choiceAct: (first, wait, d) => [
    `Start right away with "${first}" and the other items marked Activate.`,
    wait > 0
      ? `Hold the ${wait} waiting items and review them again after ${d} days.`
      : 'Every item is cleared for immediate action.',
  ],

  filterWhat: (n, d) => `We screened all ${n} entries in your tables over ${d} days to separate top performers from weaker ones.`,
  filterMean: (hits, n, th) => `Out of ${n} candidates reviewed, ${hits} cleared the quality bar set at ${th}%.`,
  filterAct: (top, hits, n) => [
    `Focus attention on the ${hits} passing candidates, starting with "${top}".`,
    hits < n
      ? `Skip or improve the ${n - hits} items below threshold before committing budget.`
      : 'All candidates passed—move ahead with your full plan.',
  ],

  allocWhat: (n, d, style) => `We looked for the cleanest way to split 100% of your resources across the ${n} items in your tables over the next ${d} days, matching your ${style} preference.`,
  allocMean: (top, topPct, expPct, swingPct, style) => `With this ${style} setup, the biggest share (${topPct}%) goes to "${top}". Over this period, expected progress averages around +${expPct}% with typical ups and downs of about ${swingPct}%.`,
  allocAct: (top, topPct, second, d, isPrudente) => {
    const acts = [
      `Place the largest share (${topPct}%) into "${top}", which offers the best mix of results and stability.`,
    ];
    if (second) {
      acts.push(`Spread the rest across "${second}" and the smaller shares shown above so you never depend on just one item.`);
    }
    acts.push(
      isPrudente
        ? `Check back after ${d} days: this cautious split helps cushion sudden surprises.`
        : `Review halfway through the ${d}-day period to confirm top picks stay on track.`
    );
    return acts;
  },
};

const ZH: ClassicalHumanLocalePack = {
  sectionTitle: '通俗解读与实用行动建议',
  sectionSubtitle: '用日常语言说明您的数据计算出了什么结果，不含任何专业术语或缩写',
  whatAnalyzedLabel: '我们分析了什么',
  meaningLabel: '这个结果对您意味着什么',
  actionsLabel: '接下来建议采取的实际行动',
  cautiousStyle: '稳健且注重安全',
  growthStyle: '积极且注重增长',
  cfdWhat: (n, d) => `我们追踪了您表格中 ${n} 个点位在 ${d} 天周期内的温度变化情况。`,
  cfdMean: (avg, hot) => hot > 0 ? `周期结束时平均温度约为 ${avg} K，但有 ${hot} 个点位超过安全阈值。` : `周期结束时平均温度稳定在 ${avg} K 左右，所有点位都在安全范围内。`,
  cfdAct: (hot, _d, top) => hot > 0 ? [`在提高负载前，先检查 "${top}" 及另外 ${hot} 个温度最高的点位。`, '在较热环节增加冷却停顿或通风。', '调整后再次核查，确认温度回落到安全区。'] : ['当前参数运行安全，没有过热风险。', `高负载时重点留意 "${top}" 作为参考即可。`],
  optWhat: (n, d) => `我们对比了您数据中的 ${n} 个项目，衡量未来 ${d} 天内争取收益与防范下跌之间的平衡。`,
  optMean: (up, prot) => `平均而言，上涨机会的价值约为 ${up}，防范下跌风险的成本约为 ${prot}。`,
  optAct: (top, d) => [`优先关注 "${top}"，它在机会与稳健之间表现最佳。`, `提前设定可接受的最大回撤线以覆盖整个 ${d} 天周期。`, '如果价格或成本大幅波动，可在中期重新微调比例。'],
  trendWhat: (n, d) => `我们跟踪了文件中 ${n} 组数据的走向，预测未来 ${d} 天的大致走势。`,
  trendMean: (pos, neg, tot) => `在分析的 ${tot} 项中，${pos} 项呈稳定或上升趋势，${neg} 项出现放缓迹象。`,
  trendAct: (neg, focus) => neg > 0 ? [`重点查看趋缓的 ${neg} 项（先从 "${focus}" 开始），评估是否控制投入或优化成本。`, '把资源集中到保持稳健或向好的项目上。', '几周后更新表格再次确认走势。'] : ['所有项目走势良好，可按原计划推进。', `本周期内可将 "${focus}" 作为核心驱动项。`],
  matchWhat: (buys, sells) => `我们将您数据中的 ${buys} 笔买方需求与 ${sells} 笔卖方报价进行了配对。`,
  matchMean: (m, qty) => qty > 0 ? `共找到 ${m} 组可直接成交的配对，合计可立刻处理 ${qty} 单位。` : '按当前报价暂无法直接撮合，买卖双方价差仍较大。',
  matchAct: (qty) => qty > 0 ? ['优先确认并完成表格中已成功配对的交易。', '适当微调尚未成交项目的报价以提升撮合率。'] : ['适度提高买价或下调卖价以促成匹配。', '调整条件后重新导入最新数据即可。'],
  histTestWhat: (n, d) => `我们模拟了如果您给 ${n} 个项目各投入 1,000 元本金，在 ${d} 天后的表现。`,
  histTestMean: (best, bestVal, avgVal) => `测试结束时平均价值为 ${avgVal}，表现最好的是 "${best}"（达到 ${bestVal}）。`,
  histTestAct: (best, att) => [`以 "${best}" 作为下一阶段决策的主要参考标杆。`, att > 0 ? `对低于 1,000 的 ${att} 个项目减少占比或修改规则。` : '所有项目均保住甚至超出初始水平，可保持当前方案。'],
  travelWhat: (legs) => `我们计算了您数据中 ${legs} 段行程的预估耗时与路程距离。`,
  travelMean: (min, slow) => slow > 0 ? `全程约需 ${min} 分钟，其中 ${slow} 段路程超过一小时，容易出现延误。` : `全程约需 ${min} 分钟，各段行程均在一小时内，节奏顺畅。`,
  travelAct: (slow, first) => slow > 0 ? [`为标黄的 ${slow} 条较长路段预留缓冲时间。`, `从 "${first}" 出发并提前规划长途休息点。`] : [`直接按顺序从 "${first}" 开始发车或调度。`, '整体时间均衡，无需临时绕路。'],
  queueWhat: (n) => `我们测量了任务或客户依次通过全部 ${n} 个站点所需的等待与处理时间。`,
  queueMean: (tot, avg, slow) => slow > 0 ? `全程总耗时 ${tot}（平均 ${avg}），其中 ${slow} 个站点明显拖慢进度。` : `全程总耗时 ${tot}（平均 ${avg}），各站点衔接顺畅没有堵塞。`,
  queueAct: (slow, slowItem) => slow > 0 ? [`为 "${slowItem}" 增派人手或支持以疏通排队。`, '简化被标记站点的交接流程。'] : ['当前流程顺畅，继续保持即可。', `若业务量增加，重点留意 "${slowItem}"。`],
  vibWhat: (n) => `我们检查了表格中 ${n} 台设备或传感器的振动与运行负荷情况。`,
  vibMean: (alerts, n) => alerts > 0 ? `共检查 ${n} 台设备，其中 ${alerts} 台振动偏高，需要预防性检修。` : `全部 ${n} 台设备运行平稳，未发现异常抖动。`,
  vibAct: (alerts, item) => alerts > 0 ? [`尽快安排检查 "${item}" 及其他异常设备。`, '在检修前避免让异常设备满负荷运转。'] : ['目前无需停机检修，按日常计划巡检即可。'],
  orderWhat: (n) => `我们将您数据中的 ${n} 项任务按耗时从短到长排序，以尽量减少整体等待。`,
  orderMean: (first, hours) => `从 "${first}" 开始执行，全部任务可在 ${hours} 小时内完成且空等最少。`,
  orderAct: (first, hours) => [`立即先启动 "${first}" 快速清理队列。`, `向团队或客户同步约 ${hours} 小时的总完成预期。`, '按表格由上到下的编号顺序执行。'],
  cutWhat: (n) => `我们规划了如何用标准 5 米长材料切出您所需的全部 ${n} 个尺寸并减少浪费。`,
  cutMean: (bars, waste) => `一共只需 ${bars} 根整料，剩余边角废料总计 ${waste} 厘米。`,
  cutAct: (bars) => [`开工前先准备至少 ${bars} 根整料。`, '按表中的分组方式下料以把余料压到最低。', '保留较长余料用于日后小件加工。'],
  lineWhat: (n) => `我们对比了全部 ${n} 个工位的工作时长，找出整条产线卡在哪里。`,
  lineMean: (bn, mean) => `各工位平均用时 ${mean} 分钟，而 "${bn}" 是拖慢全局的最慢环节。`,
  lineAct: (bn) => [`优先改进 "${bn}"，只要加快这一步，整条线的产出都会提升。`, '如果可行，把该工位的一小部分工作分摊给相邻空闲工位。'],
  maintWhat: (n) => `我们将 ${n} 台设备按磨损与紧急程度从高到低排出了维护顺序。`,
  maintMean: (urg, top, pct) => urg > 0 ? `有 ${urg} 台设备需要尽快处理，最优先的是 "${top}"（风险度 ${pct}%）。` : `没有处于紧急危险的设备（最高负荷为 "${top}"，${pct}%），按计划保养即可。`,
  maintAct: (urg, top) => urg > 0 ? [`先于日常工作立刻检修 "${top}"。`, `本周内安排好全部 ${urg} 台紧急设备的检查。`, '其余设备维持正常保养周期。'] : [`下次例行保养时优先检查 "${top}"。`, '目前无需紧急停机维修。'],
  routeWhat: (n) => `我们为您数据中的 ${n} 个停靠点找到了总距离最短的访问顺序。`,
  routeMean: (dist, start) => `从 "${start}" 出发并按推荐顺序行驶，总路程可降至 ${dist}。`,
  routeAct: (start, preview) => [`从 "${start}" 出发并严格按此顺序前往：${preview}。`, '尽量不要打乱中间站点顺序，避免多绕路。'],
  powerWhat: (n, d) => `我们从 ${n} 个电源或机组中挑选出成本最低的组合，以满足未来 ${d} 天的用电需求。`,
  powerMean: (prod, dem) => `选中机组可提供 ${prod} 单位电力（预期需求 ${dem}），优先开启最省钱的电源。`,
  powerAct: (act, sb) => [`保持表格中标出产量的 ${act} 个主力电源稳定运行。`, sb > 0 ? `其余 ${sb} 个电源保持待命备用，仅在突发高峰时启用。` : '本期需开启所有电源才能满足需求。'],
  windWhat: (n, d) => `我们核查了 ${n} 台风机的间距，并估算了未来 ${d} 天的发电表现。`,
  windMean: (dist, warn, mwh) => warn ? `平均间距 ${dist} 米（部分风机偏近可能互相挡风），预计总发电约 ${mwh} 单位。` : `风机间距合理（平均 ${dist} 米），预计本期可稳定发电约 ${mwh} 单位。`,
  windAct: (warn, mwh) => warn ? ['适当拉大标黄风机的间距以减少气流干扰。', `在调整好站位前，先以 ${mwh} 作为稳健产出目标。`] : [`保持当前布局即可，${mwh} 的预计产出非常均衡。`],
  chargeWhat: (n, d) => `我们为 ${n} 辆电动车或储能单元安排了未来 ${d} 天的错峰充电顺序。`,
  chargeMean: (first, hours) => `建议最先给 "${first}" 充电；整批完成一轮充电约需 ${hours} 小时。`,
  chargeAct: (first, hours) => [`立刻接入 "${first}" 开始充电，使其最快就绪。`, `在 ${hours} 小时的窗口内分批接入其余车辆，避开高负荷时段。`],
  hydroWhat: (n, d) => `我们估算了 ${n} 个水库在未来 ${d} 天内的清洁发电总量。`,
  hydroMean: (tot, top) => `预计总产出为 ${tot} 单位能量，主要贡献来自 "${top}"。`,
  hydroAct: (top, d) => [`未来 ${d} 天高峰时段优先调度 "${top}"。`, '趁低谷时段为较小水库补充蓄水。'],
  battWhat: (n, d) => `我们测算了 ${n} 组电池在未来 ${d} 天计划使用后的健康度变化。`,
  battMean: (avg, worn) => worn > 0 ? `期末平均健康度为 ${avg}% ，其中 ${worn} 组损耗较快（低于 92%）。` : `平均健康度保持在 ${avg}% ，所有电池状态良好。`,
  battAct: (worn, wornName) => worn > 0 ? [`减少 "${wornName}" 及另外 ${worn} 组偏旧电池的高强度任务。`, '轮换状态更好的电池来承担重负荷班次，延长寿命。'] : ['当前充放电节律健康，继续保持轮换即可。'],
  packWhat: (n, d) => `我们将 ${n} 件货物合理装入最少的箱子中，覆盖未来 ${d} 天发运。`,
  packMean: (bins, lastPct) => `一共只需 ${bins} 个箱子（最后一个箱子装满至 ${lastPct}%）。`,
  packAct: (bins, first) => [`提前备好 ${bins} 个标准箱，避免多开浪费空间。`, `先装 "${first}" 及大件物品，严格按表内箱号顺序摆放。`],
  healthAreaWhat: (n, d) => `我们模拟了未来 ${d} 天内 ${n} 个区域的情况变化与恢复进度。`,
  healthAreaMean: (act, rec, alerts) => `周期末预计仍有约 ${act} 例活跃、${rec} 例恢复；有 ${alerts} 个区域需要重点关注。`,
  healthAreaAct: (alerts, top) => alerts > 0 ? [`先把支援与防护重点放到 "${top}" 等 ${alerts} 个预警区域。`, '每日跟踪人数变化直到活跃数持续回落。'] : ['所有区域整体平稳，维持常规监测即可。'],
  netWhat: (n) => `我们梳理了您表格中 ${n} 个节点之间的联系，找出最关键的核心角色。`,
  netMean: (top, pct, conn) => `"${top}" 处于整张网络的核心位置（影响力 ${pct}%），且有 ${conn} 个紧密关联点容易引发连锁反应。`,
  netAct: (top) => [`优先看护与保障 "${top}"，因为它一旦出问题会波及全局。`, '为高关联节点准备备用路径，防止连锁延误。'],
  choiceWhat: (n, d) => `我们评估了您表格中 ${n} 项内容在未来 ${d} 天内是该立刻行动还是先观望。`,
  choiceMean: (act, wait) => `建议马上推进其中的 ${act} 项，其余 ${wait} 项暂缓等待更好时机。`,
  choiceAct: (first, wait, d) => [`先从 "${first}" 开始执行标记为启动的项目。`, wait > 0 ? `暂不动那 ${wait} 个观望项，等 ${d} 天后再复盘一次。` : '全部项目均已具备立即启动条件。'],
  filterWhat: (n, d) => `我们在 ${d} 天维度上筛选了全部 ${n} 项数据，区分出优质项与偏弱项。`,
  filterMean: (hits, n, th) => `在 ${n} 个候选项中，有 ${hits} 个达到了设定的 ${th}% 品质标准。`,
  filterAct: (top, hits, n) => [`集中精力推进通过筛选的 ${hits} 项（首先看 "${top}"）。`, hits < n ? `在投入更多预算前，先剔除或改进未达标的 ${n - hits} 项。` : '所有候选项均已达标，可按完整计划推进。'],
  allocWhat: (n, d, style) => `我们按照您选择的「${style}」偏好，把 100% 的资源在未来 ${d} 天内合理分配到表格中的 ${n} 项里。`,
  allocMean: (top, topPct, expPct, swingPct, style) => `在「${style}」方案下，最大比例（${topPct}%）分配给 "${top}"。预计期内整体提升约 +${expPct}%，正常波动幅度约在 ${swingPct}% 左右。`,
  allocAct: (top, topPct, second, d, isPrudente) => {
    const acts = [`把最大份额（${topPct}%）分配给 "${top}"，它的综合表现最稳健。`];
    if (second) acts.push(`其余资金分散配置到 "${second}" 等次要项目，避免把鸡蛋放在同一个篮子里。`);
    acts.push(isPrudente ? `${d} 天后再复盘一次配置，稳健比例能帮您平稳度过意外波动。` : `在 ${d} 天的中期节点查看一次进度，确认主力项目达标。`);
    return acts;
  },
};

const DE: ClassicalHumanLocalePack = {
  sectionTitle: 'Verständliche Erklärung & Praktische Schritte',
  sectionSubtitle: 'Alltagstaugliche Auswertung Ihrer Daten ganz ohne Fachbegriffe oder Abkürzungen',
  whatAnalyzedLabel: 'Was wir ausgewertet haben',
  meaningLabel: 'Was dieses Ergebnis für Sie bedeutet',
  actionsLabel: 'Welche konkreten Schritte jetzt sinnvoll sind',
  cautiousStyle: 'vorsichtig und sicherheitsorientiert',
  growthStyle: 'chancenorientiert und dynamisch',
  cfdWhat: (n, d) => `Wir haben beobachtet, wie sich die Temperaturen an allen ${n} Punkten Ihrer Tabellen über ${d} Tage entwickeln.`,
  cfdMean: (avg, hot) => hot > 0 ? `Am Ende liegt der Schnitt bei ${avg} K, aber ${hot} Punkte überschreiten die sichere Grenze.` : `Am Ende pendelt sich der Schnitt bei ${avg} K ein und alle Punkte bleiben im grünen Bereich.`,
  cfdAct: (hot, _d, top) => hot > 0 ? [`Prüfen Sie „${top}“ und die ${hot} wärmsten Punkte, bevor Sie die Last erhöhen.`, 'Planen Sie an heißen Stellen mehr Kühlung oder kurze Pausen ein.', 'Wiederholen Sie die Prüfung nach der Anpassung.'] : ['Die aktuellen Einstellungen sind sicher ohne Überhitzungsgefahr.', `Behalten Sie „${top}“ bei Spitzenlast als Hauptreferenz im Blick.`],
  optWhat: (n, d) => `Wir haben ${n} Einträge aus Ihren Daten verglichen, um Gewinnchancen gegen Absicherung über ${d} Tage abzuwägen.`,
  optMean: (up, prot) => `Im Schnitt liegt das Aufwärtspotenzial bei ${up}, während der Schutz gegen Rückgänge ${prot} kostet.`,
  optAct: (top, d) => [`Setzen Sie zuerst auf „${top}“ mit dem besten Verhältnis aus Chance und Schutz.`, `Legen Sie schon jetzt eine feste Verlustgrenze für die vollen ${d} Tage fest.`, 'Prüfen Sie die Aufteilung zur Halbzeit erneut.'],
  trendWhat: (n, d) => `Wir haben ${n} Datenreihen aus Ihren Dateien verfolgt, um ihre Richtung für die nächsten ${d} Tage abzuschätzen.`,
  trendMean: (pos, neg, tot) => `Von ${tot} Positionen entwickeln sich ${pos} stabil oder positiv, während ${neg} nachlassen.`,
  trendAct: (neg, focus) => neg > 0 ? [`Prüfen Sie die ${neg} schwächeren Punkte – beginnend bei „${focus}“ –, um Kosten oder Risiko zu senken.`, 'Konzentrieren Sie Mittel auf die stabil steigenden Einträge.', 'Aktualisieren Sie die Daten in einigen Wochen erneut.'] : ['Alle Einträge entwickeln sich gut – bleiben Sie bei Ihrem Plan.', `Nutzen Sie „${focus}“ als Haupttreiber für diesen Zeitraum.`],
  matchWhat: (buys, sells) => `Wir haben ${buys} Kaufwünsche mit ${sells} Verkaufsangeboten aus Ihren Tabellen abgeglichen.`,
  matchMean: (m, qty) => qty > 0 ? `Es wurden ${m} sofortige Treffer mit insgesamt ${qty} passenden Einheiten gefunden.` : 'Bei den aktuellen Preisen passen noch keine Angebote zusammen.',
  matchAct: (qty) => qty > 0 ? ['Schließen Sie zuerst die direkt passenden Paare aus der Tabelle ab.', 'Passen Sie die Preise offener Wünsche leicht an, falls mehr Abschlüsse nötig sind.'] : ['Nähern Sie Kauf- und Verkaufspreise leicht aneinander an.', 'Laden Sie danach die aktualisierten Daten erneut hoch.'],
  histTestWhat: (n, d) => `Wir haben getestet, was aus jeweils 1.000 Starteinheiten bei Ihren ${n} Einträgen über ${d} Tage geworden wäre.`,
  histTestMean: (best, bestVal, avgVal) => `Am Ende lag der Schnitt bei ${avgVal}, Spitzenreiter war „${best}“ mit ${bestVal}.`,
  histTestAct: (best, att) => [`Nehmen Sie „${best}“ als Maßstab für die nächsten Schritte.`, att > 0 ? `Kürzen Sie die ${att} Einträge unter 1.000 oder prüfen Sie deren Regeln.` : 'Alle Einträge blieben mindestens stabil – behalten Sie dieses Vorgehen bei.'],
  travelWhat: (legs) => `Wir haben Fahrtzeiten und Entfernungen für alle ${legs} Streckenabschnitte berechnet.`,
  travelMean: (min, slow) => slow > 0 ? `Die Gesamtstrecke dauert rund ${min} Minuten; ${slow} Abschnitte überschreiten eine Stunde.` : `Die Gesamtstrecke dauert rund ${min} Minuten und alle Etappen bleiben unter einer Stunde.`,
  travelAct: (slow, first) => slow > 0 ? [`Planen Sie für die ${slow} langen Abschnitte extra Pufferzeit ein.`, `Starten Sie bei „${first}“ und legen Sie feste Pausen ein.`] : [`Starten Sie der Reihe nach bei „${first}“.`, 'Die Zeiten sind gut verteilt ohne Umwegebedarf.'],
  queueWhat: (n) => `Wir haben gemessen, wie lange Aufträge durch alle ${n} Stationen Ihrer Daten brauchen.`,
  queueMean: (tot, avg, slow) => slow > 0 ? `Die Gesamtdurchlaufzeit beträgt ${tot} Einheiten (Schnitt ${avg}); ${slow} Stationen bremsen spürbar.` : `Die Gesamtdurchlaufzeit beträgt ${tot} Einheiten (Schnitt ${avg}) ohne Staus.`,
  queueAct: (slow, slowItem) => slow > 0 ? [`Verstärken Sie „${slowItem}“, um Warteschlangen abzubauen.`, 'Vereinfachen Sie Übergaben an den markierten Stationen.'] : ['Der Ablauf läuft rund – nichts Dringendes zu ändern.', `Beobachten Sie „${slowItem}“, falls das Volumen steigt.`],
  vibWhat: (n) => `Wir haben die Belastungs- und Schwingungswerte von ${n} Sensoren oder Maschinen geprüft.`,
  vibMean: (alerts, n) => alerts > 0 ? `Von ${n} Geräten zeigen ${alerts} erhöhte Schwingungen und sollten geprüft werden.` : `Alle ${n} Geräte laufen ruhig im Normalbereich.`,
  vibAct: (alerts, item) => alerts > 0 ? [`Planen Sie bald eine Wartung für „${item}“ und die weiteren markierten Geräte.`, 'Fahren Sie diese Geräte bis zur Prüfung nicht unter Volllast.'] : ['Keine Sofortmaßnahmen nötig – bleiben Sie bei regulären Kontrollen.'],
  orderWhat: (n) => `Wir haben alle ${n} Aufgaben von kurz nach lang sortiert, um Wartezeiten zu minimieren.`,
  orderMean: (first, hours) => `Wenn Sie mit „${first}“ beginnen, ist alles in ${hours} Stunden erledigt.`,
  orderAct: (first, hours) => [`Beginnen Sie sofort mit „${first}“, um die Warteschlange schnell zu leeren.`, `Planen Sie insgesamt rund ${hours} Stunden bis zum Abschluss ein.`, 'Arbeiten Sie die Tabelle exakt von oben nach unten ab.'],
  cutWhat: (n) => `Wir haben berechnet, wie alle ${n} benötigten Teile aus 5-Meter-Stangen mit minimalem Verschnitt geschnitten werden.`,
  cutMean: (bars, waste) => `Sie benötigen insgesamt ${bars} volle Stangen bei nur ${waste} cm Restverschnitt.`,
  cutAct: (bars) => [`Legen Sie mindestens ${bars} Stangen bereit, bevor Sie starten.`, 'Schneiden Sie exakt nach den Tabellengruppen.', 'Heben Sie größere Reststücke für kleinere Aufträge auf.'],
  lineWhat: (n) => `Wir haben die Taktzeiten aller ${n} Arbeitsplätze verglichen, um Engpässe zu finden.`,
  lineMean: (bn, mean) => `Im Schnitt dauert ein Schritt ${mean} Minuten, doch „${bn}“ bremst die gesamte Linie aus.`,
  lineAct: (bn) => [`Entlasten Sie zuerst „${bn}“ – das beschleunigt die gesamte Linie.`, 'Verteilen Sie einzelne Handgriffe auf schnellere Nachbarplätze.'],
  maintWhat: (n) => `Wir haben alle ${n} Anlagen nach Dringlichkeit der Wartung sortiert.`,
  maintMean: (urg, top, pct) => urg > 0 ? `${urg} Anlagen brauchen baldige Wartung; oberste Priorität hat „${top}“ (${pct}% Risiko).` : `Keine Anlage ist akut gefährdet (höchster Wert bei „${top}“: ${pct}%).`,
  maintAct: (urg, top) => urg > 0 ? [`Warten Sie „${top}“ zuerst vor anderen Routineaufgaben.`, `Planen Sie diese Woche Checks für alle ${urg} dringenden Anlagen ein.`, 'Belassen Sie den Rest im normalen Wartungsplan.'] : [`Nehmen Sie „${top}“ beim nächsten regulären Termin zuerst dran.`, 'Kein Notfalleingriff nötig.'],
  routeWhat: (n) => `Wir haben die kürzeste Besuchsreihenfolge für alle ${n} Ziele ermittelt.`,
  routeMean: (dist, start) => `Mit Start bei „${start}“ sinkt die Gesamtstrecke auf ${dist}.`,
  routeAct: (start, preview) => [`Starten Sie bei „${start}“ und folgen Sie dieser Reihenfolge: ${preview}.`, 'Ändern Sie die Zwischenstopps nicht unnötig.'],
  powerWhat: (n, d) => `Wir haben aus Ihren ${n} Energiequellen die günstigste Kombination für ${d} Tage gewählt.`,
  powerMean: (prod, dem) => `Die aktiven Quellen liefern ${prod} Energieeinheiten bei einem Bedarf von ${dem} – günstigste zuerst.`,
  powerAct: (act, sb) => [`Halten Sie die ${act} aktiven Quellen gemäß Tabelle am Netz.`, sb > 0 ? `Lassen Sie die übrigen ${sb} Quellen als Reserve für Spitzenzeiten aus.` : 'Alle Quellen werden zur Bedarfsdeckung benötigt.'],
  windWhat: (n, d) => `Wir haben die Abstände von ${n} Windrädern sowie deren Ertrag über ${d} Tage geprüft.`,
  windMean: (dist, warn, mwh) => warn ? `Mittlerer Abstand ${dist} m (einige stehen recht nah beieinander); erwarteter Ertrag: ${mwh} Einheiten.` : `Guter Abstand (${dist} m Schnitt) mit rund ${mwh} Energieeinheiten Ertrag.`,
  windAct: (warn, mwh) => warn ? ['Vergrößern Sie den Abstand bei gelb markierten Anlagen leicht.', `Rechnen Sie vorsichtig mit ${mwh} Ertrag bis zur Anpassung.`] : [`Behalten Sie das Layout bei – ${mwh} Ertrag sind gut ausbalanciert.`],
  chargeWhat: (n, d) => `Wir haben die Ladereihenfolge für ${n} Fahrzeuge über ${d} Tage geplant.`,
  chargeMean: (first, hours) => `Schließen Sie „${first}“ zuerst an; ein voller Durchlauf dauert ${hours} Stunden.`,
  chargeAct: (first, hours) => [`Starten Sie direkt mit „${first}“.`, `Verteilen Sie die übrigen Ladevorgänge über das ${hours}-Stunden-Fenster.`],
  hydroWhat: (n, d) => `Wir haben geschätzt, wie viel Energie Ihre ${n} Speicherbecken in ${d} Tagen liefern.`,
  hydroMean: (tot, top) => `Der Gesamtertrag liegt bei ${tot} Einheiten, den größten Anteil liefert „${top}“.`,
  hydroAct: (top, d) => [`Nutzen Sie „${top}“ vor allem zu Spitzenzeiten in den nächsten ${d} Tagen.`, 'Füllen Sie kleinere Becken in ruhigen Phasen wieder auf.'],
  battWhat: (n, d) => `Wir haben den Verschleiß von ${n} Batterien über ${d} Tage Nutzung geprüft.`,
  battMean: (avg, worn) => worn > 0 ? `Die Restgesundheit liegt im Schnitt bei ${avg}%, doch ${worn} Batterien fallen unter 92%.` : `Alle Batterien bleiben mit durchschnittlich ${avg}% in starkem Zustand.`,
  battAct: (worn, wornName) => worn > 0 ? [`Schonen Sie „${wornName}“ und die anderen ${worn} stärker beanspruchten Batterien.`, 'Tauschen Sie frischere Akkus für harte Schichten ein.'] : ['Aktuelle Lade- und Nutzungsgewohnheiten sind optimal.'],
  packWhat: (n, d) => `Wir haben alle ${n} Packstücke über ${d} Tage auf möglichst wenige Behälter verteilt.`,
  packMean: (bins, lastPct) => `Es genügen ${bins} Behälter (der letzte ist zu ${lastPct}% gefüllt).`,
  packAct: (bins, first) => [`Stellen Sie genau ${bins} Behälter bereit.`, `Packen Sie „${first}“ und die größten Stücke zuerst nach Nummerierung.`],
  healthAreaWhat: (n, d) => `Wir haben die Entwicklung in ${n} Bereichen über ${d} Tage durchgespielt.`,
  healthAreaMean: (act, rec, alerts) => `Am Periodenende verbleiben rund ${act} aktive Fälle bei ${rec} Erholten; ${alerts} Bereiche brauchen Aufmerksamkeit.`,
  healthAreaAct: (alerts, top) => alerts > 0 ? [`Konzentrieren Sie Maßnahmen zuerst auf „${top}“ und die ${alerts} markierten Bereiche.`, 'Beobachten Sie die Zahlen täglich weiter.'] : ['Alle Bereiche wirken stabil – normale Kontrolle genügt.'],
  netWhat: (n) => `Wir haben die Verbindungen zwischen allen ${n} Einträgen analysiert.`,
  netMean: (top, pct, conn) => `„${top}“ steht im Zentrum (${pct}% Einfluss) mit ${conn} engen Verbindungen, die Störungen weiterleiten können.`,
  netAct: (top) => [`Schützen und überwachen Sie „${top}“ vorrangig.`, 'Halten Sie Ausweichwege für stark vernetzte Knoten bereit.'],
  choiceWhat: (n, d) => `Wir haben geprüft, welche der ${n} Maßnahmen sofort gestartet oder über ${d} Tage zurückgestellt werden sollten.`,
  choiceMean: (act, wait) => `Empfohlen wird der sofortige Start bei ${act} Punkten; ${wait} sollten vorerst warten.`,
  choiceAct: (first, wait, d) => [`Beginnen Sie direkt mit „${first}“.`, wait > 0 ? `Prüfen Sie die ${wait} wartenden Punkte nach ${d} Tagen erneut.` : 'Alle Punkte sind sofort startklar.'],
  filterWhat: (n, d) => `Wir haben alle ${n} Einträge über ${d} Tage gesichtet, um starke von schwächeren zu trennen.`,
  filterMean: (hits, n, th) => `Von ${n} geprüften Einträgen übertreffen ${hits} die Qualitätsgrenze von ${th}%.`,
  filterAct: (top, hits, n) => [`Fokussieren Sie sich auf die ${hits} erfolgreichen Einträge ab „${top}“.`, hits < n ? `Sortieren Sie die ${n - hits} Einträge unter der Schwelle vorher aus.` : 'Alle Einträge haben bestanden – setzen Sie den Plan komplett um.'],
  allocWhat: (n, d, style) => `Wir haben berechnet, wie Sie 100% Ihrer Mittel über ${d} Tage passend zu Ihrer ${style}en Ausrichtung auf alle ${n} Einträge verteilen sollten.`,
  allocMean: (top, topPct, expPct, swingPct, style) => `Mit dieser ${style}en Aufteilung geht der Hauptanteil (${topPct}%) an „${top}“. Erwartet wird im Zeitraum rund +${expPct}% Entwicklung bei etwa ${swingPct}% normaler Schwankung.`,
  allocAct: (top, topPct, second, d, isPrudente) => {
    const acts = [`Setzen Sie den größten Anteil (${topPct}%) auf „${top}“.`];
    if (second) acts.push(`Verteilen Sie den Rest auf „${second}“ und die weiteren Positionen, um nicht alles auf eine Karte zu setzen.`);
    acts.push(isPrudente ? `Prüfen Sie nach ${d} Tagen erneut: diese ruhige Streuung schützt vor Überraschungen.` : `Kontrollieren Sie den Stand zur Hälfte der ${d} Tage.`);
    return acts;
  },
};

const FR: ClassicalHumanLocalePack = {
  sectionTitle: 'Explication en Termes Simples & Actions Pratiques',
  sectionSubtitle: 'Traduction quotidienne des résultats de vos données, sans jargon ni sigles techniques',
  whatAnalyzedLabel: 'Ce que nous avons analysé',
  meaningLabel: 'Ce que cela signifie pour vous',
  actionsLabel: 'Actions concrètes conseillées',
  cautiousStyle: 'prudente et axée sur la sécurité',
  growthStyle: 'dynamique et axée sur les résultats',
  cfdWhat: (n, d) => `Nous avons suivi l’évolution de la température sur les ${n} points de vos tableaux pendant ${d} jours.`,
  cfdMean: (avg, hot) => hot > 0 ? `En fin de période, la moyenne atteint ${avg} K et ${hot} points dépassent le seuil de confort.` : `La température moyenne se stabilise vers ${avg} K et tous les points restent en zone sûre.`,
  cfdAct: (hot, _d, top) => hot > 0 ? [`Vérifiez « ${top} » et les ${hot} points les plus chauds avant d’augmenter la charge.`, 'Ajoutez un temps de refroidissement ou plus de ventilation sur ces zones.', 'Refaites un contrôle après ajustement.'] : ['Les réglages actuels sont sûrs sans risque de surchauffe.', `Gardez « ${top} » comme repère principal lors des pics.`],
  optWhat: (n, d) => `Nous avons comparé ${n} éléments de vos données entre potentiel de hausse et protection contre la baisse sur ${d} jours.`,
  optMean: (up, prot) => `En moyenne, le potentiel de gain s’élève à ${up} et le coût de protection contre une baisse à ${prot}.`,
  optAct: (top, d) => [`Donnez la priorité à « ${top} », qui offre le meilleur équilibre.`, `Fixez dès maintenant une limite de sécurité valable sur les ${d} jours.`, 'Réajustez à mi-parcours si les prix évoluent fortement.'],
  trendWhat: (n, d) => `Nous avons observé la trajectoire de ${n} séries issues de vos fichiers sur ${d} jours.`,
  trendMean: (pos, neg, tot) => `Sur ${tot} éléments, ${pos} affichent une dynamique stable ou positive et ${neg} ralentissent.`,
  trendAct: (neg, focus) => neg > 0 ? [`Surveillez les ${neg} éléments en baisse, en commençant par « ${focus} ».`, 'Concentrez vos ressources sur les éléments bien orientés.', 'Mettez à jour vos données d’ici quelques semaines.'] : ['Tous les indicateurs sont bien orientés : poursuivez votre plan.', `Utilisez « ${focus} » comme moteur principal.`],
  matchWhat: (buys, sells) => `Nous avons rapproché ${buys} demandes d’achat et ${sells} offres de vente issues de vos tableaux.`,
  matchMean: (m, qty) => qty > 0 ? `${m} accords immédiats ont été trouvés pour un total de ${qty} unités échangeables.` : 'Aucune offre ne correspond aux prix actuels.',
  matchAct: (qty) => qty > 0 ? ['Validez d’abord les échanges déjà compatibles listés dans le tableau.', 'Ajustez légèrement le prix des demandes restantes si nécessaire.'] : ['Rapprochez légèrement les prix d’achat et de vente.', 'Rechargez ensuite les données actualisées.'],
  histTestWhat: (n, d) => `Nous avons testé chaque élément avec un départ de 1 000 unités sur ${d} jours.`,
  histTestMean: (best, bestVal, avgVal) => `La moyenne finale atteint ${avgVal}, avec « ${best} » en tête à ${bestVal}.`,
  histTestAct: (best, att) => [`Prenez « ${best} » comme référence principale.`, att > 0 ? `Allégez les ${att} éléments passés sous 1 000.` : 'Tous les éléments conservent au moins leur mise initiale.'],
  travelWhat: (legs) => `Nous avons calculé la durée et la distance des ${legs} trajets de vos données.`,
  travelMean: (min, slow) => slow > 0 ? `Le parcours total prend environ ${min} minutes, dont ${slow} étapes dépassent une heure.` : `Le parcours complet prend environ ${min} minutes et toutes les étapes restent rapides.`,
  travelAct: (slow, first) => slow > 0 ? [`Ajoutez une marge de sécurité sur les ${slow} étapes les plus longues.`, `Démarrez par « ${first} » en planifiant les pauses.`] : [`Lancez les trajets dans l’ordre à partir de « ${first} ».`, 'Les temps sont équilibrés sans détour nécessaire.'],
  queueWhat: (n) => `Nous avons mesuré le temps d’attente à travers les ${n} postes de votre chaîne.`,
  queueMean: (tot, avg, slow) => slow > 0 ? `Le passage complet dure ${tot} unités (moyenne ${avg}), avec ${slow} postes plus lents.` : `Le passage complet dure ${tot} unités (moyenne ${avg}) sans blocage notable.`,
  queueAct: (slow, slowItem) => slow > 0 ? [`Renforcez « ${slowItem} » pour désengorger la file.`, 'Simplifiez les transmissions sur les postes signalés.'] : ['Le flux est fluide : conservez cette organisation.', `Gardez un œil sur « ${slowItem} » en cas de hausse d’activité.`],
  vibWhat: (n) => `Nous avons vérifié les vibrations et l’usure sur ${n} capteurs ou machines.`,
  vibMean: (alerts, n) => alerts > 0 ? `Sur ${n} unités, ${alerts} vibrent plus que la normale et demandent une vérification.` : `Les ${n} unités fonctionnent sans vibration anormale.`,
  vibAct: (alerts, item) => alerts > 0 ? [`Planifiez vite une inspection pour « ${item} » et les autres machines signalées.`, 'Évitez le plein régime avant vérification.'] : ['Aucun arrêt urgent requis : gardez les contrôles habituels.'],
  orderWhat: (n) => `Nous avons trié les ${n} tâches de la plus rapide à la plus longue pour réduire l’attente.`,
  orderMean: (first, hours) => `En commençant par « ${first} », l’ensemble se termine en ${hours} heures.`,
  orderAct: (first, hours) => [`Lancez « ${first} » tout de suite pour libérer la file rapidement.`, `Annoncez un délai total estimé à ${hours} heures.`, 'Suivez l’ordre numéroté du tableau.'],
  cutWhat: (n) => `Nous avons optimisé la découpe de vos ${n} pièces à partir de barres standard de 5 mètres.`,
  cutMean: (bars, waste) => `${bars} barres complètes suffisent, avec seulement ${waste} cm de chutes.`,
  cutAct: (bars) => [`Préparez au moins ${bars} barres avant de couper.`, 'Suivez les groupements du tableau pour réduire les pertes.', 'Conservez les chutes utilisables pour de petites pièces.'],
  lineWhat: (n) => `Nous avons comparé les temps des ${n} postes pour repérer où la cadence ralentit.`,
  lineMean: (bn, mean) => `Le temps moyen est de ${mean} min par poste, mais « ${bn} » ralentit tout l’ensemble.`,
  lineAct: (bn) => [`Améliorez « ${bn} » en priorité pour accélérer toute la ligne.`, 'Transférez une petite opération vers un poste voisin plus rapide.'],
  maintWhat: (n) => `Nous avons classé vos ${n} équipements du plus exposé au plus sain.`,
  maintMean: (urg, top, pct) => urg > 0 ? `${urg} interventions urgentes sont nécessaires ; priorité #1 sur « ${top} » (${pct}% de risque).` : `Aucune urgence critique (« ${top} » culmine à ${pct}%).`,
  maintAct: (urg, top) => urg > 0 ? [`Intervenez d’abord sur « ${top} ».`, `Planifiez cette semaine les ${urg} équipements urgents.`, 'Gardez les autres sur le calendrier normal.'] : [`Placez « ${top} » en tête de la prochaine visite normale.`, 'Aucune réparation d’urgence requise.'],
  routeWhat: (n) => `Nous avons trouvé le trajet le plus court reliant les ${n} étapes.`,
  routeMean: (dist, start) => `En partant de « ${start} », la distance totale descend à ${dist}.`,
  routeAct: (start, preview) => [`Partez de « ${start} » en suivant exactement : ${preview}.`, 'Ne modifiez pas l’ordre central pour éviter des kilomètres en trop.'],
  powerWhat: (n, d) => `Nous avons choisi les sources les plus économiques parmi ${n} unités pour couvrir ${d} jours.`,
  powerMean: (prod, dem) => `Les sources retenues fournissent ${prod} unités face à un besoin de ${dem}.`,
  powerAct: (act, sb) => [`Maintenez actives les ${act} sources sélectionnées.`, sb > 0 ? `Gardez les ${sb} autres en réserve pour les pics.` : 'Toutes les sources sont requises sur la période.'],
  windWhat: (n, d) => `Nous avons vérifié l’espacement de ${n} éoliennes et leur production sur ${d} jours.`,
  windMean: (dist, warn, mwh) => warn ? `Espacement moyen ${dist} m (certains mâts sont proches) pour ${mwh} unités d’énergie attendues.` : `Bon espacement (${dist} m) permettant environ ${mwh} unités d’énergie.`,
  windAct: (warn, mwh) => warn ? ['Écartez légèrement les éoliennes signalées.', `Retenez ${mwh} comme objectif prudent.`] : [`Conservez cette disposition équilibrée (${mwh}).`],
  chargeWhat: (n, d) => `Nous avons planifié l’ordre de charge de ${n} véhicules sur ${d} jours.`,
  chargeMean: (first, hours) => `Branchez « ${first} » en premier ; un cycle complet prend ${hours} heures.`,
  chargeAct: (first, hours) => [`Lancez immédiatement la charge de « ${first} ».`, `Étalez les autres véhicules sur la fenêtre de ${hours} heures.`],
  hydroWhat: (n, d) => `Nous avons estimé l’énergie produite par vos ${n} bassins sur ${d} jours.`,
  hydroMean: (tot, top) => `Production estimée de ${tot} unités, menée principalement par « ${top} ».`,
  hydroAct: (top, d) => [`Sollicitez « ${top} » aux heures de pointe sur ces ${d} jours.`, 'Rechargez les plus petits bassins en heures creuses.'],
  battWhat: (n, d) => `Nous avons estimé l’usure de ${n} batteries après ${d} jours d’usage.`,
  battMean: (avg, worn) => worn > 0 ? `Santé moyenne finale à ${avg}%, mais ${worn} batteries passent sous 92%.` : `Santé moyenne solide à ${avg}% sans usure anormale.`,
  battAct: (worn, wornName) => worn > 0 ? [`Allégez les tâches de « ${wornName} » et des ${worn} batteries plus usées.`, 'Alternez les batteries récentes sur les gros efforts.'] : ['Continuez le rythme de charge actuel.'],
  packWhat: (n, d) => `Nous avons réparti les ${n} colis dans le minimum de caisses sur ${d} jours.`,
  packMean: (bins, lastPct) => `${bins} caisses suffisent au total (dernière remplie à ${lastPct}%).`,
  packAct: (bins, first) => [`Préparez exactement ${bins} caisses.`, `Chargez d’abord « ${first} » et les plus gros colis.`],
  healthAreaWhat: (n, d) => `Nous avons simulé l’évolution sur ${n} zones pendant ${d} jours.`,
  healthAreaMean: (act, rec, alerts) => `${act} cas actifs estimés et ${rec} rétablis ; ${alerts} zones méritent une vigilance accrue.`,
  healthAreaAct: (alerts, top) => alerts > 0 ? [`Renforcez la prévention sur « ${top} » et les ${alerts} zones signalées.`, 'Suivez les chiffres chaque jour.'] : ['Situation globalement stable : maintenez le suivi normal.'],
  netWhat: (n) => `Nous avons cartographié les liens entre les ${n} éléments de vos données.`,
  netMean: (top, pct, conn) => `« ${top} » est le point central (${pct}% d’influence) avec ${conn} liens sensibles.`,
  netAct: (top) => [`Surveillez et protégez « ${top} » en priorité.`, 'Prévoyez un plan B pour les nœuds très connectés.'],
  choiceWhat: (n, d) => `Nous avons évalué sur quels ${n} éléments agir vite ou patienter sur ${d} jours.`,
  choiceMean: (act, wait) => `Activez ${act} éléments dès maintenant et laissez ${wait} en attente.`,
  choiceAct: (first, wait, d) => [`Commencez par « ${first} ».`, wait > 0 ? `Réévaluez les ${wait} éléments en attente après ${d} jours.` : 'Tous les éléments sont prêts à démarrer.'],
  filterWhat: (n, d) => `Nous avons trié les ${n} éléments sur ${d} jours pour isoler les meilleurs.`,
  filterMean: (hits, n, th) => `${hits} éléments sur ${n} dépassent le seuil de qualité de ${th}%.`,
  filterAct: (top, hits, n) => [`Concentrez-vous sur les ${hits} retenus à partir de « ${top} ».`, hits < n ? `Écartez ou corrigez les ${n - hits} restants avant d’engager des fonds.` : 'Tous ont réussi : exécutez le plan complet.'],
  allocWhat: (n, d, style) => `Nous avons réparti 100% de vos ressources sur les ${n} éléments pendant ${d} jours selon votre approche ${style}.`,
  allocMean: (top, topPct, expPct, swingPct, style) => `Avec cette approche ${style}, la plus grande part (${topPct}%) va à « ${top} ». Progression moyenne attendue : +${expPct}% avec des écarts possibles autour de ${swingPct}%.`,
  allocAct: (top, topPct, second, d, isPrudente) => {
    const acts = [`Allouez la part principale (${topPct}%) à « ${top} ».`];
    if (second) acts.push(`Répartissez le reste sur « ${second} » et les autres lignes pour diversifier.`);
    acts.push(isPrudente ? `Refaites le point dans ${d} jours : ce choix prudent limite les à-coups.` : `Vérifiez à mi-parcours des ${d} jours que les leaders tiennent le rythme.`);
    return acts;
  },
};

const ES: ClassicalHumanLocalePack = {
  sectionTitle: 'Explicación en Lenguaje Cotidiano y Acciones Prácticas',
  sectionSubtitle: 'Qué significan estos resultados en palabras claras y sin términos técnicos',
  whatAnalyzedLabel: 'Qué hemos analizado',
  meaningLabel: 'Qué significa este resultado para ti',
  actionsLabel: 'Qué te conviene hacer ahora',
  cautiousStyle: 'prudente y enfocada en la seguridad',
  growthStyle: 'dinámica y enfocada en resultados',
  cfdWhat: (n, d) => `Seguimos cómo cambia la temperatura en los ${n} puntos de tus datos durante ${d} días.`,
  cfdMean: (avg, hot) => hot > 0 ? `Al final del periodo la media llega a ${avg} K y ${hot} puntos superan el límite seguro.` : `Al final la temperatura media queda en ${avg} K y todos los puntos están en rango seguro.`,
  cfdAct: (hot, _d, top) => hot > 0 ? [`Revisa «${top}» y los ${hot} puntos más calientes antes de subir la carga.`, 'Añade pausas de enfriamiento o ventilación.', 'Repite la prueba tras ajustar.'] : ['Todo funciona sin riesgo de sobrecalentamiento.', `Usa «${top}» como referencia en horas punta.`],
  optWhat: (n, d) => `Comparamos ${n} elementos entre potencial de subida y protección ante caídas en ${d} días.`,
  optMean: (up, prot) => `En promedio el margen al alza vale ${up} y protegerse de bajadas cuesta ${prot}.`,
  optAct: (top, d) => [`Prioriza «${top}» por su mejor equilibrio.`, `Fija ya un límite de seguridad para los ${d} días.`, 'Revisa a mitad de periodo si cambian los precios.'],
  trendWhat: (n, d) => `Analizamos la tendencia de ${n} series de tus archivos para los próximos ${d} días.`,
  trendMean: (pos, neg, tot) => `De ${tot} elementos, ${pos} muestran tendencia estable o positiva y ${neg} se frenan.`,
  trendAct: (neg, focus) => neg > 0 ? [`Revisa los ${neg} que pierden fuerza empezando por «${focus}».`, 'Apoya los que mantienen buena tendencia.', 'Actualiza los datos en unas semanas.'] : ['Todos avanzan bien: sigue con tu plan.', `Toma «${focus}» como referencia principal.`],
  matchWhat: (buys, sells) => `Cruzamos ${buys} solicitudes de compra con ${sells} ofertas de venta de tus tablas.`,
  matchMean: (m, qty) => qty > 0 ? `Se encontraron ${m} cruces inmediatos por un total de ${qty} unidades.` : 'Ninguna oferta coincide con los precios actuales.',
  matchAct: (qty) => qty > 0 ? ['Cierra primero los intercambios ya emparejados.', 'Ajusta un poco los precios de las peticiones pendientes.'] : ['Acerca ligeramente los precios de compra y venta.', 'Vuelve a cargar los datos actualizados.'],
  histTestWhat: (n, d) => `Probamos cómo habrían rendido tus ${n} opciones empezando con 1.000 cada una durante ${d} días.`,
  histTestMean: (best, bestVal, avgVal) => `El promedio final fue ${avgVal} y la mejor opción fue «${best}» con ${bestVal}.`,
  histTestAct: (best, att) => [`Usa «${best}» como referencia principal.`, att > 0 ? `Reduce peso en las ${att} opciones bajo 1.000.` : 'Todas mantuvieron su valor inicial.'],
  travelWhat: (legs) => `Calculamos tiempos y distancias en los ${legs} tramos de viaje.`,
  travelMean: (min, slow) => slow > 0 ? `El viaje completo toma unos ${min} min, pero ${slow} tramos superan una hora.` : `El viaje toma unos ${min} min y todos los tramos fluyen en menos de una hora.`,
  travelAct: (slow, first) => slow > 0 ? [`Añade tiempo extra en los ${slow} tramos largos.`, `Empieza por «${first}» planificando descansos.`] : [`Sal en el orden indicado empezando por «${first}».`, 'No hacen falta desvíos urgentes.'],
  queueWhat: (n) => `Medimos cuánto tarda el trabajo al pasar por las ${n} estaciones.`,
  queueMean: (tot, avg, slow) => slow > 0 ? `El recorrido dura ${tot} unidades (media ${avg}), con ${slow} estaciones más lentas.` : `El recorrido dura ${tot} unidades (media ${avg}) sin cuellos de botella.`,
  queueAct: (slow, slowItem) => slow > 0 ? [`Refuerza «${slowItem}» para agilizar la fila.`, 'Simplifica entregas en las estaciones lentas.'] : ['El flujo es regular: mantén la organización.', `Vigila «${slowItem}» si sube la demanda.`],
  vibWhat: (n) => `Revisamos las vibraciones de ${n} sensores o equipos.`,
  vibMean: (alerts, n) => alerts > 0 ? `De ${n} equipos, ${alerts} vibran más de lo normal y conviene revisarlos.` : `Los ${n} equipos operan con normalidad.`,
  vibAct: (alerts, item) => alerts > 0 ? [`Programa revisión para «${item}» y los equipos marcados.`, 'No los fuerces al máximo hasta revisarlos.'] : ['No hace falta detener equipos: sigue el plan habitual.'],
  orderWhat: (n) => `Ordenamos las ${n} tareas de menor a mayor duración para evitar esperas.`,
  orderMean: (first, hours) => `Empezando por «${first}», todo termina en ${hours} horas.`,
  orderAct: (first, hours) => [`Comienza ya con «${first}».`, `Calcula un cierre total de unas ${hours} horas.`, 'Sigue el orden de la tabla de arriba abajo.'],
  cutWhat: (n) => `Calculamos cómo cortar las ${n} piezas de barras de 5 metros desperdiciando lo mínimo.`,
  cutMean: (bars, waste) => `Hacen falta ${bars} barras completas con solo ${waste} cm de sobrante.`,
  cutAct: (bars) => [`Prepara al menos ${bars} barras antes de empezar.`, 'Agrupa los cortes como indica la tabla.', 'Guarda los restos útiles para trabajos pequeños.'],
  lineWhat: (n) => `Comparamos los tiempos de los ${n} puestos para detectar dónde se frena la línea.`,
  lineMean: (bn, mean) => `La media es ${mean} min por puesto, pero «${bn}» frena a los demás.`,
  lineAct: (bn) => [`Mejora primero «${bn}» para acelerar todo el proceso.`, 'Pasa alguna tarea pequeña a un puesto vecino más rápido.'],
  maintWhat: (n) => `Ordenamos tus ${n} equipos de mayor a menor urgencia de mantenimiento.`,
  maintMean: (urg, top, pct) => urg > 0 ? `Hay ${urg} avisos urgentes; prioridad uno para «${top}» (${pct}% de riesgo).` : `Ningún equipo está en peligro crítico (máximo «${top}» con ${pct}%).`,
  maintAct: (urg, top) => urg > 0 ? [`Atiende primero «${top}».`, `Programa esta semana los ${urg} equipos urgentes.`, 'Deja el resto en mantenimiento normal.'] : [`Revisa «${top}» en la próxima visita ordinaria.`, 'No requiere parada urgente.'],
  routeWhat: (n) => `Buscamos el camino más corto para visitar las ${n} paradas.`,
  routeMean: (dist, start) => `Saliendo de «${start}», la distancia total baja a ${dist}.`,
  routeAct: (start, preview) => [`Empieza en «${start}» y sigue exactamente: ${preview}.`, 'No alteres las paradas intermedias.'],
  powerWhat: (n, d) => `Elegimos las fuentes más baratas entre ${n} opciones para cubrir ${d} días.`,
  powerMean: (prod, dem) => `Las fuentes elegidas aportan ${prod} unidades frente a ${dem} de demanda.`,
  powerAct: (act, sb) => [`Mantén encendidas las ${act} fuentes activas.`, sb > 0 ? `Deja las ${sb} restantes en reserva para picos.` : 'Se necesitan todas las fuentes disponibles.'],
  windWhat: (n, d) => `Comprobamos la distancia entre ${n} turbinas y su energía en ${d} días.`,
  windMean: (dist, warn, mwh) => warn ? `Distancia media ${dist} m (algunas están muy juntas); producción estimada ${mwh}.` : `Buena separación (${dist} m) con unos ${mwh} de energía esperada.`,
  windAct: (warn, mwh) => warn ? ['Separa un poco las turbinas marcadas.', `Usa ${mwh} como meta prudente.`] : [`Mantén la disposición actual (${mwh}).`],
  chargeWhat: (n, d) => `Organizamos la carga de ${n} vehículos durante ${d} días.`,
  chargeMean: (first, hours) => `Conecta primero «${first}»; el ciclo total dura ${hours} horas.`,
  chargeAct: (first, hours) => [`Empieza ya cargando «${first}».`, `Reparte el resto dentro de la ventana de ${hours} horas.`],
  hydroWhat: (n, d) => `Estimamos la energía de ${n} embalses en ${d} días.`,
  hydroMean: (tot, top) => `Producción total de ${tot} unidades liderada por «${top}».`,
  hydroAct: (top, d) => [`Apóyate en «${top}» en horas punta durante estos ${d} días.`, 'Recarga los embalses menores en horas valle.'],
  battWhat: (n, d) => `Medimos el desgaste de ${n} baterías tras ${d} días de uso.`,
  battMean: (avg, worn) => worn > 0 ? `La salud media queda en ${avg}% y ${worn} baterías bajan del 92%.` : `Salud media fuerte en ${avg}% sin desgaste prematuro.`,
  battAct: (worn, wornName) => worn > 0 ? [`Reduce esfuerzos en «${wornName}» y las otras ${worn} baterías desgastadas.`, 'Rota baterías más nuevas en turnos duros.'] : ['Sigue con el ritmo actual de carga.'],
  packWhat: (n, d) => `Acomodamos los ${n} bultos en el menor número de cajas durante ${d} días.`,
  packMean: (bins, lastPct) => `Bastan ${bins} cajas en total (la última al ${lastPct}%).`,
  packAct: (bins, first) => [`Prepara exactamente ${bins} cajas.`, `Carga primero «${first}» y los bultos mayores.`],
  healthAreaWhat: (n, d) => `Simulamos la evolución en ${n} zonas durante ${d} días.`,
  healthAreaMean: (act, rec, alerts) => `Quedan unos ${act} casos activos y ${rec} recuperados; ${alerts} zonas requieren cuidado.`,
  healthAreaAct: (alerts, top) => alerts > 0 ? [`Refuerza prevención en «${top}» y las ${alerts} zonas señaladas.`, 'Sigue la evolución diaria.'] : ['Todo estable: mantén control habitual.'],
  netWhat: (n) => `Analizamos cómo se conectan los ${n} elementos entre sí.`,
  netMean: (top, pct, conn) => `«${top}» es el punto central (${pct}% de influencia) con ${conn} enlaces sensibles.`,
  netAct: (top) => [`Cuida primero «${top}», pues un fallo ahí afecta al resto.`, 'Ten un plan B para los nodos muy conectados.'],
  choiceWhat: (n, d) => `Evaluamos en cuáles de los ${n} elementos actuar ya y en cuáles esperar durante ${d} días.`,
  choiceMean: (act, wait) => `Conviene activar ${act} elementos ahora y esperar en ${wait}.`,
  choiceAct: (first, wait, d) => [`Empieza ya por «${first}».`, wait > 0 ? `Revisa los ${wait} en espera tras ${d} días.` : 'Todos están listos para iniciar.'],
  filterWhat: (n, d) => `Filtramos las ${n} opciones en ${d} días para separar las mejores.`,
  filterMean: (hits, n, th) => `${hits} de ${n} superan el listón del ${th}%.`,
  filterAct: (top, hits, n) => [`Concéntrate en las ${hits} aprobadas empezando por «${top}».`, hits < n ? `Descarta o mejora las ${n - hits} por debajo antes de gastar presupuesto.` : 'Todas aprobaron: ejecuta el plan completo.'],
  allocWhat: (n, d, style) => `Buscamos cómo repartir el 100% de tus recursos entre las ${n} opciones en ${d} días según tu preferencia ${style}.`,
  allocMean: (top, topPct, expPct, swingPct, style) => `Con esta pauta ${style}, la mayor parte (${topPct}%) va a «${top}». Se espera un avance medio cercano a +${expPct}% con variaciones normales de ±${swingPct}%.`,
  allocAct: (top, topPct, second, d, isPrudente) => {
    const acts = [`Destina la parte principal (${topPct}%) a «${top}».`];
    if (second) acts.push(`Reparte el resto en «${second}» y las demás opciones para no depender de una sola.`);
    acts.push(isPrudente ? `Vuelve a revisar en ${d} días: esta división tranquila frena sustos.` : `Revisa a mitad de los ${d} días si las principales mantienen el ritmo.`);
    return acts;
  },
};

const JA: ClassicalHumanLocalePack = {
  sectionTitle: 'わかりやすい解説と実践アクション',
  sectionSubtitle: '専門用語や略語を使わず、データから得られた結果を日常の言葉で説明します',
  whatAnalyzedLabel: '分析した内容',
  meaningLabel: 'この結果が意味すること',
  actionsLabel: '今すぐ取るべき実践アクション',
  cautiousStyle: '安全重視で慎重なスタイル',
  growthStyle: '成果重視で積極的なスタイル',
  cfdWhat: (n, d) => `表にある ${n} 箇所のポイントについて、${d} 日間の温度変化を追跡しました。`,
  cfdMean: (avg, hot) => hot > 0 ? `期間終了時の平均は ${avg} K ですが、${hot} 箇所が安全目安を上回っています。` : `平均温度は ${avg} K 付近で安定し、すべて安全圏内です。`,
  cfdAct: (hot, _d, top) => hot > 0 ? [`負荷を上げる前に「${top}」ほか高温の ${hot} 箇所を点検してください。`, '温度の高い工程に冷却や換気の余裕を設けてください。', '調整後に再測定して安全圏への低下を確認してください。'] : ['過熱の心配はなく安全な設定です。', `ピーク時は「${top}」を基準に様子を見てください。`],
  optWhat: (n, d) => `${n} 個の項目について、今後 ${d} 日間の伸びしろと下落への備えを比べました。`,
  optMean: (up, prot) => `平均すると上昇余地は ${up}、下落に備えるコストは ${prot} です。`,
  optAct: (top, d) => [`最もバランスの良い「${top}」を優先してください。`, `${d} 日間を通じた安全ラインを先に決めておきましょう。`, '価格が大きく動いた場合は途中で配分を見直してください。'],
  trendWhat: (n, d) => `ファイルの ${n} 系列について、今後 ${d} 日間の動きを予測しました。`,
  trendMean: (pos, neg, tot) => `${tot} 項目のうち ${pos} 項目は堅調・上昇傾向、${neg} 項目は減速気味です。`,
  trendAct: (neg, focus) => neg > 0 ? [`減速している ${neg} 項目（「${focus}」から）を見直し、コストや配分を調整してください。`, '順調な項目にリソースを集中させてください。', '数週間後に最新データで再確認してください。'] : ['全項目が良好です。計画通り進めて問題ありません。', `「${focus}」を主軸として活用してください。`],
  matchWhat: (buys, sells) => `データ内の買い注文 ${buys} 件と売り注文 ${sells} 件を突き合わせました。`,
  matchMean: (m, qty) => qty > 0 ? `すぐ成立する組み合わせが ${m} 件（合計 ${qty} 単位）見つかりました。` : '現在の価格帯では一致する相手がまだありません。',
  matchAct: (qty) => qty > 0 ? ['一致した組み合わせから優先的に確定・処理してください。', '残った注文は少し価格を調整して成立を狙いましょう。'] : ['買い値と売り値の差を少し縮めてください。', '条件変更後にデータを再読込してください。'],
  histTestWhat: (n, d) => `${n} 項目にそれぞれ 1,000 を投じた場合の ${d} 日間の推移を試算しました。`,
  histTestMean: (best, bestVal, avgVal) => `最終平均は ${avgVal}、最も良かったのは「${best}」（${bestVal}）でした。`,
  histTestAct: (best, att) => [`「${best}」を次回判断の基準にしてください。`, att > 0 ? `1,000 を下回った ${att} 項目は比率を下げるかルールを見直しましょう。` : '全項目が元本を維持しました。現在のルールを継続できます。'],
  travelWhat: (legs) => `全 ${legs} 区間の移動時間と距離を計算しました。`,
  travelMean: (min, slow) => slow > 0 ? `全体の所要時間は約 ${min} 分ですが、${slow} 区間は 1 時間超えで遅れやすい箇所です。` : `全体で約 ${min} 分、すべての区間が 1 時間以内でスムーズです。`,
  travelAct: (slow, first) => slow > 0 ? [`長い ${slow} 区間には余裕時間を足してください。`, `「${first}」から出発し休憩地点を決めておきましょう。`] : [`「${first}」から順番通りに出発してください。`, '時間配分は均等で迂回の必要はありません。'],
  queueWhat: (n) => `${n} 箇所の工程を通過する待ち時間と作業時間を測りました。`,
  queueMean: (tot, avg, slow) => slow > 0 ? `合計時間は ${tot}（平均 ${avg}）で、${slow} 箇所が流れを遅くしています。` : `合計時間は ${tot}（平均 ${avg}）で滞りはありません。`,
  queueAct: (slow, slowItem) => slow > 0 ? [`「${slowItem}」に人手やサポートを増やして渋滞を解消してください。`, '遅い工程の受け渡しを手短にしてください。'] : ['流れは順調です。今の体制を維持してください。', `数量が増えたら「${slowItem}」に注意してください。`],
  vibWhat: (n) => `${n} 台のセンサーや機械の揺れ・負荷をチェックしました。`,
  vibMean: (alerts, n) => alerts > 0 ? `${n} 台のうち ${alerts} 台で振動が強めに出ており、点検が必要です。` : `${n} 台すべて正常で異常な揺れはありません。`,
  vibAct: (alerts, item) => alerts > 0 ? [`「${item}」ほか要確認の機械を早めに点検してください。`, '点検が終わるまで無理なフル稼働は避けてください。'] : ['緊急停止は不要です。通常点検を続けてください。'],
  orderWhat: (n) => `待ち時間を減らすため、${n} 件の作業を短い順に並べ替えました。`,
  orderMean: (first, hours) => `「${first}」から始めれば全体が ${hours} 時間で無駄なく完了します。`,
  orderAct: (first, hours) => [`すぐに「${first}」から着手して順番待ちを減らしてください。`, `全体の完了目安を ${hours} 時間として共有しましょう。`, '表の上から順に実行してください。'],
  cutWhat: (n) => `5 メートルの定尺材から ${n} 本の必要部材を無駄なく切り出す方法を計算しました。`,
  cutMean: (bars, waste) => `合計 ${bars} 本で足り、余り端材は ${waste} cm に抑えられます。`,
  cutAct: (bars) => [`作業前に少なくとも ${bars} 本の材料を用意してください。`, '表の組み合わせ通りに切断してロスを減らしましょう。', '長めの端材は小部材用に保管してください。'],
  lineWhat: (n) => `全 ${n} 工程の作業時間を比べ、どこで詰まっているかを調べました。`,
  lineMean: (bn, mean) => `工程平均は ${mean} 分ですが、「${bn}」が全体を遅らせる原因になっています。`,
  lineAct: (bn) => [`まず「${bn}」を改善するとライン全体が速くなります。`, '可能なら一部作業を速い隣工程へ移してください。'],
  maintWhat: (n) => `${n} 件の設備を点検の緊急度が高い順に並べました。`,
  maintMean: (urg, top, pct) => urg > 0 ? `至急対応が必要なものが ${urg} 件あり、最優先は「${top}」（危険度 ${pct}%）です。` : `緊急危機の設備はありません（最大「${top}」で ${pct}%）。`,
  maintAct: (urg, top) => urg > 0 ? [`日常作業より先に「${top}」を点検してください。`, `今週中に緊急 ${urg} 件の手配を済ませましょう。`, '残りは通常の定期点検で問題ありません。'] : [`次回定期点検で「${top}」を最初に見ましょう。`, '今すぐの緊急修理は不要です。'],
  routeWhat: (n) => `${n} 箇所すべてを最短で回るルートを見つけました。`,
  routeMean: (dist, start) => `「${start}」から順番に回ると総移動距離は ${dist} に抑えられます。`,
  routeAct: (start, preview) => [`「${start}」から次の順で回ってください：${preview}。`, '途中の順番を入れ替えずそのまま進むのが最短です。'],
  powerWhat: (n, d) => `${n} 個の電源から ${d} 日分の需要を最も安く賄う組み合わせを選びました。`,
  powerMean: (prod, dem) => `選んだ電源で必要量 ${dem} に対し ${prod} を供給できます。`,
  powerAct: (act, sb) => [`稼働対象の ${act} 基を優先して運転してください。`, sb > 0 ? `残り ${sb} 基はピーク時の予備として待機させてください。` : '期間中はすべての電源が必要です。'],
  windWhat: (n, d) => `${n} 基の風車の間隔と ${d} 日間の発電見込みを確認しました。`,
  windMean: (dist, warn, mwh) => warn ? `平均間隔 ${dist} m（近い箇所で風の干渉あり）、予想発電量は ${mwh} です。` : `適切な間隔（平均 ${dist} m）で ${mwh} の発電が見込めます。`,
  windAct: (warn, mwh) => warn ? ['印のついた風車の間隔を少し広げてください。', `調整までは ${mwh} を控えめな目安にしてください。`] : [`現在の配置は良好です（見込み ${mwh}）。`],
  chargeWhat: (n, d) => `${n} 台の車両の充電順を ${d} 日間で計画しました。`,
  chargeMean: (first, hours) => `最初は「${first}」を充電してください。全体一巡に ${hours} 時間かかります。`,
  chargeAct: (first, hours) => [`すぐに「${first}」の充電を始めてください。`, `残りは ${hours} 時間の枠内で分散してつなぎましょう。`],
  hydroWhat: (n, d) => `${n} 箇所の貯水池で ${d} 日間に作れる電力量を試算しました。`,
  hydroMean: (tot, top) => `合計 ${tot} 単位が見込まれ、主力は「${top}」です。`,
  hydroAct: (top, d) => [`今後 ${d} 日間のピーク時は「${top}」を中心に使ってください。`, '需要の少ない時間帯に小さな池を貯水してください。'],
  battWhat: (n, d) => `${n} 本の電池を ${d} 日使った後の劣化具合を予測しました。`,
  battMean: (avg, worn) => worn > 0 ? `平均健全度は ${avg}% ですが、${worn} 本は 92% 未満へ早めに低下します。` : `平均健全度 ${avg}% でどの電池も良好です。`,
  battAct: (worn, wornName) => worn > 0 ? [`「${wornName}」ほか ${worn} 本への高負荷を減らしてください。`, '新しい電池とローテーションして長持ちさせましょう。'] : ['現在の充放電ペースをそのまま維持してください。'],
  packWhat: (n, d) => `${d} 日間で ${n} 個の荷物を最小限の箱数にまとめました。`,
  packMean: (bins, lastPct) => `合計 ${bins} 箱で収まります（最後の箱は ${lastPct}% 使用）。`,
  packAct: (bins, first) => [`ちょうど ${bins} 箱を用意してください。`, `番号順に「${first}」など大きい荷物から詰めてください。`],
  healthAreaWhat: (n, d) => `${n} 地域の ${d} 日間の変化と回復をシミュレーションしました。`,
  healthAreaMean: (act, rec, alerts) => `期間末には ${act} 件が継続、${rec} 件が回復見込みで、${alerts} 地域に注意が必要です。`,
  healthAreaAct: (alerts, top) => alerts > 0 ? [`「${top}」ほか ${alerts} 地域への対策を優先してください。`, '日々の数値が下がるまで監視を続けましょう。'] : ['全地域安定しています。通常観察で十分です。'],
  netWhat: (n) => `${n} 個の要素同士のつながりを調べて影響力を測りました。`,
  netMean: (top, pct, conn) => `「${top}」が中心（影響度 ${pct}%）で、連鎖しやすい ${conn} 箇所の結びつきがあります。`,
  netAct: (top) => [`まず「${top}」の安定を最優先で守ってください。`, 'つながりの強い拠点には予備ルートを用意しましょう。'],
  choiceWhat: (n, d) => `${n} 項目のうち ${d} 日間で今すぐ動かすものと待つものを判定しました。`,
  choiceMean: (act, wait) => `${act} 項目を今すぐ実行し、${wait} 項目は待機するのが得策です。`,
  choiceAct: (first, wait, d) => [`「${first}」から順に着手してください。`, wait > 0 ? `待機分の ${wait} 項目は ${d} 日後に見直しましょう。` : 'すべて今すぐ進められます。'],
  filterWhat: (n, d) => `${d} 日視点で ${n} 件をふるいにかけ、有望な候補を残しました。`,
  filterMean: (hits, n, th) => `${n} 件中 ${hits} 件が品質基準 ${th}% を満たしています。`,
  filterAct: (top, hits, n) => [`「${top}」をはじめ合格した ${hits} 件に集中してください。`, hits < n ? `基準未満の ${n - hits} 件は投資前に見直すか除外しましょう。` : '全件合格のため計画通り進めてください。'],
  allocWhat: (n, d, style) => `${style}に合わせて、今後 ${d} 日間で 100% の資源を ${n} 項目へどう分けるか計算しました。`,
  allocMean: (top, topPct, expPct, swingPct, style) => `${style}により最大割合（${topPct}%）は「${top}」になります。期間内の平均見込みは +${expPct}%、通常の振れ幅は ±${swingPct}% 程度です。`,
  allocAct: (top, topPct, second, d, isPrudente) => {
    const acts = [`最も比率の高い ${topPct}% を「${top}」に充ててください。`];
    if (second) acts.push(`一つに偏らないよう「${second}」などにも分散してください。`);
    acts.push(isPrudente ? `${d} 日後に再確認しましょう。慎重配分が急変を抑えます。` : `${d} 日間の折り返しで上位項目の進捗を確認してください。`);
    return acts;
  },
};

const KO: ClassicalHumanLocalePack = {
  sectionTitle: '쉬운 말 설명 및 실천 가이드',
  sectionSubtitle: '전문 용어나 약어 없이 데이터에서 얻은 결과를 일상 언어로 풀어드립니다',
  whatAnalyzedLabel: '무엇을 분석했나요',
  meaningLabel: '이 결과가 나에게 의미하는 점',
  actionsLabel: '지금 바로 할 수 있는 실천 행동',
  cautiousStyle: '안정과 안전 중심 성향',
  growthStyle: '성과와 성장 중심 성향',
  cfdWhat: (n, d) => `표에 있는 ${n}개 지점이 ${d}일 동안 어떻게 가열되는지 살펴보았습니다.`,
  cfdMean: (avg, hot) => hot > 0 ? `기간 종료 시 평균 온도는 ${avg} K이며, ${hot}개 지점이 안전 기준을 넘습니다.` : `평균 온도가 ${avg} K 수준으로 유지되며 모두 안전 범위 안에 있습니다.`,
  cfdAct: (hot, _d, top) => hot > 0 ? [`작업량을 늘리기 전에 "${top}" 외 온도가 높은 ${hot}곳을 먼저 점검하세요.`, '더운 구간에 냉각 시간이나 환기를 추가하세요.', '조정 후 다시 확인해 온도가 내려갔는지 검증하세요.'] : ['현재 설정은 과열 위험 없이 안전합니다.', `최대 부하 시 "${top}"을 주 기준점으로 살피세요.`],
  optWhat: (n, d) => `향후 ${d}일 동안 ${n}개 항목의 상승 기회와 하락 방어 비용을 비교했습니다.`,
  optMean: (up, prot) => `평균적으로 상승 여력은 ${up}, 하락 대비 비용은 ${prot}입니다.`,
  optAct: (top, d) => [`기회와 방어 균형이 가장 좋은 "${top}"을 우선하세요.`, `${d}일 전체를 덮는 안전 한도를 미리 정해 두세요.`, '가격이 크게 변하면 중간 시점에 비중을 재조정하세요.'],
  trendWhat: (n, d) => `파일의 ${n}개 흐름이 앞으로 ${d}일간 어떻게 움직일지 추적했습니다.`,
  trendMean: (pos, neg, tot) => `${tot}개 중 ${pos}개는 안정 또는 상승세이고 ${neg}개는 둔화 신호를 보입니다.`,
  trendAct: (neg, focus) => neg > 0 ? [`"${focus}"부터 시작해 둔화된 ${neg}개 항목의 비용이나 비중을 점검하세요.`, '흐름이 좋은 항목에 자원을 집중하세요.', '몇 주 뒤 최신 수치로 다시 확인하세요.'] : ['모든 항목이 양호합니다. 계획대로 진행하세요.', `"${focus}"을 핵심 동력으로 삼으세요.`],
  matchWhat: (buys, sells) => `데이터의 구매 요청 ${buys}건과 판매 제안 ${sells}건을 맞대어 보았습니다.`,
  matchMean: (m, qty) => qty > 0 ? `총 ${qty}단위 규모의 즉시 성사 가능한 짝 ${m}건을 찾았습니다.` : '현재 가격에서는 서로 맞는 거래가 없습니다.',
  matchAct: (qty) => qty > 0 ? ['성사된 짝부터 먼저 확정 처리하세요.', '남은 요청은 가격을 조금 조정해 성사를 노려보세요.'] : ['구매가와 판매가 간격을 조금 좁혀 보세요.', '수정 후 최신 데이터를 다시 올리세요.'],
  histTestWhat: (n, d) => `${n}개 항목에 각각 1,000씩 넣고 ${d}일간 굴렸을 때의 결과를 시험했습니다.`,
  histTestMean: (best, bestVal, avgVal) => `평균 최종 금액은 ${avgVal}이며, 최고 성과는 "${best}"(${bestVal})였습니다.`,
  histTestAct: (best, att) => [`"${best}"을 향후 의사결정의 대표 기준으로 삼으세요.`, att > 0 ? `1,000 미만으로 끝난 ${att}개 항목은 비중을 줄이거나 규칙을 손보세요.` : '모든 항목이 원금을 지켰으므로 이 기준을 유지하세요.'],
  travelWhat: (legs) => `${legs}개 이동 구간의 예상 시간과 거리를 계산했습니다.`,
  travelMean: (min, slow) => slow > 0 ? `전체 이동은 약 ${min}분 걸리며 ${slow}개 구간이 1시간을 넘어 지연될 수 있습니다.` : `전체 약 ${min}분이며 모든 구간이 1시간 이내로 원활합니다.`,
  travelAct: (slow, first) => slow > 0 ? [`긴 ${slow}개 구간에는 여유 시간을 더 두세요.`, `"${first}"에서 출발하며 휴식 지점을 정하세요.`] : [`"${first}"부터 순서대로 출발하세요.`, '시간이 고르게 분포되어 우회가 필요 없습니다.'],
  queueWhat: (n) => `작업이 ${n}개 단계를 모두 거치는 데 걸리는 대기 시간을 측정했습니다.`,
  queueMean: (tot, avg, slow) => slow > 0 ? `총 소요 시간은 ${tot}(평균 ${avg})이며 ${slow}개 단계가 흐름을 늦춥니다.` : `총 소요 시간은 ${tot}(평균 ${avg})이며 막히는 구간이 없습니다.`,
  queueAct: (slow, slowItem) => slow > 0 ? [`"${slowItem}"에 인력이나 지원을 보강해 줄을 줄이세요.`, '느린 단계의 전달 절차를 간소화하세요.'] : ['흐름이 매끄럽습니다. 현재 방식을 유지하세요.', `물량이 늘면 "${slowItem}"을 살펴보세요.`],
  vibWhat: (n) => `${n}개 센서나 설비의 진동과 피로도를 점검했습니다.`,
  vibMean: (alerts, n) => alerts > 0 ? `${n}대 중 ${alerts}대에서 평소보다 큰 흔들림이 감지되어 점검이 필요합니다.` : `${n}대 모두 이상 진동 없이 안정적입니다.`,
  vibAct: (alerts, item) => alerts > 0 ? [`"${item}" 외 표시된 설비를 빠르게 점검하세요.`, '점검 전까지는 최대 출력 운전을 피하세요.'] : ['긴급 정지는 필요 없으며 정기 점검만 유지하세요.'],
  orderWhat: (n) => `기다림을 줄이려고 ${n}개 작업을 빠른 순으로 정렬했습니다.`,
  orderMean: (first, hours) => `"${first}"부터 시작하면 전체가 ${hours}시간 안에 마쳐집니다.`,
  orderAct: (first, hours) => [`지금 바로 "${first}"부터 시작해 대기열을 빠르게 비우세요.`, `전체 완료 예상 시간을 ${hours}시간으로 공유하세요.`, '표 위에서 아래 순서대로 처리하세요.'],
  cutWhat: (n) => `5미터 표준 자재에서 ${n}개 부품을 자투리 없이 자르는 법을 계산했습니다.`,
  cutMean: (bars, waste) => `총 ${bars}개 자재만 있으면 되며 자투리는 ${waste} cm로 줄어듭니다.`,
  cutAct: (bars) => [`작업 전 자재를 최소 ${bars}개 준비하세요.`, '표의 묶음대로 절단해 낭비를 막으세요.', '남는 긴 자투리는 작은 작업에 재사용하세요.'],
  lineWhat: (n) => `${n}개 작업대의 소요 시간을 비교해 병목 지점을 찾았습니다.`,
  lineMean: (bn, mean) => `작업대 평균은 ${mean}분이지만 "${bn}"이 전체 속도를 늦추고 있습니다.`,
  lineAct: (bn) => [`"${bn}"을 먼저 개선하면 전체 라인이 빨라집니다.`, '일부 작은 작업을 빠른 옆 작업대로 옮겨 보세요.'],
  maintWhat: (n) => `${n}개 설비를 점검이 시급한 순서대로 나열했습니다.`,
  maintMean: (urg, top, pct) => urg > 0 ? `긴급 점검 ${urg}건이 필요하며 최우선은 "${top}"(위험도 ${pct}%)입니다.` : `위급한 설비는 없습니다(최고 "${top}" ${pct}%).`,
  maintAct: (urg, top) => urg > 0 ? [`일상 업무보다 먼저 "${top}"을 점검하세요.`, `이번 주 안에 긴급 ${urg}건 점검을 예약하세요.`, '나머지는 기존 정기 일정을 따르세요.'] : [`다음 정기 점검 시 "${top}"을 가장 먼저 확인하세요.`, '당장 긴급 수리는 필요 없습니다.'],
  routeWhat: (n) => `${n}개 지점을 모두 들르는 가장 짧은 순서를 찾았습니다.`,
  routeMean: (dist, start) => `"${start}"에서 출발하면 총 이동 거리가 ${dist}로 줄어듭니다.`,
  routeAct: (start, preview) => [`"${start}"에서 출발해 다음 순서대로 이동하세요: ${preview}.`, '중간 지점 순서를 바꾸지 마세요.'],
  powerWhat: (n, d) => `${n}개 발전원 중 ${d}일 수요를 가장 저렴하게 채우는 조합을 골랐습니다.`,
  powerMean: (prod, dem) => `선택된 전원이 수요 ${dem}에 맞춰 ${prod} 단위를 공급합니다.`,
  powerAct: (act, sb) => [`표에 표시된 ${act}개 주 전원을 가동하세요.`, sb > 0 ? `나머지 ${sb}개는 피크 대비용으로 대기시키세요.` : '기간 중 모든 전원이 필요합니다.'],
  windWhat: (n, d) => `${n}기 터빈 간 거리와 ${d}일간 예상 발전량을 계산했습니다.`,
  windMean: (dist, warn, mwh) => warn ? `평균 간격 ${dist} m(일부 근접 간섭 우려), 예상 발전량 ${mwh}.` : `간격이 적당하며(${dist} m) 약 ${mwh} 단위를 생산합니다.`,
  windAct: (warn, mwh) => warn ? ['표시된 터빈 사이 간격을 조금 넓히세요.', `조정 전까지는 ${mwh}을 보수적 목표로 잡으세요.`] : [`현재 배치를 유지하세요(${mwh} 균형 양호).`],
  chargeWhat: (n, d) => `${d}일 동안 ${n}대 차량의 충전 순서를 정리했습니다.`,
  chargeMean: (first, hours) => `"${first}"을 먼저 연결하세요. 전체 1회전에 ${hours}시간 걸립니다.`,
  chargeAct: (first, hours) => [`"${first}"부터 즉시 충전을 시작하세요.`, `나머지는 ${hours}시간 창에 나누어 연결하세요.`],
  hydroWhat: (n, d) => `${n}개 저수지가 ${d}일간 만들 에너지를 추정했습니다.`,
  hydroMean: (tot, top) => `총 ${tot} 단위가 예상되며 "${top}"의 비중이 가장 큽니다.`,
  hydroAct: (top, d) => [`앞으로 ${d}일간 피크 시간대에 "${top}"을 주로 활용하세요.`, '수요가 적은 시간에 작은 저수지를 채우세요.'],
  battWhat: (n, d) => `${d}일 사용 후 ${n}개 배터리의 남은 수명을 살펴보았습니다.`,
  battMean: (avg, worn) => worn > 0 ? `평균 건강도는 ${avg}%이며 ${worn}개가 92% 아래로 빨리 닳습니다.` : `평균 건강도 ${avg}%로 모두 양호합니다.`,
  battAct: (worn, wornName) => worn > 0 ? [`"${wornName}" 등 ${worn}개 배터리의 무리한 사용을 줄이세요.`, '새 배터리를 힘든 작업에 교대 배치하세요.'] : ['현재 충전과 사용 패턴을 유지하세요.'],
  packWhat: (n, d) => `${d}일 동안 ${n}개 화물을 최소 상자 수에 담았습니다.`,
  packMean: (bins, lastPct) => `총 ${bins}개 상자면 충분합니다(마지막 상자 ${lastPct}% 채움).`,
  packAct: (bins, first) => [`상자 ${bins}개를 정확히 준비하세요.`, `"${first}" 등 큰 물건부터 번호 순으로 적재하세요.`],
  healthAreaWhat: (n, d) => `${n}개 지역의 ${d}일간 변화와 회복 추이를 모의했습니다.`,
  healthAreaMean: (act, rec, alerts) => `기간 말 활성 약 ${act}건, 회복 ${rec}건이며 ${alerts}개 지역에 관심이 필요합니다.`,
  healthAreaAct: (alerts, top) => alerts > 0 ? [`"${top}" 등 ${alerts}개 주의 지역에 지원을 집중하세요.`, '수치가 안정될 때까지 매일 확인하세요.'] : ['전체 지역이 안정적이므로 일상 관찰을 유지하세요.'],
  netWhat: (n) => `${n}개 항목이 서로 어떻게 연결되어 있는지 살펴보았습니다.`,
  netMean: (top, pct, conn) => `"${top}"이 중심 역할(${pct}% 영향)을 하며 연쇄 영향이 가능한 연결 ${conn}개가 있습니다.`,
  netAct: (top) => [`"${top}"을 최우선으로 보호하고 살피세요.`, '연결이 많은 거점에는 예비 경로를 두세요.'],
  choiceWhat: (n, d) => `${n}개 항목 중 ${d}일 동안 바로 실행할 것과 기다릴 것을 구분했습니다.`,
  choiceMean: (act, wait) => `${act}개는 즉시 실행하고 ${wait}개는 잠시 기다리는 편이 좋습니다.`,
  choiceAct: (first, wait, d) => [`"${first}"부터 바로 시작하세요.`, wait > 0 ? `대기 항목 ${wait}개는 ${d}일 뒤에 다시 확인하세요.` : '모든 항목을 바로 실행할 수 있습니다.'],
  filterWhat: (n, d) => `${d}일 기준으로 ${n}개 항목을 걸러내 유망한 것과 약한 것을 나누었습니다.`,
  filterMean: (hits, n, th) => `${n}개 중 ${hits}개가 ${th}% 기준을 통과했습니다.`,
  filterAct: (top, hits, n) => [`"${top}"을 비롯해 통과한 ${hits}개에 집중하세요.`, hits < n ? `기준 미달 ${n - hits}개는 예산을 쓰기 전에 보완하거나 제외하세요.` : '모두 통과했으니 전체 계획을 진행하세요.'],
  allocWhat: (n, d, style) => `선택하신 ${style}에 맞추어 향후 ${d}일간 100% 자원을 ${n}개 항목에 어떻게 나눌지 계산했습니다.`,
  allocMean: (top, topPct, expPct, swingPct, style) => `${style} 기준에서 가장 큰 비중(${topPct}%)은 "${top}"에 배정됩니다. 기간 평균 변화는 약 +${expPct}%, 일상적 변동 폭은 ±${swingPct}% 수준입니다.`,
  allocAct: (top, topPct, second, d, isPrudente) => {
    const acts = [`가장 큰 몫(${topPct}%)을 "${top}"에 배정하세요.`];
    if (second) acts.push(`한 곳에 쏠리지 않도록 "${second}" 등 다른 항목에도 분산하세요.`);
    acts.push(isPrudente ? `${d}일 뒤 다시 점검하세요. 신중한 배분이 갑작스러운 충격을 줄여 줍니다.` : `${d}일의 중간 시점에 주요 항목이 예상대로 가는지 확인하세요.`);
    return acts;
  },
};

const RU: ClassicalHumanLocalePack = {
  sectionTitle: 'Объяснение простыми словами и практические шаги',
  sectionSubtitle: 'Повседневная расшифровка полученных результатов без сложных терминов и аббревиатур',
  whatAnalyzedLabel: 'Что мы проанализировали',
  meaningLabel: 'Что этот результат значит для вас',
  actionsLabel: 'Что лучше сделать прямо сейчас',
  cautiousStyle: 'осторожный стиль с упором на защиту',
  growthStyle: 'активный стиль с упором на результат',
  cfdWhat: (n, d) => `Мы проследили, как меняется температура в ${n} точках из ваших таблиц за ${d} дней.`,
  cfdMean: (avg, hot) => hot > 0 ? `К концу срока средняя температура достигает ${avg} К, и ${hot} точек выходят за комфортный предел.` : `К концу срока средняя температура держится около ${avg} К, все точки в безопасной зоне.`,
  cfdAct: (hot, _d, top) => hot > 0 ? [`Проверьте «${top}» и ещё ${hot} самых горячих точек до повышения нагрузки.`, 'Добавьте охлаждение или паузы на перегревающихся участках.', 'Повторите проверку после настройки.'] : ['Текущие настройки безопасны, риска перегрева нет.', `Ориентируйтесь на «${top}» при пиковой нагрузке.`],
  optWhat: (n, d) => `Мы сравнили ${n} позиций по запасу роста и стоимости защиты от падения на ${d} дней.`,
  optMean: (up, prot) => `В среднем потенциал роста оценивается в ${up}, а защита от снижения — в ${prot}.`,
  optAct: (top, d) => [`Сделайте ставку на «${top}» с лучшим балансом дохода и защиты.`, `Заранее задайте допустимую границу просадки на все ${d} дней.`, 'Пересмотрите доли в середине срока при резкой смене цен.'],
  trendWhat: (n, d) => `Мы отследили направление ${n} рядов данных на ближайшие ${d} дней.`,
  trendMean: (pos, neg, tot) => `Из ${tot} позиций ${pos} идут ровно или вверх, а ${neg} замедляются.`,
  trendAct: (neg, focus) => neg > 0 ? [`Проверьте ${neg} замедляющихся позиций, начиная с «${focus}», чтобы снизить риски или траты.`, 'Сосредоточьте ресурсы на устойчивых позициях.', 'Обновите таблицы через пару недель.'] : ['Все позиции выглядят уверенно: продолжайте по плану.', `Опирайтесь на «${focus}» как на главный локомотив.`],
  matchWhat: (buys, sells) => `Мы сверили ${buys} заявок на покупку с ${sells} предложениями о продаже.`,
  matchMean: (m, qty) => qty > 0 ? `Найдено ${m} прямых совпадений на общий объём ${qty} единиц.` : 'По текущим ценам заявки пока не пересекаются.',
  matchAct: (qty) => qty > 0 ? ['Сначала закройте уже совпавшие сделки из таблицы.', 'Слегка подправьте цены остальных заявок.'] : ['Сблизьте цены спроса и предложения.', 'Загрузите обновлённую таблицу.'],
  histTestWhat: (n, d) => `Мы проверили, во что превратилась бы стартовая сумма 1 000 по каждой из ${n} позиций за ${d} дней.`,
  histTestMean: (best, bestVal, avgVal) => `Средний итог составил ${avgVal}, а лидером стала «${best}» (${bestVal}).`,
  histTestAct: (best, att) => [`Возьмите «${best}» за главный ориентир.`, att > 0 ? `Сократите долю или правила по ${att} позициям ниже 1 000.` : 'Все позиции сохранили стартовый уровень.'],
  travelWhat: (legs) => `Мы подсчитали время и расстояние по всем ${legs} участкам маршрута.`,
  travelMean: (min, slow) => slow > 0 ? `Весь путь займёт около ${min} мин, но ${slow} участка длиннее часа могут вызывать задержки.` : `Весь путь займёт около ${min} мин, каждый участок проходится быстрее часа.`,
  travelAct: (slow, first) => slow > 0 ? [`Заложите запас времени на ${slow} самых длинных участка.`, `Начните с «${first}» и запланируйте остановки.`] : [`Отправляйтесь по порядку, начиная с «${first}».`, 'Маршрут сбалансирован, объезды не нужны.'],
  queueWhat: (n) => `Мы измерили, сколько времени уходит на прохождение всех ${n} этапов.`,
  queueMean: (tot, avg, slow) => slow > 0 ? `Общее время — ${tot} ед. (среднее ${avg}); ${slow} этапа тормозят поток.` : `Общее время — ${tot} ед. (среднее ${avg}), пробок нет.`,
  queueAct: (slow, slowItem) => slow > 0 ? [`Усильте участок «${slowItem}», чтобы разгрузить очередь.`, 'Упростите передачу дел на медленных этапах.'] : ['Поток идёт ровно — сохраняйте текущий порядок.', `При росте объёма следите за «${slowItem}».`],
  vibWhat: (n) => `Мы проверили уровень вибрации и нагрузки на ${n} датчиках или машинах.`,
  vibMean: (alerts, n) => alerts > 0 ? `Из ${n} устройств ${alerts} вибрируют сильнее нормы и требуют осмотра.` : `Все ${n} устройств работают спокойно и ровно.`,
  vibAct: (alerts, item) => alerts > 0 ? [`Запланируйте проверку «${item}» и остальных отмеченных машин.`, 'Не нагружайте их на максимум до осмотра.'] : ['Срочная остановка не нужна — продолжайте плановый уход.'],
  orderWhat: (n) => `Мы отсортировали ${n} задач от быстрых к долгим, чтобы сократить общее ожидание.`,
  orderMean: (first, hours) => `Если начать с «${first}», всё завершится за ${hours} часов с минимумом простоев.`,
  orderAct: (first, hours) => [`Запустите «${first}» прямо сейчас.`, `Ориентируйте команду на общий срок около ${hours} часов.`, 'Двигайтесь строго по списку сверху вниз.'],
  cutWhat: (n) => `Мы рассчитали, как нарезать ${n} деталей из 5-метровых заготовок с минимумом обрезков.`,
  cutMean: (bars, waste) => `Потребуется ${bars} целых заготовок, а общий остаток составит всего ${waste} см.`,
  cutAct: (bars) => [`Подготовьте минимум ${bars} заготовок заранее.`, 'Режьте по группам из таблицы.', 'Крупные обрезки отложите для мелких деталей.'],
  lineWhat: (n) => `Мы сравнили время работы на ${n} постах, чтобы найти узкое место.`,
  lineMean: (bn, mean) => `Среднее время на посту — ${mean} мин, но «${bn}» задерживает всю линию.`,
  lineAct: (bn) => [`Ускорьте сначала «${bn}» — это подтянет всю линию.`, 'Перенесите часть мелких операций на соседний быстрый пост.'],
  maintWhat: (n) => `Мы выстроили ${n} объектов по срочности обслуживания.`,
  maintMean: (urg, top, pct) => urg > 0 ? `${urg} объектов требуют скорого внимания; главный приоритет — «${top}» (риск ${pct}%).` : `Критических поломок нет (максимум у «${top}» — ${pct}%).`,
  maintAct: (urg, top) => urg > 0 ? [`Обслужите «${top}» в первую очередь.`, `Назначьте на этой неделе осмотр всех ${urg} срочных объектов.`, 'Остальные оставьте в обычном графике.'] : [`Поставьте «${top}» первым на ближайшее плановое ТО.`, 'Аварийный ремонт не требуется.'],
  routeWhat: (n) => `Мы нашли самый короткий порядок объезда всех ${n} точек.`,
  routeMean: (dist, start) => `При старте из «${start}» общая дистанция снижается до ${dist}.`,
  routeAct: (start, preview) => [`Начинайте в «${start}» и двигайтесь по цепочке: ${preview}.`, 'Не меняйте порядок средних остановок.'],
  powerWhat: (n, d) => `Мы выбрали самые выгодные из ${n} источников энергии на ${d} дней.`,
  powerMean: (prod, dem) => `Выбранные источники покрывают ${prod} единиц при спросе ${dem}.`,
  powerAct: (act, sb) => [`Держите в работе ${act} активных источников из списка.`, sb > 0 ? `Остальные ${sb} оставьте в резерве на случай пиков.` : 'Для покрытия спроса нужны все источники.'],
  windWhat: (n, d) => `Мы проверили расстояния между ${n} турбинами и выработку за ${d} дней.`,
  windMean: (dist, warn, mwh) => warn ? `Среднее расстояние ${dist} м (часть установок близковато), прогноз выработки — ${mwh}.` : `Хорошее размещение (${dist} м в среднем) с выработкой около ${mwh}.`,
  windAct: (warn, mwh) => warn ? ['Немного раздвиньте отмеченные турбины.', `Пока используйте ${mwh} как осторожный ориентир.`] : [`Сохраняйте текущую схему — отдача ${mwh} сбалансирована.`],
  chargeWhat: (n, d) => `Мы составили порядок зарядки для ${n} машин на ${d} дней.`,
  chargeMean: (first, hours) => `Первой подключайте «${first}»; полный цикл займёт ${hours} часов.`,
  chargeAct: (first, hours) => [`Поставьте «${first}» на зарядку сразу.`, `Распределите остальные внутри окна ${hours} часов.`],
  hydroWhat: (n, d) => `Мы оценили выработку ${n} водохранилищ за ${d} дней.`,
  hydroMean: (tot, top) => `Общая выработка около ${tot} единиц, главный вклад даёт «${top}».`,
  hydroAct: (top, d) => [`Задействуйте «${top}» в часы пик ближайшие ${d} дней.`, 'Пополняйте малые бассейны в спокойные часы.'],
  battWhat: (n, d) => `Мы оценили износ ${n} батарей за ${d} дней работы.`,
  battMean: (avg, worn) => worn > 0 ? `Средний ресурс снизится до ${avg}%, а ${worn} батарей опустятся ниже 92%.` : `Средний ресурс держится на уровне ${avg}% без лишнего износа.`,
  battAct: (worn, wornName) => worn > 0 ? [`Снизьте нагрузку на «${wornName}» и ещё ${worn} изношенных батарей.`, 'Чередуйте более свежие батареи в тяжёлых сменах.'] : ['Продолжайте текущий режим заряда и ротации.'],
  packWhat: (n, d) => `Мы разложили ${n} грузов в минимальное число контейнеров за ${d} дней.`,
  packMean: (bins, lastPct) => `Достаточно ${bins} контейнеров (последний заполнен на ${lastPct}%).`,
  packAct: (bins, first) => [`Подготовьте ровно ${bins} контейнеров.`, `Сначала уложите «${first}» и самые крупные грузы.`],
  healthAreaWhat: (n, d) => `Мы смоделировали изменения по ${n} районам за ${d} дней.`,
  healthAreaMean: (act, rec, alerts) => `К концу срока остаётся около ${act} активных случаев и ${rec} выздоровлений; ${alerts} района требуют внимания.`,
  healthAreaAct: (alerts, top) => alerts > 0 ? [`Усильте меры в «${top}» и ещё ${alerts} отмеченных районах.`, 'Следите за ежедневной динамикой.'] : ['Ситуация ровная — достаточно обычного наблюдения.'],
  netWhat: (n) => `Мы изучили связи между ${n} элементами, чтобы найти главные узлы влияния.`,
  netMean: (top, pct, conn) => `«${top}» — главный центр сети (влияние ${pct}%), и есть ${conn} чувствительных связей.`,
  netAct: (top) => [`Защитите и контролируйте «${top}» в первую очередь.`, 'Подготовьте запасной план для самых связанных узлов.'],
  choiceWhat: (n, d) => `Мы оценили, какие из ${n} действий запускать сразу, а какие отложить на ${d} дней.`,
  choiceMean: (act, wait) => `Стоит сразу активировать ${act} позиций и придержать ${wait}.`,
  choiceAct: (first, wait, d) => [`Начните сразу с «${first}».`, wait > 0 ? `Вернитесь к ${wait} отложенным позициям через ${d} дней.` : 'Все позиции готовы к немедленному запуску.'],
  filterWhat: (n, d) => `Мы отсеяли ${n} вариантов за ${d} дней, отделив сильные от слабых.`,
  filterMean: (hits, n, th) => `${hits} из ${n} вариантов прошли планку качества в ${th}%.`,
  filterAct: (top, hits, n) => [`Сосредоточьтесь на ${hits} лучших, начиная с «${top}».`, hits < n ? `Исключите или доработайте ${n - hits} слабых вариантов до вложений.` : 'Все прошли отбор — запускайте полный план.'],
  allocWhat: (n, d, style) => `Мы рассчитали, как разделить 100% ваших ресурсов между ${n} позициями на ${d} дней под ваш ${style}.`,
  allocMean: (top, topPct, expPct, swingPct, style) => `При выборе (${style}) главная доля (${topPct}%) идёт в «${top}». Ожидаемый средний результат около +${expPct}% при обычных колебаниях порядка ±${swingPct}%.`,
  allocAct: (top, topPct, second, d, isPrudente) => {
    const acts = [`Направьте основную часть (${topPct}%) в «${top}».`];
    if (second) acts.push(`Распределите остальное в «${second}» и соседние пункты, чтобы не зависеть от одного варианта.`);
    acts.push(isPrudente ? `Пересмотрите распределение через ${d} дней: спокойная структура сгладит резкие скачки.` : `Проверьте прогресс в середине срока (${d} дней).`);
    return acts;
  },
};

const UK: ClassicalHumanLocalePack = {
  sectionTitle: 'Пояснення простими словами та практичні кроки',
  sectionSubtitle: 'Зрозуміле розшифрування отриманих результатів без складних термінів і абревіатур',
  whatAnalyzedLabel: 'Що ми проаналізували',
  meaningLabel: 'Що цей результат означає для вас',
  actionsLabel: 'Що варто зробити просто зараз',
  cautiousStyle: 'обережний підхід із акцентом на захист',
  growthStyle: 'активний підхід із акцентом на результат',
  cfdWhat: (n, d) => `Ми простежили, як змінюється температура в ${n} точках із ваших таблиць за ${d} днів.`,
  cfdMean: (avg, hot) => hot > 0 ? `Наприкінці періоду середня температура сягає ${avg} К, і ${hot} точок виходять за комфортну межу.` : `Середня температура тримається біля ${avg} К, усі точки у безпечній зоні.`,
  cfdAct: (hot, _d, top) => hot > 0 ? [`Перевірте «${top}» та ще ${hot} найгарячіших точок перед підвищенням навантаження.`, 'Додайте охолодження або паузи на ділянках нагріву.', 'Повторіть перевірку після налаштування.'] : ['Поточні налаштування безпечні без ризику перегріву.', `Орієнтуйтеся на «${top}» при пікових навантаженнях.`],
  optWhat: (n, d) => `Ми порівняли ${n} позицій за запасом зростання та вартістю захисту на ${d} днів.`,
  optMean: (up, prot) => `У середньому потенціал зростання становить ${up}, а захист від зниження — ${prot}.`,
  optAct: (top, d) => [`Зробіть ставку на «${top}» із найкращим балансом.`, `Заздалегідь визначте межу ризику на всі ${d} днів.`, 'Перегляньте частки в середині терміну за різких змін.'],
  trendWhat: (n, d) => `Ми відстежили напрямок ${n} рядів даних на найближчі ${d} днів.`,
  trendMean: (pos, neg, tot) => `Із ${tot} позицій ${pos} рухаються рівно або вгору, а ${neg} сповільнюються.`,
  trendAct: (neg, focus) => neg > 0 ? [`Перевірте ${neg} позицій, що слабшають, починаючи з «${focus}».`, 'Зосередьте ресурси на стійких напрямках.', 'Оновіть дані за кілька тижнів.'] : ['Усі позиції впевнені: рухайтеся за планом.', `Спирайтеся на «${focus}» як на головний рушій.`],
  matchWhat: (buys, sells) => `Ми зіставили ${buys} запитів на купівлю та ${sells} пропозицій продажу.`,
  matchMean: (m, qty) => qty > 0 ? `Знайдено ${m} прямих збігів на загальний обсяг ${qty} одиниць.` : 'За поточними цінами пропозиції ще не перетинаються.',
  matchAct: (qty) => qty > 0 ? ['Спочатку закрийте вже сумісні угоди з таблиці.', 'Трохи скоригуйте ціни решти запитів.'] : ['Зблизьте ціни попиту та пропозиції.', 'Повторно завантажте оновлені дані.'],
  histTestWhat: (n, d) => `Ми перевірили, що сталося б із сумою 1 000 по кожній із ${n} позицій за ${d} днів.`,
  histTestMean: (best, bestVal, avgVal) => `Середній підсумок склав ${avgVal}, а лідером стала «${best}» (${bestVal}).`,
  histTestAct: (best, att) => [`Візьміть «${best}» за головний орієнтир.`, att > 0 ? `Зменште частку по ${att} позиціях нижче 1 000.` : 'Усі позиції зберегли стартовий рівень.'],
  travelWhat: (legs) => `Ми підрахували час і відстань на всіх ${legs} ділянках маршруту.`,
  travelMean: (min, slow) => slow > 0 ? `Увесь шлях займе близько ${min} хв, але ${slow} ділянок довші за годину.` : `Увесь шлях займе близько ${min} хв без затримок.`,
  travelAct: (slow, first) => slow > 0 ? [`Закладіть запас часу на ${slow} найдовших ділянок.`, `Починайте з «${first}» і плануйте зупинки.`] : [`Вирушайте за порядком від «${first}».`, 'Маршрут збалансований без об’їздів.'],
  queueWhat: (n) => `Ми виміряли час проходження через усі ${n} етапів.`,
  queueMean: (tot, avg, slow) => slow > 0 ? `Загальний час — ${tot} од. (середнє ${avg}); ${slow} етапи сповільнюють потік.` : `Загальний час — ${tot} од. (середнє ${avg}), заторів немає.`,
  queueAct: (slow, slowItem) => slow > 0 ? [`Підсильте «${slowItem}», щоб розвантажити чергу.`, 'Спростіть передачу справ на повільних етапах.'] : ['Потік рівний — зберігайте поточний порядок.', `За зростання обсягів стежте за «${slowItem}».`],
  vibWhat: (n) => `Ми перевірили вібрацію та навантаження на ${n} датчиках або машинах.`,
  vibMean: (alerts, n) => alerts > 0 ? `Із ${n} пристроїв ${alerts} вібрують сильніше за норму й потребують огляду.` : `Усі ${n} пристроїв працюють спокійно й рівно.`,
  vibAct: (alerts, item) => alerts > 0 ? [`Заплануйте огляд «${item}» та інших позначених машин.`, 'Не навантажуйте їх на максимум до перевірки.'] : ['Термінова зупинка не потрібна — тривайте у плановому режимі.'],
  orderWhat: (n) => `Ми впорядкували ${n} завдань від швидких до довгих, щоб скоротити очікування.`,
  orderMean: (first, hours) => `Якщо почати з «${first}», усе завершиться за ${hours} годин.`,
  orderAct: (first, hours) => [`Запустіть «${first}» просто зараз.`, `Орієнтуйте команду на термін близько ${hours} годин.`, 'Рухайтеся за списком згори вниз.'],
  cutWhat: (n) => `Ми розрахували розкрій ${n} деталей із 5-метрових заготовок із мінімумом відходів.`,
  cutMean: (bars, waste) => `Знадобиться ${bars} цілих заготовок, а загальний залишок становитиме лише ${waste} см.`,
  cutAct: (bars) => [`Підготуйте щонайменше ${bars} заготовок заздалегідь.`, 'Ріжте групами за таблицею.', 'Великі обрізки відкладіть для дрібних деталей.'],
  lineWhat: (n) => `Ми порівняли час роботи на ${n} постах, щоб знайти вузьке місце.`,
  lineMean: (bn, mean) => `Середній час — ${mean} хв, але «${bn}» затримує всю лінію.`,
  lineAct: (bn) => [`Прискорте спочатку «${bn}» — це підтягне всю лінію.`, 'Перенесіть частину дрібних операцій на сусідній пост.'],
  maintWhat: (n) => `Ми вишикували ${n} об’єктів за терміновістю обслуговування.`,
  maintMean: (urg, top, pct) => urg > 0 ? `${urg} об’єктів потребують швидкої уваги; пріоритет №1 — «${top}» (ризик ${pct}%).` : `Критичних поломок немає (максимум у «${top}» — ${pct}%).`,
  maintAct: (urg, top) => urg > 0 ? [`Обслужіть «${top}» першим.`, `Заплануйте цього тижня огляд усіх ${urg} термінових об’єктів.`, 'Решту залиште у звичайному графіку.'] : [`Поставте «${top}» першим на найближчий плановий огляд.`, 'Аварійний ремонт не потрібен.'],
  routeWhat: (n) => `Ми знайшли найкоротший порядок об’їзду всіх ${n} точок.`,
  routeMean: (dist, start) => `Зі стартом у «${start}» загальна дистанція зменшується до ${dist}.`,
  routeAct: (start, preview) => [`Починайте з «${start}» за ланцюжком: ${preview}.`, 'Не змінюйте порядок проміжних зупинок.'],
  powerWhat: (n, d) => `Ми обрали найдешевші з ${n} джерел енергії на ${d} днів.`,
  powerMean: (prod, dem) => `Обрані джерела покривають ${prod} одиниць при попиті ${dem}.`,
  powerAct: (act, sb) => [`Тримайте в роботі ${act} активних джерел.`, sb > 0 ? `Решту ${sb} залиште в резерві для піків.` : 'Потрібні всі доступні джерела.'],
  windWhat: (n, d) => `Ми перевірили відстані між ${n} турбінами та виробіток за ${d} днів.`,
  windMean: (dist, warn, mwh) => warn ? `Середня відстань ${dist} м (деякі близько), очікуваний виробіток — ${mwh}.` : `Добре розміщення (${dist} м у середньому) з виробітком близько ${mwh}.`,
  windAct: (warn, mwh) => warn ? ['Трохи розсуньте позначені турбіни.', `Поки орієнтуйтеся на ${mwh}.`] : [`Зберігайте поточну схему (${mwh}).`],
  chargeWhat: (n, d) => `Ми склали порядок заряджання для ${n} машин на ${d} днів.`,
  chargeMean: (first, hours) => `Першою підключайте «${first}»; повний цикл триває ${hours} годин.`,
  chargeAct: (first, hours) => [`Поставте «${first}» на зарядку одразу.`, `Розподіліть інші у межах вікна ${hours} годин.`],
  hydroWhat: (n, d) => `Ми оцінили виробіток ${n} водойм за ${d} днів.`,
  hydroMean: (tot, top) => `Загалом близько ${tot} одиниць, головний внесок дає «${top}».`,
  hydroAct: (top, d) => [`Використовуйте «${top}» у пікові години протягом ${d} днів.`, 'Поповнюйте менші басейни в тихі години.'],
  battWhat: (n, d) => `Ми оцінили знос ${n} батарей за ${d} днів роботи.`,
  battMean: (avg, worn) => worn > 0 ? `Середній ресурс знизиться до ${avg}%, а ${worn} батарей впадуть нижче 92%.` : `Середній ресурс ${avg}% без зайвого зносу.`,
  battAct: (worn, wornName) => worn > 0 ? [`Зменште навантаження на «${wornName}» та ще ${worn} зношених батарей.`, 'Чергуйте свіжіші батареї на важких змінах.'] : ['Продовжуйте поточний режим заряду.'],
  packWhat: (n, d) => `Ми розклали ${n} вантажів у мінімум контейнерів за ${d} днів.`,
  packMean: (bins, lastPct) => `Достатньо ${bins} контейнерів (останній заповнений на ${lastPct}%).`,
  packAct: (bins, first) => [`Підготуйте рівно ${bins} контейнерів.`, `Спочатку вкладіть «${first}» та найбільші вантажі.`],
  healthAreaWhat: (n, d) => `Ми змоделювали зміни в ${n} районах за ${d} днів.`,
  healthAreaMean: (act, rec, alerts) => `Наприкінці залишається близько ${act} активних випадків і ${rec} одужань; ${alerts} районів потребують уваги.`,
  healthAreaAct: (alerts, top) => alerts > 0 ? [`Посильте заходи в «${top}» та ${alerts} позначених районах.`, 'Стежте за щоденною динамікою.'] : ['Ситуація рівна — достатньо звичайного нагляду.'],
  netWhat: (n) => `Ми вивчили зв’язки між ${n} елементами, щоб знайти головні вузли.`,
  netMean: (top, pct, conn) => `«${top}» — центр мережі (вплив ${pct}%), є ${conn} чутливих зв’язків.`,
  netAct: (top) => [`Захистіть і контролюйте «${top}» найперше.`, 'Підготуйте запасний план для найбільш пов’язаних вузлів.'],
  choiceWhat: (n, d) => `Ми оцінили, які з ${n} дій запускати зараз, а які відкласти на ${d} днів.`,
  choiceMean: (act, wait) => `Варто одразу активувати ${act} позицій і притримати ${wait}.`,
  choiceAct: (first, wait, d) => [`Почніть одразу з «${first}».`, wait > 0 ? `Перегляньте ${wait} відкладених позицій через ${d} днів.` : 'Усі позиції готові до старту.'],
  filterWhat: (n, d) => `Ми відсіяли ${n} варіантів за ${d} днів, відділивши сильні від слабких.`,
  filterMean: (hits, n, th) => `${hits} із ${n} варіантів пройшли планку у ${th}%.`,
  filterAct: (top, hits, n) => [`Зосередьтеся на ${hits} найкращих від «${top}».`, hits < n ? `Відкиньте або доопрацюйте ${n - hits} слабших варіантів.` : 'Усі пройшли відбір — запускайте повний план.'],
  allocWhat: (n, d, style) => `Ми розрахували, як поділити 100% ресурсів між ${n} позиціями на ${d} днів під ваш ${style}.`,
  allocMean: (top, topPct, expPct, swingPct, style) => `За цього підходу (${style}) головна частка (${topPct}%) йде у «${top}». Очікуваний середній результат близько +${expPct}% зі звичними коливаннями біля ±${swingPct}%.`,
  allocAct: (top, topPct, second, d, isPrudente) => {
    const acts = [`Спрямуйте основну частку (${topPct}%) у «${top}».`];
    if (second) acts.push(`Розподіліть решту між «${second}» та сусідніми позиціями, щоб не залежати від одного варіанта.`);
    acts.push(isPrudente ? `Перегляньте розподіл за ${d} днів: спокійна структура згладить різкі стрибки.` : `Перевірте прогрес у середині терміну (${d} днів).`);
    return acts;
  },
};

const PACKS: Record<ClassicalLang, ClassicalHumanLocalePack> = {
  it: IT,
  en: EN,
  zh: ZH,
  de: DE,
  fr: FR,
  ja: JA,
  es: ES,
  ko: KO,
  ru: RU,
  uk: UK,
};

export function getClassicalHumanPack(lang?: string): ClassicalHumanLocalePack {
  return PACKS[resolveClassicalLang(lang)];
}
