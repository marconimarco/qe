import { resolveClassicalLang } from './classicalExecutionTranslations';

export interface NoiseVerifyUiPack {
  tabVerify: string;
  provenanceTitle: string;
  sourceLabel: string;
  sourceSimulation: string;
  sourcePhysical: string;
  backendLabel: string;
  backendPlaceholder: string;
  shotsLabel: string;
  methodAppliedLabel: string;
  symmetryLabel: string;
  symNone: string;
  symEven: string;
  symOdd: string;
  symHamming: string;
  targetWeightLabel: string;
  maxDiscardLabel: string;
  runVerifyBtn: string;
  consistencyTitle: string;
  keptShotsLabel: string;
  discardedShotsLabel: string;
  discardedPctLabel: string;
  statErrorLabel: string;
  reliabilityLabel: string;
  relHigh: string;
  relMedium: string;
  relLow: string;
  validityTitle: string;
  postSelectedTitle: string;
  emptyPrompt: string;
  chkNonEmpty: string;
  chkWidth: string;
  chkInts: string;
  chkShots: string;
  chkSymmetry: string;
  passLabel: string;
  failLabel: string;
}

const IT: NoiseVerifyUiPack = {
  tabVerify: 'Verifica Risultati',
  provenanceTitle: 'Provenienza Dichiarata del Risultato',
  sourceLabel: 'Origine esecuzione',
  sourceSimulation: 'Simulazione (non hardware fisico)',
  sourcePhysical: 'Processore fisico (QPU reale)',
  backendLabel: 'Backend',
  backendPlaceholder: 'es. ibm_sherbrooke / qiskit_aer_simulator / cineca_nox',
  shotsLabel: 'Shots dichiarati',
  methodAppliedLabel: 'Mitigazione / metodo applicato',
  symmetryLabel: 'Regola post-selezione',
  symNone: 'Solo coerenza formato e shots',
  symEven: 'Parità pari (es. stati Bell |00⟩, |11⟩)',
  symOdd: 'Parità dispari (es. |01⟩, |10⟩)',
  symHamming: 'Peso di Hamming esatto (numero di 1)',
  targetWeightLabel: 'Numero di 1 atteso',
  maxDiscardLabel: 'Soglia scarto max (%)',
  runVerifyBtn: 'Esegui Verifica e Post-Selezione',
  consistencyTitle: 'Controlli di Coerenza sui Conteggi',
  keptShotsLabel: 'Prove mantenute',
  discardedShotsLabel: 'Prove scartate',
  discardedPctLabel: '% Scartate',
  statErrorLabel: 'Errore statistico 1/√N',
  reliabilityLabel: 'Affidabilità risultato',
  relHigh: 'ALTA',
  relMedium: 'MEDIA',
  relLow: 'BASSA',
  validityTitle: 'Condizioni di Validità',
  postSelectedTitle: 'Distribuzione Post-Selezionata',
  emptyPrompt: 'Inserisci i conteggi e la provenienza (simulazione o QPU reale), poi avvia la verifica.',
  chkNonEmpty: 'Conteggi presenti e > 0',
  chkWidth: 'Lunghezza bitstring uniforme (binaria)',
  chkInts: 'Valori interi non negativi',
  chkShots: 'Somma conteggi coerente con gli shots',
  chkSymmetry: 'Tasso di scarto post-selezione nei limiti',
  passLabel: 'OK',
  failLabel: 'AVVISO',
};

const EN: NoiseVerifyUiPack = {
  tabVerify: 'Verify Results',
  provenanceTitle: 'Declared Result Provenance',
  sourceLabel: 'Execution source',
  sourceSimulation: 'Simulation (not physical hardware)',
  sourcePhysical: 'Physical processor (real QPU)',
  backendLabel: 'Backend',
  backendPlaceholder: 'e.g. ibm_sherbrooke / qiskit_aer_simulator / cineca_nox',
  shotsLabel: 'Declared shots',
  methodAppliedLabel: 'Mitigation / method applied',
  symmetryLabel: 'Post-selection rule',
  symNone: 'Format & shots consistency only',
  symEven: 'Even parity (e.g. Bell |00⟩, |11⟩)',
  symOdd: 'Odd parity (e.g. |01⟩, |10⟩)',
  symHamming: 'Exact Hamming weight (# of 1s)',
  targetWeightLabel: 'Expected # of 1s',
  maxDiscardLabel: 'Max discard limit (%)',
  runVerifyBtn: 'Run Verification & Post-Selection',
  consistencyTitle: 'Count Consistency Checks',
  keptShotsLabel: 'Retained shots',
  discardedShotsLabel: 'Discarded shots',
  discardedPctLabel: '% Discarded',
  statErrorLabel: 'Stat. bound 1/√N',
  reliabilityLabel: 'Result reliability',
  relHigh: 'HIGH',
  relMedium: 'MEDIUM',
  relLow: 'LOW',
  validityTitle: 'Validity Conditions',
  postSelectedTitle: 'Post-Selected Distribution',
  emptyPrompt: 'Enter counts and provenance (simulation or physical QPU), then run verification.',
  chkNonEmpty: 'Non-empty counts (> 0)',
  chkWidth: 'Uniform binary bitstring width',
  chkInts: 'Non-negative integer values',
  chkShots: 'Count sum matches declared shots',
  chkSymmetry: 'Post-selection discard rate within limit',
  passLabel: 'PASS',
  failLabel: 'WARN',
};

const PACKS = {
  it: IT,
  en: EN,
  zh: {
    ...EN,
    tabVerify: '结果验证',
    provenanceTitle: '结果来源声明',
    sourceSimulation: '模拟（非物理硬件）',
    sourcePhysical: '物理处理器（真实 QPU）',
    runVerifyBtn: '运行验证与后选择',
    consistencyTitle: '计数一致性检查',
    discardedPctLabel: '丢弃比例 %',
    reliabilityLabel: '结果可靠性',
    relHigh: '高',
    relMedium: '中',
    relLow: '低',
    validityTitle: '有效性条件',
    postSelectedTitle: '后选择分布',
  },
  ja: {
    ...EN,
    tabVerify: '結果検証',
    provenanceTitle: '結果の出所（シミュレーション／実機）',
    sourceSimulation: 'シミュレーション（実機ではない）',
    sourcePhysical: '物理プロセッサ（実 QPU）',
    runVerifyBtn: '検証とポストセレクションを実行',
    consistencyTitle: 'カウント整合性チェック',
    discardedPctLabel: '破棄率 %',
    reliabilityLabel: '結果の信頼性',
    relHigh: '高',
    relMedium: '中',
    relLow: '低',
    validityTitle: '有効条件',
    postSelectedTitle: 'ポストセレクション後の分布',
  },
  ko: {
    ...EN,
    tabVerify: '결과 검증',
    provenanceTitle: '결과 출처 선언',
    sourceSimulation: '시뮬레이션 (물리 하드웨어 아님)',
    sourcePhysical: '물리 프로세서 (실제 QPU)',
    runVerifyBtn: '검증 및 사후 선택 실행',
    consistencyTitle: '카운트 일관성 검사',
    discardedPctLabel: '폐기율 %',
    reliabilityLabel: '결과 신뢰도',
    relHigh: '높음',
    relMedium: '보통',
    relLow: '낮음',
    validityTitle: '유효성 조건',
    postSelectedTitle: '사후 선택 분포',
  },
  de: {
    ...EN,
    tabVerify: 'Ergebnisse prüfen',
    provenanceTitle: 'Deklarierte Ergebnisherkunft',
    sourceSimulation: 'Simulation (keine physische Hardware)',
    sourcePhysical: 'Physischer Prozessor (echte QPU)',
    runVerifyBtn: 'Prüfung & Post-Selektion starten',
    consistencyTitle: 'Konsistenzprüfungen der Zählwerte',
    discardedPctLabel: 'Verworfen %',
    reliabilityLabel: 'Zuverlässigkeit',
    relHigh: 'HOCH',
    relMedium: 'MITTEL',
    relLow: 'NIEDRIG',
    validityTitle: 'Gültigkeitsbedingungen',
    postSelectedTitle: 'Post-selektierte Verteilung',
  },
  fr: {
    ...EN,
    tabVerify: 'Vérifier résultats',
    provenanceTitle: 'Provenance déclarée du résultat',
    sourceSimulation: 'Simulation (non matériel physique)',
    sourcePhysical: 'Processeur physique (QPU réelle)',
    runVerifyBtn: 'Exécuter vérification et post-sélection',
    consistencyTitle: 'Contrôles de cohérence',
    discardedPctLabel: '% Rejetés',
    reliabilityLabel: 'Fiabilité du résultat',
    relHigh: 'ÉLEVÉE',
    relMedium: 'MOYENNE',
    relLow: 'FAIBLE',
    validityTitle: 'Conditions de validité',
    postSelectedTitle: 'Distribution post-sélectionnée',
  },
  es: {
    ...EN,
    tabVerify: 'Verificar resultados',
    provenanceTitle: 'Procedencia declarada del resultado',
    sourceSimulation: 'Simulación (no hardware físico)',
    sourcePhysical: 'Procesador físico (QPU real)',
    runVerifyBtn: 'Ejecutar verificación y post-selección',
    consistencyTitle: 'Controles de coherencia',
    discardedPctLabel: '% Descartadas',
    reliabilityLabel: 'Fiabilidad del resultado',
    relHigh: 'ALTA',
    relMedium: 'MEDIA',
    relLow: 'BAJA',
    validityTitle: 'Condiciones de validez',
    postSelectedTitle: 'Distribución post-seleccionada',
  },
  ru: {
    ...EN,
    tabVerify: 'Проверка результатов',
    provenanceTitle: 'Заявленное происхождение результата',
    sourceSimulation: 'Симуляция (не физическое железо)',
    sourcePhysical: 'Физический процессор (реальный QPU)',
    runVerifyBtn: 'Запустить проверку и пост-селекцию',
    consistencyTitle: 'Проверки согласованности',
    discardedPctLabel: '% Отброшено',
    reliabilityLabel: 'Надёжность результата',
    relHigh: 'ВЫСОКАЯ',
    relMedium: 'СРЕДНЯЯ',
    relLow: 'НИЗКАЯ',
    validityTitle: 'Условия применимости',
    postSelectedTitle: 'Распределение после пост-селекции',
  },
  uk: {
    ...EN,
    tabVerify: 'Перевірка результатів',
    provenanceTitle: 'Заявлене походження результату',
    sourceSimulation: 'Симуляція (не фізичне залізо)',
    sourcePhysical: 'Фізичний процесор (реальний QPU)',
    runVerifyBtn: 'Запустити перевірку та пост-селекцію',
    consistencyTitle: 'Перевірки узгодженості',
    discardedPctLabel: '% Відкинуто',
    reliabilityLabel: 'Надійність результату',
    relHigh: 'ВИСОКА',
    relMedium: 'СЕРЕДНЯ',
    relLow: 'НИЗЬКА',
    validityTitle: 'Умови дійсності',
    postSelectedTitle: 'Розподіл після пост-селекції',
  },
};

export function getNoiseVerifyUi(lang: string): NoiseVerifyUiPack {
  return PACKS[resolveClassicalLang(lang)] ?? EN;
}
