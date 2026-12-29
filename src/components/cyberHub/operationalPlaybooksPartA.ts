import type { OperationalPlaybook } from './operationalPlaybooksTypes';

export const PLAYBOOKS_PART_A: Record<number, OperationalPlaybook> = {
  /* 37. SOC-06 — Incident Response & NIS2/DORA Notifications */
  37: {
    overview: [
      'Un piano di risposta agli incidenti funziona solo se provato a freddo prima dell’attacco. L’obiettivo è tagliare i tempi tra rilevazione, contenimento e notifiche obbligatorie (CSIRT Italia / ACN / DORA / GDPR), proteggendo le prove forensi e mantenendo un canale di comunicazione fuori banda quando email e chat aziendali sono compromesse.',
      'An incident response plan only works if rehearsed before an attack hits. The goal is to shorten detection-to-containment and statutory notification windows (CSIRT Italia / ACN / DORA / GDPR), protect forensic evidence, and preserve out-of-band communication when corporate email and chat are compromised.',
      '事件响应预案只有在攻击发生前经过演练才真正有效。核心目标是缩短从检测到遏制及法定通报（CSIRT Italia / ACN / DORA / GDPR）的时间，保全取证证据，并在企业邮件与聊天系统失陷时保留带外通信渠道。',
      'インシデント対応計画は平時に演習してこそ機能します。検知から封じ込め、法定通知（CSIRT Italia / ACN / DORA / GDPR）までの時間を短縮し、証跡を保全し、メールやチャット侵害時の帯域外連絡手段を確保することが目的です。',
      '사고 대응 계획은 공격 전 사전 훈련을 거쳐야 실제로 작동합니다. 탐지부터 봉쇄 및 법정 통지(CSIRT Italia / ACN / DORA / GDPR) 시간을 줄이고, 포렌식 증거를 보존하며, 사내 메일·채팅 침해 시 대외 비상 연락망을 유지하는 것이 핵심입니다.',
      'Ein Notfallplan wirkt nur, wenn er vor dem Ernstfall geübt wurde. Ziel ist es, Erkennung, Eindämmung und Pflicht-Meldungen (CSIRT Italia / ACN / DORA / GDPR) zu beschleunigen, forensische Beweise zu sichern und Out-of-Band-Kommunikation bereitzuhalten.',
      'Un plan de réponse aux incidents n’est efficace que s’il est testé à froid. L’objectif est de réduire les délais entre détection, confinement et notifications légales (CSIRT Italia / ACN / DORA / GDPR), tout en préservant les preuves et un canal hors bande.',
      'Un plan de respuesta a incidentes solo funciona si se ensaya antes del ataque. El objetivo es acortar los tiempos de detección, contención y notificación legal (CSIRT Italia / ACN / DORA / GDPR), proteger pruebas forenses y mantener un canal fuera de banda.',
      'План реагирования работает лишь при регулярной отработке до атаки. Цель — сократить путь от обнаружения до сдерживания и обязательных уведомлений (CSIRT Italia / ACN / DORA / GDPR), сохранить улики и внеполосный канал связи.',
      'План реагування працює лише за умови регулярних навчань до атаки. Мета — скоротити час від виявлення до стримування та обов’язкових сповіщень (CSIRT Italia / ACN / DORA / GDPR), зберегти докази й позасмуговий канал зв’язку.',
    ],
    phases: [
      {
        horizon: ['0–24 ORE', '0–24 HOURS', '0–24 小时', '0–24時間', '0–24시간', '0–24 STD.', '0–24 H', '0–24 H', '0–24 ЧАСА', '0–24 ГОД'],
        title: [
          'Triage, contenimento e pre-notifica',
          'Triage, containment & early warning',
          '分诊、遏制与预警',
          'トリアージ・封じ込め・初期通知',
          '분류, 봉쇄 및 초기 통지',
          'Triage, Eindämmung & Frühwarnung',
          'Triage, confinement & alerte précoce',
          'Triaje, contención y preaviso',
          'Триаж, сдерживание и раннее уведомление',
          'Тріаж, стримування та попереднє сповіщення',
        ],
        steps: [
          [
            'Attiva la war room fuori banda (telefono/Signal/canale offline) e dichiara la severità dell’incidente.',
            'Open the out-of-band war room (phone/offline channel) and declare incident severity.',
            '开启带外应急指挥通道（电话/离线群组）并确定事件严重级别。',
            '帯域外の対策本部（電話・オフライン連絡）を立ち上げ、重大度を宣言する。',
            '대외 비상 대응 채널(전화/오프라인)을 가동하고 사고 심각도를 선언합니다.',
            'Out-of-Band-War-Room eröffnen (Telefon/Offline-Kanal) und Schweregrad festlegen.',
            'Ouvrir la cellule de crise hors bande (téléphone/canal hors ligne) et qualifier la gravité.',
            'Abrir la sala de crisis fuera de banda (teléfono/canal offline) y fijar severidad.',
            'Открыть внеполосный штаб (телефон/офлайн-канал) и задать уровень критичности.',
            'Відкрити позасмуговий штаб (телефон/офлайн-канал) і визначити критичність.',
          ],
          [
            'Isola gli host compromessi senza spegnere la RAM se servono artefatti forensi; revoca token e sessioni sospette.',
            'Isolate compromised hosts without wiping volatile RAM when forensics are needed; revoke suspect tokens/sessions.',
            '隔离受感染主机（需取证时保留内存），并撤销可疑令牌和会话。',
            'フォレンジックが必要な場合はメモリを保持したまま侵害端末を隔離し、不審なトークン・セッションを失効させる。',
            '포렌식이 필요하면 RAM을 유지한 채 침해 단말을 격리하고 의심 토큰/세션을 폐기합니다.',
            'Kompromittierte Hosts isolieren (bei Forensik RAM erhalten) und verdächtige Tokens/Sitzungen widerrufen.',
            'Isoler les hôtes compromis (préserver la RAM si besoin forensique) et révoquer les jetons suspects.',
            'Aislar hosts comprometidos (preservar RAM si requiere forense) y revocar tokens/sesiones sospechosas.',
            'Изолировать скомпрометированные узлы (сохраняя RAM для форензики) и отозвать подозрительные токены.',
            'Ізолювати скомпрометовані вузли (зберігаючи RAM для форензики) та відкликати підозрілі токени.',
          ],
          [
            'Prepara la pre-notifica entro 24h verso CSIRT Italia (se nel perimetro) e verifica eventuale impatto dati personali (GDPR 72h).',
            'Prepare the 24h early warning to CSIRT Italia (if in scope) and assess personal data impact (GDPR 72h).',
            '在适用范围内准备向 CSIRT Italia 的 24h 预警，并评估个人数据影响（GDPR 72h）。',
            '対象の場合はCSIRT Italia向け24時間初期通知を準備し、個人データ影響（GDPR 72時間）を評価する。',
            '해당 시 CSIRT Italia 24시간 사전 통지를 준비하고 개인정보 영향(GDPR 72시간)을 평가합니다.',
            '24h-Frühwarnung an CSIRT Italia (falls zutreffend) vorbereiten und DSGVO-72h-Pflicht prüfen.',
            'Préparer la pré-notification 24h vers CSIRT Italia (si concerné) et évaluer l’impact RGPD (72h).',
            'Preparar el preaviso de 24h a CSIRT Italia (si aplica) y evaluar impacto RGPD (72h).',
            'Подготовить 24ч-уведомление в CSIRT Italia (если применимо) и оценить риск для ПДн (GDPR 72ч).',
            'Підготувати 24г-сповіщення до CSIRT Italia (за потреби) та оцінити вплив на ПД (GDPR 72г).',
          ],
        ],
      },
      {
        horizon: ['24–72 ORE', '24–72 HOURS', '24–72 小时', '24–72時間', '24–72시간', '24–72 STD.', '24–72 H', '24–72 H', '24–72 ЧАСА', '24–72 ГОД'],
        title: [
          'Indagine, notifica formale ed eradicazione',
          'Investigation, formal notice & eradication',
          '调查、正式通报与根除',
          '調査・正式通知・根絶',
          '조사, 공식 통지 및 근절',
          'Analyse, formale Meldung & Bereinigung',
          'Investigation, notification formelle & éradication',
          'Investigación, notificación formal y erradicación',
          'Расследование, официальное уведомление и очистка',
          'Розслідування, офіційне сповіщення та очищення',
        ],
        steps: [
          [
            'Ricostruisci il vettore iniziale (phishing, VPN, fornitore, vulnerabilità esposta) e raccogli IOC e timeline UTC.',
            'Reconstruct initial access (phishing, VPN, supplier, exposed flaw) and build a UTC timeline with IOCs.',
            '还原初始入侵向量（钓鱼、VPN、供应链、漏洞），整理 IOC 与 UTC 时间线。',
            '初期侵入経路（フィッシング・VPN・委託先・脆弱性）を特定し、IOCとUTC時系列を作成する。',
            '최초 침투 경로(피싱, VPN, 공급사, 취약점)를 규명하고 IOC 및 UTC 타임라인을 작성합니다.',
            'Erstzugang rekonstruieren (Phishing, VPN, Zulieferer, Lücke) und UTC-Zeitachse samt IOCs erstellen.',
            'Reconstituer l’accès initial (phishing, VPN, fournisseur, faille) et établir la chronologie UTC avec IOC.',
            'Reconstruir el acceso inicial (phishing, VPN, proveedor, fallo) y crear cronología UTC con IOCs.',
            'Восстановить первичный вектор (фишинг, VPN, подрядчик, уязвимость) и собрать IOC в хронологии UTC.',
            'Відновити первинний вектор (фішинг, VPN, підрядник, вразливість) і зібрати IOC у хронології UTC.',
          ],
          [
            'Invia l’aggiornamento/notifica di 72h con gravità aggiornata, impatto sui servizi e indicatori disponibili.',
            'Submit the 72h notification with updated severity, service impact, and available indicators.',
            '提交 72h 正式通报，更新严重级别、业务影响和已有指标。',
            '72時間通知を提出し、更新後の重大度・サービス影響・利用可能な指標を記載する。',
            '업데이트된 심각도, 서비스 영향 및 확인된 지표를 담아 72시간 통지를 제출합니다.',
            '72h-Meldung mit aktualisiertem Schweregrad, Auswirkung und verfügbaren Indikatoren einreichen.',
            'Transmettre la notification 72h avec gravité actualisée, impact métier et indicateurs disponibles.',
            'Enviar la notificación de 72h con severidad actualizada, impacto en servicios e indicadores.',
            'Отправить 72ч-уведомление с обновлённой тяжестью, влиянием на сервисы и доступными индикаторами.',
            'Надіслати 72г-сповіщення з оновленою критичністю, впливом на сервіси та наявними індикаторами.',
          ],
        ],
      },
      {
        horizon: ['30 GIORNI / CONTINUO', '30 DAYS / ONGOING', '30天 / 持续', '30日・継続', '30일 / 상시', '30 TAGE / LAUFEND', '30 JOURS / CONTINU', '30 DÍAS / CONTINUO', '30 ДНЕЙ / ПОСТОЯННО', '30 ДНІВ / ПОСТІЙНО'],
        title: [
          'Relazione finale e lezioni apprese',
          'Final report & lessons learned',
          '最终报告与复盘改进',
          '最終報告・教訓反映',
          '최종 보고 및 개선 반영',
          'Abschlussbericht & Lessons Learned',
          'Rapport final & retour d’expérience',
          'Informe final y lecciones aprendidas',
          'Итоговый отчёт и работа над ошибками',
          'Підсумковий звіт і робота над помилками',
        ],
        steps: [
          [
            'Consegna la relazione finale entro 1 mese: causa radice, misure correttive, impatto residuo e mitigazioni preventive.',
            'Deliver the 1-month final report covering root cause, corrective actions, residual impact, and preventive controls.',
            '在 1 个月内提交最终报告：根因、整改措施、残余影响及预防控制。',
            '1か月以内の最終報告を作成：根本原因、是正措置、残留影響、再発防止策を整理する。',
            '1개월 내 최종 보고서 제출: 근본 원인, 시정 조치, 잔여 영향 및 재발 방지 대책 정리.',
            'Abschlussbericht binnen 1 Monat erstellen: Grundursache, Korrekturen, Restrisiko und Prävention.',
            'Remettre le rapport final sous 1 mois : cause racine, correctifs, impact résiduel et prévention.',
            'Entregar informe final en 1 mes: causa raíz, medidas correctivas, impacto residual y prevención.',
            'Сдать итоговый отчёт в срок до 1 месяца: первопричина, меры исправления, остаточный риск и профилактика.',
            'Здати підсумковий звіт до 1 місяця: першопричина, виправлення, залишковий ризик і профілактика.',
          ],
          [
            'Aggiorna playbook, regole SIEM/EDR e contatti offline dopo ogni incidente reale o simulazione tabletop.',
            'Update playbooks, SIEM/EDR detections, and offline contact sheets after every real incident or tabletop exercise.',
            '每次真实事件或桌面演练后更新手册、SIEM/EDR 规则与离线通讯录。',
            '実事案や机上演習のたびに、プレイブック・SIEM/EDRルール・オフライン連絡先を更新する。',
            '실제 사고 또는 도상 훈련 후 플레이북, SIEM/EDR 규칙 및 오프라인 연락망을 갱신합니다.',
            'Playbooks, SIEM/EDR-Regeln und Offline-Kontakte nach jedem Vorfall oder Tabletop aktualisieren.',
            'Mettre à jour playbooks, détections SIEM/EDR et contacts hors ligne après chaque incident ou exercice.',
            'Actualizar playbooks, reglas SIEM/EDR y contactos offline tras cada incidente o simulacro.',
            'Обновлять плейбуки, правила SIEM/EDR и офлайн-контакты после каждого инцидента или учения.',
            'Оновлювати плейбуки, правила SIEM/EDR і офлайн-контакти після кожного інциденту чи навчання.',
          ],
        ],
      },
    ],
    kpis: [
      { metric: ['MTTD (rilevazione)', 'MTTD (detection)', 'MTTD（检测时间）', 'MTTD（検知時間）', 'MTTD(탐지 시간)', 'MTTD (Erkennung)', 'MTTD (détection)', 'MTTD (detección)', 'MTTD (обнаружение)', 'MTTD (виявлення)'], target: '< 4 h', note: ['Eventi critici SOC', 'Critical SOC alerts', '关键 SOC 告警', '重要 SOC アラート', '핵심 SOC 경보', 'Kritische SOC-Alarme', 'Alertes SOC critiques', 'Alertas SOC críticas', 'Критические алерты SOC', 'Критичні алерти SOC'] },
      { metric: ['Pre-notifica CSIRT', 'CSIRT early warning', 'CSIRT 预警', 'CSIRT 初期通知', 'CSIRT 사전 통지', 'CSIRT-Frühwarnung', 'Pré-notification CSIRT', 'Preaviso CSIRT', 'Раннее уведомление CSIRT', 'Попереднє сповіщення CSIRT'], target: '≤ 24 h', note: ['Da consapevolezza incidente', 'From incident awareness', '自确认事件起', '認識時点から', '사고 인지 시점 기준', 'Ab Kenntnisnahme', 'Dès connaissance', 'Desde conocimiento', 'С момента выявления', 'З моменту виявлення'] },
      { metric: ['Esercizi tabletop', 'Tabletop exercises', '桌面演练频率', '机上演習頻度', '도상 훈련 주기', 'Tabletop-Übungen', 'Exercices tabletop', 'Simulacros tabletop', 'Учения tabletop', 'Навчання tabletop'], target: '≥ 1 / anno', note: ['Con IT, Legal e C-Level', 'With IT, Legal & Leadership', 'IT/法务/管理层共同参与', 'IT・法務・経営層参加', 'IT·법무·경영진 참여', 'Mit IT, Recht & Leitung', 'Avec IT, juridique & direction', 'Con TI, legal y dirección', 'С ИТ, юристами и руководством', 'З ІТ, юристами й керівництвом'] },
    ],
    pitfalls: [
      ['Contatti di emergenza salvati solo su email o SharePoint aziendale irraggiungibili durante un attacco ransomware.', 'Storing emergency contacts solely inside corporate email or SharePoint unavailable during ransomware.', '应急通讯录仅存在企业邮箱或内部网盘中，遭遇勒索时无法访问。', '緊急連絡先を社内メールやSharePointのみに保存し、ランサム時に参照不能になること。', '비상 연락망을 사내 메일/SharePoint에만 보관해 랜섬웨어 시 접근 불가.', 'Notfallkontakte nur in E-Mail/SharePoint speichern, die bei Ransomware ausfallen.', 'Stocker les contacts de crise uniquement dans la messagerie ou SharePoint indisponibles en cas de rançongiciel.', 'Guardar contactos de emergencia solo en correo o SharePoint inaccesibles durante un ransomware.', 'Хранение экстренных контактов только в корпоративной почте или SharePoint, недоступных при атаке.', 'Зберігання екстрених контактів лише у корпоративній пошті або SharePoint, недоступних під час атаки.'],
      ['Spegnere o formattare subito gli host infetti distruggendo memoria volatile e log essenziali alla ricostruzione.', 'Immediately powering off or reimaging infected hosts, destroying volatile memory and logs needed for forensics.', '立即关机或重装中毒主机，销毁取证所需的内存与日志。', '感染端末を即座に電源断・初期化し、フォレンジック用メモリやログを失うこと。', '감염 단말을 즉시 종료·포맷하여 포렌식 메모리와 로그를 유실.', 'Infizierte Hosts sofort abschalten/neu installieren und dabei RAM sowie Logs zerstören.', 'Éteindre ou réinstaller immédiatement les hôtes infectés en détruisant RAM et journaux.', 'Apagar o reinstalar equipos infectados de inmediato destruyendo RAM y logs forenses.', 'Немедленное выключение или переустановка заражённых узлов с потерей RAM и логов.', 'Негайне вимкнення чи перевстановлення заражених вузлів із втратою RAM та логів.'],
      ['Aspettare di sapere ogni dettaglio prima di inviare la pre-notifica di 24 ore (basta stato iniziale e primo impatto).', 'Waiting for full certainty before sending the 24h early warning (initial facts and scope suffice).', '等待查清全部细节才发送 24h 预警（初始事实与初步影响即可）。', '全容解明を待ってから24時間初期通知を出そうとすること（初期事実と影響概要で可）。', '모든 사실이 밝혀질 때까지 24시간 사전 통지를 미루는 것(초기 사실만으로 충분).', 'Auf vollständige Klarheit vor der 24h-Frühwarnung warten (erste Fakten genügen).', 'Attendre toutes les certitudes avant la pré-notification 24h (les faits initiaux suffisent).', 'Esperar certeza total antes del preaviso de 24h (basta el estado inicial y primer impacto).', 'Ожидание полной картины перед 24ч-уведомлением (достаточно первичных фактов).', 'Очікування повної картини перед 24г-сповіщенням (достатньо первинних фактів).'],
    ],
    artifacts: [
      ['Albero di escalation e contatti offline stampati/cifrati', 'Printed/encrypted offline escalation tree & contacts', '纸质/加密离线升级联系人树', '印刷・暗号化したオフライン連絡網', '인쇄/암호화된 오프라인 비상 연락망', 'Gedruckte/verschlüsselte Offline-Kontaktliste', 'Arbre d’escalade et contacts hors ligne chiffrés', 'Árbol de escalado y contactos offline cifrados', 'Зашифрованный/печатный офлайн-список контактов', 'Зашифрований/друкований офлайн-список контактів'],
      ['Template pre-notifica 24h, notifica 72h e relazione 1 mese', '24h early-warning, 72h notice & 1-month final templates', '24h 预警、72h 通报与 1 个月最终报告模板', '24h・72h・1か月報告テンプレート', '24h·72h·1개월 보고 템플릿', 'Vorlagen für 24h-, 72h- und 1-Monats-Meldung', 'Modèles 24h, 72h et rapport final 1 mois', 'Plantillas 24h, 72h e informe final de 1 mes', 'Шаблоны 24ч, 72ч и отчёта за 1 месяц', 'Шаблони 24г, 72г і звіту за 1 місяць'],
      ['Verbale tabletop annuale con azioni aperte e scadenze', 'Annual tabletop minutes with action owners & due dates', '年度桌面演练纪要及整改责任与期限', '年次机上演習議事録（担当・期限付き）', '연례 도상 훈련 회의록(담당자·기한 포함)', 'Tabletop-Protokoll mit Maßnahmen und Fristen', 'Compte-rendu tabletop avec plan d’actions et délais', 'Acta tabletop con responsables y fechas', 'Протокол учения с планом действий и сроками', 'Протокол навчання з планом дій і строками'],
    ],
    extraChecks: [
      ['Esiste un canale di comunicazione di crisi fuori banda (non dipendente da email/AD aziendale).', 'Out-of-band crisis communication channel exists independent of corporate email/AD.', '已具备独立于企业邮箱/AD 的带外危机沟通渠道。', '社内メール/ADに依存しない帯域外連絡手段がある。', '사내 메일/AD와 독립된 대외 비상 소통 채널이 있다.', 'Out-of-Band-Krisenkanal unabhängig von E-Mail/AD vorhanden.', 'Canal de crise hors bande indépendant de la messagerie/AD disponible.', 'Canal de crisis fuera de banda independiente de correo/AD disponible.', 'Есть внеполосный канал связи, независимый от почты и AD.', 'Є позасмуговий канал зв’язку, незалежний від пошти та AD.'],
      ['Presenza di un contratto o contatto rapido di supporto forense / IR esterno.', 'Retained or pre-vetted external forensics / IR support contact is ready.', '已准备外部取证 / 应急响应支持联系人或预审合同。', '外部フォレンジック/IR支援の事前契約または窓口がある。', '외부 포렌식/IR 지원 계약 또는 비상 연락처가 확보되어 있다.', 'Vorgeprüfter externer Forensik-/IR-Ansprechpartner steht bereit.', 'Support forensique / IR externe pré-qualifié disponible.', 'Contacto o contrato previo de soporte forense / IR externo.', 'Есть проверенный внешний подрядчик по форензике / IR.', 'Є перевірений зовнішній підрядник із форензики / IR.'],
      ['Conservazione log centralizzata (min. 90–180 gg) protetta da modifica o cancellazione.', 'Centralized logs (min. 90–180 days) are protected against tampering or deletion.', '集中日志保留（至少 90–180 天）且具备防篡改/防删除保护。', '集中ログ（最低90〜180日）が改ざん・削除から保護されている。', '중앙 로그(최소 90~180일)가 위변조 및 삭제로부터 보호된다.', 'Zentrale Logs (mind. 90–180 Tage) sind vor Manipulation/Löschung geschützt.', 'Journaux centralisés (min. 90–180 j) protégés contre altération/suppression.', 'Logs centralizados (mín. 90–180 días) protegidos frente a borrado o alteración.', 'Централизованные логи (мин. 90–180 дн.) защищены от изменения и удаления.', 'Централізовані логи (мін. 90–180 дн.) захищено від змін і видалення.'],
    ],
  },

  /* 38. MA-04 — Backup, Restore & Ransomware Defense */
  38: {
    overview: [
      'Un backup non testato è solo una speranza. La regola pratica 3-2-1-1-0 (3 copie, 2 supporti, 1 offsite, 1 immutabile/offline, 0 errori in test di ripristino) protegge dai ransomware che puntano prima a cifrare o cancellare i backup e le console di gestione.',
      'An untested backup is just a hope. The practical 3-2-1-1-0 rule (3 copies, 2 media, 1 offsite, 1 immutable/offline, 0 restore-test errors) protects against ransomware that targets backup consoles and snapshots first.',
      '未经恢复测试的备份只是心理安慰。3-2-1-1-0 原则（3份副本、2种介质、1份异地、1份不可变/离线、0恢复错误）可有效抵御优先攻击备份控制台与快照的勒索软件。',
      'リストア試験のないバックアップは安心材料になりません。3-2-1-1-0ルール（3コピー・2媒体・1オフサイト・1イミュータブル/オフライン・検証エラー0）が、バックアップ自体を狙うランサムウェアへの防波堤になります。',
      '복구 테스트가 없는 백업은 희망 사항일 뿐입니다. 3-2-1-1-0 원칙(3개 사본, 2종 매체, 1개 원격, 1개 불변/오프라인, 복구 오류 0)이 백업 콘솔을 먼저 노리는 랜섬웨어로부터 데이터를 지킵니다.',
      'Ein ungetestetes Backup ist nur eine Hoffnung. Die 3-2-1-1-0-Regel (3 Kopien, 2 Medien, 1 extern, 1 unveränderbar/offline, 0 Fehler im Test) schützt vor Ransomware, die gezielt Backups angreift.',
      'Une sauvegarde non testée n’est qu’un espoir. La règle 3-2-1-1-0 (3 copies, 2 supports, 1 hors site, 1 immuable/hors ligne, 0 erreur en test) protège contre les rançongiciels ciblant d’abord les sauvegardes.',
      'Una copia no probada es solo un deseo. La regla 3-2-1-1-0 (3 copias, 2 soportes, 1 externa, 1 inmutable/offline, 0 errores en pruebas) protege frente al ransomware que ataca primero las copias.',
      'Непроверенный бэкап — лишь надежда. Правило 3-2-1-1-0 (3 копии, 2 носителя, 1 вне площадки, 1 неизменяемая/офлайн, 0 ошибок тестов) защищает от вымогателей, бьющих по резервным копиям.',
      'Неперевірений бекап — лише надія. Правило 3-2-1-1-0 (3 копії, 2 носії, 1 поза майданчиком, 1 незмінна/офлайн, 0 помилок тестів) захищає від шифрувальників, що б’ють по резервних копіях.',
    ],
    phases: [
      {
        horizon: ['SUBITO', 'IMMEDIATE', '立即', '即時', '즉시', 'SOFORT', 'IMMÉDIAT', 'INMEDIATO', 'СРАЗУ', 'НЕГАЙНО'],
        title: ['Protezione delle console e immutabilità', 'Console isolation & immutability', '控制台隔离与不可变保护', 'コンソール分離と不変保護', '콘솔 분리 및 불변성 적용', 'Konsolenschutz & Unveränderbarkeit', 'Isolation des consoles & immuabilité', 'Aislamiento de consolas e inmutabilidad', 'Изоляция консолей и неизменяемость', 'Ізоляція консолей і незмінність'],
        steps: [
          ['Separa gli account amministratore backup da Active Directory e imponi MFA resistente al phishing.', 'Separate backup admin accounts from Active Directory and enforce phishing-resistant MFA.', '将备份管理员账号与 Active Directory 分离，并启用抗钓鱼 MFA。', 'バックアップ管理者アカウントをADから分離し、耐フィッシングMFAを強制する。', '백업 관리자 계정을 AD와 분리하고 피싱 방지 MFA를 적용합니다.', 'Backup-Adminkonten von Active Directory trennen und Phishing-resistente MFA erzwingen.', 'Séparer les comptes admin sauvegarde d’AD et imposer une MFA résistante au phishing.', 'Separar cuentas admin de backup de Active Directory e imponer MFA resistente al phishing.', 'Отделить учётные записи админов бэкапа от AD и включить стойкую MFA.', 'Відокремити облікові записи адмінів бекапу від AD та ввімкнути стійку MFA.'],
          ['Attiva Object Lock / snapshot immutabili sui dati critici (database, ERP, identità, posta, configurazioni).', 'Enable Object Lock / immutable snapshots for critical workloads (DB, ERP, identity, mail, configs).', '对核心数据（数据库、ERP、身份、邮件、配置）开启对象锁定/不可变快照。', '重要データ（DB・ERP・ID・メール・設定）にObject Lock/不変スナップショットを有効化する。', '핵심 데이터(DB, ERP, ID, 메일, 설정)에 Object Lock/불변 스냅샷을 활성화합니다.', 'Object Lock / unveränderbare Snapshots für kritische Systeme (DB, ERP, ID, Mail, Config) aktivieren.', 'Activer Object Lock / snapshots immuables sur les données critiques (DB, ERP, identité, mail, configs).', 'Activar Object Lock / instantáneas inmutables en sistemas críticos (BD, ERP, identidad, correo, configs).', 'Включить Object Lock / неизменяемые снапшоты для критичных систем (БД, ERP, AD, почта, конфиги).', 'Увімкнути Object Lock / незмінні знімки для критичних систем (БД, ERP, AD, пошта, конфіги).'],
        ],
      },
      {
        horizon: ['30 GIORNI', '30 DAYS', '30天', '30日', '30일', '30 TAGE', '30 JOURS', '30 DÍAS', '30 ДНЕЙ', '30 ДНІВ'],
        title: ['Definizione RTO/RPO e test di ripristino reale', 'RTO/RPO definition & live restore test', '明确 RTO/RPO 并执行真实恢复演练', 'RTO/RPO定義と実リストア試験', 'RTO/RPO 정의 및 실제 복구 테스트', 'RTO/RPO-Festlegung & echter Wiederherstellungstest', 'Définition RTO/RPO & test de restauration réel', 'Definición RTO/RPO y prueba real de restauración', 'Определение RTO/RPO и реальный тест восстановления', 'Визначення RTO/RPO та реальний тест відновлення'],
        steps: [
          ['Fissa obiettivi RTO (tempo max di fermo) e RPO (perdita max dati) approvati dal business per ogni servizio critico.', 'Document business-approved RTO (max downtime) and RPO (max data loss) per critical service.', '为每项关键业务确立业务部门认可的 RTO（最长停机）和 RPO（最大数据丢失）。', '主要サービスごとに事業部門承認のRTO（最大停止時間）とRPO（最大データ損失）を定める。', '핵심 서비스별로 현업 승인 RTO(최대 중단 시간)와 RPO(최대 데이터 손실)를 확정합니다.', 'Mit Fachbereichen RTO (max. Ausfallzeit) und RPO (max. Datenverlust) je kritischem Dienst festlegen.', 'Formaliser RTO et RPO validés par le métier pour chaque service critique.', 'Documentar RTO y RPO aprobados por negocio para cada servicio crítico.', 'Зафиксировать согласованные с бизнесом RTO и RPO для каждого критичного сервиса.', 'Зафіксувати погоджені з бізнесом RTO та RPO для кожного критичного сервісу.'],
          ['Esegui un ripristino completo in ambiente isolato (clean room) misurando i minuti reali di recupero.', 'Execute a full restore into an isolated clean room and time actual recovery minutes.', '在隔离洁净环境中执行完整恢复，记录真实恢复耗时。', '隔離環境（クリーンルーム）へのフルリストアを実施し、実際の復旧時間を計測する。', '격리 환경(클린룸)에 전체 복구를 수행하고 실제 소요 시간을 측정합니다.', 'Vollständige Wiederherstellung in isolierter Clean-Room-Umgebung durchführen und Dauer messen.', 'Exécuter une restauration complète en salle blanche isolée et mesurer le temps réel.', 'Ejecutar restauración completa en entorno aislado midiendo minutos reales.', 'Выполнить полное восстановление в изолированной среде с замером времени.', 'Виконати повне відновлення в ізольованому середовищі із заміром часу.'],
        ],
      },
      {
        horizon: ['CONTINUO', 'ONGOING', '持续', '継続', '상시', 'LAUFEND', 'CONTINU', 'CONTINUO', 'ПОСТОЯННО', 'ПОСТІЙНО'],
        title: ['Cadenza verifica e igiene malware', 'Verification cadence & malware scanning', '核验节奏与恶意软件筛查', '検証サイクルとマルウェア検査', '검증 주기 및 악성코드 점검', 'Prüfzyklus & Malware-Scanning', 'Cycle de vérification & scan malware', 'Cadencia de verificación y escaneo malware', 'Периодичность проверок и антивирусный контроль', 'Періодичність перевірок і антивірусний контроль'],
        steps: [
          ['Scansiona le copie prima del ripristino per evitare di reintrodurre backdoor o ransomware dormienti.', 'Scan backups before restoring to avoid reintroducing dormant ransomware or backdoors.', '恢复前扫描备份副本，防止重新引入潜伏木马或勒索程序。', '潜伏マルウェアやバックドアの再侵入を防ぐため、リストア前にスキャンを行う。', '휴면 랜섬웨어나 백도어 재유입 방지를 위해 복구 전 백업을 스캔합니다.', 'Backups vor dem Restore scannen, um ruhende Malware oder Backdoors auszuschließen.', 'Scanner les sauvegardes avant restauration pour éviter de réintroduire une menace dormante.', 'Escanear copias antes de restaurar para evitar reintroducir malware latente.', 'Проверять копии перед восстановлением, чтобы не вернуть спящий вредонос.', 'Сканувати копії перед відновленням, щоб не повернути прихований вірус.'],
        ],
      },
    ],
    kpis: [
      { metric: ['Copertura immutabile', 'Immutable coverage', '不可变覆盖率', '不変バックアップ率', '불변 백업 적용률', 'Unveränderbare Abdeckung', 'Couverture immuable', 'Cobertura inmutable', 'Доля неизменяемых копий', 'Частка незмінних копій'], target: '100%', note: ['Asset Tier-0 / critici', 'Tier-0 / critical assets', '核心资产', '最重要資産', '핵심 자산', 'Tier-0-Systeme', 'Actifs critiques', 'Activos críticos', 'Критичные активы', 'Критичні активи'] },
      { metric: ['Test ripristino', 'Restore drills', '恢复演练', 'リストア試験', '복구 훈련', 'Restore-Tests', 'Tests de restauration', 'Pruebas de restauración', 'Тесты восстановления', 'Тести відновлення'], target: 'Trimestrale', note: ['Misurando RTO/RPO reali', 'Measuring real RTO/RPO', '实测 RTO/RPO', '実測RTO/RPO', '실제 RTO/RPO 측정', 'Reale RTO/RPO messen', 'Mesure RTO/RPO réels', 'Midiendo RTO/RPO reales', 'Замер реальных RTO/RPO', 'Замір реальних RTO/RPO'] },
      { metric: ['Esito job giornalieri', 'Daily job success', '每日备份成功率', '日次ジョブ成功率', '일일 백업 성공률', 'Tägliche Job-Quote', 'Succès jobs quotidiens', 'Éxito jobs diarios', 'Успешность ежедневных задач', 'Успішність щоденних задач'], target: '≥ 99,5%', note: ['Zero errori silenziosi', 'Zero silent failures', '零静默失败', 'サイレント失敗ゼロ', '무응답 실패 제로', 'Keine stillen Fehler', 'Zéro échec silencieux', 'Cero fallos silenciosos', 'Без тихих сбоев', 'Без тихих збоїв'] },
    ],
    pitfalls: [
      ['Lasciare credenziali backup in comune con il dominio Windows: un attaccante Domain Admin cancella tutto in un colpo.', 'Sharing backup credentials with the Windows domain: a compromised Domain Admin wipes everything at once.', '备份凭证与 Windows 域共用，域管失陷即可瞬间清空所有备份。', 'バックアップ認証情報をADと共有し、ドメイン管理者侵害で全削除されること。', '백업 계정을 Windows 도메인과 공유해 한 번에 모두 삭제되는 위험.', 'Backup-Zugangsdaten mit der Windows-Domäne teilen.', 'Partager les identifiants de sauvegarde avec le domaine AD.', 'Compartir credenciales de backup con el dominio Windows.', 'Общие учётные данные бэкапа и домена Active Directory.', 'Спільні облікові дані бекапу та домену Active Directory.'],
      ['Considerare RAID o replica sincrona come backup (cifratura ed errori umani si propagano istantaneamente).', 'Treating RAID or synchronous replication as a backup (encryption and deletions replicate instantly).', '把 RAID 或同步复制当成备份（误删与勒索加密会瞬间同步）。', 'RAIDや同期レプリケーションをバックアップと見なすこと（暗号化や誤削除も即同期）。', 'RAID나 동기 복제를 백업으로 착각(암호화와 삭제도 즉시 복제됨).', 'RAID oder synchrone Replikation als Backup betrachten.', 'Considérer RAID ou la réplication synchrone comme une sauvegarde.', 'Tratar RAID o replicación síncrona como backup.', 'Считать RAID или синхронную репликацию резервной копией.', 'Вважати RAID або синхронну реплікацію резервною копією.'],
      ['Dimenticare backup di configurazioni firewall, switch, certificati, DNS e Active Directory.', 'Forgetting backups of firewall configs, switches, certificates, DNS, and Active Directory.', '漏掉防火墙、交换机配置、证书、DNS 和 Active Directory 的备份。', 'FW・スイッチ設定、証明書、DNS、ADのバックアップ漏れ。', '방화벽, 스위치 설정, 인증서, DNS, AD 백업 누락.', 'Konfigurationen von Firewalls, Switches, Zertifikaten, DNS und AD vergessen.', 'Oublier la sauvegarde des pare-feu, switches, certificats, DNS et AD.', 'Olvidar copias de firewalls, switches, certificados, DNS y AD.', 'Забыть резервировать конфиги МСЭ, коммутаторов, сертификаты, DNS и AD.', 'Забути про бекап конфігів МС, комутаторів, сертифікатів, DNS та AD.'],
    ],
    artifacts: [
      ['Mappa backup 3-2-1-1-0 con ubicazioni e retention', '3-2-1-1-0 backup map with locations & retention', '3-2-1-1-0 备份拓扑与保留期表', '3-2-1-1-0構成図・保持期間表', '3-2-1-1-0 백업 맵 및 보존 기간표', '3-2-1-1-0-Backup-Karte mit Aufbewahrung', 'Carte 3-2-1-1-0 avec emplacements et rétention', 'Mapa 3-2-1-1-0 con ubicaciones y retención', 'Карта 3-2-1-1-0 с площадками и сроками хранения', 'Карта 3-2-1-1-0 з майданчиками і строками зберігання'],
      ['Report trimestrale test di ripristino (screenshot/log e durata)', 'Quarterly restore test report (logs, evidence & elapsed time)', '季度恢复演练报告（日志与耗时）', '四半期リストア試験レポート（ログ・所要時間）', '분기 복구 테스트 보고서(로그 및 소요 시간)', 'Quartalsbericht Restore-Tests (Logs & Dauer)', 'Rapport trimestriel de restauration (logs & durée)', 'Informe trimestral de restauración (logs y duración)', 'Квартальный отчёт тестов восстановления (логи и время)', 'Квартальний звіт тестів відновлення (логи і час)'],
      ['Runbook di ricostruzione da zero (boot order: identità → rete → DB → app)', 'Bare-metal rebuild runbook (boot order: identity → network → DB → apps)', '从零重建手册（启动顺序：身份→网络→DB→应用）', 'ゼロからの復旧ランブック（ID→NW→DB→アプリ）', '재구축 런북(순서: ID→네트워크→DB→앱)', 'Wiederaufbau-Runbook (ID → Netz → DB → Apps)', 'Runbook de reconstruction (ordre : identité → réseau → DB → apps)', 'Runbook de reconstrucción (orden: identidad → red → BD → apps)', 'Инструкция восстановления с нуля (ID → сеть → БД → приложения)', 'Інструкція відновлення з нуля (ID → мережа → БД → додатки)'],
    ],
    extraChecks: [
      ['Almeno una copia è immutabile/offline e non eliminabile nemmeno da un amministratore compromesso.', 'At least one copy is immutable/offline and cannot be wiped by a compromised admin.', '至少有一份不可变/离线副本，管理员失陷也无法删除。', '侵害された管理者でも削除不能な不変/オフラインコピーが最低1つある。', '침해된 관리자도 삭제할 수 없는 불변/오프라인 사본이 최소 1개 있다.', 'Mindestens eine unveränderbare/Offline-Kopie ist selbst für Admins unlöschbar.', 'Au moins une copie immuable/hors ligne est impossible à effacer par un admin compromis.', 'Al menos una copia inmutable/offline no puede borrarse ni por un admin comprometido.', 'Минимум одна неизменяемая/офлайн-копия защищена даже от скомпрометированного админа.', 'Щонайменше одна незмінна/офлайн-копія захищена навіть від зламаного адміна.'],
      ['I backup includono cifratura end-to-end e chiavi di recupero custodite separatamente.', 'Backups are encrypted end-to-end with recovery keys stored separately.', '备份已端到端加密且恢复密钥分开保管。', 'バックアップは暗号化され、復旧鍵は別保管されている。', '백업이 종단간 암호화되어 있으며 복구 키는 분리 보관된다.', 'Backups sind verschlüsselt und Wiederherstellungsschlüssel getrennt verwahrt.', 'Sauvegardes chiffrées avec clés de récupération stockées séparément.', 'Copias cifradas con claves de recuperación guardadas por separado.', 'Бэкапы зашифрованы, ключи восстановления хранятся отдельно.', 'Бекапи зашифровані, ключі відновлення зберігаються окремо.'],
      ['Allerte automatiche attive in caso di job falliti o variazioni anomale della dimensione del backup.', 'Automated alerts fire on failed jobs or abnormal backup size spikes/drops.', '任务失败或备份体积异常波动时会自动告警。', 'ジョブ失敗やバックアップサイズ異常変動で自動アラートが飛ぶ。', '작업 실패나 백업 크기 급변 시 자동 경보가 울린다.', 'Automatische Alarme bei fehlgeschlagenen Jobs oder ungewöhnlicher Backup-Größe.', 'Alertes automatiques en cas d’échec ou variation anormale de taille.', 'Alertas automáticas ante fallos o cambios anómalos de tamaño.', 'Автооповещения при сбоях задач или аномальном размере копий.', 'Автосповіщення при збоях задач або аномальному розмірі копій.'],
    ],
  },

  /* 39. SOC-07 — Vulnerability & Patch Management */
  39: {
    overview: [
      'Non si possono patchare tutte le vulnerabilità lo stesso giorno: serve priorità basata sul rischio reale (esposizione internet, sfruttamento attivo CISA KEV, criticità del sistema e presenza di compensazioni) invece del solo punteggio CVSS.',
      'Not every vulnerability can be patched on day one: prioritize by real risk (internet exposure, active exploitation such as KEV catalogs, asset criticality, and compensating controls) rather than CVSS score alone.',
      '无法在同一天修补全部漏洞：应结合互联网暴露面、在野利用情况、资产重要度与补偿措施来排序，而不是只看 CVSS 分数。',
      '全脆弱性を同日に修正することは不可能です。CVSSスコアだけでなく、外部公開有無・悪用確認状況・資産重要度・緩和策の有無で優先度を決めます。',
      '모든 취약점을 당일 패치할 수는 없습니다. CVSS 점수만이 아니라 외부 노출, 실제 악용 여부, 자산 중요도, 보완 통제 기준으로 우선순위를 정해야 합니다.',
      'Nicht jede Lücke lässt sich am ersten Tag patchen: Priorisierung nach realem Risiko (Internet-Exposition, aktive Ausnutzung, Kritikalität) statt nur nach CVSS.',
      'Impossible de tout corriger le jour même : priorisez selon le risque réel (exposition internet, exploitation active, criticité) plutôt que sur le seul CVSS.',
      'No todo se puede parchear el primer día: prioriza por riesgo real (exposición a internet, explotación activa, criticidad) y no solo por CVSS.',
      'Невозможно закрыть всё в один день: приоритизация по реальному риску (внешняя доступность, активная эксплуатация, критичность), а не только по CVSS.',
      'Неможливо закрити все в один день: пріоритет за реальним ризиком (зовнішня доступність, активна експлуатація, критичність), а не лише за CVSS.',
    ],
    phases: [
      {
        horizon: ['SUBITO', 'IMMEDIATE', '立即', '即時', '즉시', 'SOFORT', 'IMMÉDIAT', 'INMEDIATO', 'СРАЗУ', 'НЕГАЙНО'],
        title: ['Inventario superficie esposta', 'Exposed surface inventory', '暴露面资产盘点', '公開資産の棚卸し', '외부 노출 자산 목록화', 'Inventar exponierter Assets', 'Inventaire de la surface exposée', 'Inventario de superficie expuesta', 'Инвентаризация внешнего периметра', 'Інвентаризація зовнішнього периметра'],
        steps: [
          ['Mappa VPN, firewall, portali web, API e server raggiungibili dall’esterno con relativo proprietario tecnico.', 'Map external VPNs, firewalls, web portals, APIs, and servers with an assigned technical owner.', '盘点 VPN、防火墙、Web 门户、API 和公网服务器并指定负责人。', '外部公開のVPN・FW・Web・API・サーバと責任者を一覧化する。', '외부 공개 VPN, 방화벽, 웹 포털, API 및 서버의 담당자를 지정합니다.', 'Externe VPNs, Firewalls, Portale, APIs und Server inkl. Verantwortlichem erfassen.', 'Cartographier VPN, pare-feu, portails, API et serveurs exposés avec un responsable.', 'Mapear VPN, firewalls, portales, APIs y servidores expuestos con responsable.', 'Составить карту внешних VPN, МСЭ, порталов, API и серверов с владельцами.', 'Скласти карту зовнішніх VPN, МС, порталів, API та серверів із власниками.'],
          ['Sottoscrivi bollettini di sicurezza del fornitore e cataloghi sfruttamento attivo (es. KEV / CSIRT).', 'Subscribe to vendor advisories and active-exploitation feeds (e.g. KEV / CSIRT alerts).', '订阅厂商安全通告及在野利用情报源（如 KEV / CSIRT）。', 'ベンダーアドバイザリおよび悪用情報（KEV / CSIRT等）を購読する。', '벤더 보안 공지와 실제 악용 목록(KEV / CSIRT 등)을 구독합니다.', 'Herstellerhinweise und Feeds aktiv ausgenutzter Lücken (KEV/CSIRT) abonnieren.', 'Suivre les bulletins éditeurs et flux d’exploitation active (KEV / CSIRT).', 'Suscribirse a avisos de fabricantes y listas de explotación activa (KEV / CSIRT).', 'Подписаться на бюллетени вендоров и списки активной эксплуатации (KEV / CSIRT).', 'Підписатися на бюлетені вендорів і списки активної експлуатації (KEV / CSIRT).'],
        ],
      },
      {
        horizon: ['30 GIORNI', '30 DAYS', '30天', '30日', '30일', '30 TAGE', '30 JOURS', '30 DÍAS', '30 ДНЕЙ', '30 ДНІВ'],
        title: ['SLA di remediation differenziati', 'Tiered remediation SLAs', '分级修复 SLA', '段階的修正SLA', '등급별 조치 SLA', 'Abgestufte Patch-SLAs', 'SLA de correction par niveau', 'SLAs de remediación por nivel', 'Многоуровневые SLA исправления', 'Багаторівневі SLA виправлення'],
        steps: [
          ['Fissa finestre chiare (es. 24–72h exploit attivi su internet, 7–14 gg critiche, 30 gg alte, 90 gg medie).', 'Set explicit windows (e.g. 24–72h internet-exploited, 7–14d critical, 30d high, 90d medium).', '制定明确时限（如公网在野利用 24–72h、严重 7–14 天、高危 30 天、中危 90 天）。', '明確な期限を設定（例：外部悪用24〜72h、緊急7〜14日、高30日、中90日）。', '명확한 기한 설정(예: 외부 악용 24~72h, 치명 7~14일, 높음 30일, 중간 90일).', 'Klare Fristen definieren (z. B. 24–72h aktiv im Internet, 7–14T kritisch, 30T hoch, 90T mittel).', 'Fixer des délais clairs (ex. 24–72h exploitées, 7–14j critiques, 30j hautes, 90j moyennes).', 'Fijar plazos claros (ej. 24–72h explotadas, 7–14d críticas, 30d altas, 90d medias).', 'Установить сроки (напр. 24–72ч эксплуатируемые, 7–14д критич., 30д высок., 90д средние).', 'Встановити строки (напр. 24–72г експлуатовані, 7–14д критич., 30д вис., 90д середні).'],
          ['Prevedi eccezioni tracciate con scadenza e misure compensative (WAF, ACL, segmentazione) quando la patch è bloccata.', 'Track temporary exceptions with expiry dates and compensating controls (WAF, ACL, segmentation) when patching is blocked.', '无法立即打补丁时记录带期限的例外并部署补偿措施（WAF/ACL/隔离）。', '即時適用が不可の場合、期限付き例外承認と緩和策（WAF・ACL・分離）を記録する。', '즉시 패치가 불가하면 만료일 있는 예외 승인과 보완 통제(WAF, ACL, 망 분리)를 기록합니다.', 'Ausnahmen befristet protokollieren und Ausgleichsmaßnahmen (WAF, ACL, Segmentierung) aktivieren.', 'Tracer les exceptions avec échéance et mesures compensatoires (WAF, ACL, segmentation).', 'Registrar excepciones con vencimiento y controles compensatorios (WAF, ACL, segmentación).', 'Оформлять временные исключения со сроком и компенсирующими мерами (WAF, ACL, сегментация).', 'Оформляти тимчасові винятки зі строком і компенсуючими заходами (WAF, ACL, сегментація).'],
        ],
      },
      {
        horizon: ['CONTINUO', 'ONGOING', '持续', '継続', '상시', 'LAUFEND', 'CONTINU', 'CONTINUO', 'ПОСТОЯННО', 'ПОСТІЙНО'],
        title: ['Scansioni e verifica post-patch', 'Continuous scans & post-patch verification', '持续扫描与修补验证', '継続スキャン・適用後検証', '상시 스캔 및 패치 후 검증', 'Laufende Scans & Nachprüfung', 'Scans continus & vérification post-patch', 'Escaneos continuos y verificación', 'Постоянные сканы и контроль', 'Постійні скани та перевірка'],
        steps: [
          ['Ripeti scansioni autenticate dopo l’aggiornamento per confermare la chiusura reale e azzerare sistemi end-of-life.', 'Re-run authenticated scans after patching to confirm closure and retire end-of-life systems.', '补丁后执行认证复扫确认关闭，并下线停止维护（EOL）系统。', '適用後に認証付き再スキャンでクローズ確認を行い、EOLシステムを計画廃棄する。', '패치 후 인증 재스캔으로 조치를 확인하고 지원 종료(EOL) 시스템을 퇴역시킵니다.', 'Authentifizierte Nachscans durchführen und End-of-Life-Systeme konsequent ablösen.', 'Relancer des scans authentifiés pour confirmer la clôture et retirer les systèmes EOL.', 'Relanzar escaneos autenticados para confirmar el cierre y retirar sistemas EOL.', 'Проводить повторные аутентифицированные сканы и выводить из работы EOL-системы.', 'Проводити повторні автентифіковані скани та виводити з роботи EOL-системи.'],
        ],
      },
    ],
    kpis: [
      { metric: ['Exploit attivi esposti', 'Internet-exploited flaws', '公网在野利用漏洞', '外部公開・悪用脆弱性', '외부 노출·악용 취약점', 'Aktiv ausgenutzte Lücken', 'Failles exploitées exposées', 'Fallos explotados expuestos', 'Эксплуатируемые внешние уязв.', 'Експлуатовані зовнішні вразл.'], target: '≤ 72 h', note: ['Tempo di rimediazione/blocco', 'Fix or mitigation SLA', '修复或拦截时限', '修正・遮断SLA', '조치/차단 SLA', 'Behebungs-/Sperrfrist', 'Délai correction/blocage', 'Plazo corrección/bloqueo', 'Срок закрытия/блокировки', 'Строк закриття/блокування'] },
      { metric: ['Copertura scan', 'Scan coverage', '扫描覆盖率', 'スキャン網羅率', '스캔 적용률', 'Scan-Abdeckung', 'Couverture scan', 'Cobertura escaneo', 'Покрытие сканированием', 'Покриття скануванням'], target: '≥ 95%', note: ['Server, endpoint e cloud', 'Servers, endpoints & cloud', '服务器/终端/云', 'サーバ・端末・クラウド', '서버·단말·클라우드', 'Server, Clients & Cloud', 'Serveurs, postes & cloud', 'Servidores, endpoints y cloud', 'Серверы, хосты и облако', 'Сервери, хости і хмара'] },
      { metric: ['Asset End-of-Life', 'End-of-Life assets', 'EOL 资产', 'EOL資産', '지원 종료(EOL) 자산', 'End-of-Life-Systeme', 'Actifs en fin de vie', 'Activos End-of-Life', 'Системы без поддержки (EOL)', 'Системи без підтримки (EOL)'], target: '0 non isolati', note: ['Piano dismissione tracciato', 'Tracked retirement plan', '有明确下线计划', '廃棄計画を管理', '퇴역 계획 관리', 'Mit Ablöseplan', 'Plan de retrait suivi', 'Plan de retirada activo', 'С планом вывода из работы', 'З планом виведення'] },
    ],
    pitfalls: [
      ['Usare solo scansioni non autenticate che non rilevano librerie interne e software client vulnerabili.', 'Relying only on unauthenticated scans that miss vulnerable internal libraries and client software.', '仅做未认证扫描，遗漏内部组件与客户端软件漏洞。', '非認証スキャンに頼り、内部ライブラリやクライアント脆弱性を見逃すこと。', '비인증 스캔만 사용하여 내부 라이브러리 및 클라이언트 취약점을 놓침.', 'Nur unauthentifizierte Scans nutzen und interne Bibliotheken übersehen.', 'Se limiter aux scans non authentifiés qui ratent les librairies internes.', 'Usar solo escaneos no autenticados que omiten librerías internas.', 'Опираться лишь на неаутентифицированные сканы без проверки внутренних пакетов.', 'Покладатися лише на неавтентифіковані скани без перевірки внутрішніх пакетів.'],
      ['Applicare patch critiche senza backup o piano di rollback, causando blocchi operativi evitabili.', 'Deploying critical patches with no backup or rollback plan, risking avoidable outages.', '无备份或回滚方案就上线补丁，导致可避免的业务中断。', 'バックアップ・切り戻し手順なしで緊急パッチを適用し障害を起こすこと。', '백업이나 롤백 계획 없이 패치를 적용해 장애를 유발.', 'Kritische Patches ohne Backup oder Rollback-Plan einspielen.', 'Déployer des correctifs sans sauvegarde ni plan de retour arrière.', 'Aplicar parches sin copia ni plan de reversión.', 'Устанавливать патчи без резервной копии и плана отката.', 'Встановлювати патчі без резервної копії та плану відкату.'],
      ['Dimenticare dispositivi di rete, firmware, stampanti e interfacce di gestione (BMC/iDRAC/iLO).', 'Forgetting network gear, firmware, printers, and management interfaces (BMC/iDRAC/iLO).', '忽视网络设备、固件、打印机及带外管理口（BMC/iDRAC/iLO）。', 'ネットワーク機器・ファームウェア・管理口（BMC/iDRAC/iLO）の見落とし。', '네트워크 장비, 펌웨어, 프린터, 관리 인터페이스(BMC/iDRAC/iLO) 누락.', 'Netzwerkgeräte, Firmware, Drucker und Management-Interfaces (BMC/iDRAC/iLO) vergessen.', 'Oublier équipements réseau, firmwares, imprimantes et interfaces BMC/iDRAC/iLO.', 'Olvidar equipos de red, firmware, impresoras e interfaces BMC/iDRAC/iLO.', 'Забыть сетевое оборудование, прошивки, принтеры и интерфейсы BMC/iDRAC/iLO.', 'Забути мережеве обладнання, прошивки, принтери та інтерфейси BMC/iDRAC/iLO.'],
    ],
    artifacts: [
      ['Registro vulnerabilità con priorità rischio e owner', 'Risk-prioritized vulnerability register with owners', '按风险排序的漏洞台账及责任人', 'リスク優先度・担当付き脆弱性台帳', '위험 우선순위·담당자 포함 취약점 대장', 'Risikobasiertes Schwachstellenregister', 'Registre des vulnérabilités priorisé avec responsables', 'Registro de vulnerabilidades priorizado con responsables', 'Реестр уязвимостей с приоритетами и владельцами', 'Реєстр вразливостей із пріоритетами та власниками'],
      ['Matrice SLA patching e registro eccezioni scadenzate', 'Patching SLA matrix & time-bound exception log', '补丁 SLA 矩阵与带期限例外台账', 'パッチSLA表・期限付き例外台帳', '패치 SLA 매트릭스 및 기한부 예외 대장', 'Patch-SLA-Matrix & Ausnahmeregister', 'Matrice SLA correctifs & registre d’exceptions', 'Matriz SLA de parcheo y registro de excepciones', 'Матрица SLA патчинга и журнал исключений', 'Матриця SLA патчингу та журнал винятків'],
      ['Report mensile di trend (nuove vs chiuse, backlog > 30 gg)', 'Monthly trend report (opened vs closed, aging > 30d)', '月度趋势报告（新增/关闭、超 30 天积压）', '月次トレンド報告（新規/解消・30日超滞留）', '월간 추세 보고서(신규/조치, 30일 초과 미조치)', 'Monatlicher Trendbericht (offen/geschlossen, > 30T)', 'Rapport mensuel de tendance (ouvertes/closes, > 30 j)', 'Informe mensual de tendencia (abiertas/cerradas, > 30d)', 'Ежемесячный отчёт трендов (новые/закрытые, > 30 дн.)', 'Щомісячний звіт трендів (нові/закриті, > 30 дн.)'],
    ],
    extraChecks: [
      ['Le interfacce di amministrazione (SSH/RDP/iDRAC/pannelli admin) NON sono esposte liberamente su internet.', 'Admin interfaces (SSH/RDP/iDRAC/consoles) are NOT directly exposed to the public internet.', '管理接口（SSH/RDP/iDRAC/后台）未直接暴露在公网。', '管理画面（SSH/RDP/iDRAC等）がインターネットに直接公開されていない。', '관리 인터페이스(SSH/RDP/iDRAC/콘솔)가 외부에 직접 노출되지 않는다.', 'Admin-Schnittstellen (SSH/RDP/iDRAC/Konsolen) sind nicht direkt im Internet erreichbar.', 'Les interfaces d’admin (SSH/RDP/iDRAC/consoles) ne sont pas exposées publiquement.', 'Interfaces de admin (SSH/RDP/iDRAC/consolas) no están expuestas directamente.', 'Админ-интерфейсы (SSH/RDP/iDRAC/консоли) не открыты напрямую в интернет.', 'Адмін-інтерфейси (SSH/RDP/iDRAC/консолі) не відкрито напряму в інтернет.'],
      ['Esiste un calendario di manutenzione ricorrente per riavvii e aggiornamento firmware.', 'A recurring maintenance window covers reboots and firmware updates.', '已建立定期维护窗口用于重启与固件升级。', '再起動やファームウェア更新のための定期保守枠がある。', '재부팅과 펌웨어 업데이트를 위한 정기 점검 시간이 운영된다.', 'Regelmäßige Wartungsfenster für Neustarts und Firmware-Updates sind etabliert.', 'Des fenêtres de maintenance régulières couvrent redémarrages et firmwares.', 'Existen ventanas recurrentes para reinicios y actualizaciones de firmware.', 'Есть регулярные окна обслуживания для перезагрузок и прошивок.', 'Є регулярні вікна обслуговування для перезавантажень і прошивок.'],
    ],
  },

  /* 40. SOC-08 — Email Security & Anti-Phishing */
  40: {
    overview: [
      'L’email rimane il principale canale di ingresso per furto credenziali, frodi BEC (falso fornitore/falso CEO) e allegati malevoli. Autenticare i domini (SPF, DKIM, DMARC in enforcement) blocca gran parte dello spoofing diretto e protegge anche la reputazione del brand.',
      'Email remains the top entry point for credential theft, BEC fraud (fake vendor/executive), and malicious payloads. Enforcing SPF, DKIM, and DMARC stops direct domain spoofing while safeguarding brand trust.',
      '电子邮件仍是凭证窃取、BEC 欺诈（伪造供应商/高管）和恶意附件的首要入口。强制启用 SPF、DKIM 和 DMARC 可阻断直接域伪造并保护品牌信誉。',
      'メールは依然として認証情報窃取・BEC詐欺・悪意ある添付ファイルの主要経路です。SPF・DKIM・DMARC（reject運用）により直接のなりすましを防ぎます。',
      '이메일은 여전히 계정 탈취, BEC 사기, 악성 첨부파일의 주요 유입 경로입니다. SPF, DKIM, DMARC 강제 적용으로 직접적인 도메인 사칭을 차단합니다.',
      'E-Mail bleibt das Haupteinfallstor für Phishing, BEC-Betrug und Schadanhänge. SPF, DKIM und DMARC im Enforcement stoppen direktes Domain-Spoofing.',
      'L’email reste le principal vecteur de vol d’identifiants, fraude BEC et pièces jointes malveillantes. SPF, DKIM et DMARC en mode reject bloquent l’usurpation directe.',
      'El correo sigue siendo la vía principal de phishing, fraude BEC y malware. Aplicar SPF, DKIM y DMARC bloquea la suplantación directa de dominio.',
      'Почта остаётся главным вектором фишинга, BEC-мошенничества и вредоносных вложений. SPF, DKIM и DMARC в режиме reject пресекают прямую подмену домена.',
      'Пошта залишається головним вектором фішингу, BEC-шахрайства та шкідливих вкладень. SPF, DKIM і DMARC у режимі reject блокують пряму підміну домену.',
    ],
    phases: [
      {
        horizon: ['SUBITO', 'IMMEDIATE', '立即', '即時', '즉시', 'SOFORT', 'IMMÉDIAT', 'INMEDIATO', 'СРАЗУ', 'НЕГАЙНО'],
        title: ['Autenticazione domini attivi e inattivi', 'Authenticate active & parked domains', '认证在用及停放域名', '稼働・休眠ドメインの認証', '활성 및 미사용 도메인 인증', 'Aktive & geparkte Domains absichern', 'Authentifier domaines actifs et parqués', 'Autenticar dominios activos y sin uso', 'Аутентификация активных и паркованных доменов', 'Автентифікація активних і припаркованих доменів'],
        steps: [
          ['Verifica SPF (rispettando il limite dei 10 lookup DNS), DKIM a 2048 bit e DMARC su tutti i domini aziendali.', 'Audit SPF (staying within the 10-DNS-lookup limit), 2048-bit DKIM, and DMARC across all corporate domains.', '核查全部企业域名的 SPF（不超过 10 次 DNS 查询）、2048 位 DKIM 与 DMARC。', '全ドメインでSPF（DNSルックアップ10回以内）・2048bit DKIM・DMARCを確認する。', '모든 도메인의 SPF(DNS 조회 10회 이내), 2048비트 DKIM, DMARC를 점검합니다.', 'SPF (max. 10 DNS-Lookups), 2048-Bit-DKIM und DMARC für alle Domains prüfen.', 'Vérifier SPF (limite 10 lookups DNS), DKIM 2048 bits et DMARC sur tous les domaines.', 'Revisar SPF (límite 10 consultas DNS), DKIM 2048 bits y DMARC en todos los dominios.', 'Проверить SPF (лимит 10 DNS-запросов), DKIM 2048 бит и DMARC на всех доменах.', 'Перевірити SPF (ліміт 10 DNS-запитів), DKIM 2048 біт і DMARC на всіх доменах.'],
          ['Pubblica `v=DMARC1; p=reject; sp=reject;` anche sui domini parcheggiati che non inviano email.', 'Publish strict `v=DMARC1; p=reject; sp=reject;` on parked domains that never send mail.', '对不发信的停放域名直接发布严格拒收策略（p=reject; sp=reject）。', '送信しない休眠ドメインにも厳格な reject ポリシー（p=reject）を設定する。', '메일을 보내지 않는 미사용 도메인에도 엄격한 reject 정책을 설정합니다.', 'Für nicht sendende/geparkte Domains sofort `p=reject; sp=reject;` setzen.', 'Publier `p=reject; sp=reject;` sur les domaines parqués non émetteurs.', 'Publicar `p=reject; sp=reject;` en dominios sin uso de correo.', 'Для неиспользуемых доменов сразу включить `p=reject; sp=reject;`.', 'Для невикористовуваних доменів одразу ввімкнути `p=reject; sp=reject;`.'],
        ],
      },
      {
        horizon: ['30–60 GIORNI', '30–60 DAYS', '30–60天', '30〜60日', '30~60일', '30–60 TAGE', '30–60 JOURS', '30–60 DÍAS', '30–60 ДНЕЙ', '30–60 ДНІВ'],
        title: ['Passaggio graduale a quarantine/reject', 'Phased rollout to quarantine/reject', '渐进切换至隔离/拒收', 'quarantine/reject への段階移行', 'quarantine/reject 단계적 전환', 'Stufenweiser Wechsel zu quarantine/reject', 'Passage progressif à quarantine/reject', 'Paso gradual a quarantine/reject', 'Поэтапный переход к quarantine/reject', 'Поетапний перехід до quarantine/reject'],
        steps: [
          ['Analizza i report DMARC (RUA) per censire invii legittimi di marketing, fatturazione, ticket e SaaS prima di bloccare.', 'Analyze DMARC RUA reports to authorize legitimate marketing, billing, ticketing, and SaaS senders before enforcing.', '分析 DMARC RUA 报告，拦截前补全营销、账单、工单和 SaaS 合法发信源。', 'DMARC RUAレポートを分析し、マーケティング・請求・SaaS等の正規送信元を整理する。', 'DMARC RUA 보고서를 분석해 마케팅·청구·티켓·SaaS의 정상 발신자를 모두 등록합니다.', 'DMARC-RUA-Berichte auswerten und legitime SaaS-/Marketing-/Rechnungs-Absender freigeben.', 'Analyser les rapports DMARC RUA pour identifier tout expéditeur légitime avant blocage.', 'Analizar informes DMARC RUA para autorizar envíos legítimos antes de bloquear.', 'Анализировать отчёты DMARC RUA и авторизовать легитимных отправителей до блокировки.', 'Аналізувати звіти DMARC RUA та авторизувати легітимних відправників до блокування.'],
          ['Attiva tag per mittenti esterni, riscrittura link e sandboxing allegati ad alto rischio (macro, archivi protetti).', 'Enable external-sender banners, link rewriting, and attachment sandboxing (macros, password-protected archives).', '启用外部发件人横幅提示、链接改写和高危附件沙箱（宏/加密压缩包）。', '外部送信者バナー・URL書き換え・高リスク添付ファイル（マクロ・暗号化ZIP等）のサンドボックスを有効化する。', '외부 발신자 배너, 링크 재작성 및 고위험 첨부 샌드박스를 활성화합니다.', 'Warnbanner für externe Absender, Link-Prüfung und Anhang-Sandboxing aktivieren.', 'Activer bannières externes, réécriture de liens et sandboxing des pièces jointes risquées.', 'Activar aviso de remitente externo, revisión de enlaces y sandboxing de adjuntos.', 'Включить пометку внешних писем, проверку ссылок и песочницу вложений.', 'Увімкнути позначку зовнішніх листів, перевірку посилань і пісочницю вкладень.'],
        ],
      },
      {
        horizon: ['CONTINUO', 'ONGOING', '持续', '継続', '상시', 'LAUFEND', 'CONTINU', 'CONTINUO', 'ПОСТОЯННО', 'ПОСТІЙНО'],
        title: ['Protezione BEC e verifica cambi IBAN', 'BEC protection & IBAN callback control', 'BEC 防护与账号变更二次核验', 'BEC対策・振込先変更の別経路確認', 'BEC 방어 및 계좌 변경 유선 확인', 'BEC-Schutz & IBAN-Rückrufpflicht', 'Protection BEC & contre-appel IBAN', 'Protección BEC y verificación de IBAN', 'Защита от BEC и проверка смены реквизитов', 'Захист від BEC і перевірка зміни реквізитів'],
        steps: [
          ['Imponi verifica telefonica su numero noto per qualsiasi richiesta di cambio IBAN, bonifico urgente o buoni regalo.', 'Enforce out-of-band callback to a known phone number for any IBAN change, urgent wire, or gift-card request.', '凡涉及更改银行账号、紧急转账或礼品卡请求，必须通过已知号码回拨核实。', '口座変更・緊急送金・ギフト券要求は登録済み電話番号への折り返し確認を必須化する。', '계좌 변경, 긴급 송금, 상품권 요청은 기존 등록 번호로 콜백 확인을 의무화합니다.', 'Rückrufpflicht über bekannte Rufnummer bei IBAN-Änderung oder Eilüberweisung.', 'Exiger un contre-appel sur numéro connu pour tout changement d’IBAN ou virement urgent.', 'Exigir llamada de verificación a número conocido para cambios de IBAN o pagos urgentes.', 'Обязательный обратный звонок по известному номеру при смене реквизитов или срочном платеже.', 'Обов’язковий зворотний дзвінок на відомий номер при зміні реквізитів чи терміновому платежі.'],
        ],
      },
    ],
    kpis: [
      { metric: ['Domini in DMARC reject', 'Domains on DMARC reject', '启用 DMARC reject 域名', 'DMARC reject 適用ドメイン', 'DMARC reject 적용 도메인', 'Domains mit DMARC reject', 'Domaines en DMARC reject', 'Dominios en DMARC reject', 'Домены с DMARC reject', 'Домени з DMARC reject'], target: '100%', note: ['Inclusi domini secondari', 'Including parked domains', '含停放备用域名', '休眠ドメインを含む', '미사용 도메인 포함', 'Inkl. geparkter Domains', 'Y compris domaines parqués', 'Incluidos dominios sin uso', 'Включая паркованные', 'Включно з припаркованими'] },
      { metric: ['Tasso falso positivo', 'False positive rate', '误判率', '誤検知率', '오탐률', 'Fehlalarmquote', 'Taux de faux positifs', 'Tasa falsos positivos', 'Ложные срабатывания', 'Хибні спрацювання'], target: '< 0,5%', note: ['Monitoraggio report RUA', 'Tracked via RUA reports', '通过 RUA 报告监控', 'RUAレポートで監視', 'RUA 보고서로 추적', 'Über RUA-Berichte', 'Suivi par rapports RUA', 'Seguimiento vía RUA', 'Контроль по отчётам RUA', 'Контроль за звітами RUA'] },
      { metric: ['Verifica BEC/IBAN', 'BEC/IBAN verification', 'BEC/账号核验执行率', 'BEC/口座確認実施率', 'BEC/계좌 확인 이행률', 'BEC-/IBAN-Prüfung', 'Vérification BEC/IBAN', 'Verificación BEC/IBAN', 'Проверка BEC/реквизитов', 'Перевірка BEC/реквізитів'], target: '100%', note: ['Controllo doppio canale', 'Dual-channel check', '双渠道复核', '別経路ダブルチェック', '이중 채널 확인', 'Zwei-Kanal-Freigabe', 'Double canal obligatoire', 'Doble canal obligatorio', 'Двухканальное подтверждение', 'Двоканальне підтвердження'] },
    ],
    pitfalls: [
      ['Impostare `p=reject` senza prima controllare SMTP esterni di fatturazione o CRM, bloccando email ai clienti.', 'Jumping to `p=reject` without auditing billing/CRM senders, bouncing legitimate customer mail.', '未盘点账单/CRM 外部发信源就直接启用 `p=reject`，导致业务邮件被退信。', '請求書・CRMの外部送信を調べず `p=reject` にし正規メールを落とすこと。', '청구/CRM 발신자를 확인하지 않고 `p=reject`를 적용해 정상 메일이 차단됨.', 'Sofort auf `p=reject` schalten, ohne CRM-/Rechnungs-Versender zu prüfen.', 'Passer à `p=reject` sans auditer les envois CRM ou facturation.', 'Pasar a `p=reject` sin revisar envíos legítimos de CRM o facturación.', 'Включать `p=reject` без проверки биллинга и CRM-отправителей.', 'Вмикати `p=reject` без перевірки білінгу та CRM-відправників.'],
      ['Usare `+all` o `?all` in SPF oppure superare i 10 lookup DNS invalidando silenziosamente il record.', 'Leaving `+all`/`?all` in SPF or exceeding the 10-lookup limit, silently breaking validation.', 'SPF 使用宽松通配符或超过 10 次查询导致校验静默失效。', 'SPFで `+all` を使ったり10回上限を超えて検証が無効化されること。', 'SPF에 `+all`을 두거나 10회 조회 제한을 초과해 검증이 무효화됨.', 'Zu offenes `+all` oder > 10 DNS-Lookups im SPF-Eintrag.', 'Utiliser `+all` ou dépasser 10 lookups DNS dans le SPF.', 'Dejar `+all` o superar 10 consultas DNS en SPF.', 'Использование `+all` или превышение лимита 10 DNS-запросов в SPF.', 'Використання `+all` або перевищення ліміту 10 DNS-запитів у SPF.'],
      ['Trascurare domini simili (typosquatting) e regole di inoltro automatico create da attaccanti nelle caselle.', 'Ignoring lookalike domains and malicious inbox auto-forwarding rules created by attackers.', '忽视仿冒域名（typosquatting）以及攻击者在邮箱创建的自动转发规则。', '類似ドメインや侵害後の自動転送ルールの監視を怠ること。', '유사 도메인(타이포스쿼팅)과 공격자가 만든 자동 전달 규칙 점검 누락.', 'Ähnliche Domains und bösartige Weiterleitungsregeln in Postfächern übersehen.', 'Ignorer les domaines sosies et les règles de transfert automatique malveillantes.', 'Ignorar dominios similares y reglas de reenvío automático maliciosas.', 'Игнорировать похожие домены и вредоносные правила пересылки почты.', 'Ігнорувати схожі домени та шкідливі правила пересилання пошти.'],
    ],
    artifacts: [
      ['Inventario completo record SPF/DKIM/DMARC per dominio', 'Complete SPF/DKIM/DMARC record inventory per domain', '分域名 SPF/DKIM/DMARC 记录台账', 'ドメイン別SPF/DKIM/DMARC台帳', '도메인별 SPF/DKIM/DMARC 목록', 'SPF-/DKIM-/DMARC-Übersicht je Domain', 'Inventaire SPF/DKIM/DMARC par domaine', 'Inventario SPF/DKIM/DMARC por dominio', 'Реестр записей SPF/DKIM/DMARC по доменам', 'Реєстр записів SPF/DKIM/DMARC за доменами'],
      ['Riepilogo report RUA e lista mittenti SaaS autorizzati', 'RUA report digest & approved SaaS sender list', 'RUA 报告摘要与已授权 SaaS 发信源清单', 'RUA集計と承認済みSaaS送信元一覧', 'RUA 요약 및 승인된 SaaS 발신자 목록', 'RUA-Auswertung & freigegebene SaaS-Absender', 'Synthèse RUA & liste des émetteurs SaaS autorisés', 'Resumen RUA y lista de emisores SaaS autorizados', 'Сводка RUA и список разрешённых SaaS-отправителей', 'Зведення RUA та список дозволених SaaS-відправників'],
      ['Procedura interna anti-BEC per finanza e acquisti', 'Finance & procurement anti-BEC callback procedure', '财务与采购反 BEC 回拨核验流程', '経理・購買向けBEC折り返し確認手順', '재무·구매 부서 BEC 콜백 확인 절차', 'Anti-BEC-Prüfprozess für Finanzen & Einkauf', 'Procédure anti-BEC finance et achats', 'Procedimiento anti-BEC para finanzas y compras', 'Регламент анти-BEC для финансов и закупок', 'Регламент анти-BEC для фінансів і закупівель'],
    ],
    extraChecks: [
      ['Alert attivi sulla creazione di nuove regole di inoltro automatico esterno nelle caselle.', 'Alerts monitor creation of new external auto-forwarding rules in user mailboxes.', '已开启邮箱新增外部自动转发规则告警。', '外部向け自動転送ルールの新規作成を検知している。', '사서함의 외부 자동 전달 규칙 생성을 감시한다.', 'Warnungen für neue externe Weiterleitungsregeln sind aktiv.', 'Alertes actives sur les nouvelles règles de transfert externe.', 'Alertas activas sobre reglas nuevas de reenvío externo.', 'Включены оповещения о новых правилах внешней пересылки писем.', 'Увімкнено сповіщення про нові правила зовнішнього пересилання.'],
      ['Cifratura TLS in transito (MTA-STS / TLS-RPT) pianificata o attiva per i domini critici.', 'In-transit email TLS (MTA-STS / TLS-RPT) is active or planned for critical domains.', '核心域名已启用或规划邮件传输加密（MTA-STS / TLS-RPT）。', '主要ドメインでMTA-STS / TLS-RPTが導入または計画されている。', '핵심 도메인에 MTA-STS / TLS-RPT가 적용 또는 계획되어 있다.', 'MTA-STS / TLS-RPT für kritische Domains aktiv oder geplant.', 'MTA-STS / TLS-RPT actif ou planifié pour les domaines critiques.', 'MTA-STS / TLS-RPT activo o planificado en dominios críticos.', 'Для критичных доменов настроен или запланирован MTA-STS / TLS-RPT.', 'Для критичних доменів налаштовано або заплановано MTA-STS / TLS-RPT.'],
    ],
  },

  /* 41. SOC-09 — Endpoint, EDR & Privileged Access */
  41: {
    overview: [
      'Un singolo laptop non gestito o un account amministratore sempre attivo bastano a compromettere l’intera rete. Unire visibilità EDR su tutti gli endpoint e accesso privilegiato temporaneo (Just-in-Time / PAM) riduce drasticamente la capacità di movimento laterale.',
      'A single unmanaged laptop or always-on admin account can compromise the whole network. Combining full EDR coverage with just-in-time privileged access (PAM) sharply limits lateral movement.',
      '一台未纳管笔记本或长期有效的管理员账号就足以导致全网失陷。将 EDR 全覆盖与按需临时特权访问（JIT/PAM）结合，可大幅压缩横向移动空间。',
      '未管理端末1台や常時有効な管理者権限だけで全体が侵害されます。EDRの徹底と一時的な特権付与（JIT/PAM）の併用で横展開を大幅に抑止できます。',
      '관리되지 않는 노트북 1대나 상시 관리자 계정만으로 전체 네트워크가 침해될 수 있습니다. EDR 전체 적용과 임시 특권 접근(JIT/PAM)이 횡적 이동을 크게 줄입니다.',
      'Ein einziges unverwaltetes Notebook oder ein dauerhaftes Admin-Konto genügt für einen Vollzugriff. EDR-Vollabdeckung plus zeitlich begrenzter Admin-Zugriff (JIT/PAM) bremst laterale Bewegung.',
      'Un seul poste non géré ou un compte admin permanent suffit à compromettre le réseau. Associer EDR complet et accès privilégié temporaire (JIT/PAM) freine fortement la propagation.',
      'Un solo portátil sin gestionar o una cuenta admin permanente basta para comprometer la red. Combinar EDR completo y privilegios temporales (JIT/PAM) frena el movimiento lateral.',
      'Одного неуправляемого ноутбука или постоянного админ-доступа достаточно для компрометации сети. Связка полного EDR и временных привилегий (JIT/PAM) резко ограничивает продвижение злоумышленника.',
      'Одного некерованого ноутбука чи постійного адмін-доступу достатньо для компрометації мережі. Поєднання повного EDR і тимчасових привілеїв (JIT/PAM) різко обмежує пересування зловмисника.',
    ],
    phases: [
      {
        horizon: ['SUBITO', 'IMMEDIATE', '立即', '即時', '즉시', 'SOFORT', 'IMMÉDIAT', 'INMEDIATO', 'СРАЗУ', 'НЕГАЙНО'],
        title: ['Copertura EDR e rimozione admin locali', 'EDR coverage & local admin removal', 'EDR 全覆盖与移除本地管理员', 'EDR徹底とローカル管理者削除', 'EDR 확대 및 로컬 관리자 제거', 'EDR-Rollout & lokale Admins entfernen', 'Déploiement EDR & retrait admins locaux', 'Despliegue EDR y retiro de admins locales', 'Внедрение EDR и отзыв локальных админов', 'Впровадження EDR і відкликання локальних адмінів'],
        steps: [
          ['Verifica che ogni laptop, server e VM abbia agente EDR attivo, aggiornato e con tamper protection abilitata.', 'Ensure every laptop, server, and VM runs an active, updated EDR agent with tamper protection enabled.', '确保所有笔记本、服务器和虚拟机安装最新 EDR 代理并开启防篡改保护。', '全PC・サーバ・VMでEDRが最新かつ改ざん防止有効であることを確認する。', '모든 노트북, 서버, VM에 최신 EDR과 변조 방지를 활성화합니다.', 'Auf allen Laptops, Servern und VMs aktiven EDR-Agenten mit Manipulationsschutz sicherstellen.', 'Vérifier EDR actif, à jour et protégé contre la désactivation sur chaque poste, serveur et VM.', 'Asegurar agente EDR activo, actualizado y con protección antimanipulación en cada equipo.', 'Проверить наличие активного и защищённого от отключения EDR на всех хостах и ВМ.', 'Перевірити активний та захищений від вимкнення EDR на всіх хостах і ВМ.'],
          ['Rimuovi privilegi di amministratore locale dagli utenti standard e attiva cifratura disco (BitLocker/FileVault).', 'Remove local administrator rights from standard users and enforce full-disk encryption (BitLocker/FileVault).', '收回普通用户的本地管理员权限，并强制启用全盘加密（BitLocker/FileVault）。', '一般ユーザーからローカル管理者権限を外し、ディスク暗号化（BitLocker/FileVault）を強制する。', '일반 사용자의 로컬 관리자 권한을 제거하고 디스크 암호화를 적용합니다.', 'Lokale Admin-Rechte entfernen und Festplattenverschlüsselung (BitLocker/FileVault) erzwingen.', 'Retirer les droits admin locaux et activer le chiffrement disque (BitLocker/FileVault).', 'Retirar privilegios de admin local y exigir cifrado de disco (BitLocker/FileVault).', 'Отозвать права локальных админов и включить шифрование дисков.', 'Відкликати права локальних адмінів та ввімкнути шифрування дисків.'],
        ],
      },
      {
        horizon: ['30–60 GIORNI', '30–60 DAYS', '30–60天', '30〜60日', '30~60일', '30–60 TAGE', '30–60 JOURS', '30–60 DÍAS', '30–60 ДНЕЙ', '30–60 ДНІВ'],
        title: ['Separazione tier e PAM Just-in-Time', 'Tier separation & Just-in-Time PAM', '分层管理与按需特权访问', '階層分離とJIT特権管理', '계층 분리 및 JIT 특권 관리', 'Tier-Trennung & Just-in-Time-PAM', 'Séparation des niveaux & PAM Just-in-Time', 'Separación de niveles y PAM Just-in-Time', 'Разделение уровней и PAM Just-in-Time', 'Розділення рівнів і PAM Just-in-Time'],
        steps: [
          ['Impedisci l’uso di account Domain Admin / Cloud Owner per navigazione web, email o lavoro quotidiano.', 'Ban Domain Admin / Cloud Owner accounts from web browsing, email, or everyday workstation tasks.', '禁止域管理员/云超级管理员账号用于网页浏览、收发邮件或日常办公。', 'ドメイン管理者やクラウドOwnerアカウントの通常業務・メール・Web利用を禁止する。', '도메인/클라우드 최고 관리자 계정의 웹·메일·일상 업무 사용을 금지합니다.', 'Domain-Admin-/Cloud-Owner-Konten von E-Mail, Web und Alltagsarbeit trennen.', 'Interdire les comptes Domain Admin / Cloud Owner pour la navigation, la messagerie et l’usage quotidien.', 'Prohibir usar cuentas Domain Admin / Cloud Owner en navegación, correo o tareas diarias.', 'Запретить использование Domain Admin / Cloud Owner для почты, браузера и повседневных задач.', 'Заборонити використання Domain Admin / Cloud Owner для пошти, браузера й щоденної роботи.'],
          ['Adotta elevazione temporanea con approvazione e registrazione sessione (bastion/PAM) per interventi sensibili.', 'Use time-bound elevation with approval and session logging (bastion/PAM) for sensitive operations.', '对敏感操作启用带审批和会话录像的临时提权（堡垒机/PAM）。', '重要作業には承認・操作記録付きの期限付き昇格（踏み台/PAM）を使用する。', '민감 작업에는 승인과 세션 기록이 남는 시간제 권한 상승(PAM)을 사용합니다.', 'Zeitlich begrenzte Rechteerhöhung mit Freigabe und Sitzungsprotokoll (PAM/Bastion) nutzen.', 'Appliquer élévation temporaire avec validation et journalisation (bastion/PAM).', 'Usar elevación temporal con aprobación y grabación de sesión (bastion/PAM).', 'Внедрить временное повышение прав с согласованием и записью сессий (PAM/бастион).', 'Впровадити тимчасове підвищення прав із погодженням і записом сесій (PAM/бастіон).'],
        ],
      },
      {
        horizon: ['CONTINUO', 'ONGOING', '持续', '継続', '상시', 'LAUFEND', 'CONTINU', 'CONTINUO', 'ПОСТОЯННО', 'ПОСТІЙНО'],
        title: ['Controllo accessi e risposta automatica', 'Access recertification & auto-containment', '权限复审与自动隔离', '権限棚卸しと自動隔離', '권한 재검토 및 자동 격리', 'Zugriffs-Review & Auto-Isolation', 'Revue des accès & isolation auto', 'Revisión de accesos y aislamiento auto', 'Пересмотр прав и автоизоляция', 'Перегляд прав і автоізоляція'],
        steps: [
          ['Rivedi trimestralmente account privilegiati, chiavi SSH e token permanenti rimuovendo subito ex dipendenti e consulenti.', 'Quarterly review of privileged accounts, SSH keys, and long-lived tokens; offboard departed staff immediately.', '每季度复审特权账号、SSH 密钥和长期令牌，离职/外包退出立即禁用。', '特権ID・SSH鍵・長期トークンを四半期ごとに棚卸しし、退職者を即時無効化する。', '분기마다 특권 계정, SSH 키, 장기 토큰을 점검하고 퇴사자 계정을 즉시 차단합니다.', 'Vierteljährliches Review privilegierter Konten, SSH-Keys und Tokens; sofortiges Offboarding.', 'Réexaminer chaque trimestre comptes privilégiés, clés SSH et jetons ; désactiver tout départ immédiatement.', 'Revisar trimestralmente cuentas privilegiadas, claves SSH y tokens; revocar bajas de inmediato.', 'Ежеквартальный пересмотр привилегированных аккаунтов, SSH-ключей и токенов.', 'Щоквартальний перегляд привілейованих акаунтів, SSH-ключів і токенів.'],
        ],
      },
    ],
    kpis: [
      { metric: ['Copertura EDR attiva', 'Active EDR coverage', 'EDR 活跃覆盖率', 'EDR有効適用率', 'EDR 활성 적용률', 'Aktive EDR-Abdeckung', 'Couverture EDR active', 'Cobertura EDR activa', 'Покрытие активным EDR', 'Покриття активним EDR'], target: '≥ 99%', note: ['Con tamper protection', 'With tamper protection', '含防篡改', '改ざん防止含む', '변조 방지 포함', 'Mit Manipulationsschutz', 'Avec anti-sabotage', 'Con antimanipulación', 'С защитой от отключения', 'Із захистом від вимкнення'] },
      { metric: ['Admin permanenti', 'Standing admin accounts', '常驻超级管理员', '常時特権アカウント', '상시 관리자 계정', 'Dauerhafte Admin-Konten', 'Comptes admin permanents', 'Cuentas admin fijas', 'Постоянные админ-аккаунты', 'Постійні адмін-акаунти'], target: 'Minimo', note: ['Preferire JIT/PAM', 'Prefer JIT/PAM', '优先 JIT/PAM', 'JIT/PAM優先', 'JIT/PAM 우선', 'JIT/PAM bevorzugen', 'Privilégier JIT/PAM', 'Priorizar JIT/PAM', 'Предпочитать JIT/PAM', 'Перевага JIT/PAM'] },
      { metric: ['Disabilitazione uscite', 'Offboarding speed', '离职禁用耗时', '退職者無効化時間', '퇴사자 차단 시간', 'Offboarding-Tempo', 'Délai révocation départ', 'Tiempo revocación bajas', 'Время отзыва при увольнении', 'Час відкликання при звільненні'], target: '≤ 1 h', note: ['Account, VPN e token', 'Accounts, VPN & tokens', '账号/VPN/令牌', 'ID・VPN・トークン', '계정·VPN·토큰', 'Konten, VPN & Tokens', 'Comptes, VPN & jetons', 'Cuentas, VPN y tokens', 'Учётки, VPN и токены', 'Акаунти, VPN і токени'] },
    ],
    pitfalls: [
      ['Lasciare USB, stampanti o dispositivi legacy privi di segmentazione e senza controlli di accesso alla rete.', 'Leaving unmanaged laptops, legacy hosts, or OT devices flat on the same network as servers.', '让未纳管设备或老旧主机与核心服务器处于同一扁平网段。', '未管理端末やレガシー機器をサーバと同じフラットNWに置くこと。', '미관리 단말이나 레거시 장비를 서버와 동일 평면 망에 방치.', 'Unverwaltete Geräte im selben flachen Netzwerk wie Server belassen.', 'Laisser des appareils non gérés sur le même réseau plat que les serveurs.', 'Dejar equipos sin gestionar en la misma red plana que los servidores.', 'Оставлять неуправляемые устройства в одной плоской сети с серверами.', 'Залишати некеровані пристрої в одній плоскій мережі із серверами.'],
      ['Condividere un unico account `root` o `Administrator` tra più tecnici rendendo impossibile la tracciabilità.', 'Sharing a single `root` or `Administrator` account across multiple engineers, breaking accountability.', '多人共用同一个 `root`/`Administrator` 账号，无法审计溯源。', '複数名で `root`/`Administrator` を共有し監査証跡が追えなくなること。', '여러 담당자가 단일 `root`/`Administrator` 계정을 공유해 추적 불가.', 'Gemeinsam genutzte `root`- oder `Administrator`-Konten ohne Zurechenbarkeit.', 'Partager un compte `root` ou `Administrator` entre plusieurs techniciens.', 'Compartir una sola cuenta `root` o `Administrator` entre varios técnicos.', 'Общий аккаунт `root` или `Administrator` без персональной ответственности.', 'Спільний акаунт `root` або `Administrator` без персональної відповідальності.'],
      ['Configurare l’EDR solo in modalità osservazione (audit) dimenticando di passare a blocco attivo sui malware noti.', 'Leaving EDR permanently in detect-only mode instead of enabling active blocking on confirmed threats.', 'EDR 长期停留在仅检测模式，未开启阻断隔离。', 'EDRを検知のみ（監査モード）のまま放置し自動遮断を有効化しないこと。', 'EDR을 탐지 전용 모드로만 방치하고 차단 기능을 켜지 않음.', 'EDR dauerhaft im Audit-/Erkennungsmodus belassen.', 'Laisser l’EDR en mode audit sans blocage actif.', 'Dejar el EDR solo en detección sin bloqueo activo.', 'Оставлять EDR только в режиме мониторинга без блокировки.', 'Залишати EDR лише в режимі моніторингу без блокування.'],
    ],
    artifacts: [
      ['Report copertura EDR e cifratura dischi aggiornato', 'Updated EDR coverage & disk-encryption report', '最新 EDR 覆盖率与磁盘加密报告', '最新のEDR適用・暗号化レポート', '최신 EDR 적용 및 디스크 암호화 보고서', 'Aktueller EDR- & Verschlüsselungsbericht', 'Rapport EDR et chiffrement disque à jour', 'Informe actualizado EDR y cifrado de disco', 'Актуальный отчёт по EDR и шифрованию дисков', 'Актуальний звіт щодо EDR і шифрування дисків'],
      ['Elenco account privilegiati con approvazione e revisione trimestrale', 'Privileged account register with quarterly sign-off', '特权账号台账与季度复核记录', '特権アカウント台帳・四半期承認記録', '특권 계정 대장 및 분기 승인 기록', 'Privilegierten-Register mit Quartalsfreigabe', 'Registre des comptes privilégiés avec revue trimestrielle', 'Registro de cuentas privilegiadas con firma trimestral', 'Реестр привилегированных учётных записей с квартальным пересмотром', 'Реєстр привілейованих акаунтів із щоквартальним переглядом'],
      ['Log sessioni bastion/PAM per accessi critici', 'Bastion/PAM session logs for critical access', '关键访问堡垒机/PAM 会话日志', '重要アクセスのPAM/踏み台セッションログ', '핵심 접근의 PAM/배스천 세션 로그', 'Bastion-/PAM-Sitzungsprotokolle für kritische Zugriffe', 'Journaux de sessions bastion/PAM critiques', 'Logs de sesión bastion/PAM para accesos críticos', 'Логи сессий бастиона/PAM для критичных доступов', 'Логи сесій бастіону/PAM для критичних доступів'],
    ],
    extraChecks: [
      ['Cifratura disco attiva su almeno il 98% dei portatili aziendali con recovery key centralizzata.', 'Disk encryption is enabled on ≥ 98% of corporate laptops with escrowed recovery keys.', '≥98% 企业笔记本启用磁盘加密并集中托管恢复密钥。', '社内PCの98%以上でディスク暗号化と復旧鍵の集中保管が完了している。', '사내 노트북 98% 이상에 디스크 암호화와 복구 키 중앙 보관이 적용된다.', 'Festplattenverschlüsselung auf ≥ 98 % der Laptops inkl. zentralem Recovery-Key.', 'Chiffrement disque actif sur ≥ 98 % des portables avec clé centralisée.', 'Cifrado de disco activo en ≥ 98 % de portátiles con clave centralizada.', 'Шифрование дисков включено на ≥ 98 % ноутбуков с централизованным ключом.', 'Шифрування дисків увімкнено на ≥ 98 % ноутбуків із централізованим ключем.'],
      ['Applicazioni critiche di amministrazione protette da Allow-list IP o VPN dedicata + MFA hardware.', 'Critical admin consoles are restricted to dedicated VPN/IP allow-lists plus hardware MFA.', '核心管理后台限制仅允许专用 VPN/IP 白名单并配合硬件 MFA。', '重要管理コンソールは専用VPN/IP制限＋ハードウェアMFAで保護されている。', '핵심 관리 콘솔이 전용 VPN/IP 허용 목록과 하드웨어 MFA로 보호된다.', 'Kritische Admin-Konsolen nur per VPN/IP-Allowlist und Hardware-MFA erreichbar.', 'Consoles admin critiques restreintes par VPN/IP autorisée + MFA matérielle.', 'Consolas admin críticas restringidas por VPN/IP y MFA física.', 'Критичные админ-консоли доступны лишь через VPN/allowlist и аппаратную MFA.', 'Критичні адмін-консолі доступні лише через VPN/allowlist і апаратну MFA.'],
    ],
  },
};
