import type { LanguageCode } from '../types';
import type { LocalizedCyberModuleCopy } from './cyberHubModuleTranslationTypes';

type OverlayMap = Partial<Record<LanguageCode, Record<number, LocalizedCyberModuleCopy>>>;

export const CYBER_HUB_MODULES_DEC2026C: OverlayMap = {
  en: {
    12: {
      title: 'DORA, NIS2 & TLPT COMPLIANCE',
      description:
        'Hybrid cryptography aligned with NIS2, ISO 27001 audit evidence, ICT register, and TLPT/TIBER support. Updated with the Italian decrees of December 22, 2026: ACN supervision of NIS2 and digital products, CSIRT Italia notifications.',
      node: 'Compliance DORA / TIBER-EU / ACN',
      technicalScope:
        'Interactive workspace with DORA/NIS2 checklist, critical ICT vendor register, TLPT readiness table, and evidence export. Updated with the Italian decrees of December 22, 2026: ACN supervises NIS2 obligations and digital product security; CSIRT Italia receives incident notifications and coordinates the national response hub.',
      deliverables: [
        'DORA/NIS2 completion score',
        'Critical ICT vendor register & ACN/CSIRT Italia workflow',
        'Audit evidence package',
      ],
      actionPlan: {
        whatToDo:
          'Complete the DORA/NIS2 checklist, keep the critical ICT vendor register updated, align notification flows to CSIRT Italia under the Dec 22, 2026 decrees, and gather evidence for ACN supervision.',
        deadline: 'Ongoing control; verify scope and Dec 22, 2026 implementing rules with advisor/audit',
        owner: 'Compliance Officer / CISO',
        evidence: 'ICT vendor register, dated checklist, CSIRT Italia/ACN notification procedures, and audit package.',
        riskIfSkipped:
          'Non-compliance with ACN supervision, late mandatory notifications to CSIRT Italia, and NIS2/DORA penalty exposure.',
      },
    },
    32: {
      title: 'PQC HTTPS CERTIFICATES, 256-BIT CURVES, MAGNOLIA & BROWSERS 2027',
      description:
        'Separates hybrid X25519MLKEM768 key exchange from classical certificate signatures, covers MTC/Geomys Magnolia, and adds 256-bit elliptic curve guidance: BSI & ANSSI (Dec 18, 2026) advise P-384 or RSA ≥ 3,072 bit as bridge; ECDSA P-256 CA distrust starts Feb 23, 2027 (Windows) and Mar 15, 2027 (Chrome, Edge, Firefox, Apple).',
      node: 'PQC Cryptography → CBOM Scanner',
      technicalScope:
        'ML-DSA-44 sizes (PK 1,312 B, Sig 2,420 B vs ~70 B ECDSA P-256) and MTC chain reduction (~13.3 KB → ~2,300 B). Joint BSI/ANSSI advice (Dec 18, 2026): where immediate PQC migration is not feasible, use P-384 or RSA ≥ 3,072 bit as a temporary bridge. ECDSA P-256 CA distrust: Windows from Feb 23, 2027; Chrome (164), Edge, Firefox, and Apple from Mar 15, 2027. A leaf-only P-256 key does not trigger the CA distrust block.',
      deliverables: [
        'ECDSA P-256 CA notice: Windows (Feb 23, 2027) & Browsers (Mar 15, 2027)',
        'BSI/ANSSI bridge guidance (Dec 18, 2026): P-384 or RSA ≥ 3,072 bit',
        'Inventory of P-256 / X25519 / Ed25519 in TLS, SSH, VPN, certs & signatures',
      ],
      actionPlan: {
        whatToDo:
          'Inventory P-256, X25519, and Ed25519 across TLS, SSH, VPN, certificates, and signatures using CBOM Scanner. Confirm CAs remove ECDSA P-256 roots/intermediates and plan bridge replacement (P-384 / RSA ≥ 3,072 bit) or ML-KEM/ML-DSA migration.',
        deadline: 'Windows: Feb 23, 2027 · Chrome, Edge, Firefox & Apple: Mar 15, 2027',
        owner: 'IT Infrastructure / Web Operations / PKI Manager',
        evidence: 'Dated CBOM export listing P-256/X25519/Ed25519, TLS chain checks, and ACME replacement plan.',
        riskIfSkipped:
          'HTTPS trust failures on Windows clients from Feb 23, 2027 and major browsers from Mar 15, 2027, plus prolonged 256-bit curve exposure.',
      },
    },
    25: {
      title: 'EUDI WALLET & DIGITAL IDENTITY (2026–2027)',
      description:
        'Dec 24, 2026 deadline passed without certified wallets; as of Dec 25, 2026 the official EU list was empty (candidates Spain, Luxembourg, Finland, Croatia not yet certified). Italian IT-Wallet in IO app is a national app, NOT a certified EUDI wallet. Rollout expected in 2027; regulated-sector acceptance due Dec 24, 2027.',
      node: 'Digital Identity / eIDAS 2.0',
      technicalScope:
        'Informational status as of Dec 25, 2026: the Dec 24, 2026 Member State deadline for at least one certified wallet passed with zero certified wallets on the official European Commission list (Spain, Luxembourg, Finland, and Croatia remain uncertified candidates). Italy’s IT-Wallet inside the IO app is a national wallet, NOT a certified EUDI wallet. Expected rollout in 2027; regulated-sector reliance deadline is Dec 24, 2027.',
      deliverables: [
        'Dec 25, 2026 status: empty EU list & uncertified candidates (ES, LU, FI, HR)',
        'Distinction between IT-Wallet (national IO app) and certified EUDI wallet',
        'Action guide for banks, PA, and companies toward Dec 24, 2027',
      ],
      actionPlan: {
        whatToDo:
          'Do NOT promise EUDI integrations as already available. Keep existing eID/QES flows active, prepare internal identity/passkey and onboarding processes, update vendor contracts with conditional milestones, and monitor the official European Commission certification list.',
        deadline: 'Dec 24, 2026 passed without certified wallets · Expected rollout 2027 · Regulated-sector acceptance: Dec 24, 2027',
        owner: 'Head of Digital Identity / CIO / Legal & Compliance / Product',
        evidence: 'Dated EC certification list checks, internal/external copy free of premature EUDI promises, identity/passkey readiness plan, and fallback eID/QES matrix.',
        riskIfSkipped:
          'Contractual or customer-facing promises for uncertified wallets, premature IT-Wallet/EUDI conflation, and unprepared onboarding processes ahead of Dec 24, 2027.',
      },
    },
    37: {
      title: 'INCIDENT RESPONSE & NIS2/DORA NOTIFICATIONS',
      description:
        'Practical playbook for attacks & updated NIS2 timeline: 2026-listed entities designate CSIRT contact on Portale ACN by Dec 31, 2026; significant incident notifications from Jan 1, 2027 (24h pre-notice, 72h notification, 1-month final report); ACN registration Jan 1–Feb 28, 2027; baseline measures by Jul 31, 2027. 2025-listed entities already notify; DORA entities exempt unless voluntary.',
      node: 'Incident Response / CSIRT Italia',
      technicalScope:
        'Updated with the Italian decrees of Dec 22, 2026 and verified NIS2 Italy dates: entities listed in 2026 must designate the CSIRT contact on Portale ACN by Dec 31, 2026, notify significant incidents from Jan 1, 2027 (24h early warning, 72h notification, 1-month final report), complete ACN registration Jan 1–Feb 28, 2027, and implement baseline measures by Jul 31, 2027. Entities listed since 2025 already notify. DORA financial entities are exempt from CSIRT contact designation unless opting in voluntarily.',
      deliverables: [
        '2026–2027 NIS2 schedule (CSIRT Dec 31, 2026 · Notify Jan 1, 2027 · Reg Jan 1–Feb 28, 2027 · Baseline Jul 31, 2027)',
        '24h / 72h / 1-month CSIRT Italia notification templates & evidence checklist',
        'DORA exemption check & annual tabletop exercise minutes',
      ],
      actionPlan: {
        whatToDo:
          'Verify whether the entity is listed since 2025 (already notifying), listed in 2026, or DORA-exempt (voluntary only). Designate the CSIRT contact on Portale ACN, operationalize 24h/72h/1-month notifications to CSIRT Italia, complete ACN registration, plan baseline measures, and run annual tabletop exercises.',
        deadline: '2026-listed: CSIRT contact Dec 31, 2026 · Notifications Jan 1, 2027 (24h/72h/1 mo) · ACN reg Jan 1–Feb 28, 2027 · Baseline Jul 31, 2027 · 2025-listed: already active',
        owner: 'CISO / IT Lead / Legal / CSIRT Contact',
        evidence: 'Portale ACN CSIRT designation receipt, ACN registration receipt, approved IR plan, 24h/72h/1-month templates, DORA assessment memo, and tabletop minutes.',
        riskIfSkipped:
          'Missed statutory ACN/CSIRT Italia deadlines, delayed containment, lost forensic evidence, and NIS2/DORA enforcement exposure.',
      },
    },
    48: {
      title: 'CYBER SOLIDARITY ACT: EU SUPPORT FOR MAJOR INCIDENTS',
      description:
        'EU Regulation 2025/38 (in force since Feb 4, 2025) and the Italian decrees of Dec 22, 2026: ACN oversight on NIS2 and products, CSIRT Italia notifications, incident handling and national response hub with territorial coordination, plus EU Reserve on request. Not a reimbursement fund and support is not automatic.',
      node: 'Incident Response (SOC-06)',
      technicalScope:
        'Informative guide to EU Reg. 2025/38 (European Cyber Alert System, Emergency Mechanism, Incident Review) updated with the Italian decrees of Dec 22, 2026: ACN supervision of NIS2 and digital products, CSIRT Italia notifications and national response hub with territorial coordination, and EU Cybersecurity Reserve on competent-authority request (48h response to request, not intervention completion). Cross-linked to SOC-06.',
      deliverables: [
        'EU Reg. 2025/38 overview & Italian decrees of Dec 22, 2026',
        'Comparison table: NIS2 vs Cyber Resilience Act vs Cyber Solidarity Act',
        'Integration checklist with Incident Response plan (SOC-06)',
      ],
      actionPlan: {
        whatToDo:
          'Update the incident response plan (SOC-06) with escalation channels to CSIRT Italia/ACN and the national response hub with territorial coordination (Dec 22, 2026 decrees), check specialist IR contracts, and prepare procedures for requesting EU Reserve support.',
        deadline: 'Immediate review in annual IR cycles; verify operational details with advisor/audit',
        owner: 'CISO / Incident Response Lead / Legal / DPO',
        evidence: 'Updated IR plan with ACN/CSIRT Italia channels, IR vendor check, and threat-intel sharing procedure.',
        riskIfSkipped:
          'Incomplete readiness for public escalation channels during severe incidents and confusion over NIS2/GDPR notification obligations.',
      },
    },
    50: {
      title: 'EUROPEAN PQC ROADMAP (2026–2035)',
      description:
        'European PQC coordination roadmap: national plans and high/medium-risk pilots by Dec 31, 2026, high-risk migration by 2030, medium-risk by 2035. Impact for companies, banks, and PA in Italy. Coordination roadmap — not a compliance guarantee.',
      node: 'PQC Cryptography → CBOM Scanner',
      technicalScope:
        'Informational overview of the European PQC coordination roadmap (NOT a legal compliance guarantee): national plans and high/medium-risk pilots by Dec 31, 2026; high-risk system migration by 2030; medium-risk system migration by 2035. Explains practical implications for companies, banks, and Public Administration in Italy.',
      deliverables: [
        'EU timeline: Dec 31, 2026 / 2030 / 2035',
        'Impact breakdown for companies, banks, and Italian PA',
        'Action checklist: cryptographic inventory, CBOM, and pilots',
      ],
      actionPlan: {
        whatToDo:
          'Start a full cryptographic inventory using CBOM Scanner, classify assets into high/medium risk by secrecy lifetime (HNDL), and launch PQC/hybrid pilots aligned with the Dec 31, 2026 milestone.',
        deadline: 'Plans & pilots by Dec 31, 2026 · High risk by 2030 · Medium risk by 2035',
        owner: 'CISO / CIO / Compliance Officer / Risk Management',
        evidence: 'Dated CBOM (.cdx.json) export, high/medium-risk register, approved pilot plan, and governance minutes.',
        riskIfSkipped:
          'Growing cryptographic debt, lagging national plans and public tenders, and far costlier emergency migrations approaching 2030/2035.',
      },
    },
    51: {
      title: 'CYBER RESILIENCE ACT (CRA) & DIGITAL PRODUCTS',
      description:
        'CRA obligations for manufacturers of software and products with digital elements, lifecycle security & maintenance, importer/distributor duties, ACN supervision and conformity assessment bodies in Italy under the Italian decree of Dec 22, 2026.',
      node: 'ACN Supervision / Dec 22, 2026 Decree',
      technicalScope:
        'Informational guide to the EU Cyber Resilience Act integrated with the Italian decree of Dec 22, 2026: security-by-design obligations for software/digital-element manufacturers, vulnerability handling and maintenance over the product lifecycle, importer and distributor duties, ACN supervision, and conformity assessment bodies in Italy. Informational only; verify with legal/audit advisors.',
      deliverables: [
        'Obligation map: manufacturers, importers & distributors',
        'ACN oversight & conformity bodies (Italian decree Dec 22, 2026)',
        'Secure lifecycle, SBOM/CBOM & patching checklist',
      ],
      actionPlan: {
        whatToDo:
          'Identify all software/hardware products with digital elements you build, import, or distribute; enforce security by design, maintain SBOM/CBOM per release, run ongoing vulnerability patching, and verify conformity assessment requirements.',
        deadline: 'Phased compliance; verify applicable dates and the Dec 22, 2026 Italian decree with advisor/audit',
        owner: 'Product Security / CTO / Legal & Compliance / Supply Chain',
        evidence: 'Technical product documentation, release SBOM/CBOM, lifecycle patch policy, and conformity reports.',
        riskIfSkipped:
          'Non-compliance with ACN controls, restrictions or withdrawal of digital products from the EU market, fines, and reputational damage.',
      },
    },
    52: {
      title: 'PQC SECURITY: HONEST NOTE ON ML-KEM & ML-DSA',
      description:
        'Honest non-alarmist note: ML-KEM (FIPS 203) and ML-DSA (FIPS 204) are NOT broken; recent theoretical results are NOT practical attacks. Accelerate inventory and migration cleanly without panic.',
      node: 'PQC Cryptography → CBOM Scanner & PQC Suite',
      technicalScope:
        'Balanced status note on post-quantum security: no practical break exists for ML-KEM or ML-DSA. Recent theoretical lattice findings merit monitoring without halting transition or triggering panic. Includes in-Hub "Linked node" shortcuts to CBOM Scanner and PQC Suite (Keys, Locker, Chat).',
      deliverables: [
        'Honest status summary on ML-KEM / ML-DSA',
        'Clear split: theoretical research vs practical attack',
        'In-Hub links to CBOM Scanner & PQC Suite',
      ],
      actionPlan: {
        whatToDo:
          'Stay the course without panic: maintain your CBOM inventory, test hybrid ML-KEM/ML-DSA flows in the PQC Suite, and enforce crypto-agility so parameters can be updated smoothly if standards evolve.',
        deadline: 'Immediate start with semi-annual standards review',
        owner: 'CISO / Security Architect / DevSecOps',
        evidence: 'Updated CBOM export, internal PQC status memo, and hybrid pilot test results.',
        riskIfSkipped:
          'Decision paralysis from false alarms or unjustified delays in cryptographic inventory and agility preparation.',
      },
    },
  },
  de: {
    12: {
      title: 'DORA-, NIS2- & TLPT-KONFORMITÄT',
      description:
        'Hybride Kryptografie nach NIS2, ISO-27001-Nachweise, IKT-Register und TLPT/TIBER-Unterstützung. Aktualisiert mit den italienischen Dekreten vom 22. Dez. 2026: ACN-Aufsicht über NIS2 und digitale Produkte, CSIRT-Italia-Meldungen.',
      node: 'Compliance DORA / TIBER-EU / ACN',
      technicalScope:
        'Interaktiver Arbeitsbereich mit DORA/NIS2-Checkliste, IKT-Anbieterregister, TLPT-Tabelle und Nachweisexport. Aktualisiert um die italienischen Dekrete vom 22. Dezember 2026: ACN überwacht NIS2-Pflichten und Produktsicherheit; CSIRT Italia koordiniert Meldungen und das nationale Antwortzentrum.',
      deliverables: ['DORA/NIS2-Fortschritt', 'IKT-Register & ACN/CSIRT-Italia-Prozess', 'Audit-Nachweispaket'],
      actionPlan: {
        whatToDo: 'DORA/NIS2-Checkliste pflegen, IKT-Anbieterregister aktualisieren und Meldewege an CSIRT Italia (Dekrete 22. Dez. 2026) sowie Nachweise für ACN abstimmen.',
        deadline: 'Laufend; Geltungsbereich und Dekrete vom 22. Dez. 2026 mit Beratung/Audit prüfen',
        owner: 'Compliance Officer / CISO',
        evidence: 'IKT-Register, datierte Checkliste, CSIRT-Italia-/ACN-Verfahren und Audit-Paket.',
        riskIfSkipped: 'Abweichungen bei ACN-Prüfungen, verspätete Pflicht-Meldungen an CSIRT Italia und NIS2/DORA-Bußgeldrisiken.',
      },
    },
    32: {
      title: 'PQC-HTTPS-ZERTIFIKATE, 256-BIT-KURVEN, MAGNOLIA & BROWSER 2027',
      description:
        'Trennt hybriden X25519MLKEM768-Schlüsselaustausch von klassischen Zertifikatssignaturen, deckt MTC/Magnolia ab und ergänzt 256-Bit-Kurven: BSI & ANSSI (18. Dez. 2026) empfehlen P-384 oder RSA ≥ 3.072 Bit als Brücke; Misstrauen gegen ECDSA-P-256-CAs ab 23. Feb. 2027 (Windows) und 15. März 2027 (Chrome, Edge, Firefox, Apple).',
      node: 'PQC-Kryptografie → CBOM-Scanner',
      technicalScope:
        'BSI/ANSSI (18. Dez. 2026): Wo PQC nicht sofort möglich ist, P-384 oder RSA ≥ 3.072 Bit als Brücke nutzen. Stopp des Vertrauens in ECDSA-P-256-CAs: Windows ab 23. Feb. 2027; Chrome (164), Edge, Firefox und Apple ab 15. März 2027. Reine P-256-Leaf-Schlüssel lösen die CA-Sperre nicht aus.',
      deliverables: [
        'ECDSA-P-256-CA-Warnung: Windows (23.02.2027) & Browser (15.03.2027)',
        'BSI/ANSSI-Brückenempfehlung (18.12.2026): P-384 / RSA ≥ 3.072 Bit',
        'Inventar P-256 / X25519 / Ed25519 in TLS, SSH, VPN, Zertifikaten & Signaturen',
      ],
      actionPlan: {
        whatToDo: 'P-256, X25519 und Ed25519 in TLS, SSH, VPN, Zertifikaten und Signaturen per CBOM erfassen; CA-Ketten prüfen und Brückenersatz (P-384/RSA-3072) oder ML-KEM/ML-DSA planen.',
        deadline: 'Windows: 23. Feb. 2027 · Chrome, Edge, Firefox & Apple: 15. März 2027',
        owner: 'IT-Infrastruktur / Web Ops / PKI Manager',
        evidence: 'Datierter CBOM-Export, TLS-Kettenprüfung und ACME-Umstellungsplan.',
        riskIfSkipped: 'HTTPS-Vertrauensfehler ab 23.02.2027 (Windows) bzw. 15.03.2027 (Browser) sowie fortbestehende Risiken durch 256-Bit-Kurven.',
      },
    },
    25: {
      title: 'EUDI WALLET & DIGITALE IDENTITÄT (2026–2027)',
      description:
        'Frist 24. Dez. 2026 ohne zertifizierte Wallets abgelaufen; Stand 25. Dez. 2026 war die offizielle EU-Liste leer (Kandidaten Spanien, Luxemburg, Finnland, Kroatien noch nicht zertifiziert). IT-Wallet (IO-App) ist eine nationale App, KEIN zertifiziertes EUDI-Wallet. Einführung 2027 erwartet; Pflichtakzeptanz regulierter Sektoren: 24. Dez. 2027.',
      node: 'Digitale Identität / eIDAS 2.0',
      technicalScope:
        'Informatorischer Stand 25. Dez. 2026: Frist 24. Dez. 2026 ohne zertifizierte Wallets verstrichen; offizielle Liste der EU-Kommission leer (Kandidaten ES, LU, FI, HR nicht zertifiziert). IT-Wallet in der IO-App ist national, nicht EUDI-zertifiziert. Einführung im Laufe von 2027 erwartet; Akzeptanzfrist regulierter Sektoren: 24. Dez. 2027.',
      deliverables: [
        'Status 25. Dez. 2026: leere EU-Liste & Kandidaten (ES, LU, FI, HR)',
        'Abgrenzung IT-Wallet (nationale IO-App) vs. zertifiziertes EUDI-Wallet',
        'Handlungsleitfaden für Banken, PA und Unternehmen bis 24. Dez. 2027',
      ],
      actionPlan: {
        whatToDo:
          'KEINE EUDI-Integrationen als bereits verfügbar zusagen. Bestehende eID-/QES-Wege aktiv halten, Identitäts-/Passkey-Prozesse vorbereiten und die offizielle EU-Zertifizierungsliste verfolgen.',
        deadline: '24. Dez. 2026 ohne zertifizierte Wallets abgelaufen · Einführung 2027 · Akzeptanzfrist: 24. Dez. 2027',
        owner: 'Digital Identity Lead / CIO / Recht & Compliance / Produkt',
        evidence: 'Datierte Prüfungen der EU-Liste, bereinigte Kundenkommunikation, Passkey-/Identitätsplan und eID-/QES-Fallback.',
        riskIfSkipped:
          'Unzutreffende Vertragszusagen, Verwechslung von IT-Wallet und EUDI-Wallet sowie unvorbereitete Prozesse vor dem 24. Dez. 2027.',
      },
    },
    37: {
      title: 'VORFALLSREAKTION & NIS2-/DORA-MELDUNGEN',
      description:
        'Praxisleitfaden & korrigierte NIS2-Fristen: 2026 gelistete Stellen benennen CSIRT-Referenten bis 31. Dez. 2026 auf Portale ACN; Meldungen ab 1. Jan. 2027 (24h/72h/1 Monat); ACN-Registrierung 1. Jan.–28. Feb. 2027; Basismaßnahmen bis 31. Juli 2027. Seit 2025 gelistete melden bereits; DORA-Finanzinstitute befreit (außer freiwillig).',
      node: 'Incident Response / CSIRT Italia',
      technicalScope:
        'Dekrete vom 22. Dez. 2026 & präzise NIS2-Fristen Italien: 2026 gelistet → CSIRT-Referent bis 31.12.2026 (Portale ACN), Meldung erheblicher Vorfälle ab 01.01.2027 (24h Frühwarnung, 72h Meldung, 1 Monat Abschlussbericht), ACN-Registrierung 01.01.–28.02.2027, Basismaßnahmen bis 31.07.2027. Seit 2025 gelistet melden bereits; DORA-Institute befreit (außer freiwillig).',
      deliverables: [
        'NIS2-Zeitplan 2026–2027 (31.12.2026 · 01.01.2027 · 01.01.–28.02.2027 · 31.07.2027)',
        'Meldevorlagen 24h / 72h / 1 Monat für CSIRT Italia',
        'DORA-Prüfung & jährliches Tabletop-Protokoll',
      ],
      actionPlan: {
        whatToDo:
          'Status prüfen (2025 bereits meldepflichtig, 2026 gelistet oder DORA-befreit). CSIRT-Referenten auf Portale ACN benennen, 24h/72h/1-Monat-Workflow etablieren, ACN-Registrierung abschließen und Basismaßnahmen planen.',
        deadline: 'Liste 2026: CSIRT 31.12.2026 · Meldungen ab 01.01.2027 (24h/72h/1 Mon.) · ACN-Reg. 01.01.–28.02.2027 · Basis 31.07.2027',
        owner: 'CISO / IT-Leitung / Recht / CSIRT-Referent',
        evidence: 'ACN-Benennungsnachweis, ACN-Registrierungsbeleg, IR-Plan, 24h/72h/1-Monat-Vorlagen, DORA-Vermerk und Übungsprotokoll.',
        riskIfSkipped: 'Versäumte gesetzliche Fristen gegenüber ACN/CSIRT Italia, Beweisverlust und Bußgeldrisiken.',
      },
    },
    48: {
      title: 'CYBER SOLIDARITY ACT: EU-HILFE BEI SCHWEREN VORFALL',
      description:
        'VO (EU) 2025/38 (in Kraft seit 4. Feb. 2025) und italienische Dekrete vom 22. Dez. 2026: ACN-Aufsicht über NIS2/Produkte, CSIRT-Italia-Meldungen, nationales Antwortzentrum mit regionaler Koordination und EU-Reserve auf Anfrage.',
      node: 'Incident Response (SOC-06)',
      technicalScope:
        'Drei Säulen der VO (EU) 2025/38 aktualisiert um die italienischen Dekrete vom 22. Dez. 2026 (ACN, CSIRT Italia, nationales Antwortzentrum, EU-Reserve mit 48h-Reaktion auf Anfragen). Kein Entschädigungsfonds, kein automatischer Anspruch.',
      deliverables: ['VO (EU) 2025/38 & Dekrete 22. Dez. 2026', 'Vergleich NIS2 vs. CRA vs. CSA', 'Integration mit SOC-06'],
      actionPlan: {
        whatToDo: 'IR-Plan (SOC-06) um Eskalationswege zu CSIRT Italia/ACN und dem nationalen Antwortzentrum ergänzen und EU-Reserve-Verfahren prüfen.',
        deadline: 'Sofortige Prüfung im jährlichen IR-Zyklus',
        owner: 'CISO / IR-Leitung / Recht / DSB',
        evidence: 'Aktualisierter IR-Plan, Lieferantenprüfung und Threat-Intel-Verfahren.',
        riskIfSkipped: 'Unvorbereitete Eskalation im Ernstfall und Missverständnisse bei NIS2/DSGVO-Pflichten.',
      },
    },
    50: {
      title: 'EUROPÄISCHE PQC-ROADMAP (2026–2035)',
      description:
        'Koordinations-Roadmap der EU: nationale Pläne und Hoch-/Mittelrisiko-Piloten bis 31. Dez. 2026, Hochrisiko-Migration bis 2030, Mittelrisiko bis 2035. Bedeutung für Unternehmen, Banken und Behörden in Italien. Keine Compliance-Garantie.',
      node: 'PQC-Kryptografie → CBOM-Scanner',
      technicalScope:
        'Koordinations-Roadmap (KEINE Konformitätsgarantie): 31. Dez. 2026 Pläne & Piloten; 2030 Hochrisikosysteme; 2035 Mittelrisikosysteme. Einordnung für Unternehmen, Banken und öffentliche Verwaltung in Italien.',
      deliverables: ['EU-Zeitplan: 31.12.2026 / 2030 / 2035', 'Auswirkungen auf Unternehmen, Banken & PA in Italien', 'Checkliste: Inventar, CBOM & Piloten'],
      actionPlan: {
        whatToDo: 'Krypto-Inventar per CBOM-Scanner starten, Systeme nach Risiko/HNDL einstufen und Piloten für den Stichtag 31. Dez. 2026 aufsetzen.',
        deadline: 'Pläne & Piloten: 31. Dez. 2026 · Hochrisiko: 2030 · Mittelrisiko: 2035',
        owner: 'CISO / CIO / Compliance / Risikomanagement',
        evidence: 'Datierter CBOM-Export, Risikoklassifizierung, Pilotplan und Governance-Protokolle.',
        riskIfSkipped: 'Wachsende Kryptoschulden und deutlich teurere Notfallmigrationen vor 2030/2035.',
      },
    },
    51: {
      title: 'CYBER RESILIENCE ACT (CRA) & DIGITALE PRODUKTE',
      description:
        'CRA-Pflichten für Hersteller von Software und Produkten mit digitalen Elementen, Sicherheit & Wartung im Lebenszyklus, Importeure/Händler, ACN-Aufsicht und Konformitätsbewertungsstellen in Italien (Dekret vom 22. Dez. 2026).',
      node: 'ACN-Aufsicht / Dekret 22.12.2026',
      technicalScope:
        'Überblick zum EU Cyber Resilience Act samt italienischem Dekret vom 22. Dez. 2026: Security-by-Design, Schwachstellenmanagement, Pflichten von Importeuren/Händlern, ACN-Aufsicht und Bewertungsstellen in Italien.',
      deliverables: ['Pflichtenübersicht Hersteller/Importeure/Händler', 'ACN-Aufsicht & Bewertungsstellen (Dekret 22.12.2026)', 'Checkliste Lebenszyklus, SBOM/CBOM & Patching'],
      actionPlan: {
        whatToDo: 'Digitale Produkte erfassen, Security-by-Design, SBOM/CBOM und laufendes Patching einrichten sowie Konformitätsbewertung prüfen.',
        deadline: 'Stufenweise Umsetzung; Fristen & Dekret 22. Dez. 2026 mit Beratung/Audit prüfen',
        owner: 'Product Security / CTO / Legal & Compliance',
        evidence: 'Technische Dokumentation, Release-SBOM/CBOM, Patch-Richtlinie und Konformitätsberichte.',
        riskIfSkipped: 'Verstöße gegen ACN-Vorgaben, Vertriebsbeschränkungen in der EU, Bußgelder und Vertrauensverlust.',
      },
    },
    52: {
      title: 'PQC-SICHERHEIT: EHRLICHER HINWEIS ZU ML-KEM & ML-DSA',
      description:
        'Sachliche Einordnung: ML-KEM (FIPS 203) und ML-DSA (FIPS 204) sind NICHT gebrochen; neuere theoretische Arbeiten sind kein praktischer Angriff. Inventar und Migration ohne Panik beschleunigen.',
      node: 'PQC-Kryptografie → CBOM-Scanner & PQC-Suite',
      technicalScope:
        'Kein praktischer Bruch von ML-KEM/ML-DSA bekannt. Theoretische Gitter-Ergebnisse sachlich beobachten und Crypto-Agility stärken. Direkte interne Links zu CBOM-Scanner und PQC-Suite.',
      deliverables: ['Sachlicher Statusbericht ML-KEM / ML-DSA', 'Trennung Theorie vs. praktischer Angriff', 'Hub-Links zu CBOM-Scanner & PQC-Suite'],
      actionPlan: {
        whatToDo: 'Ohne Panik weitermachen: CBOM-Inventar pflegen, hybride Tests in der PQC-Suite fahren und Crypto-Agility sichern.',
        deadline: 'Sofortiger Start, halbjährliche Standardprüfung',
        owner: 'CISO / Security Architect / DevSecOps',
        evidence: 'Aktualisierter CBOM-Export, interne PQC-Notiz und Pilot-Testergebnisse.',
        riskIfSkipped: 'Entscheidungsblockaden durch Fehlalarme oder unnötige Verzögerungen bei Inventar und Agilität.',
      },
    },
  },
  fr: {
    12: {
      title: 'CONFORMITÉ DORA, NIS2 & TLPT',
      description:
        'Cryptographie hybride NIS2, preuves ISO 27001, registre ICT et TLPT/TIBER. Mis à jour avec les décrets italiens du 22 décembre 2026 : supervision ACN sur NIS2 et produits numériques, notifications CSIRT Italia.',
      node: 'Compliance DORA / TIBER-EU / ACN',
      technicalScope:
        'Checklist DORA/NIS2, registre fournisseurs ICT, tableau TLPT et export de preuves. Décrets italiens du 22 décembre 2026 : supervision ACN sur NIS2 et produits numériques ; CSIRT Italia coordonne notifications et pôle national de réponse.',
      deliverables: ['Avancement DORA/NIS2', 'Registre ICT & flux ACN/CSIRT Italia', 'Dossier de preuves audit'],
      actionPlan: {
        whatToDo: 'Tenir la checklist DORA/NIS2 et le registre ICT, aligner les notifications CSIRT Italia (décrets du 22 déc. 2026) et archiver les preuves pour ACN.',
        deadline: 'Continu ; vérifier périmètre et décrets du 22 déc. 2026 avec conseil/audit',
        owner: 'Compliance Officer / CISO',
        evidence: 'Registre ICT, checklist datée, procédures CSIRT Italia/ACN et dossier audit.',
        riskIfSkipped: 'Écarts lors des contrôles ACN, notifications tardives à CSIRT Italia et risque de sanctions.',
      },
    },
    32: {
      title: 'CERTIFICATS HTTPS PQC, COURBES 256 BITS, MAGNOLIA & NAVIGATEURS 2027',
      description:
        'Distingue échange de clés X25519MLKEM768 et signatures de certificat, couvre MTC/Magnolia et les courbes 256 bits : BSI & ANSSI (18 déc. 2026) recommandent P-384 ou RSA ≥ 3 072 bits en pont ; retrait de confiance CA ECDSA P-256 dès le 23 fév. 2027 (Windows) et 15 mars 2027 (Chrome, Edge, Firefox, Apple).',
      node: 'Cryptographie PQC → Scanner CBOM',
      technicalScope:
        'Avis conjoint BSI/ANSSI (18 déc. 2026) : P-384 ou RSA ≥ 3 072 bits comme passerelle avant PQC. Fin de confiance CA ECDSA P-256 : Windows le 23 février 2027 ; Chrome (164), Edge, Firefox et Apple le 15 mars 2027. Une clé leaf P-256 seule ne déclenche pas le blocage CA.',
      deliverables: [
        'Alerte CA ECDSA P-256 : Windows (23/02/2027) & Navigateurs (15/03/2027)',
        'Passerelle BSI/ANSSI (18/12/2026) : P-384 ou RSA ≥ 3 072 bits',
        'Inventaire P-256 / X25519 / Ed25519 (TLS, SSH, VPN, certificats, signatures)',
      ],
      actionPlan: {
        whatToDo: 'Recenser P-256, X25519 et Ed25519 dans TLS, SSH, VPN, certificats et signatures via CBOM ; vérifier les CA et planifier le pont P-384/RSA-3072 ou la migration ML-KEM/ML-DSA.',
        deadline: 'Windows : 23 février 2027 · Chrome, Edge, Firefox & Apple : 15 mars 2027',
        owner: 'IT Infrastructure / Web Ops / PKI Manager',
        evidence: 'Export CBOM daté, vérification chaînes TLS et plan de remplacement ACME.',
        riskIfSkipped: 'Erreurs HTTPS sur Windows dès le 23/02/2027 et navigateurs majeurs dès le 15/03/2027.',
      },
    },
    25: {
      title: 'PORTEFEUILLE EUDI & IDENTITÉ NUMÉRIQUE (2026–2027)',
      description:
        'Échéance du 24 déc. 2026 dépassée sans portefeuille certifié ; au 25 déc. 2026 la liste officielle UE était vide (candidats Espagne, Luxembourg, Finlande, Croatie non certifiés). IT-Wallet (app IO) est une app nationale, PAS un portefeuille EUDI certifié. Déploiement attendu en 2027 ; acceptation secteurs régulés : 24 déc. 2027.',
      node: 'Identité numérique / eIDAS 2.0',
      technicalScope:
        'État informatif au 25 déc. 2026 : l’échéance du 24 déc. 2026 est passée sans aucun portefeuille certifié sur la liste de la Commission européenne (ES, LU, FI, HR encore non certifiés). IT-Wallet dans l’app IO est national, non certifié EUDI. Déploiement attendu en 2027 ; acceptation des secteurs régulés fixée au 24 déc. 2027.',
      deliverables: [
        'Point au 25 déc. 2026 : liste UE vide et candidats non certifiés (ES, LU, FI, HR)',
        'Distinction IT-Wallet (app IO nationale) vs portefeuille EUDI certifié',
        'Plan d’action banques, PA et entreprises vers le 24 déc. 2027',
      ],
      actionPlan: {
        whatToDo:
          'NE PAS promettre d’intégrations EUDI déjà disponibles. Maintenir eID/QES, préparer les processus d’identité/passkey et suivre la liste officielle de la Commission européenne.',
        deadline: '24 déc. 2026 dépassé sans portefeuille certifié · Déploiement 2027 · Secteurs régulés : 24 déc. 2027',
        owner: 'Responsable Identité / CIO / Juridique & Conformité / Produit',
        evidence: 'Vérifications datées de la liste UE, supports sans promesses EUDI prématurées, feuille de route passkey et plan eID/QES.',
        riskIfSkipped:
          'Engagements clients/contractuels inexacts, confusion IT-Wallet/EUDI et manque de préparation avant le 24 déc. 2027.',
      },
    },
    37: {
      title: 'RÉPONSE AUX INCIDENTS & NOTIFICATIONS NIS2/DORA',
      description:
        'Plan pratique et calendrier NIS2 mis à jour : entités listées en 2026 → référent CSIRT sur Portale ACN avant le 31 déc. 2026 ; notifications dès le 1er janv. 2027 (24h/72h/1 mois) ; enregistrement ACN 1er janv.–28 fév. 2027 ; mesures de base avant le 31 juil. 2027. Listées depuis 2025 : notifient déjà ; DORA exemptées sauf volontariat.',
      node: 'Incident Response / CSIRT Italia',
      technicalScope:
        'Décrets italiens du 22 déc. 2026 et échéances NIS2 vérifiées : entités listées en 2026 → référent CSIRT (31/12/2026 sur Portale ACN), notifications dès le 01/01/2027 (pré-notification 24h, notification 72h, rapport final 1 mois), enregistrement ACN du 01/01 au 28/02/2027, mesures de base avant le 31/07/2027. Entités 2025 déjà actives ; entités DORA exemptées sauf adhésion volontaire.',
      deliverables: [
        'Calendrier NIS2 2026–2027 (31/12/2026 · 01/01/2027 · 01/01–28/02/2027 · 31/07/2027)',
        'Modèles 24h / 72h / 1 mois pour CSIRT Italia',
        'Vérification exemption DORA & compte-rendu tabletop',
      ],
      actionPlan: {
        whatToDo:
          'Vérifier le périmètre (listée 2025, 2026 ou exemptée DORA). Désigner le référent CSIRT sur Portale ACN, industrialiser 24h/72h/1 mois, enregistrer sur ACN et planifier les mesures de base.',
        deadline: 'Liste 2026 : CSIRT 31/12/2026 · Notifs dès 01/01/2027 (24h/72h/1 mois) · ACN 01/01–28/02/2027 · Base 31/07/2027',
        owner: 'CISO / Responsable IT / Juridique / Référent CSIRT',
        evidence: 'Reçu désignation CSIRT, reçu enregistrement ACN, plan IR, modèles 24h/72h/1 mois, note DORA et rapport d’exercice.',
        riskIfSkipped: 'Dépassement des délais légaux ACN/CSIRT Italia, perte de preuves et risques de sanctions.',
      },
    },
    48: {
      title: 'CYBER SOLIDARITY ACT : AIDES EUROPÉENNES INCIDENTS GRAVES',
      description:
        'Règlement UE 2025/38 (en vigueur depuis le 4 fév. 2025) et décrets italiens du 22 déc. 2026 : supervision ACN, notifications CSIRT Italia, pôle national de réponse avec coordination territoriale et Réserve UE sur demande.',
      node: 'Réponse aux incidents (SOC-06)',
      technicalScope:
        'Trois piliers UE 2025/38 mis à jour avec les décrets italiens du 22 déc. 2026 : ACN, CSIRT Italia, pôle national et Réserve UE (réponse sous 48 h à la demande). Pas un fonds de remboursement, accès non automatique.',
      deliverables: ['UE 2025/38 & décrets italiens du 22 déc. 2026', 'Comparatif NIS2 vs CRA vs CSA', 'Checklist lien SOC-06'],
      actionPlan: {
        whatToDo: 'Mettre à jour le plan IR (SOC-06) avec les canaux CSIRT Italia/ACN et le pôle national, et préparer le recours éventuel à la Réserve UE.',
        deadline: 'Revue immédiate dans le cycle annuel IR',
        owner: 'CISO / IR Lead / Juridique / DPO',
        evidence: 'Plan IR mis à jour, revue fournisseurs IR et procédure de partage de renseignements.',
        riskIfSkipped: 'Escalade publique impréparée et confusion avec les obligations NIS2/RGPD.',
      },
    },
    50: {
      title: 'FEUILLE DE ROUTE PQC EUROPÉENNE (2026–2035)',
      description:
        'Feuille de route européenne de coordination PQC : plans nationaux et pilotes haut/moyen risque d’ici le 31 déc. 2026, migration haut risque d’ici 2030, moyen risque d’ici 2035. Impact entreprises, banques et PA en Italie. Non garante de conformité.',
      node: 'Cryptographie PQC → Scanner CBOM',
      technicalScope:
        'Roadmap de coordination (PAS une garantie de conformité) : 31 déc. 2026 plans et pilotes ; 2030 haut risque ; 2035 moyen risque. Conséquences concrètes pour entreprises, banques et administration publique en Italie.',
      deliverables: ['Calendrier UE : 31/12/2026 / 2030 / 2035', 'Impact entreprises, banques & PA en Italie', 'Checklist : inventaire, CBOM & pilotes'],
      actionPlan: {
        whatToDo: 'Lancer l’inventaire cryptographique CBOM, classer les systèmes haut/moyen risque (HNDL) et initier les pilotes pour le 31 décembre 2026.',
        deadline: 'Plans & pilotes : 31 déc. 2026 · Haut risque : 2030 · Moyen risque : 2035',
        owner: 'CISO / CIO / Compliance / Risques',
        evidence: 'Export CBOM daté, registre des risques, plan pilote et procès-verbaux.',
        riskIfSkipped: 'Dette cryptographique croissante et migrations d’urgence très coûteuses vers 2030/2035.',
      },
    },
    51: {
      title: 'CYBER RESILIENCE ACT (CRA) & PRODUITS NUMÉRIQUES',
      description:
        'Obligations CRA pour éditeurs/fabricants de logiciels et produits numériques, sécurité et maintenance sur tout le cycle de vie, importateurs/distributeurs, supervision ACN et organismes d’évaluation en Italie (décret du 22 déc. 2026).',
      node: 'Supervision ACN / Décret 22/12/2026',
      technicalScope:
        'Synthèse du Cyber Resilience Act et du décret italien du 22 déc. 2026 : sécurité dès la conception, gestion continue des vulnérabilités, devoirs des importateurs/distributeurs, supervision ACN et organismes d’évaluation en Italie.',
      deliverables: ['Carte des obligations fabricants/importateurs/distributeurs', 'Supervision ACN & évaluation (décret 22/12/2026)', 'Checklist cycle de vie, SBOM/CBOM & correctifs'],
      actionPlan: {
        whatToDo: 'Recenser les produits numériques, appliquer la sécurité dès la conception, maintenir SBOM/CBOM et correctifs, et vérifier l’évaluation de conformité.',
        deadline: 'Mise en conformité progressive ; vérifier échéances et décret du 22 déc. 2026',
        owner: 'Product Security / CTO / Juridique & Conformité',
        evidence: 'Documentation technique, SBOM/CBOM par version, politique de maintenance et rapports.',
        riskIfSkipped: 'Non-conformité ACN, blocage de commercialisation dans l’UE, amendes et perte de confiance.',
      },
    },
    52: {
      title: 'SÉCURITÉ PQC : NOTE HONNÊTE SUR ML-KEM & ML-DSA',
      description:
        'Note honnête et apaisée : ML-KEM (FIPS 203) et ML-DSA (FIPS 204) NE sont PAS cassés ; les résultats théoriques récents ne sont pas des attaques pratiques. Accélérer inventaire et migration sans panique.',
      node: 'Cryptographie PQC → Scanner CBOM & Suite PQC',
      technicalScope:
        'Aucune attaque pratique connue contre ML-KEM ou ML-DSA. Suivre la recherche théorique sans bloquer la transition. Liens internes directs vers Scanner CBOM et Suite PQC.',
      deliverables: ['Synthèse honnête ML-KEM / ML-DSA', 'Distinction théorie vs attaque pratique', 'Liens Hub vers Scanner CBOM & Suite PQC'],
      actionPlan: {
        whatToDo: 'Poursuivre sans panique : tenir le CBOM à jour, tester les flux hybrides dans la Suite PQC et garantir la crypto-agilité.',
        deadline: 'Démarrage immédiat, revue semestrielle',
        owner: 'CISO / Architecte Sécurité / DevSecOps',
        evidence: 'Export CBOM à jour, note interne PQC et résultats des pilotes hybrides.',
        riskIfSkipped: 'Paralysie par fausses alertes ou retard injustifié dans l’inventaire et la crypto-agilité.',
      },
    },
  },
  es: {
    12: {
      title: 'CUMPLIMIENTO DORA, NIS2 & TLPT',
      description:
        'Criptografía híbrida NIS2, evidencias ISO 27001, registro TIC y TLPT/TIBER. Actualizada con los decretos italianos del 22 dic 2026: supervisión ACN de NIS2 y productos digitales, notificaciones CSIRT Italia.',
      node: 'Compliance DORA / TIBER-EU / ACN',
      technicalScope:
        'Checklist DORA/NIS2, registro proveedores TIC, tabla TLPT y exportación de evidencias. Decretos italianos del 22 de diciembre de 2026: ACN supervisa NIS2 y productos digitales; CSIRT Italia coordina notificaciones y polo nacional.',
      deliverables: ['Avance DORA/NIS2', 'Registro TIC y flujo ACN/CSIRT Italia', 'Paquete de evidencias'],
      actionPlan: {
        whatToDo: 'Completar checklist DORA/NIS2, mantener registro TIC, alinear notificaciones a CSIRT Italia (decretos 22 dic 2026) y preparar evidencias ACN.',
        deadline: 'Continuo; verificar alcance y decretos del 22 dic 2026 con asesor/auditoría',
        owner: 'Compliance Officer / CISO',
        evidence: 'Registro TIC, checklist fechada, procedimientos CSIRT Italia/ACN y evidencias.',
        riskIfSkipped: 'Incumplimiento ante ACN, retrasos en notificaciones a CSIRT Italia y sanciones NIS2/DORA.',
      },
    },
    32: {
      title: 'CERTIFICADOS HTTPS PQC, CURVAS 256-BIT, MAGNOLIA Y NAVEGADORES 2027',
      description:
        'Separa intercambio X25519MLKEM768 y firmas de certificado, cubre MTC/Magnolia y curvas de 256 bits: BSI y ANSSI (18 dic 2026) recomiendan P-384 o RSA ≥ 3.072 bits como puente; fin de confianza CA ECDSA P-256 desde el 23 feb 2027 (Windows) y 15 mar 2027 (Chrome, Edge, Firefox, Apple).',
      node: 'Criptografía PQC → Escáner CBOM',
      technicalScope:
        'Recomendación conjunta BSI/ANSSI (18 dic 2026): usar P-384 o RSA ≥ 3.072 bits como puente temporal. Retiro de confianza CA ECDSA P-256: Windows 23 feb 2027; Chrome (164), Edge, Firefox y Apple 15 mar 2027. La clave leaf P-256 sola no activa el bloqueo.',
      deliverables: [
        'Aviso CA ECDSA P-256: Windows (23/02/2027) y Navegadores (15/03/2027)',
        'Guía puente BSI/ANSSI (18/12/2026): P-384 o RSA ≥ 3.072 bits',
        'Inventario P-256 / X25519 / Ed25519 en TLS, SSH, VPN, certificados y firmas',
      ],
      actionPlan: {
        whatToDo: 'Inventariar P-256, X25519 y Ed25519 en TLS, SSH, VPN, certificados y firmas con CBOM; revisar CA y planificar puente P-384/RSA-3072 o migración ML-KEM/ML-DSA.',
        deadline: 'Windows: 23 feb 2027 · Chrome, Edge, Firefox y Apple: 15 mar 2027',
        owner: 'Infraestructura TI / Web Ops / PKI',
        evidence: 'Export CBOM fechado, revisión de cadenas TLS y plan ACME.',
        riskIfSkipped: 'Fallos HTTPS en Windows desde el 23/02/2027 y en navegadores desde el 15/03/2027.',
      },
    },
    25: {
      title: 'CARTERA EUDI E IDENTIDAD DIGITAL (2026–2027)',
      description:
        'Plazo del 24 dic 2026 vencido sin carteras certificadas; al 25 dic 2026 la lista oficial UE estaba vacía (candidatos España, Luxemburgo, Finlandia y Croacia aún no certificados). IT-Wallet (app IO) es nacional, NO una cartera EUDI certificada. Despliegue previsto en 2027; aceptación sectores regulados: 24 dic 2027.',
      node: 'Identidad digital / eIDAS 2.0',
      technicalScope:
        'Estado informativo al 25 dic 2026: el plazo del 24 dic 2026 pasó sin carteras certificadas en la lista de la Comisión Europea (ES, LU, FI, HR siguen sin certificar). IT-Wallet en la app IO es nacional, no certificada EUDI. Despliegue esperado en 2027; aceptación de sectores regulados fijada el 24 dic 2027.',
      deliverables: [
        'Estado 25 dic 2026: lista UE vacía y candidatos (ES, LU, FI, HR)',
        'Diferencia entre IT-Wallet (app IO nacional) y cartera EUDI certificada',
        'Guía para bancos, PA y empresas hacia el 24 dic 2027',
      ],
      actionPlan: {
        whatToDo:
          'NO prometer integraciones EUDI como ya disponibles. Mantener eID/QES, preparar procesos de identidad/passkey y seguir la lista oficial de certificaciones de la UE.',
        deadline: '24 dic 2026 vencido sin carteras certificadas · Despliegue 2027 · Sectores regulados: 24 dic 2027',
        owner: 'Identidad Digital / CIO / Legal y Cumplimiento / Producto',
        evidence: 'Comprobaciones fechadas de la lista UE, comunicación sin promesas EUDI prematuras, plan passkey y respaldo eID/QES.',
        riskIfSkipped:
          'Promesas comerciales/contractuales inexactas, confusión IT-Wallet/EUDI y falta de preparación ante el 24 dic 2027.',
      },
    },
    37: {
      title: 'RESPUESTA A INCIDENTES Y NOTIFICACIONES NIS2/DORA',
      description:
        'Plan práctico y fechas NIS2 verificadas: entidades incluidas en 2026 → referente CSIRT en Portale ACN hasta 31 dic 2026; notificaciones desde 1 ene 2027 (24h/72h/1 mes); registro ACN 1 ene–28 feb 2027; medidas base hasta 31 jul 2027. Desde 2025 ya notifican; DORA exentas salvo voluntaria.',
      node: 'Incident Response / CSIRT Italia',
      technicalScope:
        'Decretos italianos del 22 dic 2026 y plazos NIS2 exactos: incluidas en 2026 → referente CSIRT (31/12/2026 en Portale ACN), notificaciones desde 01/01/2027 (aviso 24h, notificación 72h, informe final 1 mes), registro ACN 01/01–28/02/2027, medidas base hasta 31/07/2027. Incluidas desde 2025 ya notifican; entidades DORA exentas salvo adhesión voluntaria.',
      deliverables: [
        'Calendario NIS2 2026–2027 (31/12/2026 · 01/01/2027 · 01/01–28/02/2027 · 31/07/2027)',
        'Plantillas 24h / 72h / 1 mes para CSIRT Italia',
        'Control exención DORA y acta tabletop',
      ],
      actionPlan: {
        whatToDo:
          'Verificar estado (2025 ya notifica, 2026 o exenta DORA). Designar referente CSIRT en Portale ACN, activar flujo 24h/72h/1 mes, completar registro ACN y planificar medidas base.',
        deadline: 'Lista 2026: CSIRT 31/12/2026 · Notifs 01/01/2027 (24h/72h/1 mes) · ACN 01/01–28/02/2027 · Base 31/07/2027',
        owner: 'CISO / TI / Legal / Referente CSIRT',
        evidence: 'Resguardo designación CSIRT, registro ACN, plan IR, plantillas 24h/72h/1 mes, nota DORA y acta tabletop.',
        riskIfSkipped: 'Incumplimiento de plazos legales ACN/CSIRT Italia, pérdida de pruebas y exposición a sanciones.',
      },
    },
    48: {
      title: 'CYBER SOLIDARITY ACT: AYUDAS EUROPEAS EN INCIDENTES GRAVES',
      description:
        'Reglamento UE 2025/38 (vigente desde 4 feb 2025) y decretos italianos del 22 dic 2026: supervisión ACN, notificaciones CSIRT Italia, polo nacional con coordinación territorial y Reserva UE bajo solicitud.',
      node: 'Respuesta a incidentes (SOC-06)',
      technicalScope:
        'Tres pilares UE 2025/38 actualizados con los decretos italianos del 22 dic 2026: ACN, CSIRT Italia, polo nacional y Reserva UE (respuesta en 48 h). No reembolsa daños ni es automático.',
      deliverables: ['UE 2025/38 y decretos italianos 22 dic 2026', 'Comparativa NIS2 vs CRA vs CSA', 'Integración con SOC-06'],
      actionPlan: {
        whatToDo: 'Actualizar plan IR (SOC-06) con canales CSIRT Italia/ACN y el polo nacional, y revisar procedimientos de solicitud a la Reserva UE.',
        deadline: 'Revisión inmediata en ciclo anual IR',
        owner: 'CISO / IR Lead / Legal / DPO',
        evidence: 'Plan IR actualizado, contratos IR y procedimiento de intercambio de inteligencia.',
        riskIfSkipped: 'Escalación pública deficiente y confusión con obligaciones NIS2/GDPR.',
      },
    },
    50: {
      title: 'HOJA DE RUTA PQC EUROPEA (2026–2035)',
      description:
        'Roadmap europeo de coordinación PQC: planes nacionales y pilotos alto/medio riesgo para el 31 dic 2026, migración alto riesgo 2030, medio riesgo 2035. Impacto en empresas, bancos y PA en Italia. No garantiza cumplimiento.',
      node: 'Criptografía PQC → Escáner CBOM',
      technicalScope:
        'Guía de coordinación (NO es garantía de cumplimiento): 31 dic 2026 planes y pilotos; 2030 alto riesgo; 2035 medio riesgo. Efectos prácticos para empresas, bancos y PA en Italia.',
      deliverables: ['Cronograma UE: 31/12/2026 / 2030 / 2035', 'Impacto empresas, bancos y PA en Italia', 'Checklist: inventario, CBOM y pilotos'],
      actionPlan: {
        whatToDo: 'Iniciar inventario criptográfico CBOM, clasificar sistemas alto/medio riesgo (HNDL) y lanzar pilotos antes del 31 dic 2026.',
        deadline: 'Planes y pilotos: 31 dic 2026 · Alto riesgo: 2030 · Medio riesgo: 2035',
        owner: 'CISO / CIO / Compliance / Riesgos',
        evidence: 'Export CBOM fechado, registro de riesgos, plan piloto y actas de gobernanza.',
        riskIfSkipped: 'Deuda criptográfica acumulada y migraciones urgentes mucho más caras en 2030/2035.',
      },
    },
    51: {
      title: 'CYBER RESILIENCE ACT (CRA) Y PRODUCTOS DIGITALES',
      description:
        'Obligaciones CRA para fabricantes de software y productos digitales, seguridad y mantenimiento en todo el ciclo de vida, importadores/distribuidores, supervisión ACN y organismos de evaluación en Italia (decreto 22 dic 2026).',
      node: 'Supervisión ACN / Decreto 22/12/2026',
      technicalScope:
        'Resumen informativo del CRA con el decreto italiano del 22 dic 2026: seguridad por diseño, mantenimiento y parches, deberes de importadores y distribuidores, supervisión ACN y organismos de evaluación en Italia.',
      deliverables: ['Mapa de obligaciones fabricantes/importadores/distribuidores', 'Supervisión ACN y evaluación (decreto 22/12/2026)', 'Checklist ciclo de vida, SBOM/CBOM y parches'],
      actionPlan: {
        whatToDo: 'Identificar productos digitales, aplicar seguridad por diseño, mantener SBOM/CBOM y parches continuos, y validar la evaluación de conformidad.',
        deadline: 'Cumplimiento gradual; revisar fechas y decreto del 22 dic 2026',
        owner: 'Product Security / CTO / Legal & Compliance',
        evidence: 'Documentación técnica, SBOM/CBOM por versión, política de soporte e informes.',
        riskIfSkipped: 'Incumplimiento ACN, restricciones de venta en la UE, sanciones y daño reputacional.',
      },
    },
    52: {
      title: 'SEGURIDAD PQC: NOTA HONESTA SOBRE ML-KEM Y ML-DSA',
      description:
        'Nota honesta sin pánico: ML-KEM (FIPS 203) y ML-DSA (FIPS 204) NO están rotos; los resultados teóricos recientes no son ataques prácticos. Acelerar inventario y migración con calma.',
      node: 'Criptografía PQC → Escáner CBOM y Suite PQC',
      technicalScope:
        'No existe ataque práctico contra ML-KEM ni ML-DSA. Seguir la investigación teórica sin frenar la transición. Accesos internos al Escáner CBOM y la Suite PQC.',
      deliverables: ['Resumen honesto ML-KEM / ML-DSA', 'Diferencia entre teoría y ataque práctico', 'Enlaces Hub a Escáner CBOM y Suite PQC'],
      actionPlan: {
        whatToDo: 'Avanzar sin pánico: actualizar inventario CBOM, probar flujos híbridos en Suite PQC y reforzar la crypto-agility.',
        deadline: 'Inicio inmediato, revisión semestral',
        owner: 'CISO / Arquitecto Seguridad / DevSecOps',
        evidence: 'Export CBOM actualizado, nota interna PQC y resultados de pilotos híbridos.',
        riskIfSkipped: 'Parálisis por falsas alarmas o retrasos injustificados en inventario y agilidad.',
      },
    },
  },
  zh: {
    12: {
      title: 'DORA、NIS2 与 TLPT 合规',
      description: '符合 NIS2 的混合密码学、ISO 27001 审计证据、ICT 清单及 TLPT/TIBER。已更新 2026 年 12 月 22 日意大利法令：ACN 监管 NIS2 与数字产品，CSIRT Italia 接收通报。',
      node: 'Compliance DORA / TIBER-EU / ACN',
      technicalScope: 'DORA/NIS2 清单、关键 ICT 供应商登记、TLPT 表及证据导出。整合 2026 年 12 月 22 日意大利法令（ACN 监管与 CSIRT Italia 协调通报）。',
      deliverables: ['DORA/NIS2 完成度', 'ICT 登记与 ACN/CSIRT Italia 流程', '审计证据包'],
      actionPlan: {
        whatToDo: '维护 DORA/NIS2 清单与 ICT 供应商登记，按 2026 年 12 月 22 日法令对齐 CSIRT Italia 通报流程。',
        deadline: '持续执行；与顾问/审计核实适用范围与法令细则',
        owner: 'Compliance Officer / CISO',
        evidence: 'ICT 登记表、带日期清单、CSIRT Italia/ACN 流程与证据包。',
        riskIfSkipped: '面临 ACN 检查不合规、CSIRT Italia 通报延迟及 NIS2/DORA 罚款风险。',
      },
    },
    32: {
      title: 'PQC HTTPS 证书、256 位曲线、Magnolia 与 2027 浏览器预警',
      description: '区分混合 X25519MLKEM768 密钥交换与传统证书签名；BSI/ANSSI（2026-12-18）建议 P-384 或 RSA ≥ 3072 作为过渡；ECDSA P-256 CA 停止信任：Windows 自 2027-02-23，Chrome/Edge/Firefox/Apple 自 2027-03-15。',
      node: 'PQC 密码学 → CBOM 扫描器',
      technicalScope: 'BSI 与 ANSSI 建议无法立即迁至 PQC 时用 P-384 或 RSA ≥ 3072 位过渡。CA ECDSA P-256 停信时间：Windows 2027 年 2 月 23 日；Chrome/Edge/Firefox/Apple 2027 年 3 月 15 日。仅叶证书 P-256 不触发 CA 拦截。',
      deliverables: ['ECDSA P-256 CA 预警：Windows（2027-02-23）与浏览器（2027-03-15）', 'BSI/ANSSI 过渡建议（2026-12-18）：P-384 / RSA-3072', 'TLS/SSH/VPN/证书/签名中的 P-256/X25519/Ed25519 盘点'],
      actionPlan: {
        whatToDo: '用 CBOM 扫描器盘点 TLS、SSH、VPN、证书和签名中的 P-256、X25519 与 Ed25519，规划 P-384/RSA-3072 过渡或 ML-KEM/ML-DSA 迁移。',
        deadline: 'Windows：2027年2月23日 · Chrome/Edge/Firefox/Apple：2027年3月15日',
        owner: 'IT 基础设施 / Web 运维 / PKI 负责人',
        evidence: '带日期 CBOM 导出、TLS 链检查记录及 ACME 替换计划。',
        riskIfSkipped: '2027 年 2 月 23 日（Windows）与 3 月 15 日（主流浏览器）起出现 HTTPS 信任中断。',
      },
    },
    25: {
      title: 'EUDI 钱包与数字身份（2026–2027）',
      description:
        '2026年12月24日期限已过且尚无获认证钱包；截至2026年12月25日欧盟委员会官方名单为空（候选国西班牙、卢森堡、芬兰、克罗地亚尚未认证）。意大利 IO 应用中的 IT-Wallet 为国家应用，并非获认证 EUDI 钱包。预计2027年推出；受监管行业接受期限为2027年12月24日。',
      node: '数字身份 / eIDAS 2.0',
      technicalScope:
        '截至2026年12月25日信息状态：12月24日期限已过，欧盟官方名单仍为空（西班牙、卢森堡、芬兰、克罗地亚尚未获认证）。IT-Wallet 属国家级应用，不是已认证 EUDI 钱包。预计2027年上线；受监管行业接受截止日为2027年12月24日。',
      deliverables: ['2026-12-25 状态：欧盟名单为空及候选国（ES/LU/FI/HR）', 'IT-Wallet（国家应用）与认证 EUDI 钱包区分', '银行/PA/企业面向 2027-12-24 行动清单'],
      actionPlan: {
        whatToDo: '切勿承诺 EUDI 集成已上线；保留现有 eID/QES 流程，提前准备身份/passkey 流程并持续跟踪欧盟官方认证名单。',
        deadline: '2026-12-24 已过且无认证钱包 · 预计 2027 年推出 · 受监管行业接受日：2027-12-24',
        owner: '数字身份负责人 / CIO / 法务合规 / 产品',
        evidence: '带日期的欧盟名单核查记录、不含不实 EUDI 承诺的文档、passkey 准备方案与 eID/QES 备选方案。',
        riskIfSkipped: '产生不实合同承诺、混淆 IT-Wallet 与 EUDI，且在 2027-12-24 前流程准备不足。',
      },
    },
    37: {
      title: '事件响应与 NIS2/DORA 通报',
      description:
        '已校核 NIS2 意大利时间表：2026 年入列主体须在 2026-12-31 前于 Portale ACN 指定 CSIRT 联系人；2027-01-01 起通报重大事件（24h 预通报、72h 通报、1 个月最终报告）；2027-01-01 至 02-28 完成 ACN 注册；2027-07-31 前落实基础措施。2025 年入列者已在通报；DORA 金融实体豁免（除非自愿）。',
      node: 'Incident Response / CSIRT Italia',
      technicalScope:
        '整合 2026-12-22 意大利法令及 NIS2 精确日期：2026 入列 → CSIRT 联系人 2026-12-31、重大事件通报 2027-01-01（24h/72h/1个月）、ACN 注册 2027-01-01 至 02-28、基础措施 2027-07-31。2025 入列已在通报；DORA 实体豁免（自愿除外）。',
      deliverables: ['NIS2 时间表 2026–2027', 'CSIRT Italia 24h/72h/1个月通报模板', 'DORA 豁免核查与桌面演练纪要'],
      actionPlan: {
        whatToDo: '核实主体类别（2025/2026 入列或 DORA 豁免），在 Portale ACN 指定 CSIRT 联系人，运行 24h/72h/1个月通报流程，完成注册并推进基础措施。',
        deadline: '2026 入列：CSIRT 2026-12-31 · 通报 2027-01-01 · 注册 2027-01-01~02-28 · 基础措施 2027-07-31',
        owner: 'CISO / IT 负责人 / 法务 / CSIRT 联系人',
        evidence: 'CSIRT 指定回执、ACN 注册回执、IR 预案、24h/72h/1个月模板、DORA 备忘录及演练纪要。',
        riskIfSkipped: '逾期未履行 ACN/CSIRT Italia 法定义务、取证丢失及合规处罚风险。',
      },
    },
    48: {
      title: '网络团结法案（CSA）：重大事件欧洲援助',
      description: '欧盟法规 2025/38（2025-02-04 生效）及 2026 年 12 月 22 日意大利法令：ACN 监管、CSIRT Italia 通报、国家响应枢纽区域协同及按需欧盟储备。',
      node: '事件响应 (SOC-06)',
      technicalScope: '欧盟 2025/38 三大支柱并更新至 2026-12-22 意大利法令。非赔付基金，援助非自动获批（储备 48h 响应请求）。',
      deliverables: ['UE 2025/38 与 2026-12-22 意大利法令', 'NIS2 / CRA / CSA 对比表', '与 SOC-06 联动清单'],
      actionPlan: {
        whatToDo: '在 SOC-06 应急预案中加入 CSIRT Italia/ACN 与国家响应枢纽升级通道及欧盟储备申请流程。',
        deadline: '在年度 IR 周期立即评审',
        owner: 'CISO / IR 负责人 / 法务 / DPO',
        evidence: '更新后的 IR 预案、供应商核验及情报共享流程。',
        riskIfSkipped: '重大事件时公共升级通道准备不足，且易混淆 NIS2/GDPR 义务。',
      },
    },
    50: {
      title: '欧洲 PQC 路线图（2026–2035）',
      description: '欧洲 PQC 协调路线图：2026-12-31 前制定国家计划并启动高/中风险试点，2030 前迁移高风险系统，2035 前迁移中风险系统。面向意大利企业、银行与公共机构。仅为协调路线图，非合规保证。',
      node: 'PQC 密码学 → CBOM 扫描器',
      technicalScope: '协调性路线图（不保证合规）：2026-12-31 国家计划与试点；2030 高风险迁移；2035 中风险迁移。解读对意大利企业、银行与 PA 的实际影响。',
      deliverables: ['欧盟时间表：2026-12-31 / 2030 / 2035', '意大利企业/银行/PA 影响分析', '行动清单：密码盘点、CBOM 与试点'],
      actionPlan: {
        whatToDo: '用 CBOM 扫描器启动密码盘点，按保密期限（HNDL）划分高/中风险并开展 PQC/混合试点。',
        deadline: '计划与试点：2026年12月31日 · 高风险：2030 · 中风险：2035',
        owner: 'CISO / CIO / 合规 / 风险管理',
        evidence: '带日期 CBOM 导出、风险分级清单、试点计划及治理纪要。',
        riskIfSkipped: '密码债务累积，临近 2030/2035 时应急迁移成本剧增。',
      },
    },
    51: {
      title: '网络弹性法案（CRA）与数字产品',
      description: 'CRA 对软件/含数字要素产品制造商的全生命周期安全与维护义务、进口商/分销商责任，以及 2026 年 12 月 22 日意大利法令下的 ACN 监管与合格评定机构。',
      node: 'ACN 监管 / 2026-12-22 法令',
      technicalScope: '欧盟 CRA 结合 2026-12-22 意大利法令要点：安全设计、漏洞与维护、进口商/分销商责任、ACN 监管与意大利合格评定机构。',
      deliverables: ['制造商/进口商/分销商义务表', 'ACN 监管与评定机构（2026-12-22 法令）', '生命周期、SBOM/CBOM 与补丁清单'],
      actionPlan: {
        whatToDo: '识别相关数字产品，落实安全设计与 SBOM/CBOM，建立持续补丁流程并核实合格评定要求。',
        deadline: '分阶段合规；核实适用日期与 2026-12-22 意大利法令',
        owner: '产品安全 / CTO / 法务合规',
        evidence: '技术文档、版本 SBOM/CBOM、维护策略及评定报告。',
        riskIfSkipped: '面临 ACN 不合规、欧盟市场禁售限制、罚款与信誉损失。',
      },
    },
    52: {
      title: 'PQC 安全诚实说明：ML-KEM 与 ML-DSA 现状',
      description: '理性说明：ML-KEM（FIPS 203）与 ML-DSA（FIPS 204）未被攻破；近期理论研究不构成实际攻击。请稳步加速盘点与迁移，切勿恐慌。',
      node: 'PQC 密码学 → CBOM 扫描器与 PQC 套件',
      technicalScope: 'ML-KEM 与 ML-DSA 尚无已知实际攻破。保持关注理论进展，同时推进 CBOM 与 PQC 套件测试。提供 Hub 内“关联节点”直达。',
      deliverables: ['ML-KEM / ML-DSA 现状说明', '区分理论研究与实际攻击', 'Hub 内直达 CBOM 扫描器与 PQC 套件'],
      actionPlan: {
        whatToDo: '理性推进：持续更新 CBOM 清单，在 PQC 套件开展混合试点并强化密码敏捷性。',
        deadline: '立即启动，每半年复审',
        owner: 'CISO / 安全架构师 / DevSecOps',
        evidence: '最新 CBOM 导出、内部说明及混合试点测试记录。',
        riskIfSkipped: '因误报导致决策停滞，或无故推迟盘点与敏捷能力建设。',
      },
    },
  },
  ja: {
    12: {
      title: 'DORA・NIS2・TLPT コンプライアンス',
      description: 'NIS2準拠のハイブリッド暗号、ISO 27001証跡、ICT台帳、TLPT/TIBER支援。2026年12月22日イタリア政令反映（ACN監督、CSIRT Italia通知）。',
      node: 'Compliance DORA / TIBER-EU / ACN',
      technicalScope: 'DORA/NIS2チェックリスト、重要ICTベンダー台帳、TLPT表、証跡出力。2026年12月22日イタリア政令（ACN監督・CSIRT Italia通知・国内対応ハブ）を反映。',
      deliverables: ['DORA/NIS2達成率', 'ICT台帳・ACN/CSIRT Italiaフロー', '監査証跡パッケージ'],
      actionPlan: {
        whatToDo: 'DORA/NIS2チェックリストとICT台帳を更新し、2026年12月22日政令に基づくCSIRT Italia通知フローとACN証跡を整備する。',
        deadline: '継続実施（適用範囲・政令詳細は顧問・監査で確認）',
        owner: 'Compliance Officer / CISO',
        evidence: 'ICT台帳、日付入りチェックリスト、通知手順、監査証跡。',
        riskIfSkipped: 'ACN監督での不適合、CSIRT Italia通知遅延、NIS2/DORA制裁リスク。',
      },
    },
    32: {
      title: 'PQC HTTPS証明書・256ビット曲線・Magnolia・2027ブラウザ警告',
      description: 'ハイブリッド鍵交換X25519MLKEM768と古典署名を分離。BSI/ANSSI（2026年12月18日）はP-384またはRSA 3,072ビット以上を暫定推奨。ECDSA P-256 CA信頼停止：Windows 2027年2月23日、Chrome/Edge/Firefox/Apple 2027年3月15日。',
      node: 'PQC暗号 → CBOMスキャナ',
      technicalScope: 'BSI/ANSSI（2026/12/18）の暫定橋渡し推奨（P-384/RSA≥3072）およびCA ECDSA P-256停止日程（Windows 2027/02/23、主要ブラウザ 2027/03/15）。リーフ鍵単体はCAブロック対象外。',
      deliverables: ['ECDSA P-256 CA警告：Windows(2027/02/23)・ブラウザ(2027/03/15)', 'BSI/ANSSI暫定指針(2026/12/18)：P-384/RSA≥3072', 'TLS/SSH/VPN/証明書/署名のP-256/X25519/Ed25519棚卸し'],
      actionPlan: {
        whatToDo: 'CBOMスキャナでP-256・X25519・Ed25519を棚卸しし、CAチェーン確認とP-384/RSA-3072暫定置換またはML-KEM/ML-DSA移行を計画する。',
        deadline: 'Windows：2027年2月23日 · Chrome/Edge/Firefox/Apple：2027年3月15日',
        owner: 'ITインフラ / Web運用 / PKI責任者',
        evidence: '日付入りCBOM出力、TLSチェーン確認記録、ACME移行計画。',
        riskIfSkipped: '2027年2月23日(Windows)および3月15日(ブラウザ)以降のHTTPS信頼エラー。',
      },
    },
    25: {
      title: 'EUDI ウォレット・デジタルID（2026–2027）',
      description:
        '2026年12月24日期限は認証済みウォレットなしで経過。2026年12月25日時点でEU委員会の公式リストは空（候補のスペイン・ルクセンブルク・フィンランド・クロアチアは未認証）。IOアプリのIT-Walletは国内アプリで認証済みEUDIウォレットではありません。2027年中の導入見込み、規制分野の受入期限は2027年12月24日。',
      node: 'デジタルID / eIDAS 2.0',
      technicalScope:
        '2026年12月25日時点の情報：12月24日期限は認証済みウォレットゼロで経過し、公式EUリストは空（ES/LU/FI/HRは未認証）。IT-Wallet（IOアプリ）は国内向けで認証済みEUDIウォレットではない。導入は2027年中見込み、規制分野の受入期限は2027年12月24日。',
      deliverables: ['2026/12/25状況：空のEUリストと候補国（ES/LU/FI/HR）', 'IT-Wallet（国内）と認証済みEUDIウォレットの区別', '2027/12/24に向けた銀行・行政・企業アクション'],
      actionPlan: {
        whatToDo: 'EUDI連携を提供済みと約束しないこと。既存のeID/QESを維持し、ID・passkey手続きを準備し、EU公式認証リストを継続確認する。',
        deadline: '2026/12/24 未認証で経過 · 2027年中導入見込み · 規制分野受入期限：2027年12月24日',
        owner: 'デジタルID責任者 / CIO / 法務コンプライアンス / プロダクト',
        evidence: '日付入りEUリスト確認記録、誤ったEUDI表現のない案内、passkey準備計画、eID/QES代替手順。',
        riskIfSkipped: '未認証ウォレットに関する契約上の誤約、IT-Walletとの混同、2027/12/24前の準備不足。',
      },
    },
    37: {
      title: 'インシデント対応・NIS2/DORA通知',
      description:
        'NIS2イタリア日程を修正済み：2026年登録対象は2026年12月31日までにPortale ACNでCSIRT担当を指定、2027年1月1日から重大事案通知（24h事前通知・72h通知・1か月最終報告）、ACN登録は2027年1月1日〜2月28日、基本対策は2027年7月31日まで。2025年対象は既に通知中、DORA対象は任意参加を除き免除。',
      node: 'Incident Response / CSIRT Italia',
      technicalScope:
        '2026年12月22日政令とNIS2確定日程：2026年対象→CSIRT担当2026/12/31、通知2027/01/01（24h/72h/1か月）、ACN登録2027/01/01〜02/28、基本対策2027/07/31。2025年対象は通知運用中。DORA金融事業者は任意を除きCSIRT指定免除。',
      deliverables: ['NIS2日程 2026–2027', 'CSIRT Italia 24h/72h/1か月通知テンプレ', 'DORA免除確認・机上演習議事録'],
      actionPlan: {
        whatToDo: '区分確認（2025/2026対象またはDORA免除）の上、CSIRT担当指定、24h/72h/1か月フロー運用、ACN登録、基本対策計画と年次演習を実施する。',
        deadline: '2026対象：CSIRT 2026/12/31 · 通知 2027/01/01 · 登録 2027/01/01〜02/28 · 基本対策 2027/07/31',
        owner: 'CISO / IT責任者 / 法務 / CSIRT担当',
        evidence: 'CSIRT指定控え、ACN登録控え、IR計画、24h/72h/1か月テンプレ、DORA整理メモ、演習記録。',
        riskIfSkipped: 'ACN/CSIRT Italiaの法定期限違反、証跡喪失、制裁リスク。',
      },
    },
    48: {
      title: 'サイバー連帯法（CSA）：重大インシデント時の欧州支援',
      description: 'EU規則2025/38および2026年12月22日イタリア政令：ACN監督、CSIRT Italia通知、地域連携の国内対応ハブ、要請に応じたEU予備隊。',
      node: 'インシデント対応 (SOC-06)',
      technicalScope: 'EU 2025/38の3本柱と2026年12月22日政令を統合。損害補償基金ではなく支援も自動ではない（48hは要請応答目安）。',
      deliverables: ['EU 2025/38・2026/12/22イタリア政令', 'NIS2/CRA/CSA比較表', 'SOC-06連携チェック'],
      actionPlan: {
        whatToDo: 'SOC-06のIR計画へCSIRT Italia/ACN・国内対応ハブへのエスカレーションとEU予備隊手続きを反映する。',
        deadline: '年次IR見直しで即時確認',
        owner: 'CISO / IR責任者 / 法務 / DPO',
        evidence: '更新済みIR計画、IR契約確認、脅威情報共有手順。',
        riskIfSkipped: '重大事案時の公的エスカレーション準備不足とNIS2/GDPR義務の混同。',
      },
    },
    50: {
      title: '欧州PQCロードマップ（2026–2035）',
      description: '欧州PQC調整ロードマップ：2026年12月31日までに国内計画と高/中リスク実証、2030年までに高リスク移行、2035年までに中リスク移行。イタリアの企業・銀行・行政への影響。準拠保証ではありません。',
      node: 'PQC暗号 → CBOMスキャナ',
      technicalScope: '調整用ロードマップ（準拠保証ではない）：2026/12/31 計画・パイロット、2030 高リスク、2035 中リスク。イタリアの企業・銀行・PAへの影響。',
      deliverables: ['EU日程：2026/12/31・2030・2035', '企業・銀行・PAへの影響', '棚卸し・CBOM・パイロット手順'],
      actionPlan: {
        whatToDo: 'CBOMスキャナで暗号棚卸しを開始し、機密期間（HNDL）で高/中リスク分類し2026年12月31日に向け実証を開始する。',
        deadline: '計画・実証：2026年12月31日 · 高リスク：2030年 · 中リスク：2035年',
        owner: 'CISO / CIO / コンプライアンス / リスク管理',
        evidence: '日付入りCBOM出力、リスク分類表、実証計画、ガバナンス記録。',
        riskIfSkipped: '暗号負債の蓄積と2030/2035直前の高コスト緊急移行。',
      },
    },
    51: {
      title: 'サイバーレジリエンス法（CRA）・デジタル製品',
      description: 'ソフトウェア/デジタル製品メーカーの義務、ライフサイクル保守、輸入者/販売者責任、2026年12月22日イタリア政令に基づくACN監督と適合性評価機関。',
      node: 'ACN監督 / 2026年12月22日政令',
      technicalScope: 'EU CRAと2026年12月22日イタリア政令の概要：設計時セキュリティ、脆弱性対応、輸入者/販売者義務、ACN監督、適合性評価機関。',
      deliverables: ['製造者/輸入者/販売者の義務一覧', 'ACN監督・評価機関(2026/12/22政令)', 'SBOM/CBOM・パッチ管理チェック'],
      actionPlan: {
        whatToDo: '対象デジタル製品を特定し、設計時セキュリティ、SBOM/CBOM、継続パッチと適合性評価を確認する。',
        deadline: '段階適用（政令・期限は顧問/監査で確認）',
        owner: '製品セキュリティ / CTO / 法務コンプライアンス',
        evidence: '技術文書、リリースSBOM/CBOM、保守方針、適合性報告書。',
        riskIfSkipped: 'ACN不適合、EU市場での販売制限、制裁金、信頼低下。',
      },
    },
    52: {
      title: 'PQCセキュリティ：ML-KEM・ML-DSAに関する率直な注記',
      description: '冷静な整理：ML-KEM（FIPS 203）とML-DSA（FIPS 204）は破られていません。最近の理論研究は実用的攻撃ではありません。パニックなく棚卸しと移行を加速しましょう。',
      node: 'PQC暗号 → CBOMスキャナ・PQCスイート',
      technicalScope: 'ML-KEM/ML-DSAへの実用的攻撃は確認されていません。理論研究を注視しつつ移行を継続。Hub内でCBOMスキャナとPQCスイートへ直結。',
      deliverables: ['ML-KEM/ML-DSA現状メモ', '理論研究と実攻撃の区別', 'Hub内CBOM/PQCスイートリンク'],
      actionPlan: {
        whatToDo: '慌てずにCBOM棚卸しを更新し、PQCスイートでハイブリッド検証を行い暗号アジリティを維持する。',
        deadline: '即時開始・半年ごとに見直し',
        owner: 'CISO / セキュリティ設計者 / DevSecOps',
        evidence: '最新CBOM出力、社内メモ、ハイブリッド検証結果。',
        riskIfSkipped: '誤報による判断停滞や棚卸し・アジリティ整備の遅延。',
      },
    },
  },
  ko: {
    12: {
      title: 'DORA, NIS2 & TLPT 준수',
      description: 'NIS2 준수 하이브리드 암호, ISO 27001 증빙, ICT 대장 및 TLPT/TIBER. 2026년 12월 22일 이탈리아 법령 반영(ACN 감독, CSIRT Italia 통지).',
      node: 'Compliance DORA / TIBER-EU / ACN',
      technicalScope: 'DORA/NIS2 체크리스트, 핵심 ICT 공급사 대장, TLPT 표, 증빙 내보내기. 2026년 12월 22일 이탈리아 법령 반영.',
      deliverables: ['DORA/NIS2 이행률', 'ICT 대장 및 ACN/CSIRT Italia 흐름', '감사 증빙 패키지'],
      actionPlan: {
        whatToDo: '체크리스트와 ICT 대장을 유지하고 2026년 12월 22일 법령에 맞춘 CSIRT Italia 통지 절차를 정비하세요.',
        deadline: '상시 점검(법령 세부는 자문/감사 확인)',
        owner: 'Compliance Officer / CISO',
        evidence: 'ICT 대장, 체크리스트, CSIRT Italia/ACN 절차, 감사 패키지.',
        riskIfSkipped: 'ACN 감독 미준수, CSIRT Italia 통지 지연 및 NIS2/DORA 과징금 위험.',
      },
    },
    32: {
      title: 'PQC HTTPS 인증서, 256비트 곡선, Magnolia & 2027 브라우저 경고',
      description: '하이브리드 키 교환(X25519MLKEM768)과 인증서 서명 분리. BSI·ANSSI(2026-12-18)는 P-384 또는 RSA ≥ 3,072비트를 가교로 권고. ECDSA P-256 CA 신뢰 중단: Windows 2027-02-23, Chrome/Edge/Firefox/Apple 2027-03-15.',
      node: 'PQC 암호 → CBOM 스캐너',
      technicalScope: 'BSI/ANSSI 가교 권고(P-384/RSA≥3072) 및 CA ECDSA P-256 신뢰 중단 일정(Windows 2027-02-23, 주요 브라우저 2027-03-15). 리프 키 단독은 CA 차단 비대상.',
      deliverables: ['ECDSA P-256 CA 경고: Windows(2027-02-23)·브라우저(2027-03-15)', 'BSI/ANSSI 가교 지침(2026-12-18): P-384/RSA≥3072', 'TLS/SSH/VPN/인증서/서명의 P-256/X25519/Ed25519 목록'],
      actionPlan: {
        whatToDo: 'CBOM 스캐너로 P-256, X25519, Ed25519를 조사하고 P-384/RSA-3072 가교 교체 또는 ML-KEM/ML-DSA 전환을 계획하세요.',
        deadline: 'Windows: 2027년 2월 23일 · Chrome/Edge/Firefox/Apple: 2027년 3월 15일',
        owner: 'IT 인프라 / Web 운영 / PKI 담당',
        evidence: 'CBOM 내보내기, TLS 체인 점검, ACME 교체 계획.',
        riskIfSkipped: '2027년 2월 23일(Windows)·3월 15일(브라우저) 이후 HTTPS 신뢰 오류 발생.',
      },
    },
    25: {
      title: 'EUDI 지갑 & 디지털 신원 (2026–2027)',
      description:
        '2026년 12월 24일 기한이 인증 지갑 없이 경과했으며, 2026년 12월 25일 기준 EU 공식 목록은 비어 있음(후보: 스페인·룩셈부르크·핀란드·크로아티아 미인증). IO 앱의 IT-Wallet은 국가 앱이며 인증된 EUDI 지갑이 아님. 2027년 중 도입 예상, 규제 부문 수용 기한은 2027년 12월 24일.',
      node: '디지털 신원 / eIDAS 2.0',
      technicalScope:
        '2026년 12월 25일 기준 안내: 12월 24일 기한이 인증 지갑 없이 지났고 공식 EU 목록은 비어 있음(ES/LU/FI/HR 미인증). IO 앱 IT-Wallet은 국가용으로 인증 EUDI 지갑이 아님. 2027년 도입 예상, 규제 부문 수용 기한 2027년 12월 24일.',
      deliverables: ['2026-12-25 현황: 빈 EU 목록 및 후보국(ES/LU/FI/HR)', 'IT-Wallet(국가 앱) vs 인증 EUDI 지갑 구분', '2027-12-24 대비 은행/PA/기업 조치'],
      actionPlan: {
        whatToDo: 'EUDI 연동을 이미 제공한다고 약속하지 말 것. 기존 eID/QES를 유지하고 신원/passkey 절차를 준비하며 EU 공식 인증 목록을 지속 확인하세요.',
        deadline: '2026-12-24 미인증 경과 · 2027년 도입 예상 · 규제 부문 수용: 2027년 12월 24일',
        owner: '디지털 신원 책임자 / CIO / 법무 컴플라이언스 / 제품',
        evidence: '날짜별 EU 목록 확인 기록, 과장 없는 안내문, passkey 계획, eID/QES 대체 매트릭스.',
        riskIfSkipped: '미인증 지갑에 대한 잘못된 약속, IT-Wallet 혼동 및 2027-12-24 준비 미흡.',
      },
    },
    37: {
      title: '사고 대응 & NIS2/DORA 통지',
      description:
        '수정된 NIS2 이탈리아 일정: 2026년 등재 기관은 2026-12-31까지 Portale ACN에 CSIRT 담당 지정, 2027-01-01부터 중대 사고 통지(24h 사전·72h 통지·1개월 최종보고), ACN 등록 2027-01-01~02-28, 기본 조치 2027-07-31까지. 2025년 등재 기관은 이미 통지 중이며 DORA 기관은 자발적 참여 외 면제.',
      node: 'Incident Response / CSIRT Italia',
      technicalScope:
        '2026-12-22 법령 및 NIS2 일정 반영: 2026 등재 → CSIRT 담당 2026-12-31, 통지 2027-01-01(24h/72h/1개월), ACN 등록 2027-01-01~02-28, 기본 조치 2027-07-31. 2025 등재는 이미 통지, DORA 금융기관 면제(자발 제외).',
      deliverables: ['NIS2 일정 2026–2027', 'CSIRT Italia 24h/72h/1개월 통지 템플릿', 'DORA 면제 확인 및 도상 훈련 기록'],
      actionPlan: {
        whatToDo: '기관 구분(2025/2026 등재 또는 DORA 면제)을 확인하고 CSIRT 담당 지정, 24h/72h/1개월 절차 가동, ACN 등록 및 기본 조치 계획을 이행하세요.',
        deadline: '2026 등재: CSIRT 2026-12-31 · 통지 2027-01-01 · 등록 2027-01-01~02-28 · 기본 조치 2027-07-31',
        owner: 'CISO / IT 책임자 / 법무 / CSIRT 담당',
        evidence: 'CSIRT 지정 확인서, ACN 등록 확인서, IR 계획, 24h/72h/1개월 템플릿, DORA 메모 및 훈련 기록.',
        riskIfSkipped: 'ACN/CSIRT Italia 법정 기한 위반, 증거 손실 및 제재 위험.',
      },
    },
    48: {
      title: '사이버 연대법(CSA): 중대 사고 시 EU 지원',
      description: 'EU 규정 2025/38 및 2026년 12월 22일 이탈리아 법령: ACN 감독, CSIRT Italia 통지, 지역 연계 국가 허브, 요청 시 EU 예비대.',
      node: '사고 대응 (SOC-06)',
      technicalScope: 'EU 2025/38 3대 축 및 2026-12-22 법령 통합. 보상 기금이 아니며 자동 지원 불가(48h는 요청 회신 기준).',
      deliverables: ['EU 2025/38 및 2026-12-22 법령', 'NIS2/CRA/CSA 비교표', 'SOC-06 연계 체크리스트'],
      actionPlan: {
        whatToDo: 'SOC-06 IR 계획에 CSIRT Italia/ACN 및 국가 허브 에스컬레이션과 EU 예비대 절차를 반영하세요.',
        deadline: '연례 IR 주기에서 즉시 점검',
        owner: 'CISO / IR 담당 / 법무 / DPO',
        evidence: '업데이트된 IR 계획, 공급사 계약 점검, 위협정보 공유 절차.',
        riskIfSkipped: '중대 사고 시 공공 에스컬레이션 미흡 및 NIS2/GDPR 의무 혼선.',
      },
    },
    50: {
      title: '유럽 PQC 로드맵 (2026–2035)',
      description: '유럽 PQC 조정 로드맵: 2026-12-31까지 국가 계획 및 고/중위험 파일럿, 2030년 고위험 전환, 2035년 중위험 전환. 이탈리아 기업·은행·PA 영향. 준수 보증 아님.',
      node: 'PQC 암호 → CBOM 스캐너',
      technicalScope: '조정 로드맵(준수 보증 아님): 2026-12-31 계획·파일럿, 2030 고위험, 2035 중위험. 이탈리아 기업·은행·PA 실무 영향.',
      deliverables: ['EU 일정: 2026-12-31 / 2030 / 2035', '이탈리아 기업·은행·PA 영향', '체크리스트: 인벤토리·CBOM·파일럿'],
      actionPlan: {
        whatToDo: 'CBOM 스캐너로 암호 인벤토리를 시작하고 HNDL 기준 고/중위험 분류 및 파일럿을 추진하세요.',
        deadline: '계획·파일럿: 2026년 12월 31일 · 고위험: 2030 · 중위험: 2035',
        owner: 'CISO / CIO / 컴플라이언스 / 리스크',
        evidence: 'CBOM 내보내기, 위험 분류표, 파일럿 계획, 거버넌스 회의록.',
        riskIfSkipped: '암호 부채 누적 및 2030/2035 직전 고비용 긴급 전환.',
      },
    },
    51: {
      title: '사이버 복원력 법(CRA) & 디지털 제품',
      description: '소프트웨어/디지털 제품 제조사 의무, 수명주기 보안·유지보수, 수입사/유통사 책임, 2026년 12월 22일 이탈리아 법령상 ACN 감독 및 적합성 평가 기관.',
      node: 'ACN 감독 / 2026-12-22 법령',
      technicalScope: 'EU CRA 및 2026-12-22 이탈리아 법령 요약: 설계 보안, 취약점 패치, 수입·유통사 의무, ACN 감독 및 평가 기관.',
      deliverables: ['제조·수입·유통사 의무 맵', 'ACN 감독·평가기관(2026-12-22 법령)', '수명주기·SBOM/CBOM·패치 체크'],
      actionPlan: {
        whatToDo: '대상 디지털 제품을 식별하고 보안 설계, SBOM/CBOM, 지속 패치 및 적합성 평가를 점검하세요.',
        deadline: '단계적 준수(적용일 및 법령 확인 필수)',
        owner: '제품 보안 / CTO / 법무 컴플라이언스',
        evidence: '기술 문서, SBOM/CBOM, 유지보수 정책, 적합성 보고서.',
        riskIfSkipped: 'ACN 미준수, EU 시장 판매 제한, 과징금 및 신뢰 하락.',
      },
    },
    52: {
      title: 'PQC 보안: ML-KEM·ML-DSA에 대한 정직한 안내',
      description: '과장 없는 안내: ML-KEM(FIPS 203)과 ML-DSA(FIPS 204)는 깨지지 않았습니다. 최근 이론 결과는 실용적 공격이 아닙니다. 패닉 없이 인벤토리와 전환을 가속하세요.',
      node: 'PQC 암호 → CBOM 스캐너 & PQC 스위트',
      technicalScope: 'ML-KEM/ML-DSA의 실용적 해독은 확인되지 않았습니다. Hub 내 연결 노드에서 CBOM 스캐너와 PQC 스위트로 이동할 수 있습니다.',
      deliverables: ['ML-KEM/ML-DSA 현황 요약', '이론 연구 vs 실전 공격 구분', 'Hub 내 CBOM·PQC 스위트 링크'],
      actionPlan: {
        whatToDo: '침착하게 CBOM을 갱신하고 PQC 스위트 하이브리드 테스트 및 암호 민첩성을 확보하세요.',
        deadline: '즉시 시작, 반기별 점검',
        owner: 'CISO / 보안 아키텍트 / DevSecOps',
        evidence: 'CBOM 내보내기, 내부 PQC 메모, 하이브리드 파일럿 결과.',
        riskIfSkipped: '오경보로 인한 의사결정 마비 또는 인벤토리·민첩성 준비 지연.',
      },
    },
  },
  ru: {
    12: {
      title: 'СООТВЕТСТВИЕ DORA, NIS2 И TLPT',
      description: 'Гибридная криптография NIS2, доказательства ISO 27001, реестр ИКТ и TLPT/TIBER. Обновлено с учётом итальянских декретов от 22 дек. 2026: надзор ACN за NIS2 и продуктами, уведомления CSIRT Italia.',
      node: 'Compliance DORA / TIBER-EU / ACN',
      technicalScope: 'Чек-лист DORA/NIS2, реестр ИКТ-поставщиков, таблица TLPT и экспорт доказательств. Учтены итальянские декреты от 22 декабря 2026 г. (ACN и CSIRT Italia).',
      deliverables: ['Прогресс DORA/NIS2', 'Реестр ИКТ и поток ACN/CSIRT Italia', 'Пакет для аудита'],
      actionPlan: {
        whatToDo: 'Вести чек-лист DORA/NIS2 и реестр ИКТ, согласовать уведомления в CSIRT Italia по декретам от 22 дек. 2026 г. и готовить доказательства для ACN.',
        deadline: 'Постоянно; проверить охват и декреты от 22 дек. 2026 г. с консультантом/аудитом',
        owner: 'Compliance Officer / CISO',
        evidence: 'Реестр ИКТ, чек-лист, процедуры CSIRT Italia/ACN и пакет для аудиторов.',
        riskIfSkipped: 'Несоответствие контролю ACN, просрочка уведомлений в CSIRT Italia и штрафы NIS2/DORA.',
      },
    },
    32: {
      title: 'PQC HTTPS-СЕРТИФИКАТЫ, КРИВЫЕ 256 БИТ, MAGNOLIA И БРАУЗЕРЫ 2027',
      description: 'Разделяет гибридный X25519MLKEM768 и классические подписи; BSI и ANSSI (18 дек. 2026) советуют P-384 или RSA ≥ 3072 бит как мост; отзыв доверия к CA ECDSA P-256: Windows с 23 фев. 2027, Chrome/Edge/Firefox/Apple с 15 мар. 2027.',
      node: 'PQC-криптография → CBOM-сканер',
      technicalScope: 'Рекомендация BSI/ANSSI (18 дек. 2026): P-384 или RSA ≥ 3072 бит как временный мост. Сроки недоверия к CA ECDSA P-256: Windows 23.02.2027; Chrome (164), Edge, Firefox, Apple 15.03.2027. Один лишь leaf-ключ P-256 блокировку CA не вызывает.',
      deliverables: ['Уведомление CA ECDSA P-256: Windows (23.02.2027) и браузеры (15.03.2027)', 'Мост BSI/ANSSI (18.12.2026): P-384 / RSA ≥ 3072 бит', 'Инвентаризация P-256/X25519/Ed25519 в TLS, SSH, VPN, сертификатах и подписях'],
      actionPlan: {
        whatToDo: 'Провести инвентаризацию P-256, X25519 и Ed25519 через CBOM-сканер; проверить цепочки CA и спланировать мост P-384/RSA-3072 или миграцию на ML-KEM/ML-DSA.',
        deadline: 'Windows: 23 фев. 2027 · Chrome, Edge, Firefox, Apple: 15 мар. 2027',
        owner: 'ИТ-инфраструктура / Web Ops / PKI',
        evidence: 'Экспорт CBOM, проверка TLS-цепочек и план замены ACME.',
        riskIfSkipped: 'Ошибки доверия HTTPS на Windows с 23.02.2027 и в основных браузерах с 15.03.2027.',
      },
    },
    25: {
      title: 'КОШЕЛЁК EUDI И ЦИФРОВАЯ ИДЕНТИЧНОСТЬ (2026–2027)',
      description:
        'Срок 24 дек. 2026 прошёл без сертифицированных кошельков; на 25 дек. 2026 официальный список ЕС пуст (кандидаты Испания, Люксембург, Финляндия и Хорватия не сертифицированы). IT-Wallet в приложении IO — национальное приложение, НЕ сертифицированный кошелёк EUDI. Внедрение ожидается в 2027 г.; приём регулируемыми секторами — 24 дек. 2027.',
      node: 'Цифровая идентичность / eIDAS 2.0',
      technicalScope:
        'Статус на 25 дек. 2026: срок 24 дек. 2026 истёк без сертифицированных кошельков; список Еврокомиссии пуст (ES, LU, FI, HR не сертифицированы). Итальянский IT-Wallet (app IO) — национальный кошелёк, НЕ сертифицированный EUDI. Запуск ожидается в 2027 г.; срок принятия регулируемыми секторами — 24 дек. 2027.',
      deliverables: ['Статус 25 дек. 2026: пустой список ЕС и кандидаты (ES, LU, FI, HR)', 'Отличие IT-Wallet (app IO) от сертифицированного EUDI', 'План действий для банков, ПА и компаний к 24 дек. 2027'],
      actionPlan: {
        whatToDo: 'НЕ обещать интеграцию EUDI как уже доступную. Сохранять eID/QES, готовить процессы идентичности/passkey и отслеживать официальный список сертификаций ЕС.',
        deadline: '24 дек. 2026 прошёл без сертификации · Внедрение 2027 · Регулируемые секторы: 24 дек. 2027',
        owner: 'Цифровая идентичность / CIO / Юристы и комплаенс / Продукт',
        evidence: 'Датированные проверки списка ЕС, материалы без преждевременных обещаний EUDI, план passkey и резерв eID/QES.',
        riskIfSkipped: 'Ошибочные обещания клиентам, смешение IT-Wallet и EUDI и неготовность к 24 дек. 2027.',
      },
    },
    37: {
      title: 'РЕАГИРОВАНИЕ НА ИНЦИДЕНТЫ И УВЕДОМЛЕНИЯ NIS2/DORA',
      description:
        'Обновлённые сроки NIS2 в Италии: внесённые в список в 2026 г. назначают контакта CSIRT на Portale ACN до 31 дек. 2026; уведомления с 1 янв. 2027 (24ч/72ч/1 месяц); регистрация ACN 1 янв.–28 фев. 2027; базовые меры до 31 июл. 2027. Внесённые с 2025 г. уже уведомляют; DORA освобождены (кроме добровольного).',
      node: 'Incident Response / CSIRT Italia',
      technicalScope:
        'Декреты от 22 дек. 2026 и точный график NIS2: список 2026 → контакт CSIRT до 31.12.2026, уведомления с 01.01.2027 (24ч/72ч/1 мес.), регистрация ACN 01.01–28.02.2027, базовые меры до 31.07.2027. Список 2025 уже уведомляет; организации DORA освобождены (если не добровольно).',
      deliverables: ['График NIS2 2026–2027', 'Шаблоны 24ч / 72ч / 1 месяц для CSIRT Italia', 'Проверка освобождения DORA и протокол учения'],
      actionPlan: {
        whatToDo: 'Проверить статус (2025, 2026 или освобождение DORA), назначить контакт CSIRT на Portale ACN, запустить поток 24ч/72ч/1 мес., пройти регистрацию ACN и спланировать базовые меры.',
        deadline: 'Список 2026: CSIRT 31.12.2026 · Уведомления 01.01.2027 · Рег. ACN 01.01–28.02.2027 · База 31.07.2027',
        owner: 'CISO / ИТ / Юристы / Контакт CSIRT',
        evidence: 'Квитанция CSIRT, квитанция регистрации ACN, план IR, шаблоны 24ч/72ч/1 мес., записка DORA и протокол учения.',
        riskIfSkipped: 'Пропуск законных сроков ACN/CSIRT Italia, потеря улик и санкционные риски.',
      },
    },
    48: {
      title: 'CYBER SOLIDARITY ACT: ПОМОЩЬ ЕС ПРИ СЕРЬЁЗНЫХ ИНЦИДЕНТАХ',
      description: 'Регламент ЕС 2025/38 и итальянские декреты от 22 дек. 2026: надзор ACN, уведомления CSIRT Italia, национальный хаб с территориальной координацией и Резерв ЕС по запросу.',
      node: 'Реагирование (SOC-06)',
      technicalScope: 'Три опоры ЕС 2025/38 и декреты 22.12.2026. Не фонд возмещения, помощь не автоматическая (48 ч — ответ на запрос).',
      deliverables: ['ЕС 2025/38 и декреты 22.12.2026', 'Сравнение NIS2 / CRA / CSA', 'Интеграция с SOC-06'],
      actionPlan: {
        whatToDo: 'Обновить план IR (SOC-06) каналами CSIRT Italia/ACN и национального хаба, подготовить запрос к Резерву ЕС.',
        deadline: 'Немедленный пересмотр в цикле IR',
        owner: 'CISO / IR / Юристы / DPO',
        evidence: 'Обновлённый план IR, проверка подрядчиков и порядок обмена данными об угрозах.',
        riskIfSkipped: 'Неготовность к публичной эскалации и путаница с обязанностями NIS2/GDPR.',
      },
    },
    50: {
      title: 'ЕВРОПЕЙСКАЯ ДОРОЖНАЯ КАРТА PQC (2026–2035)',
      description: 'Координационная дорожная карта ЕС: национальные планы и пилоты высокого/среднего риска до 31 дек. 2026, миграция высокого риска до 2030, среднего до 2035. Значение для компаний, банков и ПА в Италии. Не гарантия соответствия.',
      node: 'PQC-криптография → CBOM-сканер',
      technicalScope: 'Координационная карта (НЕ гарантия соответствия): 31.12.2026 планы и пилоты; 2030 высокий риск; 2035 средний риск.',
      deliverables: ['Сроки ЕС: 31.12.2026 / 2030 / 2035', 'Эффект для компаний, банков и ПА в Италии', 'Чек-лист: инвентаризация, CBOM и пилоты'],
      actionPlan: {
        whatToDo: 'Запустить крипто-инвентаризацию через CBOM-сканер, классифицировать системы (HNDL) и начать пилоты до 31.12.2026.',
        deadline: 'Планы и пилоты: 31 дек. 2026 · Высокий риск: 2030 · Средний: 2035',
        owner: 'CISO / CIO / Комплаенс / Риски',
        evidence: 'Экспорт CBOM, реестр рисков, план пилотов и протоколы управления.',
        riskIfSkipped: 'Рост криптографического долга и дорогая экстренная миграция к 2030/2035.',
      },
    },
    51: {
      title: 'CYBER RESILIENCE ACT (CRA) И ЦИФРОВЫЕ ПРОДУКТЫ',
      description: 'Обязательства CRA для производителей ПО и цифровых продуктов, безопасность и поддержка по жизненному циклу, импортёры/дистрибьюторы, надзор ACN и органы оценки в Италии (декрет 22 дек. 2026).',
      node: 'Надзор ACN / Декрет 22.12.2026',
      technicalScope: 'Обзор CRA и итальянского декрета от 22.12.2026: безопасность по проекту, обновления, обязанности импортёров/дистрибьюторов, надзор ACN и органы оценки соответствия.',
      deliverables: ['Карта обязанностей', 'Надзор ACN и оценка (декрет 22.12.2026)', 'Чек-лист жизненного цикла, SBOM/CBOM и патчей'],
      actionPlan: {
        whatToDo: 'Определить цифровые продукты, внедрить SBOM/CBOM и постоянные обновления, проверить оценку соответствия.',
        deadline: 'Поэтапно; проверить даты и декрет 22.12.2026 с юристами/аудитом',
        owner: 'Product Security / CTO / Юристы',
        evidence: 'Техдокументация, SBOM/CBOM релизов, политика поддержки и отчёты.',
        riskIfSkipped: 'Нарушения ACN, ограничения продаж в ЕС, штрафы и потеря доверия.',
      },
    },
    52: {
      title: 'БЕЗОПАСНОСТЬ PQC: ЧЕСТНАЯ ЗАМЕТКА О ML-KEM И ML-DSA',
      description: 'Без паники: ML-KEM (FIPS 203) и ML-DSA (FIPS 204) НЕ взломаны; недавние теоретические результаты не являются практической атакой. Ускорять инвентаризацию и переход спокойно.',
      node: 'PQC-криптография → CBOM-сканер и Suite PQC',
      technicalScope: 'Практических атак на ML-KEM и ML-DSA нет. Теоретические работы отслеживаются без остановки перехода. Внутренние ссылки в Hub на CBOM-сканер и Suite PQC.',
      deliverables: ['Честная сводка ML-KEM / ML-DSA', 'Различие теории и практической атаки', 'Ссылки в Hub на CBOM и Suite PQC'],
      actionPlan: {
        whatToDo: 'Продолжать без паники: обновлять CBOM, тестировать гибриды в Suite PQC и поддерживать криптоагильность.',
        deadline: 'Немедленно, пересмотр раз в полгода',
        owner: 'CISO / Архитектор ИБ / DevSecOps',
        evidence: 'Актуальный CBOM, внутренняя записка и результаты пилотов.',
        riskIfSkipped: 'Паралич решений из-за ложной тревоги или затягивание инвентаризации.',
      },
    },
  },
  uk: {
    12: {
      title: 'ВІДПОВІДНІСТЬ DORA, NIS2 ТА TLPT',
      description: 'Гібридна криптографія NIS2, докази ISO 27001, реєстр ІКТ і TLPT/TIBER. Оновлено за італійськими декретами від 22 груд. 2026: нагляд ACN за NIS2 і продуктами, сповіщення CSIRT Italia.',
      node: 'Compliance DORA / TIBER-EU / ACN',
      technicalScope: 'Чек-лист DORA/NIS2, реєстр ІКТ-постачальників, таблиця TLPT і експорт доказів. Враховано італійські декрети від 22 грудня 2026 р. (ACN та CSIRT Italia).',
      deliverables: ['Прогрес DORA/NIS2', 'Реєстр ІКТ і процес ACN/CSIRT Italia', 'Пакет доказів для аудиту'],
      actionPlan: {
        whatToDo: 'Вести чек-лист DORA/NIS2 і реєстр ІКТ, узгодити сповіщення до CSIRT Italia за декретами від 22 груд. 2026 р. і докази для ACN.',
        deadline: 'Постійно; перевірити охоплення і декрети від 22 груд. 2026 р.',
        owner: 'Compliance Officer / CISO',
        evidence: 'Реєстр ІКТ, чек-лист, процедури CSIRT Italia/ACN і пакет аудиту.',
        riskIfSkipped: 'Невідповідність контролю ACN, затримка сповіщень у CSIRT Italia і штрафи NIS2/DORA.',
      },
    },
    32: {
      title: 'PQC HTTPS-СЕРТИФІКАТИ, КРИВІ 256 БІТ, MAGNOLIA ТА БРАУЗЕРИ 2027',
      description: 'Розділяє гібридний X25519MLKEM768 і класичні підписи; BSI і ANSSI (18 груд. 2026) радять P-384 або RSA ≥ 3072 біт як міст; відмова від довіри до CA ECDSA P-256: Windows з 23 лют. 2027, Chrome/Edge/Firefox/Apple з 15 бер. 2027.',
      node: 'PQC-криптографія → CBOM-сканер',
      technicalScope: 'Рекомендація BSI/ANSSI (18 груд. 2026): P-384 або RSA ≥ 3072 біт як тимчасовий міст. Дати недовіри до CA ECDSA P-256: Windows 23.02.2027; Chrome (164), Edge, Firefox, Apple 15.03.2027. Лише leaf-ключ P-256 блокування CA не викликає.',
      deliverables: ['Попередження CA ECDSA P-256: Windows (23.02.2027) і браузери (15.03.2027)', 'Міст BSI/ANSSI (18.12.2026): P-384 / RSA ≥ 3072 біт', 'Інвентаризація P-256/X25519/Ed25519 у TLS, SSH, VPN, сертифікатах і підписах'],
      actionPlan: {
        whatToDo: 'Інвентаризувати P-256, X25519 і Ed25519 через CBOM-сканер; перевірити ланцюжки CA і спланувати міст P-384/RSA-3072 або міграцію на ML-KEM/ML-DSA.',
        deadline: 'Windows: 23 лют. 2027 · Chrome, Edge, Firefox, Apple: 15 бер. 2027',
        owner: 'ІТ-інфраструктура / Web Ops / PKI',
        evidence: 'Експорт CBOM, перевірка TLS-ланцюжків і план заміни ACME.',
        riskIfSkipped: 'Помилки довіри HTTPS у Windows з 23.02.2027 і в основних браузерах з 15.03.2027.',
      },
    },
    25: {
      title: 'ГАМАНЕЦЬ EUDI ТА ЦИФРОВА ІДЕНТИЧНІСТЬ (2026–2027)',
      description:
        'Термін 24 груд. 2026 минув без сертифікованих гаманців; на 25 груд. 2026 офіційний список ЄС був порожній (кандидати Іспанія, Люксембург, Фінляндія та Хорватія не сертифіковані). IT-Wallet у додатку IO — національний застосунок, НЕ сертифікований гаманець EUDI. Впровадження очікується у 2027 р.; прийняття регульованими секторами — 24 груд. 2027.',
      node: 'Цифрова ідентичність / eIDAS 2.0',
      technicalScope:
        'Статус на 25 груд. 2026: термін 24 груд. 2026 минув без сертифікованих гаманців; список Єврокомісії порожній (ES, LU, FI, HR не сертифіковані). Італійський IT-Wallet (app IO) — національний, НЕ сертифікований EUDI. Впровадження очікується у 2027 р.; прийом регульованими секторами — 24 груд. 2027.',
      deliverables: ['Статус 25 груд. 2026: порожній список ЄС та кандидати (ES, LU, FI, HR)', 'Різниця IT-Wallet (app IO) та сертифікованого EUDI', 'План для банків, ПА і компаній до 24 груд. 2027'],
      actionPlan: {
        whatToDo: 'НЕ обіцяти інтеграцію EUDI як уже доступну. Підтримувати eID/QES, готувати процеси ідентичності/passkey та стежити за офіційним списком сертифікацій ЄС.',
        deadline: '24 груд. 2026 минув без сертифікації · Впровадження 2027 · Регульовані сектори: 24 груд. 2027',
        owner: 'Цифрова ідентичність / CIO / Юристи та комплаєнс / Продукт',
        evidence: 'Датовані перевірки списку ЄС, матеріали без передчасних обіцянок EUDI, план passkey і резерв eID/QES.',
        riskIfSkipped: 'Некоректні обіцянки клієнтам, плутанина IT-Wallet і EUDI та неготовність до 24 груд. 2027.',
      },
    },
    37: {
      title: 'РЕАГУВАННЯ НА ІНЦИДЕНТИ ТА СПОВІЩЕННЯ NIS2/DORA',
      description:
        'Оновлені строки NIS2 в Італії: внесені до списку у 2026 р. призначають контакт CSIRT на Portale ACN до 31 груд. 2026; сповіщення з 1 січ. 2027 (24г/72г/1 місяць); реєстрація ACN 1 січ.–28 лют. 2027; базові заходи до 31 лип. 2027. Внесені з 2025 р. уже сповіщають; DORA звільнені (крім добровільного).',
      node: 'Incident Response / CSIRT Italia',
      technicalScope:
        'Декрети від 22 груд. 2026 та точний графік NIS2: список 2026 → контакт CSIRT до 31.12.2026, сповіщення з 01.01.2027 (24г/72г/1 міс.), реєстрація ACN 01.01–28.02.2027, базові заходи до 31.07.2027. Список 2025 уже сповіщає; DORA звільнені (якщо не добровільно).',
      deliverables: ['Графік NIS2 2026–2027', 'Шаблони 24г / 72г / 1 місяць для CSIRT Italia', 'Перевірка звільнення DORA та протокол навчання'],
      actionPlan: {
        whatToDo: 'Перевірити статус (2025, 2026 чи звільнення DORA), призначити контакт CSIRT на Portale ACN, запустити процес 24г/72г/1 міс., пройти реєстрацію ACN та спланувати базові заходи.',
        deadline: 'Список 2026: CSIRT 31.12.2026 · Сповіщення 01.01.2027 · Реєстр. ACN 01.01–28.02.2027 · База 31.07.2027',
        owner: 'CISO / ІТ / Юристи / Контакт CSIRT',
        evidence: 'Квитанція CSIRT, квитанція реєстрації ACN, план IR, шаблони 24г/72г/1 міс., записка DORA та протокол навчання.',
        riskIfSkipped: 'Порушення законних строків ACN/CSIRT Italia, втрата доказів і санкційні ризики.',
      },
    },
    48: {
      title: 'CYBER SOLIDARITY ACT: ДОПОМОГА ЄС ПРИ СЕРЙОЗНИХ ІНЦИДЕНТАХ',
      description: 'Регламент ЄС 2025/38 і італійські декрети від 22 груд. 2026: нагляд ACN, сповіщення CSIRT Italia, національний хаб із територіальною координацією і Резерв ЄС за запитом.',
      node: 'Реагування (SOC-06)',
      technicalScope: 'Три опори ЄС 2025/38 та декрети 22.12.2026. Не фонд відшкодування, допомога не автоматична (48 год — відповідь на запит).',
      deliverables: ['ЄС 2025/38 і декрети 22.12.2026', 'Порівняння NIS2 / CRA / CSA', 'Інтеграція із SOC-06'],
      actionPlan: {
        whatToDo: 'Оновити план IR (SOC-06) каналами CSIRT Italia/ACN і національного хабу, підготувати запит до Резерву ЄС.',
        deadline: 'Негайний перегляд у циклі IR',
        owner: 'CISO / IR / Юристи / DPO',
        evidence: 'Оновлений план IR, перевірка підрядників і процедура обміну даними.',
        riskIfSkipped: 'Неготовність до публічної ескалації та плутанина з обов’язками NIS2/GDPR.',
      },
    },
    50: {
      title: 'ЄВРОПЕЙСЬКА ДОРОЖНЯ КАРТА PQC (2026–2035)',
      description: 'Координаційна дорожня карта ЄС: національні плани і пілоти високого/середнього ризику до 31 груд. 2026, міграція високого ризику до 2030, середнього до 2035. Значення для компаній, банків і ПА в Італії. Не гарантія відповідності.',
      node: 'PQC-криптографія → CBOM-сканер',
      technicalScope: 'Координаційна карта (НЕ гарантія відповідності): 31.12.2026 плани та пілоти; 2030 високий ризик; 2035 середній ризик.',
      deliverables: ['Строки ЄС: 31.12.2026 / 2030 / 2035', 'Ефект для компаній, банків і ПА в Італії', 'Чек-лист: інвентаризація, CBOM і пілоти'],
      actionPlan: {
        whatToDo: 'Запустити криптоінвентаризацію через CBOM-сканер, класифікувати системи (HNDL) і почати пілоти до 31.12.2026.',
        deadline: 'Плани й пілоти: 31 груд. 2026 · Високий ризик: 2030 · Середній: 2035',
        owner: 'CISO / CIO / Комплаєнс / Ризики',
        evidence: 'Експорт CBOM, реєстр ризиків, план пілотів і протоколи управління.',
        riskIfSkipped: 'Зростання криптографічного боргу і дорога термінова міграція до 2030/2035.',
      },
    },
    51: {
      title: 'CYBER RESILIENCE ACT (CRA) І ЦИФРОВІ ПРОДУКТИ',
      description: 'Обов’язки CRA для виробників ПЗ та цифрових продуктів, безпека і підтримка протягом життєвого циклу, імпортери/дистриб’ютори, нагляд ACN та органи оцінки в Італії (декрет 22 груд. 2026).',
      node: 'Нагляд ACN / Декрет 22.12.2026',
      technicalScope: 'Огляд CRA та італійського декрету від 22.12.2026: безпека за задумом, оновлення, обов’язки імпортерів/дистриб’юторів, нагляд ACN та органи оцінки відповідності.',
      deliverables: ['Карта обов’язків', 'Нагляд ACN та оцінка (декрет 22.12.2026)', 'Чек-лист життєвого циклу, SBOM/CBOM і патчів'],
      actionPlan: {
        whatToDo: 'Визначити цифрові продукти, впровадити SBOM/CBOM і постійні оновлення, перевірити оцінку відповідності.',
        deadline: 'Поетапно; перевірити дати і декрет 22.12.2026 з юристами/аудитом',
        owner: 'Product Security / CTO / Юристи',
        evidence: 'Техдокументація, SBOM/CBOM релізів, політика підтримки і звіти.',
        riskIfSkipped: 'Порушення ACN, обмеження продажів у ЄС, штрафи і втрата довіри.',
      },
    },
    52: {
      title: 'БЕЗПЕКА PQC: ЧЕСНА ПРИМІТКА ПРО ML-KEM ТА ML-DSA',
      description: 'Без паніки: ML-KEM (FIPS 203) і ML-DSA (FIPS 204) НЕ зламані; нещодавні теоретичні результати не є практичною атакою. Прискорювати інвентаризацію та перехід спокійно.',
      node: 'PQC-криптографія → CBOM-сканер і Suite PQC',
      technicalScope: 'Практичних атак на ML-KEM і ML-DSA немає. Теоретичні роботи відстежуються без зупинки переходу. Внутрішні посилання в Hub на CBOM-сканер і Suite PQC.',
      deliverables: ['Чесне зведення ML-KEM / ML-DSA', 'Різниця теорії та практичної атаки', 'Посилання в Hub на CBOM і Suite PQC'],
      actionPlan: {
        whatToDo: 'Продовжувати без паніки: оновлювати CBOM, тестувати гібриди в Suite PQC і підтримувати криптоагільність.',
        deadline: 'Негайно, перегляд раз на пів року',
        owner: 'CISO / Архітектор ІБ / DevSecOps',
        evidence: 'Актуальний CBOM, внутрішня записка і результати пілотів.',
        riskIfSkipped: 'Параліч рішень через хибну тривогу або затягування інвентаризації.',
      },
    },
  },
};
