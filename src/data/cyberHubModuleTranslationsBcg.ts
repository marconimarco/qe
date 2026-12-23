import type { LanguageCode } from '../types';
import type { LocalizedCyberModuleCopy } from './cyberHubModuleTranslationTypes';

type OverlayMap = Partial<Record<LanguageCode, Record<number, LocalizedCyberModuleCopy>>>;

export const CYBER_HUB_MODULES_BCG: OverlayMap = {
  en: {
    49: {
      title: 'HOW MUCH DOES POST-QUANTUM CRYPTOGRAPHY MIGRATION COST (BCG ESTIMATES)',
      description:
        'Boston Consulting Group consulting estimates (200+ large enterprises, not legal obligations) on the quantum market and PQC transition cost: 2.5%–5% of annual IT spend (€1.1–2.2B in Italy over 5–7 years). Includes a browser-only budget calculator.',
      node: 'PQC Cryptography → CBOM Scanner / Crypto-Agility (QC-06)',
      technicalScope:
        'Informative summary of the Boston Consulting Group study (consulting estimate, not legal requirement) across 200+ large enterprises: quantum computer market ($550M in 2025, possibly $2.5B in 2030, up to $5B with acceleration), enterprise spending exceeding universities and governments, adoption by sector (92% finance/insurance, 56% healthcare/biopharma, 52% industry), algorithms/software share rising from 21% to 40% (2022–2024), long-term estimated economic value $450–850B by 2040. PQC migration estimated at 2.5%–5% of annual IT spend and €1.1–2.2B in Italy over 5–7 years. Cross-links to CBOM Scanner and QC-06 without duplicating their contents.',
      deliverables: [
        'Key metrics & sector adoption summary (source: BCG estimate)',
        'Indicative PQC cost ranges & Italy estimate (5–7 years)',
        'Browser-only mini budget calculator (no data sent)',
      ],
      actionPlan: {
        whatToDo:
          'Use the BCG estimate (2.5%–5% of annual IT spend) as a starting point for multi-year budget planning, pair it with a real CBOM Scanner inventory and Crypto-Agility practices (QC-06), and validate every item with vendors and internal engineering teams.',
        deadline:
          'BCG recommendation (not a legal mandate): critical-data systems adapted by 2030, remaining systems migrated by 2035. Verify actual regulatory deadlines with advisor/audit',
        owner: 'CFO / CIO / CISO / IT Budget Owner',
        evidence:
          'Approved multi-year budget note with explicit assumptions (BCG estimate source), dated CBOM export, and priority plan grounded in actual systems.',
        riskIfSkipped:
          'Underestimated multi-year migration costs, delayed start on critical-data systems, and costlier emergency projects compared with a planned transition.',
      },
    },
  },
  de: {
    49: {
      title: 'WAS KOSTET DIE MIGRATION AUF POST-QUANTEN-KRYPTOGRAFIE (BCG-SCHÄTZUNGEN)',
      description:
        'Beratungsschätzungen der Boston Consulting Group (über 200 Großunternehmen, keine Rechtspflicht) zu Quantenmarkt und PQC-Übergang: 2,5%–5% der jährlichen IT-Ausgaben (1,1–2,2 Mrd. € in Italien in 5–7 Jahren). Mit lokalem Budgetrechner im Browser.',
      node: 'PQC-Kryptografie → CBOM-Scanner / Crypto-Agility (QC-06)',
      technicalScope:
        'Informative Zusammenfassung der BCG-Studie (Beratungsschätzung, kein Gesetz): Quantenmarkt (550 Mio. $ 2025, ggf. 2,5 Mrd. $ 2030, bis zu 5 Mrd. $ bei Beschleunigung), Unternehmensausgaben über Hochschulen/Regierungen, Initiativen (92% Finanz/Versicherung, 56% Gesundheit/Biopharma, 52% Industrie), Software/Algorithmen 21%→40% (2022–2024), langfristiger Wert 450–850 Mrd. $ bis 2040. PQC-Kosten 2,5%–5% IT-Budget; Italien 1,1–2,2 Mrd. € (5–7 Jahre).',
      deliverables: [
        'Kennzahlen & Branchenverbreitung (Quelle: BCG-Schätzung)',
        'Richtwerte PQC-Kosten & Italien-Schätzung (5–7 Jahre)',
        'Lokaler Budget-Minirechner im Browser (keine Übertragung)',
      ],
      actionPlan: {
        whatToDo:
          'BCG-Schätzung (2,5%–5% jährliches IT-Budget) als ersten Planungsrahmen nutzen, mit realem CBOM-Inventar und Crypto-Agility (QC-06) verbinden und mit Anbietern/IT validieren.',
        deadline:
          'BCG-Empfehlung (keine Rechtspflicht): kritische Daten bis 2030, übrige Systeme bis 2035. Gesetzliche Fristen mit Berater/Audit prüfen',
        owner: 'CFO / CIO / CISO / IT-Budgetverantwortlicher',
        evidence:
          'Freigegebene Mehrjahres-Budgetnotiz mit Annahmen (BCG-Quelle), datierter CBOM-Export und Prioritätenplan.',
        riskIfSkipped:
          'Unterschätzte Mehrjahreskosten, verspäteter Start bei kritischen Daten und teurere Notfallmaßnahmen.',
      },
    },
  },
  fr: {
    49: {
      title: 'COMBIEN COÛTE LA MIGRATION POST-QUANTIQUE (ESTIMATIONS BCG)',
      description:
        'Estimations de conseil Boston Consulting Group (200+ grandes entreprises, non contraignantes) : 2,5 %–5 % des dépenses IT annuelles (1,1–2,2 Md€ en Italie sur 5–7 ans). Mini-calculateur de budget local dans le navigateur.',
      node: 'Cryptographie PQC → Scanner CBOM / Crypto-Agilité (QC-06)',
      technicalScope:
        'Synthèse de l’étude BCG (estimation de conseil, pas une obligation légale) sur 200+ grandes entreprises : marché quantique (550 M$ en 2025, 2,5 Md$ possibles en 2030, jusqu’à 5 Md$ en cas d’accélération), dépenses entreprises > universités/États, initiatives (92 % finance/assurance, 56 % santé/biopharma, 52 % industrie), part logiciels/algorithmes 21 %→40 % (2022–2024), valeur long terme 450–850 Md$ d’ici 2040. Coût PQC : 2,5 %–5 % IT ; Italie 1,1–2,2 Md€ (5–7 ans).',
      deliverables: [
        'Indicateurs et adoption sectorielle (source : estimation BCG)',
        'Fourchettes de coûts PQC et estimation Italie (5–7 ans)',
        'Mini-calculateur de budget dans le navigateur (zéro envoi)',
      ],
      actionPlan: {
        whatToDo:
          'Utiliser l’estimation BCG (2,5 %–5 % du budget IT annuel) pour cadrer une réserve pluriannuelle, croiser avec le Scanner CBOM et Crypto-Agilité (QC-06) et valider auprès des fournisseurs et équipes IT.',
        deadline:
          'Recommandation BCG (non légale) : données critiques d’ici 2030, reste d’ici 2035. Échéances légales à vérifier avec conseil/audit',
        owner: 'CFO / CIO / CISO / Responsable budget IT',
        evidence:
          'Note budgétaire pluriannuelle approuvée (hypothèses BCG explicites), export CBOM daté et plan de priorités.',
        riskIfSkipped:
          'Sous-estimation des coûts pluriannuels, retard sur les données critiques et bascules d’urgence plus coûteuses.',
      },
    },
  },
  es: {
    49: {
      title: 'CUÁNTO CUESTA MIGRAR A CRIPTOGRAFÍA POST-CUÁNTICA (ESTIMACIONES BCG)',
      description:
        'Estimaciones de consultoría de Boston Consulting Group (+200 grandes empresas, no obligatorias): 2,5 %–5 % del gasto TI anual (1.100–2.200 M€ en Italia en 5–7 años). Incluye calculadora de presupuesto local en el navegador.',
      node: 'Criptografía PQC → Escáner CBOM / Crypto-Agility (QC-06)',
      technicalScope:
        'Resumen informativo del estudio BCG (estimación de consultoría, no obligación legal) sobre +200 grandes empresas: mercado cuántico (550 M$ en 2025, posible 2.500 M$ en 2030 y hasta 5.000 M$ con aceleración), gasto empresarial > universidades y gobiernos, adopción (92 % finanzas/seguros, 56 % salud/biofarma, 52 % industria), gasto en algoritmos/software 21 %→40 % (2022–2024), valor potencial largo plazo 450–850 MM$ para 2040. Coste PQC: 2,5 %–5 % TI; Italia 1,1–2,2 MM€ (5–7 años).',
      deliverables: [
        'Resumen de métricas y adopción sectorial (fuente: BCG)',
        'Rangos indicativos de coste PQC y estimación Italia (5–7 años)',
        'Mini-calculadora local en el navegador (sin envío de datos)',
      ],
      actionPlan: {
        whatToDo:
          'Usar el rango BCG (2,5 %–5 % del gasto TI anual) para planificar presupuesto plurianual, combinarlo con Escáner CBOM y Crypto-Agility (QC-06) y validarlo con proveedores y equipos técnicos.',
        deadline:
          'Recomendación BCG (no obligación legal): datos críticos para 2030, resto para 2035. Plazos regulatorios a verificar con asesor/auditoría',
        owner: 'CFO / CIO / CISO / Responsable de presupuesto TI',
        evidence:
          'Nota presupuestaria plurianual aprobada (fuente BCG explícita), export CBOM fechado y plan de prioridades.',
        riskIfSkipped:
          'Subestimación de costes plurianuales, retraso en datos críticos y proyectos de urgencia más caros.',
      },
    },
  },
  zh: {
    49: {
      title: '后量子密码迁移需要多少成本（BCG 估算）',
      description:
        '波士顿咨询（BCG）针对 200 多家大型企业的咨询估算（非法定义务）：PQC 过渡约占年度 IT 支出的 2.5%–5%（意大利 5–7 年约 11–22 亿欧元）。内置仅在浏览器运行的预算计算器。',
      node: 'PQC 密码学 → CBOM 扫描器 / 密码敏捷 (QC-06)',
      technicalScope:
        'BCG 研究摘要（咨询估算，非法定义务）：量子计算机市场 2025 年 5.5 亿美元、2030 年可能达 25 亿美元（加速情形可达 50 亿美元）；企业投入超过高校与政府；已启动比例：金融/保险 92%、医疗/生物医药 56%、工业 52%；算法与软件占比 2022–2024 年由 21% 升至 40%；2040 年潜在经济价值 4500–8500 亿美元（长期估算，非承诺）。迁移成本占年 IT 支出 2.5%–5%，意大利总计约 11–22 亿欧元（5–7 年）。',
      deliverables: [
        '关键指标与行业采纳摘要（来源：BCG 估算）',
        'PQC 成本区间与意大利 5–7 年估算',
        '浏览器本地迷你预算计算器（不发送任何数据）',
      ],
      actionPlan: {
        whatToDo:
          '以 BCG 估算（年 IT 支出 2.5%–5%）作为多年预算起点，结合 CBOM 扫描器真实清单与 QC-06 密码敏捷要求，并与供应商和内部团队逐项核验。',
        deadline:
          'BCG 建议（非法定义务）：关键数据系统 2030 年前完成，其余系统 2035 年前完成。实际法规期限需与顾问/审计核实',
        owner: 'CFO / CIO / CISO / IT 预算负责人',
        evidence:
          '获批的多年预算说明（注明 BCG 估算假设）、带日期的 CBOM 导出及优先级计划。',
        riskIfSkipped:
          '低估多年迁移成本、延误关键数据系统启动，并面临更昂贵的应急改造。',
      },
    },
  },
  ja: {
    49: {
      title: '耐量子暗号（PQC）移行にはいくらかかるか（BCG推計）',
      description:
        'BCG（大企業200社超対象）のコンサルティング推計（法的義務ではない）：PQC移行費用は年間IT支出の2.5%〜5%（イタリアは5〜7年で11〜22億ユーロ）。ブラウザ完結の予算試算ツール付き。',
      node: 'PQC暗号 → CBOMスキャナ / 暗号アジリティ (QC-06)',
      technicalScope:
        'BCG調査の要旨（法的義務ではなく推計）：量子コンピュータ市場は2025年5.5億ドル、2030年25億ドル（加速時は最大50億ドル）。企業投資は大学・政府を超過。着手率：金融・保険92%、医療・バイオ56%、製造・産業52%。アルゴリズム/ソフト比率は2022〜2024年で21%→40%。2040年の潜在価値4,500〜8,500億ドル（長期推計）。移行コストは年間IT支出の2.5%〜5%、イタリア全体で11〜22億ユーロ（5〜7年）。',
      deliverables: [
        '主要指標と業種別着手率（出典：BCG推計）',
        'PQCコスト目安とイタリア推計（5〜7年）',
        'ブラウザ内ミニ予算計算機（データ送信なし）',
      ],
      actionPlan: {
        whatToDo:
          'BCG推計（年間IT支出の2.5%〜5%）を複数年予算の初期目安とし、CBOMスキャナのインベントリとQC-06の暗号アジリティを組み合わせ、ベンダーと社内ITで精査する。',
        deadline:
          'BCG推奨（法的義務ではない）：重要データ系は2030年まで、その他は2035年まで。法規制期限は顧問・監査で確認',
        owner: 'CFO / CIO / CISO / IT予算責任者',
        evidence:
          'BCG推計の前提を明記した承認済み複数年予算メモ、日付入りCBOM出力、優先順位計画。',
        riskIfSkipped:
          '複数年移行費用の過小見積もり、重要データ系着手の遅れ、割高な緊急対応リスク。',
      },
    },
  },
  ko: {
    49: {
      title: '양자내성암호(PQC) 전환 비용은 얼마인가 (BCG 추정치)',
      description:
        '보스턴컨설팅그룹(BCG)의 대기업 200곳 이상 대상 컨설팅 추정치(법적 의무 아님): PQC 전환 비용은 연간 IT 지출의 2.5%–5%(이탈리아 5–7년 총 11–22억 유로). 브라우저 전용 예산 계산기 포함.',
      node: 'PQC 암호 → CBOM 스캐너 / 암호 민첩성 (QC-06)',
      technicalScope:
        'BCG 연구 요약(법적 의무가 아닌 컨설팅 추정): 양자컴퓨터 시장 2025년 5.5억 달러, 2030년 25억 달러 가능(가속 시 최대 50억 달러). 기업 지출이 대학·정부를 추월. 착수율: 금융·보험 92%, 헬스케어·바이오 56%, 산업 52%. 알고리즘·SW 비중 2022–2024년 21%→40%. 2040년 잠재 경제 가치 4,500–8,500억 달러(장기 추정). 전환 비용은 연 IT 지출의 2.5%–5%, 이탈리아 11–22억 유로(5–7년).',
      deliverables: [
        '핵심 지표 및 업종별 도입률 요약(출처: BCG 추정)',
        'PQC 비용 범위 및 이탈리아 추정(5–7년)',
        '브라우저 전용 미니 예산 계산기(데이터 전송 없음)',
      ],
      actionPlan: {
        whatToDo:
          'BCG 추정(연 IT 지출의 2.5%–5%)을 다년 예산 수립의 출발점으로 삼고 CBOM 스캐너 인벤토리와 QC-06 암호 민첩성을 결합해 공급사 및 내부 팀과 검증합니다.',
        deadline:
          'BCG 권고(법적 의무 아님): 핵심 데이터 시스템 2030년, 나머지 2035년. 실제 규제 기한은 자문/감사 확인',
        owner: 'CFO / CIO / CISO / IT 예산 담당자',
        evidence:
          'BCG 가정 명시 승인 다년 예산 문서, 날짜가 기록된 CBOM 내보내기, 우선순위 계획.',
        riskIfSkipped:
          '다년 전환 비용 과소 산정, 핵심 데이터 시스템 착수 지연 및 고비용 긴급 대응 발생.',
      },
    },
  },
  ru: {
    49: {
      title: 'СКОЛЬКО СТОИТ ПЕРЕХОД НА ПОСТКВАНТОВУЮ КРИПТОГРАФИЮ (ОЦЕНКИ BCG)',
      description:
        'Консалтинговые оценки Boston Consulting Group (более 200 крупных компаний, не юридическое требование): переход на PQC — 2,5%–5% годовых ИТ-расходов (1,1–2,2 млрд € в Италии за 5–7 лет). Встроен локальный калькулятор бюджета.',
      node: 'PQC-криптография → CBOM-сканер / Crypto-Agility (QC-06)',
      technicalScope:
        'Обзор исследования BCG (оценка, не закон): рынок квантовых компьютеров 550 млн $ (2025), возможно 2,5 млрд $ (2030) и до 5 млрд $ при ускорении; расходы бизнеса превысили вузы и государства; инициативы запущены у 92% финансы/страхование, 56% здравоохранение/биофарма, 52% промышленность; доля алгоритмов/ПО выросла с 21% до 40% (2022–2024); долгосрочный потенциал 450–850 млрд $ к 2040 г. Стоимость PQC: 2,5%–5% ИТ-бюджета; Италия 1,1–2,2 млрд € (5–7 лет).',
      deliverables: [
        'Ключевые показатели и внедрение по отраслям (оценка BCG)',
        'Ориентиры затрат PQC и оценка для Италии (5–7 лет)',
        'Локальный мини-калькулятор бюджета в браузере (без отправки данных)',
      ],
      actionPlan: {
        whatToDo:
          'Используйте оценку BCG (2,5%–5% годового ИТ-бюджета) как стартовый ориентир многолетнего плана, свяжите её с CBOM-сканером и QC-06 и уточните с поставщиками и ИТ-командой.',
        deadline:
          'Рекомендация BCG (не закон): критичные данные до 2030 г., остальные системы до 2035 г. Реальные сроки уточнить с консультантом/аудитом',
        owner: 'CFO / CIO / CISO / Ответственный за ИТ-бюджет',
        evidence:
          'Утверждённая бюджетная записка с допущениями BCG, датированный экспорт CBOM и план приоритетов.',
        riskIfSkipped:
          'Недооценка многолетних затрат, задержка миграции критичных данных и дорогостоящие срочные работы.',
      },
    },
  },
  uk: {
    49: {
      title: 'СКІЛЬКИ КОШТУЄ ПЕРЕХІД НА ПОСТКВАНТОВУ КРИПТОГРАФІЮ (ОЦІНКИ BCG)',
      description:
        'Консалтингові оцінки Boston Consulting Group (понад 200 великих компаній, не юридичний обов’язок): перехід на PQC — 2,5%–5% річних ІТ-витрат (1,1–2,2 млрд € в Італії за 5–7 років). Вбудований локальний калькулятор бюджету.',
      node: 'PQC-криптографія → CBOM-сканер / Crypto-Agility (QC-06)',
      technicalScope:
        'Огляд дослідження BCG (оцінка, не закон): ринок квантових комп’ютерів 550 млн $ (2025), можливо 2,5 млрд $ (2030) і до 5 млрд $ за прискорення; витрати бізнесу перевищили університети та уряди; ініціативи запущено у 92% фінанси/страхування, 56% охорона здоров’я/біофарма, 52% промисловість; частка алгоритмів/ПЗ зросла з 21% до 40% (2022–2024); довгостроковий потенціал 450–850 млрд $ до 2040 р. Вартість PQC: 2,5%–5% ІТ-бюджету; Італія 1,1–2,2 млрд € (5–7 років).',
      deliverables: [
        'Ключові показники та впровадження за галузями (оцінка BCG)',
        'Орієнтири витрат PQC та оцінка для Італії (5–7 років)',
        'Локальний мінікалькулятор бюджету в браузері (без надсилання даних)',
      ],
      actionPlan: {
        whatToDo:
          'Використовуйте оцінку BCG (2,5%–5% річного ІТ-бюджету) як стартовий орієнтир багаторічного плану, поєднайте її з CBOM-сканером та QC-06 і перевірте з постачальниками й ІТ-командою.',
        deadline:
          'Рекомендація BCG (не закон): критичні дані до 2030 р., решта систем до 2035 р. Реальні строки перевірити з консультантом/аудитом',
        owner: 'CFO / CIO / CISO / Відповідальний за ІТ-бюджет',
        evidence:
          'Затверджена бюджетна записка з припущеннями BCG, датований експорт CBOM і план пріоритетів.',
        riskIfSkipped:
          'Недооцінка багаторічних витрат, затримка міграції критичних даних і дорогі термінові роботи.',
      },
    },
  },
};
