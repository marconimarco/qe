# Definition of Done — Aggiunte 8–11 & Wizard 4 step

Checklist di accettazione runtime, link esterni e CI per la pagina **CINECA Quantum — Cosa vuoi calcolare?** (`src/components/SendToDamaInterface.tsx`, `src/lib/cinecaWizardConfig.ts`, `src/lib/cinecaQuantumGenerator.ts`).

## 1. Stato statico e integrità generatore

- [x] TypeScript compila senza errori (`npm run lint` / `tsc --noEmit`) e build di produzione (`npm run build`) verde.
- [x] Nessuna modifica a `src/lib/cinecaQuantumGenerator.ts` (i 94 scenari e i generatori `generateSolBundle` / `generateNoxBundle` restano invariati).
- [x] Verifiche statiche W01–W20 e coperture runtime **W14**, **W15** e **W16** mantenute operative.

## 2. Wizard 4 step + guida integrata + modalità condizionali + cleanup

### Architettura Wizard a 4 step (`SendToDamaInterface.tsx`)
- **Step 1 (`data-testid="wizard-step1"`):** 7 card di categoria (`data-testid="category-card-{slug}"`) con micro-descrizione e navigazione da tastiera.
- **Step 2 (`data-testid="wizard-step2"`):** legenda `#machine-legend` sempre visibile sopra l'elenco con spiegazione esplicita di `🟦 CLASSICO`, `⚛️ QUANTISTICO (SOL)`, `⚛️ QUANTISTICO (NOX)` e `🧪 SIMULABILE HPC — Emulazione su CPU di Leonardo, senza QPU. Non è una terza macchina: è la modalità di test/debug dello stesso codice.` Badge `🧪 SIMULABILE HPC` mostrato solo sugli scenari con `'emulator'` in `SCENARIO_MODES`.
- **Step 3 (`data-testid="wizard-step3"`):**
  - Selettore condizionale `#execution-mode-selector` guidato da `SCENARIO_MODES` (`classical`, solo-QPU es. `chem-vqe-iqm` / `sec-colorazione-grafi` / `ene-ricarica-mis`, solo-HPC es. `san-scrna` / `fin-var-cvar` / `chem-magneti`, bimodali con radio `#execution-mode-qpu` e `#execution-mode-emulator`).
  - **Guida integrata (Opzioni A–F):** 3 preset (`preset-debug-veloce`, `preset-test-realistico`, `preset-produzione`), validazione live non distruttiva con blocco `"Avanti"` e suggerimento contestuale, stima euristica indicativa (`#impact-estimate-box`), popover `?` (`param-help-{name}`) con significato/intervallo/esempio/`Prima:`/`Dopo:`, sezione collassabile `"Come scegliere i valori"` (`guide-collapsible`) e pannello `"Spiega questo scenario"` (`explain-scenario-btn`).
- **Step 4 (`data-testid="wizard-step4"`):** riepilogo (`#wizard-summary-box`), generazione on-demand tramite `#generate-code-btn` e banner esplicito `#generated-machine-banner` (`CODICE PER QPU SOL` | `CODICE PER QPU NOX` | `CODICE PER EMULATORE HPC (Leonardo)` | `CODICE METODO CLASSICO`).

### Cleanup & Persistenza silenziosa
- Rimossi completamente i toggle globali in cima alla pagina (`#toggle-quantum-only`, `#toggle-hpc-simulable`), il banner `"Hai una sessione precedente salvata. Vuoi riprenderla?"` (`Riprendi` / `Inizia da zero`) e il pulsante `"Cancella sessione salvata"`.
- Salvataggio e ripristino automatico silenzioso su `localStorage` sotto chiave `cineca-wizard-state`.

## 3. Copertura E2E (`e2e/send-to-dama.spec.ts`)

1. Percorso completo Step 1→4 su scenario bimodale (`Hedging Multilivello`) con commutazione QPU reale SOL ↔ Emulatore HPC.
2. Scenario solo-QPU (`chem-vqe-iqm`): assenza badge `🧪 SIMULABILE HPC`, testo fisso in `#execution-mode-selector` e banner `CODICE PER QPU NOX`.
3. Scenario solo-HPC (`san-scrna`): testo fisso `"Emulazione su CPU di Leonardo (nessuna QPU)"` senza radio e banner `CODICE PER EMULATORE HPC (Leonardo)`.
4. Scenario solo-classico (`fin-black-scholes`): nessuna scelta QPU/HPC e banner `CODICE METODO CLASSICO`.
5. Visibilità e completezza della legenda `#machine-legend` nello Step 2.
6. Popover `?` sui parametri numerici (significato, intervallo, esempio, `Prima:` / `Dopo:`).
7. Preset `"Debug veloce"` applicato sui campi e visibile nel riepilogo Step 4.
8. Validazione live fuori intervallo con suggerimento contestuale e disabilitazione di `#wizard-next-btn`.
9. Pannello `"Spiega questo scenario"` e sezione collassabile `"Come scegliere i valori"`.
10. Verifica assenza totale delle stringhe di ripristino/cancellazione sessione e dei toggle globali rimossi.
11. W16: modal `#access-info-modal` su card quantistica e scroll a `#cineca-access-opportunities`.
12. W01/W06: diagnostica errori `#error-diagnostics-section` con pattern SOL e copia diagnosi.

## 4. Copertura link esterni (W14 / W15 — CI `link-check`)
Workflow: `.github/workflows/link-check.yml` (`lycheeverse/lychee-action@v2` su `src/components/SendToDamaInterface.tsx` e `src/lib/cinecaWizardConfig.ts`).

URL monitorati:
- `https://pulser.readthedocs.io/`
- `https://docs.quantum.ibm.com/`
- `https://www.hpc.cineca.it/`
- `https://www.cineca.it/`
- `https://www.supercomputing-icsc.it/`

## 5. Comandi di verifica

```bash
# Type-check TypeScript e build
npm run lint
npm run build

# Esecuzione test E2E (avvia/riusa il server su http://localhost:3000)
npm run test:e2e
```
