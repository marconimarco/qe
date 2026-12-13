# Definition of Done — Aggiunte 8–11

Checklist di accettazione runtime, link esterni e CI per la pagina **CINECA Quantum — Cosa vuoi calcolare?** (`src/components/SendToDamaInterface.tsx`, `src/lib/cinecaQuantumGenerator.ts`).

## 1. Stato statico e type-checking

- [x] TypeScript compila senza errori (`npm run lint` / `tsc --noEmit`).
- [x] Nessuna modifica al codice applicativo esistente (`SendToDamaInterface.tsx`, `cinecaQuantumGenerator.ts`).
- [x] Verifiche statiche W01–W20 completate; restavano aperte le 3 verifiche runtime/rete **W14**, **W15** e **W16**.

## 2. Chiusura runtime W14, W15, W16 e coperture E2E

### Copertura E2E locale (`e2e/send-to-dama.spec.ts`)
- **W07 (Toggle HPC simulabile):** `#toggle-hpc-simulable` mostra/nasconde il badge `🧪 SIMULABILE SU HPC` sulle card `SOL`/`NOX` e non lo mostra mai sulle card `classical`.
- **W16 (Modal accesso QPU):** `#access-info-modal` si apre cliccando `"Come ottenere l'accesso?"`, espone i riferimenti `ISCRA-C` e `accordo commerciale`, scorre verso `#cineca-access-opportunities` tramite `#access-modal-goto-footer-btn` e chiude la finestra.
- **W01 / W06 (Smoke diagnostica errori):** `#error-diagnostics-section` analizza un errore Pulser (`validate_sequence failed`) tramite `#analyze-error-btn`, mostra `#diagnostics-result-box` con categoria `SOL`, `#copy-diagnosis-btn`, link a `pulser.readthedocs.io` e nessun link Qiskit.
- **W08 (Modalità esecuzione):** nello Step 2 `#execution-mode-qpu` è attivo di default (`aria-checked="true"`), selezionando `#execution-mode-emulator` lo Step 3 mostra `CODICE PER EMULATORE HPC (Leonardo)` in `#generated-machine-banner`, e tornando indietro è possibile ripristinare `QPU reale (CINECA)`.

### Copertura link esterni (W14 / W15 — CI `link-check`)
Workflow: `.github/workflows/link-check.yml` (`lycheeverse/lychee-action@v2` su `src/components/SendToDamaInterface.tsx` a ogni push su `main`, `pull_request` e cron settimanale lunedì `06:00 UTC`).

URL monitorati in `src/components/SendToDamaInterface.tsx`:
- `https://pulser.readthedocs.io/` (W15 — documentazione Pulser)
- `https://docs.quantum.ibm.com/` (W15 — documentazione Qiskit)
- `https://www.hpc.cineca.it/` (W14 — bandi ISCRA-C e documentazione Quantum Computing CINECA)
- `https://www.cineca.it/` (W14 — accesso commerciale per aziende)
- `https://www.supercomputing-icsc.it/` (W14 — Centro Nazionale ICSC)

*(Nota: nell'implementazione reale, `#cineca-access-opportunities` espone 4 link su 3 domini distinti — `hpc.cineca.it`, `cineca.it`, `supercomputing-icsc.it` — più i 2 link di documentazione nella diagnostica/tooltip.)*

## 3. Comandi di verifica

```bash
# Type-check TypeScript
npm run lint

# Installazione browser Chromium (una tantum in ambiente nuovo)
npx playwright install chromium

# Esecuzione test E2E (avvia/riusa il server su http://localhost:3000)
npm run test:e2e

# Modalità interattiva Playwright UI (locale)
npm run test:e2e:ui
```
