import React, { useState, useEffect } from 'react';
import { X, AlertTriangle, Edit3, Eye, Save, RotateCcw, Copy, Check, Download, FileText, ShieldCheck, Lock } from 'lucide-react';
import { useTranslation } from '../lib/TranslationContext';
import { pick10, type L10 } from '../lib/cyberHubSubpageI18n';

// Order: [it, en, zh, ja, ko, de, fr, es, ru, uk]
const LEGAL_UI: Record<string, L10> = {
  prefix: ['Note Legali •', 'Legal Notes •', '法律声明 •', '法的通知 •', '법적 고지 •', 'Rechtliche Hinweise •', 'Mentions légales •', 'Notas Legales •', 'Правовая информация •', 'Правова інформація •'],
  close: ['Chiudi', 'Close', '关闭', '閉じる', '닫기', 'Schließen', 'Fermer', 'Cerrar', 'Закрыть', 'Закрити'],
  eulaTab: ['EULA (Licenza d’Uso)', 'EULA (License)', 'EULA（许可协议）', 'EULA（利用許諾）', 'EULA(라이선스)', 'EULA (Lizenz)', 'EULA (Licence)', 'EULA (Licencia)', 'EULA (Лицензия)', 'EULA (Ліцензія)'],
  ndaTab: ['NDA (Riservatezza)', 'NDA (Confidentiality)', 'NDA（保密协议）', 'NDA（秘密保持）', 'NDA(비밀유지)', 'NDA (Vertraulichkeit)', 'NDA (Confidentialité)', 'NDA (Confidencialidad)', 'NDA (Конфиденциальность)', 'NDA (Конфіденційність)'],
  preview: ['Anteprima', 'Preview', '预览', 'プレビュー', '미리보기', 'Vorschau', 'Aperçu', 'Vista previa', 'Предпросмотр', 'Попередній перегляд'],
  editAdmin: ['Modifica Testo (Admin)', 'Edit Text (Admin)', '编辑文本（管理员）', 'テキスト編集（管理者）', '텍스트 편집(관리자)', 'Text bearbeiten (Admin)', 'Modifier le texte (Admin)', 'Editar Texto (Admin)', 'Изменить текст (Админ)', 'Редагувати текст (Адмін)'],
  saveChanges: ['Salva Modifiche', 'Save Changes', '保存更改', '変更を保存', '변경사항 저장', 'Änderungen speichern', 'Enregistrer', 'Guardar Cambios', 'Сохранить изменения', 'Зберегти зміни'],
  resetTitle: ['Ripristina testo predefinito di questa sezione', 'Reset this section to default', '将此部分重置为默认文本', 'このセクションをデフォルトに戻す', '이 섹션을 기본값으로 재설정', 'Diesen Abschnitt zurücksetzen', 'Réinitialiser cette section', 'Restablecer esta sección', 'Сбросить этот раздел', 'Скинути цей розділ'],
  resetDefault: ['Ripristina Default', 'Reset Default', '恢复默认', 'デフォルトに戻す', '기본값 복원', 'Standard wiederherstellen', 'Réinitialiser', 'Restablecer', 'Сбросить', 'Скинути'],
  confirmReset: ['Conferma Reset', 'Confirm Reset', '确认重置', 'リセット確定', '초기화 확인', 'Zurücksetzen bestätigen', 'Confirmer', 'Confirmar', 'Подтвердить сброс', 'Підтвердити скидання'],
  cancel: ['Annulla', 'Cancel', '取消', 'キャンセル', '취소', 'Abbrechen', 'Annuler', 'Cancelar', 'Отмена', 'Скасувати'],
  words: ['parole', 'words', '词', '語', '단어', 'Wörter', 'mots', 'palabras', 'слов', 'слів'],
  chars: ['caratteri', 'characters', '字符', '文字', '문자', 'Zeichen', 'caractères', 'caracteres', 'символов', 'символів'],
  copyTitle: ['Copia negli appunti', 'Copy to clipboard', '复制到剪贴板', 'クリップボードにコピー', '클립보드에 복사', 'In Zwischenablage kopieren', 'Copier dans le presse-papiers', 'Copiar al portapapeles', 'Копировать в буфер', 'Копіювати в буфер'],
  copied: ['Copiato', 'Copied', '已复制', 'コピー済', '복사됨', 'Kopiert', 'Copié', 'Copiado', 'Скопировано', 'Скопійовано'],
  copy: ['Copia', 'Copy', '复制', 'コピー', '복사', 'Kopieren', 'Copier', 'Copiar', 'Копировать', 'Копіювати'],
  downloadTitle: ['Scarica file .txt', 'Download as .txt file', '下载 .txt 文件', '.txtファイルとしてダウンロード', '.txt 파일로 다운로드', 'Als .txt herunterladen', 'Télécharger en .txt', 'Descargar como .txt', 'Скачать .txt', 'Завантажити .txt'],
  downloadTxt: ['Scarica TXT', 'Download TXT', '下载 TXT', 'TXT をダウンロード', 'TXT 다운로드', 'TXT herunterladen', 'Télécharger TXT', 'Descargar TXT', 'Скачать TXT', 'Завантажити TXT'],
  savedLocal: ['Salvato nel browser (localStorage)', 'Saved persistently in local storage', '已保存在本地浏览器存储中', 'ブラウザのローカルストレージに保存', '브라우저 로컬 저장소에 저장됨', 'Lokal im Browser gespeichert', 'Enregistré dans le navigateur', 'Guardado localmente en el navegador', 'Сохранено локально в браузере', 'Збережено локально у браузері'],
  placeholder: ['Inserisci o modifica il testo legale...', 'Enter or modify legal document text...', '输入或修改法律文本...', '法的文書のテキストを入力または編集...', '법률 문서 텍스트를 입력하거나 수정하세요...', 'Rechtstext eingeben oder bearbeiten...', 'Saisissez ou modifiez le texte juridique...', 'Introduce o modifica el texto legal...', 'Введите или измените юридический текст...', 'Введіть або змініть юридичний текст...'],
  saveExit: ['Salva ed Esci', 'Save & Exit', '保存并退出', '保存して閉じる', '저장 후 닫기', 'Speichern & Schließen', 'Enregistrer et fermer', 'Guardar y Salir', 'Сохранить и выйти', 'Зберегти та вийти'],
};

export type LegalDocumentTab = 'disclaimer' | 'eula' | 'nda';

export const DEFAULT_DISCLAIMER_TEXT = `===========================================================================
====
GENERAL DISCLAIMER
GENERAL TERMS AND CONDITIONS OF SERVICE FOR "SPARK QUANTUM ENGINE"
===========================================================================
====
SECTION I: SCOPE, DEFINITIONS, AND UNIVERSAL NATURE OF THE AGREEMENT

Art. 1 - Global and Extraterritorial Scope
These General Terms and Conditions govern cross-border access to and use of the "spark
Quantum Engine" platform on a global scale, binding the User regardless of their country of
establishment, nationality, citizenship, or local jurisdiction.

Art. 2 - Conventional Identification of the Provider
"Provider" refers to the international corporate entity that owns and licenses the platform,
comprehensively including its founders, developers, shareholders, directors, employees, external
collaborators, global subsidiaries, and legal successors.

Art. 3 - Definition of User and B2B Tenant
"User" or "Tenant" refers to any legal entity, business, multinational corporation, public body,
professional, or consultant subscribing to the service for purposes strictly related to their economic,
industrial, or professional activity (B2B Scope).

Art. 4 - Computational Nature of the Software
The software is exclusively an advanced IT calculation tool based on quantum simulators,
proprietary variational algorithms, and third-party quantum hardware infrastructures. It does not
provide professional consulting or direct engineering services.

Art. 5 - Unilateral and Instantaneous Modification of Terms
The Provider reserves the absolute right to update, amend, or replace any of these 88 articles at
any time due to global technical shifts, updates to international NIST standards, or changes in
cloud infrastructure policies. Continued use constitutes implicit acceptance.

Art. 6 - Execution of the Cross-Border Electronic Agreement
The contract is deemed executed and fully effective between the parties internationally at the exact
moment the User selects the acceptance checkbox and transmits the electronic registration
impulse to the Provider's servers.

Art. 7 - International Registration and Identification Requirements
The User is solely responsible for the authenticity of the data provided during registration, including
international tax codes, corporate registration numbers (e.g., VAT, EIN, LEI, Business ID), and the
geographic location of their primary registered office.

Art. 8 - Prohibition of Account Sharing and Impersonalization
User licenses and access credentials are strictly for the internal organization of the Tenant and its
registered sub-users. Reselling, renting, or temporarily transferring accounts to unauthorized third
parties is strictly prohibited.

Art. 9 - Custody and Objective Liability for Access Credentials
The Tenant is strictly, automatically, and unlimitedly liable for any operation, simulation, data
extraction, or matrix calculation executed using their authentication credentials or API keys.

Art. 10 - Obligation of Connectivity and Infrastructure Compatibility
The User assumes exclusive responsibility for adapting their own computer systems, browsers,
networks, and internet protocols required to properly receive calculation outputs and establish the
secure cryptographic connections demanded by the platform.

SECTION II: ACCEPTANCE OF TECHNOLOGICAL RISK AND GLOBAL INDEMNITIES

Art. 11 - Global "As Is" and "As Available" Clause
The service is provided and accepted "as is" and "as available", without any implicit or explicit
warranty of continuity, merchantability, absence of defects, or suitability for specific national
markets.

Art. 12 - Recognition of the Non-Deterministic Nature of Quantum Computing
The User accepts that all simulation results and matrix calculations derive from non-deterministic
quantum algorithmic logics and are structured based on qubit probability distributions rather than
traditional static mathematical certainties.

Art. 13 - Exclusion of Warranties on Report Accuracy
The Provider makes no representation or warranty regarding the absolute precision, compliance,
or formal validity of the simulation reports with respect to the local technical and industrial
regulations of different global states.

Art. 14 - Awareness of Quantum Noise and Decoherence Risks
The User acknowledges the technical possibility that the hardware may undergo quantum noise
and intrinsic decoherence capable of altering calculations or causing energy convergence errors,
assuming all related operational and financial risks.

Art. 15 - Mandatory Human-in-the-Loop Validation Obligation
It is an essential, binding, and irreplaceable condition of this contract that the User subjects every
single OpenQASM circuit, report, or analysis from the platform to analytical review, correction, and
formal approval by a qualified human expert or engineer.

Art. 16 - Absolute Prohibition of Direct Implementation Without Review
It is strictly prohibited worldwide to use, implement, or distribute raw reports and calculation data
exported from the platform into industrial production processes without first performing the human
validation specified in Art. 15.

Art. 17 - Total Exclusion of Liability for Direct Damages
Under no circumstances and under no jurisdiction shall the Provider be held liable for material,
direct, or immediate damages suffered by the User or their clients resulting from the adoption of or
reliance on calculations generated by the platform.

Art. 18 - Imperative Exclusion of Indirect Damages and Loss of Profit
The Provider excludes any liability for indirect, incidental, consequential, financial, or punitive
damages, including but not limited to loss of profits, commercial contracts, revenues, or business
interruption.

Art. 19 - Exclusion for Failed Audits or Revocation of Industrial Certifications
The Provider shall not be liable in any way for the denial of certification, rejection of technical
documentation, suspension, or revocation of ISO/industrial compliance by any accreditation body,
international organism, or lead auditor.

Art. 20 - Exclusion for Administrative or Government Sanctions
The Provider is not responsible for financial penalties, civil or criminal fines, or administrative
sanctions imposed on the User by public authorities, ministries, or regulatory bodies of any country
due to deficiencies or errors arising from the software.

Art. 21 - Exclusion of Liability for Reputational Damage
No compensation or indemnity is due from the Provider for loss of brand image, commercial
de-indexing, boycotts, or damage to corporate reputation resulting from the use of faulty
calculations or simulations.

Art. 22 - Maximum Liability Cap Clause (Capped at €100)
Except where mandatorily provided otherwise by international public policy rules, the Provider's
total aggregate liability for any breach, tort, or negligence is strictly limited to a maximum ceiling of
€100 (one hundred euros).

Art. 23 - Exclusion of Liability for User-Submitted Inputs
The User assumes exclusive liability for all data, industrial parameters, and code strings entered
into the calculation fields, indemnifying the Provider against any sanction resulting from illegal,
protected, or misleading inputs.

Art. 24 - Structural Dependence on Third-Party Cloud Infrastructures
The User acknowledges that the delivery of the SaaS service depends strictly on the connectivity,
data centers, and APIs of international quantum hardware providers (e.g., IBM Quantum Cloud).
The Provider is not liable for systemic interruptions caused by these external nodes.

Art. 25 - Scheduled Suspensions for Global Maintenance
The Provider retains the right to temporarily deactivate servers and calculation bridges for routine
maintenance or software updates, excluding any right of the User to refunds or indemnities for
temporary unavailability.

Art. 26 - Emergency Suspension for Cybersecurity Threats
In the event of zero-day exploits, cyberattacks, or network anomalies, the Provider may
immediately block access to the software worldwide for the time necessary to restore infrastructure
security.

Art. 27 - Exclusion for Massive Cyberattacks (DDoS, Ransomware)
The Provider is not responsible for data loss or service interruptions resulting from hostile actions
by third parties, cyber-warfare, organized hacker attacks, malware injections, or Distributed Denial
of Service attacks.

Art. 28 - Exemption for Force Majeure and Geopolitical Instability
The Provider is released from any performance obligation in the event of wars, armed conflicts,
international embargoes, trade blocks, nationalizations, global pandemics, or power grid failures on
a continental scale.

Art. 29 - Prohibition of Using Results as Evidence Against the Provider
Calculation data, reports, and responses from the platform may not be used by the User, their legal
counsel, or intermediaries in court to prove non-performance or defects in the Provider's code.

Art. 30 - Universal Limitation Period (6 Months)
Any action, claim, or demand arising from this contract must be initiated by the User, under penalty
of total forfeiture, within 6 (six) months from the day the disputed simulation or computational
operation was executed.

SECTION III: INTELLECTUAL PROPERTY, REVERSE ENGINEERING, AND TRADE SECRETS

Art. 31 - Global and Exclusive Intellectual Property of the Software
The source code, user interface (UI/UX), noise mitigation algorithms, database structures, and all
logical components of the platform remain the exclusive international property of the Provider.

Art. 32 - Absolute Prohibition of Reverse Engineering on Encryption Engines
The User is strictly prohibited, in any state or territory worldwide, from decompiling, disassembling,
mapping, proxy-tracking, or analyzing the SaaS application code and internal API calls.

Art. 33 - Protection of Latent Logic and Proprietary Taxonomies
Entropy injection logics, simulator configurations, and the industrial taxonomies used constitute
inalienable trade and industrial secrets of the Provider, protected globally.

Art. 34 - Prohibition of Prompt Injection Attacks and Circuit Manipulation
It is strictly prohibited to insert malicious command strings or OpenQASM circuits designed to
bypass application guardrails to extract, copy, or view the platform's core system instructions.

Art. 35 - Conditional Ownership of Generated Outputs
The User acquires ownership of the data and reports resulting from their calculation sessions,
subject to the absolute prohibition of using them in ways that constitute cross-border unfair
competition against the Provider.

Art. 36 - Prohibition of Using Outputs to Train Competing Models
The User is strictly prohibited from using the generated calculations, extracted taxonomies, or
logical structures of the platform to train, optimize, test, or validate competing artificial intelligence
models or simulators.

Art. 37 - International Protection of Trademarks and Logos
The User acquires no rights to the trademarks, trade names, logos, or graphic signs of the
Provider. Any commercial or promotional use of these assets requires prior written consent.

Art. 38 - Exclusive Liability for Trade Secrets Inserted by the User
The User assumes all legal and commercial liability arising from the inclusion of confidential
company data, industrial secrets, or information protected by prior non-disclosure agreements
(NDAs) with third parties into the calculation fields.

Art. 39 - Indemnity for Involuntary Algorithmic Similarities
Given the statistical and mathematical nature of quantum calculations and simulators, the User
exempts the Provider from copyright infringement claims if the output shows partial similarities to
pre-existing scientific data on the web.

Art. 40 - Precarious and Temporary Nature of the License
The license granted is non-exclusive, revocable, non-transferable, and strictly limited to the specific
time duration of the subscription plan paid by the Tenant.

SECTION IV: MULTI-TENANCY STRUCTURE AND COOPERATIVE ACCOUNT MANAGEMENT

Art. 41 - Logical Isolation of the Multi-Tenant Architecture
The platform delivers its services via a multi-tenant structure, where the operational data and
configurations of each customer are logically segregated at the database level from those of other
users.

Art. 42 - Rights and Duties of the Tenant Administrator (Admin)
The user designated as the workspace administrator holds full operational responsibility for
invitations, role configurations, privilege assignments, and the revocation of associated
sub-accounts.

Art. 43 - Cascading Extension of Contractual Obligations to Sub-Users
The primary Tenant guarantees and is responsible for the explicit acceptance of and compliance
with these 88 articles by every operator, employee, or external consultant operating under its
licenses.

Art. 44 - Joint, Several, and Direct Liability of the Primary Tenant
The primary Tenant is jointly, severally, directly, and objectively liable for any contractual breach,
API abuse, or cyber-offense committed by its individual sub-accounts.

Art. 45 - Software Blocking for Unverified Sub-Users
The platform will systematically block operational access for any sub-user until an explicit log of
consent and acceptance of these Terms is recorded in the system database.

Art. 46 - Evidentiary Autonomy of Multi-Tenant Acceptance Logs
The system database records the IP address, user-agent string, and timestamp of each sub-user
independently, consolidating the chain of corporate indemnities.

Art. 47 - International Prohibition of Sub-Licensing or Business Transfer
The Tenant may not assign, alienate, rent, lend, or sub-license its workspace or computational
environment to third-party legal entities, external branches, or subsidiaries.

Art. 48 - Resource Limitation Logic Against Multi-Tenant Abuse
To preserve the integrity of the shared SaaS environment, the Provider may limit calculation
frequency (rate-limiting) or suspend accounts exhibiting anomalous concurrent processing
volumes.

Art. 49 - Database Isolation Clause and User Negligence
Although the Provider applies strict logical isolation of tenants within the database, it is not
responsible for data breaches resulting from the User's negligence in managing their own tokens or
passwords.

Art. 50 - Immediate Termination for Tenant Insolvency or Non-Payment
Failure to settle subscription fees within the agreed deadlines will result in the immediate
suspension and subsequent deletion of the Tenant profile and all associated sub-accounts.

SECTION V: CROSS-BORDER DATA FLOWS, PRIVACY COMPLIANCE, AND SENSITIVE DATA
EXCLUSION

Art. 51 - Global and Cross-Border Cloud Architecture
The software architecture operates using international servers and data centers distributed across
multiple continents and regions based on the Provider's logistical and computational needs.

Art. 52 - Irrevocable Authorization for Multinational Data Transfer
The User grants definitive and unconditional consent for operational data, technical logs, and
entered circuits to be transferred and processed outside their country of origin or use.

Art. 53 - Contractual Privacy Roles (Processor/Controller)
The Provider acts exclusively as a Data Processor for the entered data, while the Tenant assumes
the exclusive legal status and obligations of a Data Controller.

Art. 54 - Compliance with Global Privacy Laws
The parties agree to respect, within their respective operational boundaries, all global and
supranational regulations applicable to the protection of corporate data.

Art. 55 - Absolute Prohibition on the Insertion of Sensitive Data
The User is strictly prohibited from entering data relating to health, biometrics, judicial matters,
politics, or personal data subject to special national protections into the calculation fields.

Art. 56 - Intrinsic Security of API Communication Channels
The Provider implements transport-level encryption (TLS) but excludes any liability for attacks
perpetrated through the interception of local networks controlled by the User.

Art. 57 - Technical Retention of Contractual Tracking Logs
Logs certifying the contractual acceptance of these 88 articles will be stored indefinitely for the
Provider's legal protection, even beyond the termination of the service.

Art. 58 - Incompatibility with Physical Audits or Direct Inspections
The Provider excludes any physical or logical access by the User, their employees, auditors, or
third-party inspectors to its private global cloud infrastructure.

Art. 59 - Data Breach Management and Notification Protocol
In the event of a security breach on the servers, the Provider will inform the User within the
timelines established by applicable law, disclaiming all liability for induced damages.

Art. 60 - Post-Termination Data Deletion and Irrecoverability
Following account closure, the Provider will delete all company data from active databases,
releasing itself from any subsequent storage or recovery obligations.

SECTION VI: OPERATIONAL RESTRICTIONS, PROHIBITED USES, AND GEOPOLITICAL
PROVISIONS

Art. 61 - Universal Prohibition of Scraping and Massive Extraction
The use of bots, scrapers, automated scripts, or data extraction software designed to
systematically download reports or the SaaS knowledge base is strictly prohibited.

Art. 62 - Specificity of Calculation Caps (Qubit/Token Cap)
Monthly processing volumes and calculation minutes on physical QPUs are strictly limited by the
commercial parameters of the active subscription plan. Reaching the threshold blocks further
calculations.

Art. 63 - Fair Use Policy for Computational Resources
The Provider reserves the right to temporarily reduce processing speeds for any account whose
operational behavior saturates shared global servers or quantum bridge channels.

Art. 64 - Absolute Prohibition of Use for Military and Weapons Purposes
It is strictly prohibited worldwide to use this software to structure management procedures,
industrial calculations, or documentation intended for the production, development, trade, or
storage of weapons or military technologies.

Art. 65 - Exclusion for Critical Infrastructure and Life-Safety Systems
The software must not be used for calculations or documentation linked to nuclear plants, mass
transit networks, vital medical operations, or any system where a calculation error poses a risk to
human life.

Art. 66 - Total Exclusion of Protective Effects Toward Interposed Third Parties
This agreement does not confer any legal rights or actionable claims to third parties,
sub-contractors, or end-clients of the User, who remain entirely external to this legal relationship.

Art. 67 - Obligation of Cooperative Bug and Vulnerability Reporting
The User agrees to immediately and confidentially report any discovered bug or system
vulnerability to the Provider, refraining from any form of exploitation or disclosure thereof.

Art. 68 - Prohibition of Fraudulent Interposition in Reselling
The User may not resell generated reports under the false pretense that they are the exclusive
result of manual consulting activities led by human professionals external to the platform.

Art. 69 - Self-Certification of B2B Professional Commercial Status
The Tenant guarantees that the subscription is executed exclusively for business purposes,
formally waiving protections provided for private consumers in different nations.

Art. 70 - Contractual Synallagma Based on Risk Limitation
The User explicitly acknowledges that the commercial price of the subscription is calculated
directly on the basis of the full effectiveness of the waivers and the global liability cap of €100
established in Art. 22.

SECTION VII: TERMINATION, INTERNATIONAL JURISDICTIONAL CLAUSES, AND CLOSURE

Art. 71 - Duration, Automatic Renewal, and Billing Cycles
The contract remains valid for the chosen duration (monthly or annual) and renews automatically
unless a digital cancellation notice is sent before the expiration date.

Art. 72 - Execution of Electronic Cancellation
The User may terminate the agreement at any time by deactivating the automatic renewal feature
within the account management dashboard of the platform.

Art. 73 - Provider's Right to Terminate Ad Nutum
The Provider reserves the right to terminate the contract at any time and without cause with 30
days' notice, issuing a pro-rata refund for the unused subscription period.

Art. 74 - Express Termination Clause for Structural Violations
The contract is automatically terminated by law if the User violates clauses relating to reverse
engineering, code injections, or the obligation of human validation of circuits.

Art. 75 - Emergency Preventive Suspension for Unlawful Use
The Provider is authorized to freeze access to the Tenant's workspace immediately if technical logs
show attacks on the code or violations of use restrictions.

Art. 76 - Effects of Termination and Deactivation of API Keys
Upon termination of the contract for any reason, all calculation keys and sub-accounts associated
with the Tenant will be systematically deactivated, halting all export functions.

Art. 77 - Exclusive Jurisdictional Prevalence of the Italian Language
In the event of discrepancies, automated translations, or divergent interpretations of this
agreement in foreign markets, the original Italian version remains the sole legally and
hermeneutically binding text.

Art. 78 - International Severability Clause
The potential invalidity, nullity, or ineffectiveness of a single article ordered by a court shall not
compromise the legal effectiveness and application of the remaining contractual articles.

Art. 79 - Tracking and Secure Deletion of Temporary Data (Automatic Flush)
The User acknowledges that asymmetric cryptographic keys generated via the "NIST Key
Generator" module are subject to an immediate removal system (Automatic Flush). Temporary
data is wiped from the backend's volatile memory immediately after use, while transmission logs of
OpenQASM circuits to physical QPUs are stored internally solely for security audit purposes.

Art. 80 - Global Class Action Waiver
The User agrees to resolve any dispute against the Provider exclusively on an individual basis,
formally waiving participation in class actions or collective actions in any legal system.

Art. 81 - Universal Choice of Law Clause
This contract, along with any non-contractual obligations arising from it or connected to it, shall be
exclusively governed by and construed in accordance with the laws of the State where the Provider
has its primary registered office at the time the dispute arises.

Art. 82 - Exclusive Choice of International Forum Clause
Any international dispute arising from this contract shall be referred to the exclusive, sole, and
mandatory jurisdiction of the Court of the place where the Provider has established its primary
registered office. The User expressly and definitively waives the right to initiate proceedings in their
own country of establishment, residence, or domicile.

Art. 83 - Evidentiary Value of Digital System Logs
Technical system logs, timestamps, and database checksums maintained on the Provider's servers
constitute the sole objective and admissible evidence to reconstruct calculations and computational
interactions.

Art. 84 - Absolute Prohibition of Payment Suspensions or Offsets
The User may not suspend, delay, or offset subscription fee payments by alleging alleged defects
or generation errors arising from the quantum engine.

Art. 85 - Preservation of Rights and Non-Waiver
The failure of the Provider to exercise or enforce any right or penalty clause provided for in this
agreement does not constitute a waiver of such rights in relation to subsequent or future breaches.

Art. 86 - Entire Agreement and Merger Clause
These 88 articles constitute the complete and exclusive agreement between the parties. No
marketing material, verbal promise, or commercial communication holds contractual value.

Art. 87 - Contractual Scope Stabilization Clause
In the event of platform updates, the binding version of the contract is the one digitally accepted
and recorded in the log at the exact moment the document calculation is executed.

Art. 88 - Execution via Definitive Electronic Contractual Seal
Selecting the checkbox during login or account creation constitutes formal signature of this
contract. The User declares to have reviewed, understood, and specifically approved each of the
88 articles, accepting without reservation all liability limits, the mandatory human validation filter,
and the choice of law and forum determined by the Provider's registered office for any action
initiated from any part of the planet.`;

export const DEFAULT_EULA_TEXT = `===========================================================================
====
END-USER LICENSE AGREEMENT (EULA)
B2B SOFTWARE & QUANTUM RUNTIME LICENSE FOR "SPARK QUANTUM ENGINE"
===========================================================================
====
PREAMBLE AND INTEGRATION
This End-User License Agreement ("EULA") forms an integral and binding part of the legal framework
governing "SPARK QUANTUM ENGINE" alongside the General Disclaimer (88 Articles), the Non-Disclosure
Agreement (NDA), and the Privacy Policy. Capitalized terms retain the definitions assigned in Art. 1–3
of the General Disclaimer.

Art. 1 - Grant of License and Scope (Art. 40 Disclaimer)
Subject to full compliance with this EULA, the NDA, and the 88 Articles of the General Disclaimer,
the Provider grants the Tenant and its authorized sub-users a limited, non-exclusive, revocable,
non-transferable, and non-sublicensable B2B license to access and execute the "SPARK QUANTUM ENGINE"
web application, Progressive Web App (PWA) client, Quantum Mitigation module, PQC Locker / Key-Gen /
E2EE Chat tools, Agent AI scenarios, and IBM Qiskit Runtime interface strictly for internal business,
research, and industrial evaluation purposes.

Art. 2 - Local Installation (PWA), Activation, and Administrative Revocation
Where authorized by the Tenant Administrator ("allowLocalApp" and time-limited license token
controls), the User may install the platform locally as a Progressive Web App (PWA). The Provider and
Tenant Administrator retain the unconditional technical and legal right to suspend, expire, lock, or
revoke local or cloud application access at any time (immediately disabling execution upon license
expiration, revocation, or breach) without prior notice or indemnity.

Art. 3 - License Duration, Authorized Seats, and Account Sharing Ban (Art. 8 & 47 Disclaimer)
The license remains effective exclusively for the authorized duration configured in the User's
license profile or subscription cycle. Pursuant to Art. 8 and Art. 47 of the General Disclaimer, the
User shall not share credentials, rotate seats among unauthorized personnel, rent, lease, lend,
assign, or sub-license access to any third party, affiliate, or external organization.

Art. 4 - Intellectual Property Protection, Anti-Reverse Engineering, and Forensic Audit Marking
All source code, QASM templates, classical and variational optimization engines, ML-KEM-768 PQC
implementations, UI/UX layouts, and industrial datasets remain the exclusive intellectual property
of the Provider (Art. 31–33 Disclaimer). Pursuant to Art. 32 and Art. 34 of the General Disclaimer
and Section 3 of the Privacy Policy, the User is strictly prohibited from:
a) Decompiling, disassembling, reverse engineering, or attempting to derive source code or
   cryptographic/mitigation parameters from client bundles, network traffic, or APIs;
b) Executing prompt injection, circuit manipulation, or automated scraping/extraction (Art. 61);
c) Tampering with license-lock mechanisms, local storage integrity checks, or forensic audit logs.
The Provider reserves the right to monitor usage volumes and apply forensic audit marking to detect
unauthorized extraction or IP infringement.

Art. 5 - Prohibition on Training Competing Models and Commercial Reselling (Art. 36 & 68 Disclaimer)
The User shall not use generated OpenQASM circuits, classical/quantum benchmark results, CSV
taxonomies, or reports to train, fine-tune, benchmark, or validate competing AI models, quantum
simulators, or commercial SaaS platforms (Art. 36), nor resell raw outputs misrepresented as
independent human consulting deliverables (Art. 68).

Art. 6 - Security Compliance, Human Validation, and Operational Limits (Art. 15–16 & 62–65 Disclaimer)
Use of the licensed software is strictly conditioned upon:
a) Mandatory expert human-in-the-loop review before any industrial adoption (Art. 15–16);
b) Strict adherence to QPU/qubit execution caps and fair-use limits (Art. 62–63);
c) Absolute prohibition of use in military/weapons development or life-critical systems (Art. 64–65);
d) Forensic tracking compliance for multi-tenant security verification (Privacy Policy Section 3).

Art. 7 - Trial & Experimental Evaluation Clause
During evaluation or Trial phases, the licensed software is provided strictly "AS IS" without warranty
of uninterrupted uptime or defect-free computation (Art. 11–14). Experimental outputs must never be
relied upon for mission-critical production without independent verification.

Art. 8 - Termination and Post-Termination Obligations
This EULA terminates automatically upon expiration of the authorized license period, revocation by
the Administrator, or breach of any clause herein (Art. 74–76). Upon termination, the User must
immediately cease all use of the platform, uninstall any local PWA instance, purge cached execution
artifacts not independently owned, and deactivate any linked IBM Quantum or PQC session tokens.

Art. 9 - Limitation of Liability, Governing Law, and Prevalent Language
All liability exclusions, the €100 aggregate liability cap (Art. 22), the 6-month limitation period
(Art. 30), governing law and exclusive jurisdiction (Art. 81–82), and Italian language prevalence
(Art. 77) set forth in the General Disclaimer are incorporated herein by full reference.`;

export const DEFAULT_NDA_TEXT = `===========================================================================
====
NON-DISCLOSURE AGREEMENT (NDA)
MUTUAL & PLATFORM CONFIDENTIALITY AGREEMENT FOR "SPARK QUANTUM ENGINE"
===========================================================================
====
PREAMBLE AND PURPOSE
This Non-Disclosure Agreement ("NDA") governs the protection of Confidential Information,
proprietary algorithms, cryptographic parameters, and enterprise datasets disclosed or processed in
connection with the "SPARK QUANTUM ENGINE" platform, supplementing the General Disclaimer (88 Articles),
the EULA, and the Privacy Policy.

Art. 1 - Definition of Confidential Information
"Confidential Information" includes any non-public technical, scientific, financial, commercial, or
security information disclosed in written, electronic, source, circuit, or visual form, including:
a) Provider Confidential Information: platform architecture, mitigation logic, latency-reduction
   methods, simulator calibrations, OpenQASM generator templates, scenario taxonomies, UI flows,
   security controls, and PQC cryptographic orchestration logic (Art. 31–33 Disclaimer);
b) Tenant / User Confidential Information: uploaded CSV datasets, industrial optimization inputs,
   PQC Locker encrypted files/keys, and private corporate metrics processed during authorized sessions.

Art. 2 - Exclusions from Confidential Information
Confidential Information does not include information that the receiving party proves:
a) Was publicly available at the time of disclosure without breach of this NDA;
b) Becomes publicly known after disclosure through no wrongful act of the receiving party;
c) Was lawfully in the receiving party's possession prior to disclosure without confidentiality
   restriction, or was independently developed without reference to Confidential Information.

Art. 3 - Non-Disclosure, Restricted Use, and Forensic Protection Obligations
The User and Tenant undertake to:
a) Keep all Provider Confidential Information strictly secret using at least the same degree of care
   applied to their own highly sensitive trade secrets, and never less than reasonable care;
b) Never disclose, publish, benchmark publicly, screenshot for public distribution, or transfer any
   internal algorithms, system prompts, API schemas, or undocumented platform behaviors to third
   parties without the Provider's prior written authorization;
c) Refrain from proxy-sniffing, traffic harvesting, or extracting proprietary logic via automated
   tools or prompt manipulation (Art. 32, 34, 61 Disclaimer; Privacy Policy Section 3).

Art. 4 - User-Submitted Third-Party Secrets and Prohibited Sensitive Data (Art. 38 & 55 Disclaimer)
Pursuant to Art. 38 and Art. 55 of the General Disclaimer, the User warrants that they possess all
necessary rights and authorizations for any CSV dataset, file, or parameter uploaded to the platform,
and assumes sole liability for any breach of third-party NDAs or insertion of regulated personal,
biometric, health, or judicial data.

Art. 5 - Survival Period (3 Years Post-Termination) and Volatile Protection Protocol (Automatic Flush)
Pursuant to Section 6 of the Privacy Policy:
a) Confidentiality obligations under this NDA shall survive termination or expiration of the User's
   account or license for a period of 3 (three) years following the termination of the relationship;
b) Asymmetric keys and cryptographic parameters generated via the NIST Key Generator are governed by
   the Automatic Flush protocol and wiped from volatile backend memory (RAM) immediately after loop
   completion, while OpenQASM circuit audit logs remain protected under strict access controls;
c) Post-termination erasure of corporate and workspace data follows Art. 60 of the Disclaimer,
   without prejudice to the indefinite retention of legal acceptance audit logs (Art. 57 Disclaimer).

Art. 6 - PQC Cryptography and Key Custody Obligations
When utilizing Post-Quantum Cryptography features (ML-KEM-768 Locker, Key-Gen, or E2EE Chat), the
User bears exclusive custody responsibility for private keys, encapsulated hex keys, and unlock
passphrases (Art. 9 & 49 Disclaimer). The Provider cannot recover lost unlock keys or decrypt
client-side sealed payloads.

Art. 7 - Compelled Legal Disclosure
If a party is legally compelled by a competent court or governmental authority to disclose
Confidential Information, it shall (where legally permitted) provide prompt written notice to the
other party prior to disclosure and limit disclosure strictly to the minimum legally required.

Art. 8 - Vulnerability Confidentiality (Art. 67 Disclaimer)
Any security vulnerability, anomaly, or cryptographic edge case observed by the User constitutes
Provider Confidential Information and must be reported exclusively and confidentially to the Provider
without public disclosure or exploitation.

Art. 9 - Remedies, Governing Law, and Prevalent Text
Any breach of this NDA entitles the injured party to seek immediate injunctive relief and account
suspension (Art. 75 Disclaimer) in addition to applicable contractual remedies. Governing law,
exclusive forum selection (Art. 81–82), and Italian language prevalence (Art. 77) of the General
Disclaimer apply in full.`;

interface DisclaimerModalProps {
  isOpen: boolean;
  onClose: () => void;
  canEdit?: boolean;
  initialTab?: LegalDocumentTab;
}

export const DISCLAIMER_STORAGE_KEY = 'spark_quantum_disclaimer_text_v1';
export const EULA_STORAGE_KEY = 'spark_quantum_eula_text_v1';
export const NDA_STORAGE_KEY = 'spark_quantum_nda_text_v1';

const TAB_CONFIG: Record<
  LegalDocumentTab,
  {
    storageKey: string;
    defaultText: string;
    downloadFilename: string;
    shortLabel: string;
    titleIt: string;
    titleEn: string;
    badgeIt: string;
    badgeEn: string;
    subtitleIt: string;
    subtitleEn: string;
    footerIt: string;
    footerEn: string;
    editBannerIt: string;
    editBannerEn: string;
  }
> = {
  disclaimer: {
    storageKey: DISCLAIMER_STORAGE_KEY,
    defaultText: DEFAULT_DISCLAIMER_TEXT,
    downloadFilename: 'SPARK_QUANTUM_ENGINE_GENERAL_DISCLAIMER_88_ARTICLES.txt',
    shortLabel: 'Disclaimer (88 Art.)',
    titleIt: 'General Disclaimer & Condizioni di Servizio',
    titleEn: 'General Disclaimer & Terms of Service',
    badgeIt: '88 Articoli • B2B',
    badgeEn: '88 Articles • B2B Scope',
    subtitleIt: 'Piattaforma: SPARK QUANTUM ENGINE • Quadro Legale Universale & Limitazione di Responsabilità',
    subtitleEn: 'Platform: SPARK QUANTUM ENGINE • Universal Legal Framework & Risk Limitation',
    footerIt: 'Contratto B2B Vincolante • 88 Articoli Legali',
    footerEn: 'Binding B2B Contract • 88 Legal Articles',
    editBannerIt: 'MODIFICA GENERAL DISCLAIMER (88 ARTICOLI) — Puoi modificare o aggiungere clausole:',
    editBannerEn: 'DISCLAIMER EDITING MODE (88 ARTICLES) — You can modify or add clauses:',
  },
  eula: {
    storageKey: EULA_STORAGE_KEY,
    defaultText: DEFAULT_EULA_TEXT,
    downloadFilename: 'SPARK_QUANTUM_ENGINE_EULA.txt',
    shortLabel: 'EULA (Licenza)',
    titleIt: 'EULA — Contratto di Licenza d’Uso Software B2B',
    titleEn: 'EULA — End-User License Agreement (B2B)',
    badgeIt: 'Licenza d’Uso • 9 Articoli',
    badgeEn: 'Software License • 9 Articles',
    subtitleIt: 'Piattaforma: SPARK QUANTUM ENGINE • Licenza Web/PWA, Tutela IP & Regole di Utilizzo',
    subtitleEn: 'Platform: SPARK QUANTUM ENGINE • Web/PWA License, IP Protection & Usage Rules',
    footerIt: 'Licenza Software B2B • Non Esclusiva & Revocabile',
    footerEn: 'B2B Software License • Non-Exclusive & Revocable',
    editBannerIt: 'MODIFICA EULA (LICENZA D’USO) — Puoi modificare o integrare le clausole di licenza:',
    editBannerEn: 'EULA EDITING MODE — You can modify or add license clauses:',
  },
  nda: {
    storageKey: NDA_STORAGE_KEY,
    defaultText: DEFAULT_NDA_TEXT,
    downloadFilename: 'SPARK_QUANTUM_ENGINE_NDA.txt',
    shortLabel: 'NDA (Riservatezza)',
    titleIt: 'NDA — Accordo di Riservatezza e Segreto Industriale',
    titleEn: 'NDA — Non-Disclosure & Confidentiality Agreement',
    badgeIt: 'Riservatezza • 3 Anni Post-Cessazione',
    badgeEn: 'Confidentiality • 3-Year Survival',
    subtitleIt: 'Piattaforma: SPARK QUANTUM ENGINE • Tutela Segreti Industriali, Dataset CSV & Chiavi PQC',
    subtitleEn: 'Platform: SPARK QUANTUM ENGINE • Trade Secrets, CSV Datasets & PQC Key Custody',
    footerIt: 'Accordo di Riservatezza Vincolante • Vincolo 3 Anni',
    footerEn: 'Binding Non-Disclosure Agreement • 3-Year Survival',
    editBannerIt: 'MODIFICA NDA (ACCORDO DI RISERVATEZZA) — Puoi modificare o integrare le clausole:',
    editBannerEn: 'NDA EDITING MODE — You can modify or add confidentiality clauses:',
  },
};

function loadSavedLegalTexts(): Record<LegalDocumentTab, string> {
  return {
    disclaimer: localStorage.getItem(DISCLAIMER_STORAGE_KEY) || DEFAULT_DISCLAIMER_TEXT,
    eula: localStorage.getItem(EULA_STORAGE_KEY) || DEFAULT_EULA_TEXT,
    nda: localStorage.getItem(NDA_STORAGE_KEY) || DEFAULT_NDA_TEXT,
  };
}

export default function DisclaimerModal({
  isOpen,
  onClose,
  canEdit = true,
  initialTab = 'disclaimer',
}: DisclaimerModalProps) {
  const { language } = useTranslation();
  const isIt = language === 'it';

  const [activeTab, setActiveTab] = useState<LegalDocumentTab>(initialTab);
  const [texts, setTexts] = useState<Record<LegalDocumentTab, string>>(loadSavedLegalTexts);
  const [isEditing, setIsEditing] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const [copied, setCopied] = useState(false);
  const [savedToast, setSavedToast] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setActiveTab(initialTab);
      setIsEditing(false);
      setConfirmReset(false);
    }
  }, [isOpen, initialTab]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const activeConfig = TAB_CONFIG[activeTab];
  const currentText = texts[activeTab];

  const handleTabChange = (tab: LegalDocumentTab) => {
    setActiveTab(tab);
    setConfirmReset(false);
    setCopied(false);
  };

  const handleSave = () => {
    localStorage.setItem(activeConfig.storageKey, currentText);
    setIsEditing(false);
    setSavedToast(
      isIt
        ? `Modifiche a "${activeConfig.shortLabel}" salvate correttamente!`
        : `Saved modifications to "${activeConfig.shortLabel}" successfully!`
    );
    setTimeout(() => setSavedToast(null), 2500);
  };

  const handleConfirmReset = () => {
    const defaultVal = activeConfig.defaultText;
    setTexts((prev) => ({ ...prev, [activeTab]: defaultVal }));
    localStorage.setItem(activeConfig.storageKey, defaultVal);
    setConfirmReset(false);
    setSavedToast(
      isIt
        ? `Testo predefinito di "${activeConfig.shortLabel}" ripristinato.`
        : `Reset "${activeConfig.shortLabel}" to default text.`
    );
    setTimeout(() => setSavedToast(null), 2500);
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(currentText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    const blob = new Blob([currentText], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = activeConfig.downloadFilename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const wordCount = currentText.trim() ? currentText.trim().split(/\s+/).length : 0;
  const charCount = currentText.length;

  const accentClasses =
    activeTab === 'disclaimer'
      ? {
          border: 'border-amber-500/30',
          headerBorder: 'border-amber-500/20',
          iconWrap: 'bg-amber-500/10 border-amber-500/30 text-amber-400 shadow-[0_0_15px_rgba(245,158,11,0.15)]',
          badge: 'bg-amber-500/15 text-amber-300 border-amber-500/40',
          editBtnActive: 'bg-amber-400 text-black border-amber-400 font-bold',
          editIcon: 'text-amber-400',
          textareaBorder: 'border-amber-500/40 focus:ring-amber-500/60',
          footerIcon: 'text-amber-400',
          saveExitBtn: 'bg-amber-400 hover:bg-amber-300 text-black',
          headerIcon: <AlertTriangle className="w-6 h-6" />,
        }
      : activeTab === 'eula'
        ? {
            border: 'border-cyan-500/30',
            headerBorder: 'border-cyan-500/20',
            iconWrap: 'bg-cyan-500/10 border-cyan-500/30 text-cyan-400 shadow-[0_0_15px_rgba(0,242,255,0.15)]',
            badge: 'bg-cyan-500/15 text-cyan-300 border-cyan-500/40',
            editBtnActive: 'bg-cyan-400 text-black border-cyan-400 font-bold',
            editIcon: 'text-cyan-400',
            textareaBorder: 'border-cyan-500/40 focus:ring-cyan-500/60',
            footerIcon: 'text-cyan-400',
            saveExitBtn: 'bg-cyan-400 hover:bg-cyan-300 text-black',
            headerIcon: <ShieldCheck className="w-6 h-6" />,
          }
        : {
            border: 'border-emerald-500/30',
            headerBorder: 'border-emerald-500/20',
            iconWrap: 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400 shadow-[0_0_15px_rgba(16,185,129,0.15)]',
            badge: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/40',
            editBtnActive: 'bg-emerald-400 text-black border-emerald-400 font-bold',
            editIcon: 'text-emerald-400',
            textareaBorder: 'border-emerald-500/40 focus:ring-emerald-500/60',
            footerIcon: 'text-emerald-400',
            saveExitBtn: 'bg-emerald-400 hover:bg-emerald-300 text-black',
            headerIcon: <Lock className="w-6 h-6" />,
          };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/85 backdrop-blur-md animate-fadeIn select-none text-white">
      <div
        className={`relative w-full max-w-5xl max-h-[92vh] bg-gradient-to-b from-[#161208] via-[#0f1016] to-[#070b13] border ${accentClasses.border} rounded-3xl shadow-2xl flex flex-col overflow-hidden text-white`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className={`p-4 sm:p-6 border-b ${accentClasses.headerBorder} flex items-center justify-between bg-black/50`}>
          <div className="flex items-center gap-3 min-w-0">
            <div className={`p-2.5 border rounded-2xl shrink-0 ${accentClasses.iconWrap}`}>
              {accentClasses.headerIcon}
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[10px] font-mono uppercase tracking-widest text-gray-400">
                  {pick10(LEGAL_UI.prefix, language)}
                </span>
                <h2 className="text-sm sm:text-lg font-display font-bold uppercase tracking-wider text-white truncate">
                  {isIt ? activeConfig.titleIt : activeConfig.titleEn}
                </h2>
                <span className={`px-2 py-0.5 text-[9px] font-mono uppercase border rounded-full font-bold ${accentClasses.badge}`}>
                  {isIt ? activeConfig.badgeIt : activeConfig.badgeEn}
                </span>
              </div>
              <p className="text-[10px] sm:text-xs text-gray-400 font-mono truncate">
                {isIt ? activeConfig.subtitleIt : activeConfig.subtitleEn}
              </p>
            </div>
          </div>

          <button
            id="close-disclaimer-modal"
            onClick={onClose}
            className="p-2 hover:bg-white/10 text-gray-400 hover:text-white rounded-xl transition-colors cursor-pointer shrink-0"
            title={pick10(LEGAL_UI.close, language)}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Legal Document Tabs */}
        <div className="px-4 sm:px-6 py-2.5 bg-black/40 border-b border-white/10 flex flex-wrap items-center gap-2 font-mono text-xs">
          <button
            type="button"
            id="legal-tab-disclaimer"
            onClick={() => handleTabChange('disclaimer')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border transition-all cursor-pointer ${
              activeTab === 'disclaimer'
                ? 'bg-amber-500/20 text-amber-300 border-amber-500/50 font-bold shadow-[0_0_12px_rgba(245,158,11,0.15)]'
                : 'bg-white/[0.03] hover:bg-white/10 text-gray-400 hover:text-white border-white/10'
            }`}
          >
            <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />
            <span>General Disclaimer (88 Art.)</span>
          </button>

          <button
            type="button"
            id="legal-tab-eula"
            onClick={() => handleTabChange('eula')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border transition-all cursor-pointer ${
              activeTab === 'eula'
                ? 'bg-cyan-500/20 text-cyan-300 border-cyan-500/50 font-bold shadow-[0_0_12px_rgba(0,242,255,0.15)]'
                : 'bg-white/[0.03] hover:bg-white/10 text-gray-400 hover:text-white border-white/10'
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5 text-cyan-400" />
            <span>{pick10(LEGAL_UI.eulaTab, language)}</span>
          </button>

          <button
            type="button"
            id="legal-tab-nda"
            onClick={() => handleTabChange('nda')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border transition-all cursor-pointer ${
              activeTab === 'nda'
                ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/50 font-bold shadow-[0_0_12px_rgba(16,185,129,0.15)]'
                : 'bg-white/[0.03] hover:bg-white/10 text-gray-400 hover:text-white border-white/10'
            }`}
          >
            <Lock className="w-3.5 h-3.5 text-emerald-400" />
            <span>{pick10(LEGAL_UI.ndaTab, language)}</span>
          </button>
        </div>

        {/* Toolbar */}
        <div className="px-4 sm:px-6 py-3 bg-white/[0.02] border-b border-white/5 flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
          <div className="flex flex-wrap items-center gap-2">
            {canEdit && (
              <button
                onClick={() => setIsEditing(!isEditing)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border transition-all cursor-pointer ${
                  isEditing
                    ? accentClasses.editBtnActive
                    : 'bg-white/5 hover:bg-white/10 border-white/10 text-gray-200'
                }`}
              >
                {isEditing ? (
                  <>
                    <Eye className="w-3.5 h-3.5" />
                    <span>{pick10(LEGAL_UI.preview, language)}</span>
                  </>
                ) : (
                  <>
                    <Edit3 className={`w-3.5 h-3.5 ${accentClasses.editIcon}`} />
                    <span>{pick10(LEGAL_UI.editAdmin, language)}</span>
                  </>
                )}
              </button>
            )}

            {canEdit && isEditing && (
              <button
                onClick={handleSave}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-green-500/20 hover:bg-green-500/30 text-green-300 border border-green-500/40 transition-all font-bold cursor-pointer"
              >
                <Save className="w-3.5 h-3.5" />
                <span>{pick10(LEGAL_UI.saveChanges, language)}</span>
              </button>
            )}

            {canEdit && !confirmReset && (
              <button
                onClick={() => setConfirmReset(true)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/5 hover:bg-red-500/20 text-gray-400 hover:text-red-300 border border-white/10 hover:border-red-500/30 transition-all cursor-pointer"
                title={pick10(LEGAL_UI.resetTitle, language)}
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">{pick10(LEGAL_UI.resetDefault, language)}</span>
              </button>
            )}

            {canEdit && confirmReset && (
              <div className="flex items-center gap-1.5">
                <button
                  onClick={handleConfirmReset}
                  className="px-2.5 py-1.5 rounded-lg bg-red-500/25 hover:bg-red-500/35 text-red-200 border border-red-500/40 font-bold cursor-pointer"
                >
                  {pick10(LEGAL_UI.confirmReset, language)}
                </button>
                <button
                  onClick={() => setConfirmReset(false)}
                  className="px-2.5 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-gray-300 border border-white/10 cursor-pointer"
                >
                  {pick10(LEGAL_UI.cancel, language)}
                </button>
              </div>
            )}
          </div>

          <div className="flex items-center gap-2">
            <span className="text-[10px] text-gray-500 hidden md:inline">
              {wordCount} {pick10(LEGAL_UI.words, language)} • {charCount} {pick10(LEGAL_UI.chars, language)}
            </span>

            <button
              onClick={handleCopy}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-gray-300 border border-white/10 transition-all cursor-pointer"
              title={pick10(LEGAL_UI.copyTitle, language)}
            >
              {copied ? <Check className="w-3.5 h-3.5 text-green-400" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? pick10(LEGAL_UI.copied, language) : pick10(LEGAL_UI.copy, language)}</span>
            </button>

            <button
              onClick={handleDownload}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-gray-300 border border-white/10 transition-all cursor-pointer"
              title={pick10(LEGAL_UI.downloadTitle, language)}
            >
              <Download className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{pick10(LEGAL_UI.downloadTxt, language)}</span>
            </button>
          </div>
        </div>

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4 font-mono text-xs text-gray-300 leading-relaxed scrollbar-thin scrollbar-thumb-white/10 scrollbar-track-transparent">
          {savedToast && (
            <div className="p-3 bg-green-500/10 border border-green-500/30 rounded-xl text-green-300 flex items-center gap-2 text-xs">
              <Check className="w-4 h-4 text-green-400" />
              <span>{savedToast}</span>
            </div>
          )}

          {isEditing ? (
            <div className="h-full flex flex-col space-y-2">
              <div className={`flex flex-wrap items-center justify-between gap-2 text-[11px] ${accentClasses.editIcon}`}>
                <span>{isIt ? activeConfig.editBannerIt : activeConfig.editBannerEn}</span>
                <span>{pick10(LEGAL_UI.savedLocal, language)}</span>
              </div>
              <textarea
                value={currentText}
                onChange={(e) =>
                  setTexts((prev) => ({
                    ...prev,
                    [activeTab]: e.target.value,
                  }))
                }
                rows={24}
                className={`w-full h-[55vh] p-4 bg-black/70 border rounded-xl font-mono text-xs text-gray-200 focus:outline-none focus:ring-2 resize-none leading-relaxed ${accentClasses.textareaBorder}`}
                placeholder={pick10(LEGAL_UI.placeholder, language)}
              />
            </div>
          ) : (
            <div className="space-y-4 select-text">
              <div className="p-4 bg-white/[0.02] border border-white/5 rounded-xl">
                <pre className="whitespace-pre-wrap font-mono text-xs text-gray-300 leading-relaxed font-normal">
                  {currentText}
                </pre>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-white/10 bg-black/50 flex items-center justify-between">
          <div className="flex items-center gap-2 text-[10px] text-gray-500 font-mono">
            <FileText className={`w-3.5 h-3.5 ${accentClasses.footerIcon}`} />
            <span>{isIt ? activeConfig.footerIt : activeConfig.footerEn}</span>
          </div>

          <div className="flex items-center gap-2">
            {isEditing && (
              <button
                onClick={handleSave}
                className={`px-4 py-1.5 font-bold uppercase text-xs rounded-xl transition-colors cursor-pointer ${accentClasses.saveExitBtn}`}
              >
                {pick10(LEGAL_UI.saveExit, language)}
              </button>
            )}
            <button
              onClick={onClose}
              className="px-4 py-1.5 bg-white/10 hover:bg-white/20 text-white font-medium text-xs rounded-xl transition-colors cursor-pointer"
            >
              {pick10(LEGAL_UI.close, language)}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
