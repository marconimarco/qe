import { parseCsv1Deterministic, parseCsv2MatrixDeterministic, parseHorizonDays } from './codeGenerators';
import { getClassicalLocalePack } from '../lib/classicalExecutionTranslations';
import { getClassicalHumanPack } from '../lib/classicalHumanGuideTranslations';

// Generatore pseudo-casuale deterministico (seed-based)
function seededRandom(seed: string): number {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  h = Math.imul(h ^ (h >>> 15), 2246822507);
  h = Math.imul(h ^ (h >>> 13), 3266489909);
  h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
}

export interface ClassicalRowResult {
  id: string;
  label: string;
  metricLabel: string;
  metricValue: string;
  status: 'optimal' | 'attention' | 'neutral';
}

export interface ClassicalHumanGuide {
  sectionTitle: string;
  sectionSubtitle: string;
  whatAnalyzedLabel: string;
  meaningLabel: string;
  actionsLabel: string;
  whatWasAnalyzed: string;
  whatItMeans: string;
  suggestedActions: string[];
}

export interface ClassicalExecutionResult {
  engineName: string;
  plainExplanation: string;
  kpis: { label: string; value: string }[];
  rows: ClassicalRowResult[];
  totalProcessed: number;
  humanGuide: ClassicalHumanGuide;
}

function normCdf(x: number): number {
  const sign = x < 0 ? -1 : 1;
  const ax = Math.abs(x) / Math.sqrt(2);
  const t = 1.0 / (1.0 + 0.3275911 * ax);
  const a1 = 0.254829592;
  const a2 = -0.284496736;
  const a3 = 1.421413741;
  const a4 = -1.453152027;
  const a5 = 1.061405429;
  const erf = 1.0 - (((((a5 * t + a4) * t + a3) * t + a2) * t + a1) * t) * Math.exp(-ax * ax);
  return 0.5 * (1.0 + sign * erf);
}

function isPrudenteStrategy(strategy: string): boolean {
  const s = (strategy || '').toLowerCase();
  return (
    s.includes('prudent') ||
    s.includes('conservat') ||
    s.includes('vorsicht') ||
    s.includes('rischio') ||
    s.includes('riesgo') ||
    s.includes('tutela') ||
    s.includes('protección') ||
    s.includes('protection') ||
    s.includes('stabilité') ||
    s.includes('稳健') ||
    s.includes('慎重') ||
    s.includes('신중') ||
    s.includes('보수') ||
    s.includes('осторож') ||
    s.includes('консерв') ||
    s.includes('обереж') ||
    s.includes('захист')
  );
}

export function executeClassicalCalculation(params: {
  csv1: string;
  csv2: string;
  modelCode: string;
  strategy: string;
  sectorName: string;
  scenarioName: string;
  periodo?: string;
  language?: string;
}): ClassicalExecutionResult {
  const { csv1, csv2, modelCode, strategy, sectorName, scenarioName, periodo, language = 'it' } = params;
  const codeUpper = (modelCode || '').toUpperCase();
  const isPrudente = isPrudenteStrategy(strategy);
  const loc = getClassicalLocalePack(language);
  const hum = getClassicalHumanPack(language);
  const mkGuide = (whatWasAnalyzed: string, whatItMeans: string, suggestedActions: string[]): ClassicalHumanGuide => ({
    sectionTitle: hum.sectionTitle,
    sectionSubtitle: hum.sectionSubtitle,
    whatAnalyzedLabel: hum.whatAnalyzedLabel,
    meaningLabel: hum.meaningLabel,
    actionsLabel: hum.actionsLabel,
    whatWasAnalyzed,
    whatItMeans,
    suggestedActions,
  });
  const horizon = parseHorizonDays(periodo);
  const horizonDays = horizon.days;
  const T = Math.max(1 / 365, horizon.years);
  const sqrtT = Math.sqrt(T);
  const horizonRatio = horizonDays / 90;

  let risorse: { id: string; nome: string; peso: number }[] = [];
  let matrix: number[][] = [];
  try {
    const parsed = parseCsv1Deterministic(csv1);
    risorse = parsed.risorse;
    matrix = parseCsv2MatrixDeterministic(csv2, parsed.risorse, parsed.mappaQubit);
  } catch {
    risorse = [
      { id: 'risorsa_1', nome: 'Risorsa 1', peso: 0.65 },
      { id: 'risorsa_2', nome: 'Risorsa 2', peso: 0.45 },
      { id: 'risorsa_3', nome: 'Risorsa 3', peso: 0.30 },
    ];
    matrix = [
      [1, 0.2, 0.1],
      [0.2, 1, 0.15],
      [0.1, 0.15, 1],
    ];
  }

  if (risorse.length === 0) {
    risorse = [{ id: 'risorsa_1', nome: 'Risorsa 1', peso: 0.5 }];
    matrix = [[1]];
  }

  const totalProcessed = risorse.length;

  // 1. CFD
  if (codeUpper.includes('CFD')) {
    const Cp = 1.5;
    const Qcomb = 120000;
    const Tin = 300;
    const dt = 0.01;
    const stepCount = Math.max(20, Math.min(400, Math.round(horizonDays * 1.1)));
    const rows: ClassicalRowResult[] = risorse.map((r) => {
      const portata = r.peso * 10;
      const T0 = 300 + r.peso * 1000;
      let tempVal = T0;
      for (let step = 0; step < stepCount; step++) {
        const k1 = (portata * (Tin - tempVal) + Qcomb) / Cp;
        const k2 = (portata * (Tin - (tempVal + 0.5 * dt * k1)) + Qcomb) / Cp;
        const k3 = (portata * (Tin - (tempVal + 0.5 * dt * k2)) + Qcomb) / Cp;
        const k4 = (portata * (Tin - (tempVal + dt * k3)) + Qcomb) / Cp;
        tempVal += (dt / 6) * (k1 + 2 * k2 + 2 * k3 + k4);
      }
      return {
        id: r.id,
        label: r.nome || r.id,
        metricLabel: loc.finalTemp,
        metricValue: `${T0.toFixed(0)} K → ${tempVal.toFixed(1)} K`,
        status: tempVal > 15000 ? 'attention' : 'optimal',
      };
    });
    const avgT = rows.reduce((acc, row) => acc + parseFloat(row.metricValue.split('→')[1]), 0) / rows.length;
    const hotRows = rows.filter((r) => r.status === 'attention');
    const hottestLabel = [...rows].sort((a, b) => parseFloat(b.metricValue.split('→')[1]) - parseFloat(a.metricValue.split('→')[1]))[0]?.label || rows[0].label;
    return {
      engineName: 'CFD (RK4 Thermal Solver)',
      plainExplanation: loc.expCfd(totalProcessed, horizonDays, stepCount, avgT.toFixed(1)),
      kpis: [
        { label: loc.pointsSolved, value: `${totalProcessed}` },
        { label: loc.avgFinalTemp, value: `${avgT.toFixed(1)} K` },
        { label: loc.horizon, value: `${horizonDays} ${loc.daysShort} (${stepCount} step)` },
      ],
      rows,
      totalProcessed,
      humanGuide: mkGuide(
        hum.cfdWhat(totalProcessed, horizonDays),
        hum.cfdMean(avgT.toFixed(1), hotRows.length),
        hum.cfdAct(hotRows.length, horizonDays, hottestLabel)
      ),
    };
  }

  // 2. BLACK-SCHOLES / AVX
  if (codeUpper.includes('BLACK-SCHOLES') || codeUpper.includes('AVX')) {
    const K = 100;
    const rRate = 0.05;
    let sumCall = 0;
    let sumPut = 0;
    const rows: ClassicalRowResult[] = risorse.map((item) => {
      const S = Math.max(1, 100 * item.peso);
      const sigma = 0.2 + item.peso * 0.1;
      const d1 = (Math.log(S / K) + (rRate + 0.5 * sigma * sigma) * T) / (sigma * Math.sqrt(T));
      const d2 = d1 - sigma * Math.sqrt(T);
      const call = S * normCdf(d1) - K * Math.exp(-rRate * T) * normCdf(d2);
      const put = K * Math.exp(-rRate * T) * normCdf(-d2) - S * normCdf(-d1);
      sumCall += call;
      sumPut += put;
      return {
        id: item.id,
        label: item.nome || item.id,
        metricLabel: 'Call / Put',
        metricValue: `Call ${call.toFixed(2)} | Put ${put.toFixed(2)}`,
        status: call >= put ? 'optimal' : 'neutral',
      };
    });
    const topOptRow = [...rows].sort((a, b) => parseFloat(b.metricValue.replace('Call ', '')) - parseFloat(a.metricValue.replace('Call ', '')))[0]?.label || rows[0].label;
    return {
      engineName: 'Black-Scholes Analytic Pricing',
      plainExplanation: loc.expBlackScholes(
        totalProcessed,
        T.toFixed(3),
        horizonDays,
        (sumCall / totalProcessed).toFixed(2),
        (sumPut / totalProcessed).toFixed(2)
      ),
      kpis: [
        { label: loc.avgCall, value: `${(sumCall / totalProcessed).toFixed(2)}` },
        { label: loc.avgPut, value: `${(sumPut / totalProcessed).toFixed(2)}` },
        { label: loc.maturity, value: `${horizonDays} ${loc.daysShort} (${T.toFixed(2)}y)` },
      ],
      rows,
      totalProcessed,
      humanGuide: mkGuide(
        hum.optWhat(totalProcessed, horizonDays),
        hum.optMean((sumCall / totalProcessed).toFixed(2), (sumPut / totalProcessed).toFixed(2)),
        hum.optAct(topOptRow, horizonDays)
      ),
    };
  }

  // 3. LSTM
  if (codeUpper.includes('LSTM')) {
    const seqLen = Math.max(15, Math.min(365, horizonDays));
    const rows: ClassicalRowResult[] = risorse.map((item, idx) => {
      const serie = Array.from({ length: seqLen }, (_, t) => Math.sin(t * 0.1 + idx) * item.peso + Math.cos(t * 0.05) * 0.1);
      const lastVal = serie[serie.length - 1];
      const recentAvg = serie.slice(-5).reduce((a, b) => a + b, 0) / 5;
      const forecast = Math.tanh(0.65 * lastVal + 0.35 * recentAvg);
      const delta = forecast - lastVal;
      return {
        id: item.id,
        label: item.nome || item.id,
        metricLabel: loc.forecast,
        metricValue: `${lastVal >= 0 ? '+' : ''}${lastVal.toFixed(3)} → ${forecast >= 0 ? '+' : ''}${forecast.toFixed(3)}`,
        status: delta >= 0 ? 'optimal' : 'attention',
      };
    });
    const positiveTrends = rows.filter((r) => r.status === 'optimal').length;
    const negTrends = totalProcessed - positiveTrends;
    const focusTrendItem = (negTrends > 0 ? rows.find((r) => r.status === 'attention') : rows[0])?.label || rows[0].label;
    return {
      engineName: 'LSTM Time-Series Forecast',
      plainExplanation: loc.expLstm(totalProcessed, horizonDays, seqLen, positiveTrends, negTrends),
      kpis: [
        { label: loc.seriesAnalyzed, value: `${totalProcessed}` },
        { label: loc.upwardTrend, value: `${positiveTrends}/${totalProcessed}` },
        { label: loc.horizon, value: `${horizonDays} ${loc.daysShort}` },
      ],
      rows,
      totalProcessed,
      humanGuide: mkGuide(
        hum.trendWhat(totalProcessed, horizonDays),
        hum.trendMean(positiveTrends, negTrends, totalProcessed),
        hum.trendAct(negTrends, focusTrendItem)
      ),
    };
  }

  // 4. HFT
  if (codeUpper.includes('HFT')) {
    const volScale = Math.sqrt(Math.max(0.25, horizonRatio));
    const ordini = risorse.map((r) => ({ id: r.id, prezzo: 100 * r.peso, quantita: Math.round(r.peso * 1000 * volScale) }));
    const buys = ordini.filter((_, i) => i % 2 === 0);
    const sells = ordini.filter((_, i) => i % 2 === 1);
    const rows: ClassicalRowResult[] = [];
    let totalMatchedQty = 0;
    for (const b of buys) {
      for (const s of sells) {
        if (b.prezzo >= s.prezzo) {
          const qty = Math.min(b.quantita, s.quantita);
          totalMatchedQty += qty;
          rows.push({
            id: `${b.id}-${s.id}`,
            label: `${b.id} ↔ ${s.id}`,
            metricLabel: loc.matchedVol,
            metricValue: `${qty} u @ ${b.prezzo.toFixed(1)}`,
            status: 'optimal',
          });
        }
      }
    }
    if (rows.length === 0) {
      ordini.forEach((o) =>
        rows.push({
          id: o.id,
          label: o.id,
          metricLabel: loc.bookQuote,
          metricValue: `${o.prezzo.toFixed(1)} (${o.quantita} u)`,
          status: 'neutral',
        })
      );
    }
    return {
      engineName: 'HFT Order Book Matcher',
      plainExplanation: loc.expHft(buys.length, sells.length, horizonDays, rows.length, totalMatchedQty),
      kpis: [
        { label: loc.matches, value: `${totalMatchedQty > 0 ? rows.length : 0}` },
        { label: loc.volume, value: `${totalMatchedQty}` },
        { label: loc.horizon, value: `${horizonDays} ${loc.daysShort}` },
      ],
      rows,
      totalProcessed,
      humanGuide: mkGuide(
        hum.matchWhat(buys.length, sells.length),
        hum.matchMean(totalMatchedQty > 0 ? rows.length : 0, totalMatchedQty),
        hum.matchAct(totalMatchedQty)
      ),
    };
  }

   // 5. BACKTEST
  if (codeUpper.includes('BACKTEST')) {
    const barCount = Math.max(15, Math.min(365, horizonDays));
    let bestId = risorse[0].id;
    let bestCap = -1;
    let sumCap = 0;
    const rows: ClassicalRowResult[] = risorse.map((r, idx) => {
      const valori = Array.from({ length: barCount }, (_, t) => {
        const noise = (seededRandom(`${r.id}_bt_${t}`) - 0.5) * 0.2;
        return Math.sin(t * 0.1 + idx) * r.peso + noise;
      });
      let capitale = 1000;
      let posizione = 0;
      for (let i = 1; i < valori.length; i++) {
        const prev = Math.abs(valori[i - 1]) < 1e-6 ? 1e-6 : valori[i - 1];
        if (valori[i] > prev * 1.5 && posizione === 0 && valori[i] > 0.05) {
          posizione = capitale / valori[i];
          capitale = 0;
        } else if (valori[i] < prev * 0.5 && posizione > 0) {
          capitale = posizione * Math.max(0.01, valori[i]);
          posizione = 0;
        }
      }
      const finale = capitale + (posizione > 0 ? posizione * Math.max(0.01, valori[valori.length - 1]) : 0);
      sumCap += finale;
      if (finale > bestCap) {
        bestCap = finale;
        bestId = r.id;
      }
      const retPct = ((finale - 1000) / 1000) * 100;
      return {
        id: r.id,
        label: r.nome || r.id,
        metricLabel: loc.finalCapital,
        metricValue: `${finale.toFixed(2)} (${retPct >= 0 ? '+' : ''}${retPct.toFixed(1)}%)`,
        status: finale >= 1000 ? 'optimal' : 'attention',
      };
    });
    const avgCap = sumCap / totalProcessed;
    const bestLabel = rows.find((r) => r.id === bestId)?.label || bestId;
    const under1000 = rows.filter((r) => r.status === 'attention').length;
    return {
      engineName: `Parallel Strategy Backtester (${horizonDays} ${loc.daysShort})`,
      plainExplanation: loc.expBacktest(horizonDays, avgCap.toFixed(2), bestId, bestCap.toFixed(2)),
      kpis: [
        { label: loc.avgCapital, value: `${avgCap.toFixed(2)}` },
        { label: loc.topPerformer, value: bestId },
        { label: loc.horizon, value: `${horizonDays} ${loc.daysShort}` },
      ],
      rows,
      totalProcessed,
      humanGuide: mkGuide(
        hum.histTestWhat(totalProcessed, horizonDays),
        hum.histTestMean(bestLabel, bestCap.toFixed(2), avgCap.toFixed(2)),
        hum.histTestAct(bestLabel, under1000)
      ),
    };
  }

  // 6. GIS
  if (codeUpper.includes('GIS')) {
    const R = 6371;
    const speed = 50;
    let totalMin = 0;
    const rows: ClassicalRowResult[] = [];
    for (let i = 0; i < risorse.length - 1; i++) {
      const v1 = { id: risorse[i].id, lat: 45 + risorse[i].peso, lon: 9 + risorse[i].peso };
      const v2 = { id: risorse[i + 1].id, lat: 45 + risorse[i + 1].peso, lon: 9 + risorse[i + 1].peso };
      const dLat = ((v2.lat - v1.lat) * Math.PI) / 180;
      const dLon = ((v2.lon - v1.lon) * Math.PI) / 180;
      const a =
        Math.sin(dLat / 2) ** 2 +
        Math.cos((v1.lat * Math.PI) / 180) * Math.cos((v2.lat * Math.PI) / 180) * Math.sin(dLon / 2) ** 2;
      const c = 2 * Math.asin(Math.min(1, Math.sqrt(a)));
      const distKm = R * c;
      const etaMin = (distKm / speed) * 60;
      totalMin += etaMin;
      rows.push({
        id: `${v1.id}->${v2.id}`,
        label: `${v1.id} → ${v2.id}`,
        metricLabel: 'ETA / km',
        metricValue: `${etaMin.toFixed(1)} min (${distKm.toFixed(1)} km)`,
        status: etaMin <= 60 ? 'optimal' : 'attention',
      });
    }
    if (rows.length === 0) {
      rows.push({
        id: risorse[0].id,
        label: risorse[0].nome || risorse[0].id,
        metricLabel: 'GPS',
        metricValue: `${(45 + risorse[0].peso).toFixed(3)}, ${(9 + risorse[0].peso).toFixed(3)}`,
        status: 'optimal',
      });
    }
    const slowLegs = rows.filter((r) => r.status === 'attention').length;
    return {
      engineName: 'GIS Haversine Fleet Router',
      plainExplanation: loc.expGis(rows.length, totalMin.toFixed(1)),
      kpis: [
        { label: loc.nodes, value: `${totalProcessed}` },
        { label: loc.totalEta, value: `${totalMin.toFixed(1)} min` },
        { label: loc.legs, value: `${rows.length}` },
      ],
      rows,
      totalProcessed,
      humanGuide: mkGuide(
        hum.travelWhat(rows.length),
        hum.travelMean(totalMin.toFixed(1), slowLegs),
        hum.travelAct(slowLegs, rows[0].label)
      ),
    };
  }

  // 7. DES
  if (codeUpper.includes('DES')) {
    let totalTime = 0;
    const rows: ClassicalRowResult[] = risorse.map((r) => {
      const tServ = r.peso * 10;
      totalTime += tServ;
      return {
        id: r.id,
        label: r.nome || r.id,
        metricLabel: loc.serviceTime,
        metricValue: `${tServ.toFixed(2)} u`,
        status: r.peso > 0.75 ? 'attention' : 'optimal',
      };
    });
    const avgTime = totalTime / totalProcessed;
    const slowStations = rows.filter((r) => r.status === 'attention');
    const slowestStation = [...risorse].sort((a, b) => b.peso - a.peso)[0];
    return {
      engineName: 'Discrete Event Simulation (DES)',
      plainExplanation: loc.expDes(totalProcessed, totalTime.toFixed(2), avgTime.toFixed(2)),
      kpis: [
        { label: loc.stations, value: `${totalProcessed}` },
        { label: loc.totalCycle, value: `${totalTime.toFixed(2)} u` },
        { label: loc.meanTime, value: `${avgTime.toFixed(2)} u` },
      ],
      rows,
      totalProcessed,
      humanGuide: mkGuide(
        hum.queueWhat(totalProcessed),
        hum.queueMean(totalTime.toFixed(2), avgTime.toFixed(2), slowStations.length),
        hum.queueAct(slowStations.length, slowestStation.nome || slowestStation.id)
      ),
    };
  }

  // 8. FFT / VIBRATION
  if (codeUpper.includes('FFT') || codeUpper.includes('VIBRATION')) {
    const N = 64;
    const rows: ClassicalRowResult[] = risorse.map((r, rIdx) => {
      const signal = Array.from({ length: N }, (_, n) => Math.sin((2 * Math.PI * (1 + (rIdx % 5)) * n) / N) * r.peso + 0.1 * Math.cos(n * 0.3));
      let peakK = 1;
      let peakMag = 0;
      for (let k = 1; k < N / 2; k++) {
        let re = 0;
        let im = 0;
        for (let n = 0; n < N; n++) {
          const angle = (2 * Math.PI * k * n) / N;
          re += signal[n] * Math.cos(angle);
          im -= signal[n] * Math.sin(angle);
        }
        const mag = Math.sqrt(re * re + im * im) / N;
        if (mag > peakMag) {
          peakMag = mag;
          peakK = k;
        }
      }
      const domFreq = (peakK / N).toFixed(4);
      return {
        id: r.id,
        label: r.nome || r.id,
        metricLabel: loc.dominantFreq,
        metricValue: `${domFreq} Hz (Amp ${peakMag.toFixed(3)})`,
        status: r.peso > 0.75 ? 'attention' : 'optimal',
      };
    });
    const alerts = rows.filter((r) => r.status === 'attention').length;
    const firstAlertLabel = rows.find((r) => r.status === 'attention')?.label || rows[0].label;
    return {
      engineName: 'Spectral FFT Vibration Analyzer',
      plainExplanation: loc.expFft(totalProcessed, alerts),
      kpis: [
        { label: loc.sensors, value: `${totalProcessed}` },
        { label: loc.highVibration, value: `${alerts}` },
        { label: loc.samples, value: '64 pt DFT' },
      ],
      rows,
      totalProcessed,
      humanGuide: mkGuide(
        hum.vibWhat(totalProcessed),
        hum.vibMean(alerts, totalProcessed),
        hum.vibAct(alerts, firstAlertLabel)
      ),
    };
  }

  // 9. JOBSHOP
  if (codeUpper.includes('JOBSHOP')) {
    const sorted = [...risorse].sort((a, b) => a.peso - b.peso);
    let elapsed = 0;
    const rows: ClassicalRowResult[] = sorted.map((r, idx) => {
      elapsed += r.peso * 10;
      return {
        id: r.id,
        label: `${idx + 1}. ${r.nome || r.id}`,
        metricLabel: loc.completion,
        metricValue: `t = ${elapsed.toFixed(2)} h`,
        status: idx < Math.ceil(sorted.length / 2) ? 'optimal' : 'neutral',
      };
    });
    return {
      engineName: 'Job-Shop SJF Scheduler',
      plainExplanation: loc.expJobshop(totalProcessed, elapsed.toFixed(2), sorted[0].id),
      kpis: [
        { label: loc.jobs, value: `${totalProcessed}` },
        { label: loc.makespan, value: `${elapsed.toFixed(2)} h` },
        { label: loc.firstJob, value: sorted[0].id },
      ],
      rows,
      totalProcessed,
      humanGuide: mkGuide(
        hum.orderWhat(totalProcessed),
        hum.orderMean(sorted[0].nome || sorted[0].id, elapsed.toFixed(2)),
        hum.orderAct(sorted[0].nome || sorted[0].id, elapsed.toFixed(2))
      ),
    };
  }

  // 10. CUTTINGSTOCK
  if (codeUpper.includes('CUTTINGSTOCK')) {
    const barLen = 500;
    let bars = 0;
    let waste = 0;
    const rows: ClassicalRowResult[] = risorse.map((r) => {
      const len = r.peso * 100;
      const used = len <= barLen ? 1 : Math.ceil(len / barLen);
      const itemWaste = used * barLen - len;
      bars += used;
      waste += itemWaste;
      return {
        id: r.id,
        label: r.nome || r.id,
        metricLabel: loc.cutWaste,
        metricValue: `${len.toFixed(1)} cm (${loc.wasteLabel} ${itemWaste.toFixed(1)})`,
        status: itemWaste / (used * barLen) < 0.85 ? 'optimal' : 'neutral',
      };
    });
    return {
      engineName: '1D Cutting Stock Optimizer',
      plainExplanation: loc.expCutting(totalProcessed, bars, waste.toFixed(1)),
      kpis: [
        { label: loc.pieces, value: `${totalProcessed}` },
        { label: loc.barsUsed, value: `${bars}` },
        { label: loc.totalWaste, value: `${waste.toFixed(1)} cm` },
      ],
      rows,
      totalProcessed,
      humanGuide: mkGuide(
        hum.cutWhat(totalProcessed),
        hum.cutMean(bars, waste.toFixed(1)),
        hum.cutAct(bars)
      ),
    };
  }

  // 11. ASSEMBLY
  if (codeUpper.includes('ASSEMBLY')) {
    const totalCycle = risorse.reduce((acc, r) => acc + r.peso * 10, 0);
    const meanCycle = totalCycle / totalProcessed;
    const maxWeight = Math.max(...risorse.map((r) => r.peso));
    const bottleneck = risorse.find((r) => r.peso === maxWeight)?.id || risorse[0].id;
    const rows: ClassicalRowResult[] = risorse.map((r) => {
      const tc = r.peso * 10;
      return {
        id: r.id,
        label: r.nome || r.id,
        metricLabel: loc.cycleTime,
        metricValue: `${tc.toFixed(2)} min`,
        status: tc > meanCycle * 1.15 ? 'attention' : 'optimal',
      };
    });
    const bottleneckObj = risorse.find((r) => r.peso === maxWeight) || risorse[0];
    const bottleneckName = bottleneckObj.nome || bottleneckObj.id;
    return {
      engineName: 'Assembly Line Balancer',
      plainExplanation: loc.expAssembly(totalProcessed, totalCycle.toFixed(2), meanCycle.toFixed(2), bottleneck),
      kpis: [
        { label: loc.stations, value: `${totalProcessed}` },
        { label: loc.avgCycle, value: `${meanCycle.toFixed(2)} min` },
        { label: loc.bottleneck, value: bottleneck },
      ],
      rows,
      totalProcessed,
      humanGuide: mkGuide(
        hum.lineWhat(totalProcessed),
        hum.lineMean(bottleneckName, meanCycle.toFixed(2)),
        hum.lineAct(bottleneckName)
      ),
    };
  }

  // 12. MAINTOPT
  if (codeUpper.includes('MAINTOPT')) {
    const sorted = [...risorse].sort((a, b) => b.peso - a.peso);
    const urgent = sorted.filter((r) => r.peso >= 0.7).length;
    const rows: ClassicalRowResult[] = sorted.map((r, idx) => ({
      id: r.id,
      label: `#${idx + 1} ${r.nome || r.id}`,
      metricLabel: loc.criticality,
      metricValue: `${(r.peso * 100).toFixed(1)}% → ${r.peso >= 0.7 ? loc.urgent : loc.planned}`,
      status: r.peso >= 0.7 ? 'attention' : 'optimal',
    }));
    const topMaintName = sorted[0].nome || sorted[0].id;
    return {
      engineName: 'Predictive Maintenance Priority Planner',
      plainExplanation: loc.expMaint(totalProcessed, urgent, sorted[0].id, (sorted[0].peso * 100).toFixed(0)),
      kpis: [
        { label: loc.assets, value: `${totalProcessed}` },
        { label: loc.urgentCount, value: `${urgent}` },
        { label: loc.topRisk, value: sorted[0].id },
      ],
      rows,
      totalProcessed,
      humanGuide: mkGuide(
        hum.maintWhat(totalProcessed),
        hum.maintMean(urgent, topMaintName, (sorted[0].peso * 100).toFixed(0)),
        hum.maintAct(urgent, topMaintName)
      ),
    };
  }

  // 13. ROBOTWELD / VRPTW
  if (codeUpper.includes('ROBOTWELD') || codeUpper.includes('VRPTW')) {
    const points = risorse.map((r) => ({ id: r.id, nome: r.nome || r.id, x: r.peso * 100, y: r.peso * 100 }));
    const visited = new Set<number>([0]);
    const order = [0];
    let totalDist = 0;
    let cur = 0;
    while (visited.size < points.length) {
      let bestIdx = -1;
      let bestDist = Infinity;
      for (let i = 0; i < points.length; i++) {
        if (!visited.has(i)) {
          const d = Math.hypot(points[i].x - points[cur].x, points[i].y - points[cur].y);
          if (d < bestDist) {
            bestDist = d;
            bestIdx = i;
          }
        }
      }
      if (bestIdx === -1) break;
      totalDist += bestDist;
      visited.add(bestIdx);
      order.push(bestIdx);
      cur = bestIdx;
    }
    const routeStr = order.map((idx) => points[idx].id).join(' → ');
    const rows: ClassicalRowResult[] = order.map((idx, step) => ({
      id: points[idx].id,
      label: `${loc.stopPrefix} ${step + 1}: ${points[idx].nome}`,
      metricLabel: loc.coordinates,
      metricValue: `(${points[idx].x.toFixed(1)}, ${points[idx].y.toFixed(1)})`,
      status: 'optimal',
    }));
    const startName = points[order[0]].nome;
    const readableRoute = order.map((idx) => points[idx].nome).join(' → ');
    return {
      engineName: codeUpper.includes('VRPTW') ? 'VRPTW Nearest-Neighbor Router' : 'Robot Toolpath Optimizer',
      plainExplanation: loc.expRouting(totalProcessed, totalDist.toFixed(1), routeStr),
      kpis: [
        { label: loc.waypoints, value: `${totalProcessed}` },
        { label: loc.totalDistance, value: `${totalDist.toFixed(1)}` },
        { label: loc.startNode, value: points[order[0]].id },
      ],
      rows,
      totalProcessed,
      humanGuide: mkGuide(
        hum.routeWhat(totalProcessed),
        hum.routeMean(totalDist.toFixed(1), startName),
        hum.routeAct(startName, readableRoute)
      ),
    };
  }

  // 14. OPF / GRIDOPF
  if (codeUpper.includes('OPF') || codeUpper.includes('GRIDOPF')) {
    const targetDemand = 5000;
    const units = risorse.map((r, i) => ({
      id: r.id,
      nome: r.nome || r.id,
      cost: Math.max(1, r.peso * 100),
      cap: Math.max(100, r.peso * 1000),
      idx: i,
    }));
    const sortedByCost = [...units].sort((a, b) => a.cost - b.cost);
    let remaining = targetDemand;
    const dispatchMap = new Map<number, number>();
    let totalCost = 0;
    let totalProduced = 0;
    for (const u of sortedByCost) {
      const prod = Math.min(u.cap, Math.max(0, remaining));
      dispatchMap.set(u.idx, prod);
      remaining -= prod;
      totalProduced += prod;
      totalCost += prod * u.cost * (horizonDays / 30);
    }
    const rows: ClassicalRowResult[] = units.map((u) => {
      const mw = dispatchMap.get(u.idx) || 0;
      return {
        id: u.id,
        label: u.nome,
        metricLabel: loc.dispatched,
        metricValue: `${mw.toFixed(1)} MW (cap ${u.cap.toFixed(0)} MW)`,
        status: mw > 0 ? 'optimal' : 'neutral',
      };
    });
    const activePowerCount = rows.filter((r) => r.status === 'optimal').length;
    const standbyPowerCount = rows.length - activePowerCount;
    return {
      engineName: 'Optimal Power Flow (Merit Order Dispatch)',
      plainExplanation: loc.expOpf(totalProcessed, horizonDays, totalProduced.toFixed(0), targetDemand),
      kpis: [
        { label: loc.powerSupplied, value: `${totalProduced.toFixed(0)} MW` },
        { label: loc.periodCost, value: `${(totalCost / 1000).toFixed(1)} k€` },
        { label: loc.horizon, value: `${horizonDays} ${loc.daysShort}` },
      ],
      rows,
      totalProcessed,
      humanGuide: mkGuide(
        hum.powerWhat(totalProcessed, horizonDays),
        hum.powerMean(totalProduced.toFixed(0), targetDemand),
        hum.powerAct(activePowerCount, standbyPowerCount)
      ),
    };
  }

  // 15. WINDOPT
  if (codeUpper.includes('WINDOPT')) {
    const turb = risorse.map((r) => ({ id: r.id, nome: r.nome || r.id, x: r.peso * 1000, y: r.peso * 1000 }));
    const dists: number[] = [];
    for (let i = 0; i < turb.length; i++) {
      for (let j = i + 1; j < turb.length; j++) {
        dists.push(Math.hypot(turb[i].x - turb[j].x, turb[i].y - turb[j].y));
      }
    }
    const meanDist = dists.length > 0 ? dists.reduce((a, b) => a + b, 0) / dists.length : 0;
    const estYieldMwh = Math.round(risorse.reduce((s, r) => s + r.peso * 45, 0) * horizonDays);
    const rows: ClassicalRowResult[] = turb.map((t) => ({
      id: t.id,
      label: t.nome,
      metricLabel: loc.coordinates,
      metricValue: `(${t.x.toFixed(0)} m, ${t.y.toFixed(0)} m)`,
      status: meanDist >= 250 || dists.length === 0 ? 'optimal' : 'attention',
    }));
    const closeWarning = meanDist < 250 && dists.length > 0;
    return {
      engineName: 'Wind Farm Layout Optimizer',
      plainExplanation: loc.expWind(totalProcessed, horizonDays, meanDist.toFixed(1), estYieldMwh),
      kpis: [
        { label: loc.meanSpacing, value: `${meanDist.toFixed(1)} m` },
        { label: loc.periodYield, value: `${estYieldMwh} MWh` },
        { label: loc.horizon, value: `${horizonDays} ${loc.daysShort}` },
      ],
      rows,
      totalProcessed,
      humanGuide: mkGuide(
        hum.windWhat(totalProcessed, horizonDays),
        hum.windMean(meanDist.toFixed(1), closeWarning, estYieldMwh),
        hum.windAct(closeWarning, estYieldMwh)
      ),
    };
  }

  // 16. V2G
  if (codeUpper.includes('V2G')) {
    const cycles = Math.max(1, Math.round(horizonDays / 30));
    const sorted = [...risorse].sort((a, b) => a.peso - b.peso);
    let timeH = 0;
    const rows: ClassicalRowResult[] = sorted.map((r) => {
      timeH += r.peso * 5;
      return {
        id: r.id,
        label: r.nome || r.id,
        metricLabel: loc.readyAt,
        metricValue: `${timeH.toFixed(2)} h (SoC ${(r.peso * 100).toFixed(0)}%)`,
        status: 'optimal',
      };
    });
    const firstChargeName = sorted[0].nome || sorted[0].id;
    return {
      engineName: 'V2G Smart Charging Scheduler',
      plainExplanation: loc.expV2g(totalProcessed, horizonDays, cycles, timeH.toFixed(2)),
      kpis: [
        { label: loc.cycleWindow, value: `${timeH.toFixed(2)} h` },
        { label: loc.firstCharged, value: sorted[0].id },
        { label: loc.horizon, value: `${horizonDays} ${loc.daysShort}` },
      ],
      rows,
      totalProcessed,
      humanGuide: mkGuide(
        hum.chargeWhat(totalProcessed, horizonDays),
        hum.chargeMean(firstChargeName, timeH.toFixed(2)),
        hum.chargeAct(firstChargeName, timeH.toFixed(2))
      ),
    };
  }

  // 17. HYDROPUMP
  if (codeUpper.includes('HYDROPUMP')) {
    let totalMwh = 0;
    const rows: ClassicalRowResult[] = risorse.map((r) => {
      const mwh = r.peso * 1000 * r.peso * horizonRatio;
      totalMwh += mwh;
      return {
        id: r.id,
        label: r.nome || r.id,
        metricLabel: loc.outputLabel,
        metricValue: `${mwh.toFixed(1)} MWh`,
        status: r.peso >= 0.5 ? 'optimal' : 'neutral',
      };
    });
    const topHydro = [...risorse].sort((a, b) => b.peso - a.peso)[0];
    const topHydroName = topHydro.nome || topHydro.id;
    return {
      engineName: 'Hydro Pumped-Storage Optimizer',
      plainExplanation: loc.expHydro(totalProcessed, horizonDays, totalMwh.toFixed(1)),
      kpis: [
        { label: loc.totalEnergy, value: `${totalMwh.toFixed(1)} MWh` },
        { label: loc.avgYield, value: `${(totalMwh / totalProcessed).toFixed(1)} MWh` },
        { label: loc.horizon, value: `${horizonDays} ${loc.daysShort}` },
      ],
      rows,
      totalProcessed,
      humanGuide: mkGuide(
        hum.hydroWhat(totalProcessed, horizonDays),
        hum.hydroMean(totalMwh.toFixed(1), topHydroName),
        hum.hydroAct(topHydroName, horizonDays)
      ),
    };
  }

  // 18. BATTERYAGING
  if (codeUpper.includes('BATTERYAGING')) {
    let sumCap = 0;
    const rows: ClassicalRowResult[] = risorse.map((r) => {
      const cycles = Math.round(r.peso * 1000 * T);
      const cap = Math.max(0, 100 - cycles * 0.01);
      sumCap += cap;
      return {
        id: r.id,
        label: r.nome || r.id,
        metricLabel: loc.remainingSoh,
        metricValue: `${cap.toFixed(1)}% (${cycles} ${loc.cyclesUnit})`,
        status: cap >= 92 ? 'optimal' : 'attention',
      };
    });
    const avgSoh = (sumCap / totalProcessed).toFixed(1);
    const wornBatts = rows.filter((r) => r.status === 'attention');
    const mostWornName = wornBatts[0]?.label || rows[0].label;
    return {
      engineName: 'Battery Degradation Simulator',
      plainExplanation: loc.expBattery(totalProcessed, horizonDays, avgSoh),
      kpis: [
        { label: loc.avgSoh, value: `${avgSoh}%` },
        { label: loc.minSoh, value: `${Math.min(...risorse.map((r) => Math.max(0, 100 - Math.round(r.peso * 1000 * T) * 0.01))).toFixed(1)}%` },
        { label: loc.horizon, value: `${horizonDays} ${loc.daysShort}` },
      ],
      rows,
      totalProcessed,
      humanGuide: mkGuide(
        hum.battWhat(totalProcessed, horizonDays),
        hum.battMean(avgSoh, wornBatts.length),
        hum.battAct(wornBatts.length, mostWornName)
      ),
    };
  }

  // 19. BINPACKING
  if (codeUpper.includes('BINPACKING')) {
    const cap = 500;
    let currentLoad = 0;
    let binCount = 1;
    const volScale = Math.max(0.6, Math.sqrt(horizonRatio));
    const sorted = [...risorse].sort((a, b) => b.peso - a.peso);
    const rows: ClassicalRowResult[] = sorted.map((r) => {
      const vol = r.peso * 100 * volScale;
      if (currentLoad + vol > cap && currentLoad > 0) {
        binCount++;
        currentLoad = 0;
      }
      currentLoad += vol;
      return {
        id: r.id,
        label: r.nome || r.id,
        metricLabel: loc.containerVol,
        metricValue: `#${binCount} (${vol.toFixed(1)} u³)`,
        status: 'optimal',
      };
    });
    const lastFillPct = Math.min(100, (currentLoad / cap) * 100).toFixed(0);
    return {
      engineName: '3D Bin Packing Optimizer',
      plainExplanation: loc.expBinpack(horizonDays, totalProcessed, binCount),
      kpis: [
        { label: loc.containers, value: `${binCount}` },
        { label: loc.lastFill, value: `${lastFillPct}%` },
        { label: loc.horizon, value: `${horizonDays} ${loc.daysShort}` },
      ],
      rows,
      totalProcessed,
      humanGuide: mkGuide(
        hum.packWhat(totalProcessed, horizonDays),
        hum.packMean(binCount, lastFillPct),
        hum.packAct(binCount, sorted[0].nome || sorted[0].id)
      ),
    };
  }

  // 20. EPIDEMIC / VIRUS SIR
  if (codeUpper.includes('EPIDEMIC') || codeUpper.includes('VIRUS')) {
    const simDays = Math.max(10, Math.min(365, horizonDays));
    const beta = 0.3;
    const gamma = 0.1;
    let totalI = 0;
    let totalR = 0;
    const rows: ClassicalRowResult[] = risorse.map((r) => {
      const pop = Math.max(1000, r.peso * 100000);
      let S = pop - r.peso * 1000;
      let I = r.peso * 1000;
      let R = 0;
      for (let d = 0; d < simDays; d++) {
        const newInf = (beta * S * I) / pop;
        const newRec = gamma * I;
        S = Math.max(0, S - newInf);
        I = Math.max(0, I + newInf - newRec);
        R += newRec;
      }
      totalI += I;
      totalR += R;
      return {
        id: r.id,
        label: r.nome || r.id,
        metricLabel: loc.daySirMetric(simDays),
        metricValue: `S:${Math.round(S)} | I:${Math.round(I)} | R:${Math.round(R)}`,
        status: I / pop > 0.02 ? 'attention' : 'optimal',
      };
    });
    const alertAreas = rows.filter((r) => r.status === 'attention');
    const topAreaName = alertAreas[0]?.label || rows[0].label;
    return {
      engineName: `SIR Epidemiological Simulator (${simDays} ${loc.daysShort})`,
      plainExplanation: loc.expEpidemic(simDays, totalProcessed, Math.round(totalI), Math.round(totalR)),
      kpis: [
        { label: loc.activeDays(simDays), value: `${Math.round(totalI)}` },
        { label: loc.recovered, value: `${Math.round(totalR)}` },
        { label: loc.horizon, value: `${simDays} ${loc.daysShort}` },
      ],
      rows,
      totalProcessed,
      humanGuide: mkGuide(
        hum.healthAreaWhat(totalProcessed, simDays),
        hum.healthAreaMean(Math.round(totalI), Math.round(totalR), alertAreas.length),
        hum.healthAreaAct(alertAreas.length, topAreaName)
      ),
    };
  }

  // 21. GNN / GRAPH
  if (codeUpper.includes('GNN') || codeUpper.includes('GRAPH')) {
    const scores = risorse.map((r, i) => {
      let neighSum = 0;
      let weightSum = 0;
      for (let j = 0; j < totalProcessed; j++) {
        if (i !== j) {
          const w = matrix[i]?.[j] || r.peso * risorse[j].peso;
          neighSum += w * risorse[j].peso;
          weightSum += w;
        }
      }
      const propagated = weightSum > 0 ? (r.peso + neighSum / weightSum) / 2 : r.peso;
      const centrality = totalProcessed > 1 ? weightSum / (totalProcessed - 1) : r.peso;
      return { r, propagated, centrality };
    });
    scores.sort((a, b) => b.centrality - a.centrality);
    const rows: ClassicalRowResult[] = scores.map((item) => ({
      id: item.r.id,
      label: item.r.nome || item.r.id,
      metricLabel: codeUpper.includes('GNN') ? loc.gnnScore : loc.centrality,
      metricValue: codeUpper.includes('GNN')
        ? `${(item.propagated * 100).toFixed(1)}% (centr. ${(item.centrality * 100).toFixed(0)}%)`
        : `${(item.centrality * 100).toFixed(1)}%`,
      status: item.centrality >= 0.45 ? 'attention' : 'optimal',
    }));
    const topHubName = scores[0].r.nome || scores[0].r.id;
    const connectedCritCount = rows.filter((r) => r.status === 'attention').length;
    return {
      engineName: codeUpper.includes('GNN') ? 'Graph Neural Network (Message Passing)' : 'Graph Centrality Analyzer',
      plainExplanation: loc.expGraph(totalProcessed, scores[0].r.id, (scores[0].centrality * 100).toFixed(1)),
      kpis: [
        { label: loc.nodes, value: `${totalProcessed}` },
        { label: loc.topHub, value: scores[0].r.id },
        { label: loc.peakCentrality, value: `${(scores[0].centrality * 100).toFixed(1)}%` },
      ],
      rows,
      totalProcessed,
      humanGuide: mkGuide(
        hum.netWhat(totalProcessed),
        hum.netMean(topHubName, (scores[0].centrality * 100).toFixed(1), connectedCritCount),
        hum.netAct(topHubName)
      ),
    };
  }

  // 22. RL (Q-LEARNING)
  if (codeUpper.includes('RL') || codeUpper.includes('REINFORCEMENT')) {
    const gamma = Math.min(0.97, Math.max(0.65, 0.78 + 0.16 * T));
    const rows: ClassicalRowResult[] = risorse.map((r) => {
      const qWait = 0;
      const qAct = r.peso / (1 - gamma * 0.25);
      const bestAction = qAct > qWait ? 1 : 0;
      return {
        id: r.id,
        label: r.nome || r.id,
        metricLabel: loc.bestAction,
        metricValue: `${bestAction === 1 ? loc.activateAction : loc.holdAction} | Q=${qAct.toFixed(2)}`,
        status: bestAction === 1 ? 'optimal' : 'neutral',
      };
    });
    const activeCount = rows.filter((r) => r.status === 'optimal').length;
    const firstActiveName = (rows.find((r) => r.status === 'optimal') || rows[0]).label;
    return {
      engineName: 'Reinforcement Learning (Q-Table Policy)',
      plainExplanation: loc.expRl(totalProcessed, horizonDays, gamma.toFixed(2), activeCount),
      kpis: [
        { label: loc.activePolicy, value: `${activeCount}/${totalProcessed}` },
        { label: 'Gamma (γ)', value: gamma.toFixed(2) },
        { label: loc.horizon, value: `${horizonDays} ${loc.daysShort}` },
      ],
      rows,
      totalProcessed,
      humanGuide: mkGuide(
        hum.choiceWhat(totalProcessed, horizonDays),
        hum.choiceMean(activeCount, totalProcessed - activeCount),
        hum.choiceAct(firstActiveName, totalProcessed - activeCount, horizonDays)
      ),
    };
  }

  // 23. ALPHAFOLD / VAE / MOLGEN / NLP / CNN / XGBOOST
  if (
    codeUpper.includes('ALPHAFOLD') ||
    codeUpper.includes('VAE') ||
    codeUpper.includes('MOLGEN') ||
    codeUpper.includes('LLM') ||
    codeUpper.includes('NLP') ||
    codeUpper.includes('CNN') ||
    codeUpper.includes('YOLO') ||
    codeUpper.includes('VISION') ||
    codeUpper.includes('BIOMETRIC') ||
    codeUpper.includes('ACOUSTIC') ||
    codeUpper.includes('XGBOOST')
  ) {
    const horizonShift = Math.min(0.08, Math.max(-0.04, 0.04 * (T - 0.25)));
    const threshold = (isPrudente ? 0.65 : 0.5) + horizonShift * 0.5;
    const rows: ClassicalRowResult[] = risorse.map((r, i) => {
      const avgCoupling =
        totalProcessed > 1
          ? matrix[i].reduce((sum, v, j) => (j !== i ? sum + v : sum), 0) / (totalProcessed - 1)
          : 0;
      const score = Math.min(0.99, Math.max(0.01, r.peso * 0.8 + (1 - avgCoupling) * 0.2 - horizonShift * 0.25));
      const positive = score >= threshold;
      let val = `${(score * 100).toFixed(1)}%`;
      if (codeUpper.includes('ALPHAFOLD')) {
        val = `pLDDT ${(70 + r.peso * 28).toFixed(1)} | (${(22 + r.peso * 10).toFixed(0)}x3D)`;
      } else if (codeUpper.includes('VAE') || codeUpper.includes('MOLGEN')) {
        val = `C${Math.max(4, Math.round(r.peso * 12))}H${Math.max(8, Math.round(r.peso * 22))}O${Math.max(1, Math.round(r.peso * 4))} (${(score * 100).toFixed(0)}%)`;
      } else {
        val = `${positive ? loc.positiveClass : loc.negativeClass} (${(score * 100).toFixed(1)}%)`;
      }
      return {
        id: r.id,
        label: r.nome || r.id,
        metricLabel: loc.predictionLabel,
        metricValue: val,
        status: positive ? 'optimal' : 'neutral',
      };
    });
    const hits = rows.filter((r) => r.status === 'optimal').length;
    const topPassLabel = (rows.find((r) => r.status === 'optimal') || rows[0]).label;
    return {
      engineName: modelCode || 'Classical ML Inference',
      plainExplanation: loc.expMl(totalProcessed, horizonDays, strategy, (threshold * 100).toFixed(1), hits),
      kpis: [
        { label: loc.positiveOutcomes, value: `${hits}/${totalProcessed}` },
        { label: loc.thresholdLabel, value: `${(threshold * 100).toFixed(1)}%` },
        { label: loc.horizon, value: `${horizonDays} ${loc.daysShort}` },
      ],
      rows,
      totalProcessed,
      humanGuide: mkGuide(
        hum.filterWhat(totalProcessed, horizonDays),
        hum.filterMean(hits, totalProcessed, (threshold * 100).toFixed(1)),
        hum.filterAct(topPassLabel, hits, totalProcessed)
      ),
    };
  }

  // 24. DEFAULT / SLSQP MARKOWITZ SYSTEMIC ALLOCATION (con CSV1 + CSV2 + Orizzonte Temporale T)
  // Massimizza Sharpe sistemico o rendimento corretto per rischio tramite projected gradient ascent su simplesso.
  const n = totalProcessed;
  const rVec = risorse.map((r) => r.peso * T);
  const riskAversion = (isPrudente ? 2.2 : 0.7) * (0.85 + 0.35 * sqrtT);
  let w = Array(n).fill(1 / n);

  const projectSimplex = (v: number[]): number[] => {
    const u = [...v].sort((a, b) => b - a);
    let cssv = 0;
    let rho = 0;
    for (let i = 0; i < u.length; i++) {
      cssv += u[i];
      const t = (cssv - 1) / (i + 1);
      if (u[i] - t > 0) rho = i + 1;
    }
    let sumTop = 0;
    for (let i = 0; i < rho; i++) sumTop += u[i];
    const theta = (sumTop - 1) / rho;
    return v.map((x) => Math.max(0, x - theta));
  };

  const lr = 0.08;
  for (let iter = 0; iter < 250; iter++) {
    const grad = new Array(n).fill(0);
    for (let i = 0; i < n; i++) {
      let covW = 0;
      for (let j = 0; j < n; j++) {
        covW += (matrix[i]?.[j] ?? (i === j ? 1 : 0)) * T * w[j];
      }
      grad[i] = rVec[i] - riskAversion * covW;
    }
    const nextW = w.map((wi, i) => wi + lr * grad[i]);
    w = projectSimplex(nextW);
  }

  // Ensure exact normalization to 100%
  const wSum = w.reduce((a, b) => a + b, 0) || 1;
  w = w.map((x) => x / wSum);

  const expectedReturn = w.reduce((acc, wi, i) => acc + wi * rVec[i], 0);
  let portfolioVar = 0;
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      portfolioVar += w[i] * (matrix[i]?.[j] ?? (i === j ? 1 : 0)) * w[j];
    }
  }
  const volatility = Math.sqrt(Math.max(1e-6, portfolioVar)) * sqrtT;
  const sharpe = (expectedReturn - 0.02 * T) / volatility;

  const indexed = risorse.map((r, i) => ({ r, alloc: w[i] })).sort((a, b) => b.alloc - a.alloc);
  const topAsset = indexed[0];
  const rows: ClassicalRowResult[] = indexed.map((item) => ({
    id: item.r.id,
    label: item.r.nome || item.r.id,
    metricLabel: loc.optimalShare,
    metricValue: `${(item.alloc * 100).toFixed(1)}%`,
    status: item.alloc >= 1 / (n * 1.5) ? 'optimal' : 'neutral',
  }));

  const styleLabel = isPrudente ? hum.cautiousStyle : hum.growthStyle;
  const topName = topAsset.r.nome || topAsset.r.id;
  const secondName = indexed.length > 1 ? (indexed[1].r.nome || indexed[1].r.id) : null;

  return {
    engineName: `SLSQP / Markowitz (${sectorName || scenarioName} · ${horizonDays} ${loc.daysShort})`,
    plainExplanation: loc.expDefault(
      n,
      horizonDays,
      strategy,
      topAsset.r.id,
      (topAsset.alloc * 100).toFixed(1),
      (expectedReturn * 100).toFixed(1),
      (volatility * 100).toFixed(1),
      sharpe.toFixed(2)
    ),
    kpis: [
      { label: loc.topChoice, value: `${topAsset.r.id} (${(topAsset.alloc * 100).toFixed(0)}%)` },
      { label: loc.returnDays(horizonDays), value: `${(expectedReturn * 100).toFixed(1)}%` },
      { label: loc.sharpeHorizon, value: `${sharpe.toFixed(2)} (${horizonDays} ${loc.daysShort})` },
    ],
    rows,
    totalProcessed: n,
    humanGuide: mkGuide(
      hum.allocWhat(n, horizonDays, styleLabel),
      hum.allocMean(
        topName,
        (topAsset.alloc * 100).toFixed(1),
        (expectedReturn * 100).toFixed(1),
        (volatility * 100).toFixed(1),
        styleLabel
      ),
      hum.allocAct(topName, (topAsset.alloc * 100).toFixed(1), secondName, horizonDays, isPrudente)
    ),
  };
}

export function formatClassicalResultForChat(params: {
  result: ClassicalExecutionResult;
  sectorName: string;
  scenarioName: string;
  modelCode: string;
  strategy: string;
  periodo?: string;
  language?: string;
}): string {
  const { result, sectorName, scenarioName, modelCode, strategy, periodo, language = 'it' } = params;
  const loc = getClassicalLocalePack(language);
  const horizon = parseHorizonDays(periodo);
  const maxShown = 12;
  const shownRows = result.rows.slice(0, maxShown);
  const remaining = result.rows.length - shownRows.length;

  const kpiLine = result.kpis.map((k) => `**${k.label}:** ${k.value}`).join('  |  ');
  const rowsLines = shownRows.map((r) => `• **${r.label}**: ${r.metricValue}`).join('\n');
  const moreLine = remaining > 0 ? loc.chatMoreRows(remaining) : '';

  return `${loc.chatTitle}
**${loc.chatSector}:** ${sectorName} | **${loc.chatScenario}:** ${scenarioName} (${modelCode}) | **${loc.chatStrategy}:** ${strategy} | **${loc.chatHorizon}:** ${horizon.label} (${horizon.days}${loc.daysShort})

**${loc.chatPlainWords}:**
${result.plainExplanation}

**${loc.chatKeyMetrics}:**
${kpiLine}

**${loc.chatComputedValues}:**
${rowsLines}${moreLine}

${loc.chatFooter}`;
}
