import type { LanguageCode } from '../types';
import type { LocalizedCyberModuleCopy } from './cyberHubModuleTranslationTypes';

type OverlayMap = Partial<Record<LanguageCode, Record<number, LocalizedCyberModuleCopy>>>;

export const CYBER_HUB_MODULES_DEC2026B: OverlayMap = {
  en: {
    6: {
      title: 'CRYPTO-AGILITY AS A SERVICE',
      description:
        'Active guide and checklist to replace cryptographic algorithms without rewriting applications (CBOM inventory, configurable interfaces, hybrid dual-mode X25519+ML-KEM-768, no silent downgrade, tests & rollback). Optional consulting remains separate and ON REQUEST.',
      node: 'PQC Cryptography → CBOM Scanner / JSON-YAML Policy',
      technicalScope:
        'Active platform guide with JSON/YAML console and 7-pillar checklist: algorithm swap without rewrite, continuous CBOM inventory, centralized interfaces/configs, hybrid dual-mode (e.g. X25519+ML-KEM-768), ban on silent downgrade to weak algorithms, tests & rollback, vendor/developer questions. Advisory/integration services: separate (ON REQUEST).',
      deliverables: [
        'Active Crypto-Agility guide & checklist in the Hub',
        'Exportable JSON/YAML policy (hybrid / PQC / transitional)',
        'Vendor questionnaire (algorithms, update times, PQC roadmap)',
      ],
      actionPlan: {
        whatToDo:
          'Keep inventory updated via CBOM Scanner, decouple algorithms/parameters from app code via interfaces/configs, run hybrid dual-mode (e.g. X25519+ML-KEM-768), block silent downgrades, prepare tests/rollback, and ask vendors about supported algorithms, update lead times, and PQC roadmap.',
        deadline: 'Start in new builds and renewals; applicable deadlines to verify with advisor/audit',
        owner: 'Enterprise Architect / Lead Developer / CISO',
        evidence:
          'Dated CBOM inventory, versioned crypto policy (JSON/YAML), algorithm-swap & rollback test results, written vendor responses.',
        riskIfSkipped:
          'High rewrite cost for rigid apps, silent downgrade risk to weak algorithms, and slow response to future vulnerabilities.',
      },
    },
    46: {
      title: 'BANKS & POST-QUANTUM MIGRATION: THE NSA ADVISORY',
      description:
        'Practical reading of the Dec 2, 2026 NSA announcement urging faster PQC adoption, including potential weakening from advanced AI. No public proof exists that current standards are broken: it is a call to accelerate plans, not an active breach alert.',
      node: 'PQC Cryptography → CBOM Scanner',
      technicalScope:
        'Informative guide for banks and regulated firms on the Dec 2, 2026 NSA notice: honest distinction between proactive acceleration and no public compromise, operational priorities (CBOM, data secrecy/HNDL classification, NIST FIPS 203/204/205 where available, crypto-agility, suppliers, budget & owners). Major Italian banking groups already started autonomous plans; this card clarifies what to ask your bank or supplier.',
      deliverables: [
        'Operational summary of the Dec 2, 2026 NSA notice',
        'Alignment checklist for banks & critical suppliers',
        'Direct link to Zero-Upload local CBOM Scanner',
      ],
      actionPlan: {
        whatToDo:
          'Map systems and algorithms with CBOM Scanner, classify data by secrecy duration and HNDL risk, adopt NIST FIPS 203/204/205 where available, preserve crypto-agility, include suppliers in plans, and assign budget and owners.',
        deadline: 'Immediate start on CBOM inventory & governance; regulatory deadlines to verify with advisor/audit',
        owner: 'CISO / CIO / ICT Procurement / Risk Management',
        evidence:
          'Dated CBOM export (.cdx.json), HNDL archive classification, written bank/supplier PQC roadmaps, and approved budget plan.',
        riskIfSkipped:
          'Delayed HNDL exposure on long-term confidential data, unmapped vendor dependencies, and rushed remediation if rules or threats accelerate.',
      },
    },
    47: {
      title: 'QUANTUM IN ITALIAN PHARMA: THE DOMPÉ CASE STUDY',
      description:
        'Hype-free Italian case study on Dompé, Exscalate and the MoSeGad project with CINECA: VQE on 12 simulated qubits (molecular geometry) and quantum annealing on D-Wave (8 protein-ligand complexes: 6 valid, 2 optimal). No industrial advantage proven over classical methods.',
      node: 'Quantum Applications Observatory',
      technicalScope:
        'Neutral analysis of Dompé/Exscalate with CINECA (MoSeGad): clear separation between early research and validated industrial pipelines, and between classical emulation (12 simulated qubits for small molecules) vs physical D-Wave annealing hardware (mentioned strictly within this case study, not as an integrable platform provider). No drug was discovered faster or cheaper via quantum.',
      deliverables: [
        'Dompé / Exscalate / MoSeGad case study card',
        'Technical distinction: classical emulation vs physical hardware',
        'Pre-investment evaluation checklist for quantum pilots',
      ],
      actionPlan: {
        whatToDo:
          'Before investing, pick bounded real problems and always benchmark quantum/hybrid approaches against the best classical method at equal quality, time, and cost (including data prep and result interpretation).',
        deadline: 'Exploratory evaluation only; no mandatory regulatory or industrial deadline (verify case by case)',
        owner: 'R&D / Innovation Lead / CIO / Budget Owner',
        evidence:
          'Comparative quantum vs classical benchmark doc with uniform metrics, end-to-end cost estimate, and research vs production separation.',
        riskIfSkipped:
          'Oversized investments driven by unproven hype, confusion between emulation and real hardware advantage, and missed mature classical alternatives.',
      },
    },
    48: {
      title: 'CYBER SOLIDARITY ACT: EU SUPPORT FOR MAJOR INCIDENTS',
      description:
        'EU Regulation 2025/38 (in force Feb 4, 2025) and draft Italian decree discussed mid-December 2026 (not yet final). Adds no broad new compliance duties or fines like NIS2/CRA, is not a damage-reimbursement fund, and support access is not automatic.',
      node: 'Incident Response (SOC-06)',
      technicalScope:
        'Informative guide to EU Reg. 2025/38 (3 pillars: European Cyber Alert System, Cyber Emergency Mechanism, Incident Review), ACN/CSIRT Italia role, voluntary regional CSIRT network, and EU Cybersecurity Reserve (48h response to requests, not intervention completion). Draft Italian decree under review mid-Dec 2026 (update once final). Includes comparison table vs NIS2 & CRA and cross-link to SOC-06.',
      deliverables: [
        'EU Reg. 2025/38 overview & Dec 2026 Italian decree status',
        'Comparison table: NIS2 vs Cyber Resilience Act vs Cyber Solidarity Act',
        'Incident response integration checklist (linked to SOC-06)',
      ],
      actionPlan: {
        whatToDo:
          'Update the incident response plan (see SOC-06) with escalation channels to CSIRT Italia/ACN and regional CSIRT, check specialist vendor dependencies, evaluate voluntary coordinated exercises, and define safe threat-intel sharing respecting privacy/confidentiality.',
        deadline: 'Review within annual IR cycles; final Italian transposition to verify with advisor/audit',
        owner: 'CISO / Incident Response Lead / Legal / DPO',
        evidence:
          'Updated IR plan with ACN/CSIRT Italia channels, IR vendor contract review, voluntary exercise minutes, and privacy-compliant intel-sharing procedure.',
        riskIfSkipped:
          'Incomplete readiness for public escalation channels, mistaken expectations on EU Reserve guarantees/timelines, or confusion with unchanged NIS2/GDPR notification duties.',
      },
    },
  },
  de: {
    6: {
      title: 'CRYPTO-AGILITY AS A SERVICE',
      description:
        'Aktiver Leitfaden & Checkliste zum Austausch kryptografischer Algorithmen ohne Code-Neuschreibung (CBOM-Inventar, konfigurierbare Schnittstellen, Hybrid X25519+ML-KEM-768, kein stilles Downgrade, Tests & Rollback). Optionale Beratung separat AUF ANFRAGE.',
      node: 'PQC-Kryptografie → CBOM-Scanner / JSON-YAML-Richtlinie',
      technicalScope:
        'Aktive Plattform-Anleitung mit JSON/YAML-Konsole und 7-Punkte-Checkliste. Zusätzliche Beratungs- und Integrationsleistungen: separat (AUF ANFRAGE).',
      deliverables: [
        'Aktive Crypto-Agility-Anleitung & Checkliste im Hub',
        'Exportierbare JSON/YAML-Richtlinie',
        'Lieferantenfragen (Algorithmen, Update-Zeiten, PQC-Roadmap)',
      ],
      actionPlan: {
        whatToDo:
          'CBOM-Inventar pflegen, Algorithmen über Schnittstellen/Konfiguration entkoppeln, Hybridbetrieb (X25519+ML-KEM-768) einplanen, stilles Downgrade verbieten, Tests/Rollback prüfen und Anbieter befragen.',
        deadline: 'Bei Neuprojekten & Verlängerungen; Fristen mit Berater/Audit prüfen',
        owner: 'Enterprise Architect / Lead Developer / CISO',
        evidence: 'Datiertes CBOM, versionierte Policy (JSON/YAML), Rollback-Testergebnisse, Anbieterantworten.',
        riskIfSkipped: 'Hohe Umbaukosten, Risiko stiller Downgrades und verzögerte Reaktion auf neue Schwachstellen.',
      },
    },
    46: {
      title: 'BANKEN & PQC-MIGRATION: DER NSA-HINWEIS',
      description:
        'Sachliche Einordnung der NSA-Mitteilung vom 2. Dez. 2026 zur Beschleunigung von PQC (auch wegen möglicher KI-Risiken). Kein öffentlicher Nachweis eines Bruchs aktueller Standards — ein Aufruf zur Beschleunigung, kein akuter Kompromittierungsalarm.',
      node: 'PQC-Kryptografie → CBOM-Scanner',
      technicalScope:
        'Leitfaden für Banken & regulierte Unternehmen zum NSA-Hinweis (2. Dez. 2026): CBOM, HNDL-Klassifizierung, NIST FIPS 203/204/205, Crypto-Agility, Lieferanten, Budget & Verantwortliche.',
      deliverables: [
        'Zusammenfassung des NSA-Hinweises (2. Dez. 2026)',
        'Checkliste für Banken und kritische Dienstleister',
        'Direktlink zum lokalen Zero-Upload CBOM-Scanner',
      ],
      actionPlan: {
        whatToDo:
          'Systeme mit CBOM erfassen, Daten nach Schutzfrist/HNDL einstufen, FIPS 203/204/205 wo verfügbar einsetzen, Crypto-Agility sichern, Lieferanten einbinden und Budget festlegen.',
        deadline: 'Sofortiger Start für CBOM/Governance; gesetzliche Fristen mit Berater/Audit prüfen',
        owner: 'CISO / CIO / IT-Einkauf / Risikomanagement',
        evidence: 'Datierter CBOM-Export, HNDL-Einstufung, Anbieter-Roadmaps, freigegebenes Budget.',
        riskIfSkipped: 'Verzögerte Reaktion auf HNDL-Risiken und ungeklärte Lieferantenabhängigkeiten.',
      },
    },
    47: {
      title: 'QUANTUM IN DER ITALIENISCHEN PHARMA: FALLSTUDIE DOMPÉ',
      description:
        'Nüchterne Fallstudie zu Dompé, Exscalate und MoSeGad (CINECA): VQE mit 12 simulierten Qubits und D-Wave Annealing (8 Komplexe: 6 gültig, 2 optimal). Kein industrieller Vorteil gegenüber klassischen Methoden belegt.',
      node: 'Observatorium Quantenanwendungen',
      technicalScope:
        'Neutrale Einordnung ohne Hype: Trennung Forschung vs. Produktion sowie Emulation vs. physische D-Wave-Hardware (nur in dieser Fallstudie erwähnt, kein integrierbarer Anbieter).',
      deliverables: [
        'Fallstudie Dompé / Exscalate / MoSeGad',
        'Abgrenzung: klassische Emulation vs. echte Hardware',
        'Checkliste vor Quanten-Investitionen',
      ],
      actionPlan: {
        whatToDo:
          'Reale, abgegrenzte Probleme wählen und stets mit der besten klassischen Methode nach Qualität, Zeit und Kosten (inkl. Datenvorbereitung) vergleichen.',
        deadline: 'Nur explorative Bewertung; keine verbindliche Pflichtfrist',
        owner: 'F&E / Innovation Lead / CIO / Budgetverantwortliche',
        evidence: 'Vergleichs-Benchmark Quantum vs. Klassisch mit einheitlichen Metriken.',
        riskIfSkipped: 'Überhöhte Investitionen aufgrund unbelegter Erwartungen.',
      },
    },
    48: {
      title: 'CYBER SOLIDARITY ACT: EU-HILFE BEI SCHWEREN VORFALL',
      description:
        'EU-Verordnung 2025/38 (seit 4. Feb. 2025) & italienischer Dekretentwurf (Mitte Dez. 2026, noch nicht final). Keine neuen allgemeinen Pflichten/Bußgelder wie NIS2/CRA, kein Schadensfonds, kein automatischer Anspruch.',
      node: 'Incident Response (SOC-06)',
      technicalScope:
        'Drei Säulen (Warnsystem, Notfallmechanismus, Incident Review), ACN/CSIRT Italia, freiwilliges regionales CSIRT-Netz und EU-Cyberreserve (48 Std. Antwortzeit auf Antrag, nicht Abschluss). Querverweis auf SOC-06.',
      deliverables: [
        'Überblick VO (EU) 2025/38 & Dekretstatus (Dez. 2026)',
        'Vergleichstabelle: NIS2 vs. CRA vs. Cyber Solidarity Act',
        'Integrations-Checkliste für Incident Response (SOC-06)',
      ],
      actionPlan: {
        whatToDo:
          'IR-Plan (SOC-06) um Eskalationskanäle zu CSIRT Italia/ACN ergänzen, Dienstleister prüfen, freiwillige Übungen bewerten und sicheres Threat-Intel-Sharing regeln.',
        deadline: 'Im jährlichen IR-Zyklus prüfen; finales nationales Gesetz mit Berater/Audit abgleichen',
        owner: 'CISO / Incident Response Lead / Legal / DPO',
        evidence: 'Aktualisierter IR-Plan, Lieferantenprüfung, Übungsprotokolle.',
        riskIfSkipped: 'Lücken bei öffentlichen Meldewegen und falsche Erwartungen an EU-Hilfen.',
      },
    },
  },
  fr: {
    6: {
      title: 'CRYPTO-AGILITY AS A SERVICE',
      description:
        'Guide actif et checklist pour remplacer les algorithmes sans réécrire les applications (inventaire CBOM, interfaces configurables, mode hybride X25519+ML-KEM-768, pas de repli silencieux, tests & rollback). Conseil optionnel séparé SUR DEMANDE.',
      node: 'Cryptographie PQC → Scanner CBOM / Politique JSON-YAML',
      technicalScope:
        'Guide actif avec console JSON/YAML et checklist en 7 piliers. Prestations de conseil/intégration : séparées (SUR DEMANDE).',
      deliverables: ['Guide & checklist actifs', 'Politique JSON/YAML exportable', 'Questionnaire fournisseurs PQC'],
      actionPlan: {
        whatToDo:
          'Maintenir le CBOM, découpler les algorithmes via configuration, prévoir le mode hybride (X25519+ML-KEM-768), interdire le repli faible silencieux, tester le rollback et interroger les fournisseurs.',
        deadline: 'Nouveaux projets et renouvellements ; échéances à vérifier avec conseiller/audit',
        owner: 'Architecte Entreprise / Lead Dev / CISO',
        evidence: 'CBOM daté, politique JSON/YAML versionnée, tests de rollback, réponses fournisseurs.',
        riskIfSkipped: 'Réécritures coûteuses, repli silencieux vers des algorithmes faibles.',
      },
    },
    46: {
      title: 'BANQUES & MIGRATION PQC : L’ALERTE NSA',
      description:
        'Lecture pratique de l’annonce NSA du 2 déc. 2026 appelant à accélérer le PQC (y compris face à l’IA avancée). Aucune preuve publique de rupture des standards : c’est un appel à accélérer, pas une alerte de compromission active.',
      node: 'Cryptographie PQC → Scanner CBOM',
      technicalScope:
        'Priorités opérationnelles pour banques et entreprises régulées : CBOM, HNDL, FIPS 203/204/205, crypto-agilité, fournisseurs, budget et responsables.',
      deliverables: ['Synthèse avis NSA (2 déc. 2026)', 'Checklist banques & fournisseurs', 'Lien Scanner CBOM local'],
      actionPlan: {
        whatToDo:
          'Cartographier via CBOM, classer les données HNDL, adopter FIPS 203/204/205 si disponibles, garder la crypto-agilité, impliquer les fournisseurs et allouer un budget.',
        deadline: 'Démarrage immédiat CBOM/gouvernance ; échéances à vérifier avec conseiller/audit',
        owner: 'CISO / CIO / Achats ICT / Risques',
        evidence: 'Export CBOM daté, classification HNDL, feuilles de route fournisseurs, budget approuvé.',
        riskIfSkipped: 'Exposition HNDL prolongée et dépendances fournisseurs non maîtrisées.',
      },
    },
    47: {
      title: 'QUANTIQUE EN PHARMA ITALIENNE : LE CAS DOMPÉ',
      description:
        'Étude de cas sans hype sur Dompé, Exscalate et MoSeGad (CINECA) : VQE sur 12 qubits simulés et annealing D-Wave (8 complexes : 6 valides, 2 optimaux). Aucun avantage industriel démontré face au classique.',
      node: 'Observatoire Applications Quantiques',
      technicalScope:
        'Distinction recherche vs production et émulation vs matériel D-Wave (cité uniquement dans ce cas d’étude, non intégrable).',
      deliverables: ['Fiche Dompé / Exscalate / MoSeGad', 'Distinction émulation vs matériel', 'Checklist pré-investissement'],
      actionPlan: {
        whatToDo:
          'Choisir des problèmes délimités et toujours comparer au meilleur algorithme classique à qualité, délais et coûts égaux.',
        deadline: 'Évaluation exploratoire uniquement ; aucune obligation réglementaire',
        owner: 'R&D / Innovation / CIO / Budget',
        evidence: 'Benchmark comparatif quantique vs classique et coûts complets.',
        riskIfSkipped: 'Investissements excessifs fondés sur des attentes non démontrées.',
      },
    },
    48: {
      title: 'CYBER SOLIDARITY ACT : AIDE UE EN CAS D’INCIDENT GRAVE',
      description:
        'Règlement UE 2025/38 (en vigueur le 4 fév. 2025) et projet de décret italien (mi-déc. 2026, non définitif). Pas de nouvelles obligations générales ni sanctions comme NIS2/CRA, pas de fonds d’indemnisation, accès non automatique.',
      node: 'Réponse aux incidents (SOC-06)',
      technicalScope:
        'Trois piliers, ACN/CSIRT Italia, réseau régional volontaire, Réserve UE (réponse à la demande sous 48 h, pas fin d’intervention). Lien croisé avec SOC-06.',
      deliverables: ['Synthèse UE 2025/38 & décret italien', 'Comparatif NIS2 / CRA / CSA', 'Checklist intégration SOC-06'],
      actionPlan: {
        whatToDo:
          'Mettre à jour le plan IR (SOC-06) avec les canaux CSIRT Italia/ACN, vérifier les prestataires IR et formaliser le partage de threat intelligence.',
        deadline: 'Revue annuelle IR ; texte national final à vérifier avec conseiller/audit',
        owner: 'CISO / Incident Response / Legal / DPO',
        evidence: 'Plan IR mis à jour, revue contrats, comptes rendus d’exercices volontaires.',
        riskIfSkipped: 'Mauvaise préparation aux canaux publics et confusion avec les notifications NIS2/RGPD.',
      },
    },
  },
  es: {
    6: {
      title: 'CRYPTO-AGILITY AS A SERVICE',
      description:
        'Guía activa y checklist para sustituir algoritmos sin reescribir aplicaciones (inventario CBOM, interfaces configurables, modo híbrido X25519+ML-KEM-768, bloqueo de downgrade silencioso, pruebas y rollback). Consultoría opcional aparte BAJO SOLICITUD.',
      node: 'Criptografía PQC → Escáner CBOM / Política JSON-YAML',
      technicalScope:
        'Guía activa en plataforma con consola JSON/YAML y checklist de 7 pilares. Servicios de consultoría: separados (BAJO SOLICITUD).',
      deliverables: ['Guía y checklist activos', 'Política JSON/YAML exportable', 'Cuestionario proveedores PQC'],
      actionPlan: {
        whatToDo:
          'Mantener el CBOM, separar algoritmos del código mediante configuración, prever doble operación híbrida (X25519+ML-KEM-768), impedir downgrade débil, probar rollback y preguntar a proveedores.',
        deadline: 'Nuevos desarrollos y renovaciones; plazos a verificar con asesor/auditoría',
        owner: 'Arquitecto / Lead Dev / CISO',
        evidence: 'CBOM fechado, política JSON/YAML versionada, pruebas rollback, respuestas de proveedores.',
        riskIfSkipped: 'Costosas reescrituras y riesgo de downgrade silencioso a algoritmos débiles.',
      },
    },
    46: {
      title: 'BANCOS Y MIGRACIÓN PQC: LA ALERTA NSA',
      description:
        'Lectura práctica del anuncio de la NSA del 2 dic. 2026 instando a acelerar PQC (también ante IA avanzada). No hay prueba pública de ruptura: es un llamamiento a acelerar planes, no una alerta de compromiso activo.',
      node: 'Criptografía PQC → Escáner CBOM',
      technicalScope:
        'Prioridades para bancos y empresas reguladas: CBOM, HNDL, NIST FIPS 203/204/205, crypto-agility, proveedores, presupuesto y responsables.',
      deliverables: ['Resumen aviso NSA (2 dic. 2026)', 'Checklist bancos y proveedores', 'Acceso a Escáner CBOM local'],
      actionPlan: {
        whatToDo:
          'Mapear con CBOM, clasificar por confidencialidad/HNDL, adoptar FIPS 203/204/205 donde existan, mantener crypto-agility, incluir proveedores y asignar presupuesto.',
        deadline: 'Inicio inmediato de CBOM/gobernanza; plazos regulatorios a verificar con asesor/auditoría',
        owner: 'CISO / CIO / Compras TIC / Riesgos',
        evidence: 'Export CBOM fechado, clasificación HNDL, roadmaps de proveedores y presupuesto aprobado.',
        riskIfSkipped: 'Exposición HNDL tardía y dependencias no mapeadas.',
      },
    },
    47: {
      title: 'CUÁNTICA EN FARMA ITALIANA: EL CASO DOMPÉ',
      description:
        'Caso de estudio sin hype sobre Dompé, Exscalate y MoSeGad (CINECA): VQE en 12 qubits simulados y annealing en D-Wave (8 complejos: 6 válidos, 2 óptimos). Sin ventaja industrial demostrada frente a lo clásico.',
      node: 'Observatorio de Aplicaciones Cuánticas',
      technicalScope:
        'Distinción clara entre investigación y producción, y entre emulación clásica y hardware D-Wave (citado solo en este caso de estudio, no integrable).',
      deliverables: ['Caso Dompé / Exscalate / MoSeGad', 'Emulación clásica vs hardware real', 'Checklist antes de invertir'],
      actionPlan: {
        whatToDo:
          'Elegir problemas delimitados y comparar siempre con el mejor método clásico en calidad, tiempos y costes totales.',
        deadline: 'Evaluación exploratoria; sin urgencia normativa obligatoria',
        owner: 'I+D / Innovación / CIO / Presupuesto',
        evidence: 'Benchmark comparativo cuántico vs clásico con métricas homogéneas.',
        riskIfSkipped: 'Inversiones sobredimensionadas basadas en expectativas no probadas.',
      },
    },
    48: {
      title: 'CYBER SOLIDARITY ACT: AYUDA UE ANTE INCIDENTES GRAVES',
      description:
        'Reglamento UE 2025/38 (vigente 4 feb. 2025) y borrador italiano (mediados dic. 2026, aún no definitivo). Sin nuevas obligaciones generales ni sanciones como NIS2/CRA, no es fondo de indemnización y el acceso no es automático.',
      node: 'Respuesta a incidentes (SOC-06)',
      technicalScope:
        'Tres pilares, ACN/CSIRT Italia, red regional voluntaria y Reserva UE (respuesta en 48 h a la solicitud, no fin de intervención). Referencia cruzada a SOC-06.',
      deliverables: ['Marco UE 2025/38 y estado decreto italiano', 'Comparativa NIS2 / CRA / CSA', 'Checklist integración SOC-06'],
      actionPlan: {
        whatToDo:
          'Actualizar el plan IR (SOC-06) con canales CSIRT Italia/ACN, revisar proveedores especializados y definir compartición segura de threat intelligence.',
        deadline: 'Revisión anual de IR; texto italiano final a verificar con asesor/auditoría',
        owner: 'CISO / Incident Response / Legal / DPO',
        evidence: 'Plan IR actualizado, revisión de contratos y actas de ejercicios voluntarios.',
        riskIfSkipped: 'Preparación incompleta y confusión respecto a notificaciones NIS2/RGPD.',
      },
    },
  },
  zh: {
    6: {
      title: '密码敏捷性服务（CRYPTO-AGILITY）',
      description:
        '已上线的指南与清单：无需重写应用即可替换加密算法（CBOM 清单、可配置接口、X25519+ML-KEM-768 混合双轨、禁止静默降级、测试与回滚）。可选咨询服务另行按需提供。',
      node: 'PQC 密码学 → CBOM 扫描器 / JSON-YAML 策略',
      technicalScope: '平台已启用指南（含 JSON/YAML 控制台与 7 大支柱清单）。咨询/集成服务：单独标注（按需）。',
      deliverables: ['已启用指南与清单', '可导出 JSON/YAML 策略', '供应商 PQC 问卷'],
      actionPlan: {
        whatToDo: '持续更新 CBOM，通过配置与接口解耦算法，部署混合双轨，禁止静默降级，完善测试与回滚并问询供应商。',
        deadline: '新项目与续约阶段启动；适用期限请与顾问/审计核实',
        owner: '企业架构师 / 主开发 / CISO',
        evidence: '带日期 CBOM、版本化策略文件、回滚测试记录与供应商书面答复。',
        riskIfSkipped: '高昂的应用重写成本以及静默降级至弱算法的风险。',
      },
    },
    46: {
      title: '银行与后量子迁移：NSA 警示解读',
      description:
        '务实解读 2026 年 12 月 2 日 NSA 加速 PQC 采用的公告（含高级 AI 潜在削弱风险）。尚无现行标准已被攻破的公开证据：这是加速呼吁，而非已遭入侵警报。',
      node: 'PQC 密码学 → CBOM 扫描器',
      technicalScope: '面向银行与受监管企业的行动要点：CBOM、HNDL 分级、NIST FIPS 203/204/205、密码敏捷、供应商、预算与责任人。',
      deliverables: ['NSA 公告要点（2026-12-02）', '银行与供应商对齐清单', '本地 CBOM 扫描器直达'],
      actionPlan: {
        whatToDo: '使用 CBOM 梳理算法、按保密期与 HNDL 分级、采用 FIPS 203/204/205、保持密码敏捷、纳入供应商并落实预算与责任人。',
        deadline: '立即启动 CBOM 与治理；监管期限请与顾问/审计核实',
        owner: 'CISO / CIO / IT 采购 / 风险管理',
        evidence: 'CBOM 导出、HNDL 分类表、银行/供应商路线图与获批预算。',
        riskIfSkipped: '长期机密数据面临 HNDL 延迟风险与未掌握的供应链依赖。',
      },
    },
    47: {
      title: '意大利制药中的量子计算：Dompé 案例',
      description:
        '无炒作案例分析：Dompé、Exscalate 与 CINECA 的 MoSeGad 项目（12 量子比特模拟 VQE 与 D-Wave 量子退火 8 组复合物：6 有效、2 最优）。尚未证明相对经典方法的工业优势。',
      node: '量子应用观察站',
      technicalScope: '明确区分早期研究与生产管线、经典模拟与 D-Wave 物理硬件（仅在本案例中提及，非平台可集成厂商）。',
      deliverables: ['Dompé / Exscalate / MoSeGad 案例', '模拟 vs 物理硬件区分', '投资前评估清单'],
      actionPlan: {
        whatToDo: '投资前选择边界清晰的真实问题，始终在同等质量、时间与全链路成本下对比最佳经典方法。',
        deadline: '仅探索性评估，无强制监管期限',
        owner: '研发 / 创新负责人 / CIO / 预算负责人',
        evidence: '口径统一的量子 vs 经典对比基准报告。',
        riskIfSkipped: '因未经证实的预期导致过度投资。',
      },
    },
    48: {
      title: '网络团结法案：欧盟重大事件援助机制',
      description:
        '欧盟法规 2025/38（2025-02-04 生效）及 2026 年 12 月中旬讨论的意大利法令草案（尚未最终定稿）。不像 NIS2/CRA 引入普遍义务或罚款，非赔付基金，援助亦非自动获批。',
      node: '事件响应 (SOC-06)',
      technicalScope: '三大支柱、ACN/CSIRT Italia、自愿性区域 CSIRT 网络及欧盟网络安全储备（48 小时内答复请求，非完成处置）。与 SOC-06 交叉关联。',
      deliverables: ['EU 2025/38 与法令草案状态', 'NIS2 / CRA / CSA 对比表', 'SOC-06 联动清单'],
      actionPlan: {
        whatToDo: '在应急预案（SOC-06）中补充向 CSIRT Italia/ACN 的上报路径，核查响应供应商依赖并规范情报共享。',
        deadline: '纳入年度应急评审；最终法令条款请与顾问/审计核实',
        owner: 'CISO / 应急负责人 / 法务 / DPO',
        evidence: '更新后的应急预案、供应商合同审查与演练记录。',
        riskIfSkipped: '公共上报通道准备不足，或误解 NIS2/GDPR 既有通知义务。',
      },
    },
  },
  ja: {
    6: {
      title: 'CRYPTO-AGILITY AS A SERVICE',
      description:
        'アプリを書き換えずに暗号アルゴリズムを切替えるための有効なガイド＆チェックリスト（CBOM、設定分離、ハイブリッドX25519+ML-KEM-768、サイレントダウングレード禁止、テスト・ロールバック）。任意のコンサルは別枠（要相談）。',
      node: 'PQC暗号 → CBOMスキャナ / JSON-YAMLポリシー',
      technicalScope: 'JSON/YAMLコンソールと7項目チェックリスト付き有効ガイド。コンサル支援は別枠（要相談）。',
      deliverables: ['有効ガイド＆チェックリスト', '出力可能なJSON/YAMLポリシー', 'ベンダーPQC質問票'],
      actionPlan: {
        whatToDo: 'CBOMを最新化し、設定・IFで暗号を分離、ハイブリッド運用、ダウングレード禁止、ロールバック検証とベンダー確認を実施。',
        deadline: '新規開発・契約更新時から開始（法的期限は専門家/監査で確認）',
        owner: 'エンタープライズアーキテクト / 開発責任者 / CISO',
        evidence: 'CBOM、版管理ポリシー、ロールバック試験記録、ベンダー回答。',
        riskIfSkipped: '改修コスト増大と弱暗号への静かなフォールバック。',
      },
    },
    46: {
      title: '銀行とPQC移行：NSA勧告の読み解き',
      description:
        '2026年12月2日のNSA発表（高度なAIの影響含むPQC加速呼びかけ）の実務整理。現行暗号が破られた公開証拠はなく、侵害警報ではなく移行加速の要請です。',
      node: 'PQC暗号 → CBOMスキャナ',
      technicalScope: '銀行・規制業種向け優先事項：CBOM、HNDL分類、FIPS 203/204/205、暗号アジリティ、ベンダー、予算・責任者。',
      deliverables: ['NSA発表要点（2026/12/02）', '銀行・ベンダー整合チェックリスト', 'ローカルCBOMスキャナ連携'],
      actionPlan: {
        whatToDo: 'CBOM棚卸し、HNDL分類、FIPS 203/204/205採用、暗号アジリティ維持、委託先連携、予算・責任者配置。',
        deadline: 'CBOM/統制は即時着手（法定期限は専門家/監査で確認）',
        owner: 'CISO / CIO / IT調達 / リスク管理',
        evidence: 'CBOM出力、HNDL台帳、ベンダー回答書、承認済み予算。',
        riskIfSkipped: 'HNDL長期リスクの放置と委託先依存の未把握。',
      },
    },
    47: {
      title: 'イタリア製薬における量子：Dompé事例',
      description:
        '誇張なしの事例紹介：Dompé、Exscalate、CINECAのMoSeGad計画（12量子ビット模擬VQE、D-Waveアニーリング8複合体：有効6・最適2）。古典手法を上回る産業優位は未実証。',
      node: '量子応用オブザーバトリー',
      technicalScope: '研究と実用パイプライン、古典エミュレーションとD-Wave実機（本事例内のみ言及、統合対象外）を明確に区別。',
      deliverables: ['Dompé/Exscalate/MoSeGad事例', '模擬と実機の技術的区別', '投資前評価チェックリスト'],
      actionPlan: {
        whatToDo: '限定された実課題を選び、データ準備・解釈を含めた同条件で最良の古典手法と必ず比較する。',
        deadline: '探索的評価のみ（義務的期限なし）',
        owner: 'R&D / イノベーション / CIO / 予算責任者',
        evidence: '量子 vs 古典の比較ベンチマーク資料。',
        riskIfSkipped: '未実証の期待に基づく過大投資。',
      },
    },
    48: {
      title: 'サイバー連帯法：重大インシデント時のEU支援',
      description:
        'EU規則2025/38（2025年2月4日発効）と2026年12月中旬議論中のイタリア政令案（未確定）。NIS2/CRAのような一律義務・制裁や損害補償基金ではなく、支援も自動承認されません。',
      node: 'インシデント対応 (SOC-06)',
      technicalScope: '3本柱、ACN/CSIRT Italia、任意の地域CSIRT網、EUサイバー予備隊（申請後48時間以内に応答、対応完了ではない）。SOC-06と相互参照。',
      deliverables: ['EU 2025/38概要と政令案状況', 'NIS2 / CRA / CSA 比較表', 'SOC-06統合チェックリスト'],
      actionPlan: {
        whatToDo: 'IR計画（SOC-06）にCSIRT Italia/ACN連絡網を追加し、専門業者依存・任意訓練・安全な脅威情報共有を整備する。',
        deadline: '年次IR見直し時（確定法令は専門家/監査で確認）',
        owner: 'CISO / IR責任者 / 法務 / DPO',
        evidence: '更新済みIR計画、契約確認、訓練記録。',
        riskIfSkipped: '公的窓口準備不足とNIS2/GDPR通知義務との混同。',
      },
    },
  },
  ko: {
    6: {
      title: 'CRYPTO-AGILITY AS A SERVICE',
      description:
        '애플리케이션을 재작성하지 않고 암호 알고리즘을 교체하는 활성 가이드 및 체크리스트(CBOM, 설정 분리, 하이브리드 X25519+ML-KEM-768, 무음 다운그레이드 금지, 테스트/롤백). 선택형 컨설팅은 별도(요청 시).',
      node: 'PQC 암호 → CBOM 스캐너 / JSON-YAML 정책',
      technicalScope: 'JSON/YAML 콘솔과 7대 원칙 체크리스트 포함 활성 가이드. 컨설팅 지원은 별도(요청 시).',
      deliverables: ['활성 가이드 및 체크리스트', 'JSON/YAML 정책 내보내기', '공급사 PQC 질문지'],
      actionPlan: {
        whatToDo: 'CBOM 유지, 설정/인터페이스 분리, 하이브리드 운영, 약한 알고리즘 다운그레이드 금지, 롤백 검증 및 공급사 점검.',
        deadline: '신규 개발·계약 갱신 시 적용(법적 기한은 자문/감사 확인)',
        owner: '엔터프라이즈 아키텍트 / 리드 개발자 / CISO',
        evidence: 'CBOM, 버전 관리 정책, 롤백 시험 결과, 공급사 답변서.',
        riskIfSkipped: '높은 재개발 비용 및 무음 다운그레이드 위험.',
      },
    },
    46: {
      title: '은행과 PQC 전환: NSA 권고 해설',
      description:
        '2026년 12월 2일 NSA 발표(고도 AI 영향 포함 PQC 가속 요청)의 실무 요약. 현행 표준이 뚫렸다는 공개 증거는 없으며, 침해 경보가 아닌 전환 가속 권고입니다.',
      node: 'PQC 암호 → CBOM 스캐너',
      technicalScope: '은행·규제 기업 우선순위: CBOM, HNDL 분류, FIPS 203/204/205, 암호 민첩성, 공급사, 예산 및 책임자.',
      deliverables: ['NSA 발표 요약(2026-12-02)', '은행·공급사 점검표', '로컬 CBOM 스캐너 연계'],
      actionPlan: {
        whatToDo: 'CBOM 매핑, HNDL 등급화, FIPS 203/204/205 도입, 암호 민첩성 유지, 공급사 포함 및 예산 배정.',
        deadline: 'CBOM/거버넌스 즉시 착수(법정 기한은 자문/감사 확인)',
        owner: 'CISO / CIO / IT 조달 / 리스크 관리',
        evidence: 'CBOM 내보내기, HNDL 분류표, 공급사 로드맵, 승인 예산.',
        riskIfSkipped: '장기 기밀 데이터 HNDL 노출 및 공급사 의존성 누락.',
      },
    },
    47: {
      title: '이탈리아 제약 양자 사례: Dompé',
      description:
        '과장 없는 사례 분석: Dompé, Exscalate, CINECA MoSeGad 프로젝트(12큐비트 모사 VQE 및 D-Wave 어닐링 8개 복합체: 유효 6, 최적 2). 고전 방식 대비 산업적 우위는 입증되지 않았습니다.',
      node: '양자 응용 관측소',
      technicalScope: '연구 vs 상용 파이프라인, 고전 모사 vs D-Wave 물리 하드웨어(본 사례에만 언급, 연동 공급사 아님) 명확히 구분.',
      deliverables: ['Dompé / Exscalate / MoSeGad 사례', '모사 vs 실기 구분', '투자 전 평가 체크리스트'],
      actionPlan: {
        whatToDo: '범위가 명확한 실제 문제를 선택하고 데이터 준비·해석을 포함해 동일 품질·시간·비용 기준으로 최선의 고전 방식과 비교하세요.',
        deadline: '탐색적 평가 전용(의무 기한 없음)',
        owner: 'R&D / 혁신 리드 / CIO / 예산 책임자',
        evidence: '양자 vs 고전 비교 벤치마크 문서.',
        riskIfSkipped: '입증되지 않은 기대에 따른 과잉 투자.',
      },
    },
    48: {
      title: '사이버 연대법: 중대 사고 시 EU 지원',
      description:
        'EU 규정 2025/38(2025-02-04 발효) 및 2026년 12월 중순 논의 중인 이탈리아 법안 초안(미확정). NIS2/CRA 같은 일반 의무·벌금이나 피해보상 기금이 아니며 지원도 자동이 아닙니다.',
      node: '사고 대응 (SOC-06)',
      technicalScope: '3대 축, ACN/CSIRT Italia, 자발적 지역 CSIRT망, EU 사이버 예비대(요청 후 48시간 내 응답, 조치 완료 아님). SOC-06 상호 참조.',
      deliverables: ['EU 2025/38 및 법안 현황', 'NIS2 / CRA / CSA 비교표', 'SOC-06 통합 체크리스트'],
      actionPlan: {
        whatToDo: 'IR 계획(SOC-06)에 CSIRT Italia/ACN 채널을 추가하고 전문 공급사·자발적 훈련·안전한 위협정보 공유 절차를 정비하세요.',
        deadline: '연간 IR 주기 검토(최종 법안은 자문/감사 확인)',
        owner: 'CISO / IR 책임자 / 법무 / DPO',
        evidence: '업데이트된 IR 계획, 계약 검토, 훈련 기록.',
        riskIfSkipped: '공공 에스컬레이션 준비 부족 및 NIS2/GDPR 통지 의무 혼동.',
      },
    },
  },
  ru: {
    6: {
      title: 'CRYPTO-AGILITY AS A SERVICE',
      description:
        'Активное руководство и чек-лист для замены алгоритмов без переписывания приложений (CBOM, конфигурируемые интерфейсы, гибрид X25519+ML-KEM-768, запрет тихого отката, тесты и rollback). Консалтинг — отдельно ПО ЗАПРОСУ.',
      node: 'PQC-криптография → Сканер CBOM / Политика JSON-YAML',
      technicalScope: 'Активный гид с консолью JSON/YAML и чек-листом из 7 пунктов. Консалтинг/интеграция: отдельно (ПО ЗАПРОСУ).',
      deliverables: ['Активный гид и чек-лист', 'Экспорт политики JSON/YAML', 'Опросник поставщиков PQC'],
      actionPlan: {
        whatToDo: 'Обновлять CBOM, отделять алгоритмы через конфиги, внедрять гибрид, запретить тихий откат, проверять rollback и опрашивать поставщиков.',
        deadline: 'Новые проекты и продления; сроки уточнить с консультантом/аудитом',
        owner: 'Архитектор / Lead Dev / CISO',
        evidence: 'CBOM, политика JSON/YAML, тесты rollback, ответы поставщиков.',
        riskIfSkipped: 'Дорогие переработки и риск тихого перехода на слабые алгоритмы.',
      },
    },
    46: {
      title: 'БАНКИ И МИГРАЦИЯ PQC: СИГНАЛ АНБ',
      description:
        'Практический разбор заявления АНБ от 2 дек. 2026 о необходимости ускорить PQC (в т.ч. на фоне ИИ). Публичных доказательств взлома текущих стандартов нет: это призыв ускорить планы, а не тревога компрометации.',
      node: 'PQC-криптография → Сканер CBOM',
      technicalScope: 'Приоритеты для банков: CBOM, HNDL-классификация, FIPS 203/204/205, криптоагильность, поставщики, бюджет и ответственные.',
      deliverables: ['Сводка уведомления АНБ (02.12.2026)', 'Чек-лист для банков и подрядчиков', 'Ссылка на локальный CBOM'],
      actionPlan: {
        whatToDo: 'Провести инвентаризацию CBOM, оценить HNDL, внедрять FIPS 203/204/205, поддерживать криптоагильность, вовлечь подрядчиков и выделить бюджет.',
        deadline: 'Немедленный старт CBOM; регуляторные сроки уточнить с консультантом/аудитом',
        owner: 'CISO / CIO / ИТ-закупки / Риски',
        evidence: 'Экспорт CBOM, классификация HNDL, дорожные карты поставщиков, бюджет.',
        riskIfSkipped: 'Риск HNDL для долгосрочных данных и неучтённые зависимости.',
      },
    },
    47: {
      title: 'КВАНТОВЫЕ ВЫЧИСЛЕНИЯ В ФАРМЕ: КЕЙС DOMPÉ',
      description:
        'Честный разбор без хайпа: Dompé, Exscalate и проект MoSeGad (CINECA) — VQE на 12 эмулируемых кубитах и D-Wave annealing (8 комплексов: 6 допустимых, 2 оптимальных). Промышленного преимущества не доказано.',
      node: 'Обсерватория квантовых приложений',
      technicalScope: 'Разделение исследований и продакшна, эмуляции и железа D-Wave (упомянуто только в кейсе, не интегрируемый провайдер).',
      deliverables: ['Кейс Dompé / Exscalate / MoSeGad', 'Эмуляция vs физическое железо', 'Чек-лист перед инвестициями'],
      actionPlan: {
        whatToDo: 'Выбирать ограниченные задачи и всегда сравнивать с лучшим классическим методом по качеству, срокам и полным затратам.',
        deadline: 'Только исследовательская оценка; обязательных сроков нет',
        owner: 'R&D / Инновации / CIO / Бюджет',
        evidence: 'Сравнительный бенчмарк квант vs классика.',
        riskIfSkipped: 'Завышенные инвестиции на основе неподтверждённых ожиданий.',
      },
    },
    48: {
      title: 'CYBER SOLIDARITY ACT: ПОМОЩЬ ЕС ПРИ ИНЦИДЕНТАХ',
      description:
        'Регламент ЕС 2025/38 (в силе с 04.02.2025) и проект декрета Италии (середина дек. 2026, не финал). Без новых общих штрафов как NIS2/CRA, не фонд компенсаций, доступ не автоматический.',
      node: 'Реагирование на инциденты (SOC-06)',
      technicalScope: 'Три столпа, ACN/CSIRT Italia, добровольная региональная сеть CSIRT и Резерв ЕС (ответ за 48 ч, не завершение). Перекрёстная ссылка на SOC-06.',
      deliverables: ['Обзор EU 2025/38 и статус декрета', 'Сравнение NIS2 / CRA / CSA', 'Чек-лист интеграции с SOC-06'],
      actionPlan: {
        whatToDo: 'Обновить план IR (SOC-06) каналами CSIRT Italia/ACN, проверить подрядчиков IR и процедуры безопасного обмена threat intelligence.',
        deadline: 'Ежегодный пересмотр IR; финальный закон уточнить с консультантом/аудитом',
        owner: 'CISO / IR Lead / Юристы / DPO',
        evidence: 'Обновлённый план IR, проверка контрактов, протоколы учений.',
        riskIfSkipped: 'Неготовность к публичным каналам эскалации и путаница с NIS2/GDPR.',
      },
    },
  },
  uk: {
    6: {
      title: 'CRYPTO-AGILITY AS A SERVICE',
      description:
        'Активний гід і чек-лист для заміни алгоритмів без переписування додатків (CBOM, конфігуровані інтерфейси, гібрид X25519+ML-KEM-768, заборона тихого даунгрейду, тести й rollback). Консалтинг — окремо ЗА ЗАПИТОМ.',
      node: 'PQC-криптографія → Сканер CBOM / Політика JSON-YAML',
      technicalScope: 'Активний гід із консоллю JSON/YAML та чек-листом із 7 пунктів. Консалтинг/інтеграція: окремо (ЗА ЗАПИТОМ).',
      deliverables: ['Активний гід і чек-лист', 'Експорт політики JSON/YAML', 'Опитувальник постачальників PQC'],
      actionPlan: {
        whatToDo: 'Оновлювати CBOM, відокремлювати алгоритми через конфігурацію, впроваджувати гібрид, заборонити тихий відкат, тестувати rollback та опитувати постачальників.',
        deadline: 'Нові проєкти й поновлення; строки уточнити з консультантом/аудитом',
        owner: 'Архітектор / Lead Dev / CISO',
        evidence: 'CBOM, політика JSON/YAML, тести rollback, відповіді постачальників.',
        riskIfSkipped: 'Дорогі переробки та ризик тихого переходу на слабкі алгоритми.',
      },
    },
    46: {
      title: 'БАНКИ ТА МІГРАЦІЯ PQC: СИГНАЛ АНБ',
      description:
        'Практичний розбір заяви АНБ від 2 груд. 2026 про прискорення PQC (вкл. ризики ШІ). Публічних доказів зламу поточних стандартів немає: це заклик прискорити плани, а не тривога компрометації.',
      node: 'PQC-криптографія → Сканер CBOM',
      technicalScope: 'Пріоритети для банків: CBOM, HNDL-класифікація, FIPS 203/204/205, криптоагільність, постачальники, бюджет і відповідальні.',
      deliverables: ['Зведення заяви АНБ (02.12.2026)', 'Чек-лист для банків і підрядників', 'Посилання на локальний CBOM'],
      actionPlan: {
        whatToDo: 'Провести інвентаризацію CBOM, оцінити HNDL, впроваджувати FIPS 203/204/205, тримати криптоагільність, залучити постачальників і виділити бюджет.',
        deadline: 'Негайний старт CBOM; регуляторні строки уточнити з консультантом/аудитом',
        owner: 'CISO / CIO / ІТ-закупівлі / Ризики',
        evidence: 'Експорт CBOM, класифікація HNDL, дорожні карти постачальників, бюджет.',
        riskIfSkipped: 'Ризик HNDL для довгострокових даних і невраховані залежності.',
      },
    },
    47: {
      title: 'КВАНТОВІ ОБЧИСЛЕННЯ У ФАРМІ: КЕЙС DOMPÉ',
      description:
        'Чесний розбір без хайпу: Dompé, Exscalate та проєкт MoSeGad (CINECA) — VQE на 12 емульованих кубітах і D-Wave annealing (8 комплексів: 6 прийнятних, 2 оптимальних). Промислової переваги не доведено.',
      node: 'Обсерваторія квантових застосувань',
      technicalScope: 'Розмежування досліджень і продакшну, емуляції й заліза D-Wave (згадано лише в кейсі, не інтегрований провайдер).',
      deliverables: ['Кейс Dompé / Exscalate / MoSeGad', 'Емуляція vs фізичне залізо', 'Чек-лист перед інвестиціями'],
      actionPlan: {
        whatToDo: 'Обирати обмежені задачі та завжди порівнювати з найкращим класичним методом за якістю, строками й повними витратами.',
        deadline: 'Лише дослідницька оцінка; обов’язкових строків немає',
        owner: 'R&D / Інновації / CIO / Бюджет',
        evidence: 'Порівняльний бенчмарк квант vs класика.',
        riskIfSkipped: 'Завищені інвестиції на основі непідтверджених очікувань.',
      },
    },
    48: {
      title: 'CYBER SOLIDARITY ACT: ДОПОМОГА ЄС ПРИ ІНЦИДЕНТАХ',
      description:
        'Регламент ЄС 2025/38 (чинний з 04.02.2025) і проєкт декрету Італії (середина груд. 2026, не фінал). Без нових загальних штрафів як NIS2/CRA, не фонд компенсацій, доступ не автоматичний.',
      node: 'Реагування на інциденти (SOC-06)',
      technicalScope: 'Три стовпи, ACN/CSIRT Italia, добровільна регіональна мережа CSIRT і Резерв ЄС (відповідь за 48 год, не завершення). Посилання на SOC-06.',
      deliverables: ['Огляд EU 2025/38 та статус декрету', 'Порівняння NIS2 / CRA / CSA', 'Чек-лист інтеграції з SOC-06'],
      actionPlan: {
        whatToDo: 'Оновити план IR (SOC-06) каналами CSIRT Italia/ACN, перевірити підрядників IR та процедури безпечного обміну threat intelligence.',
        deadline: 'Щорічний перегляд IR; фінальний закон уточнити з консультантом/аудитом',
        owner: 'CISO / IR Lead / Юристи / DPO',
        evidence: 'Оновлений план IR, перевірка контрактів, протоколи навчань.',
        riskIfSkipped: 'Неготовність до публічних каналів ескалації та плутанина з NIS2/GDPR.',
      },
    },
  },
};
