# BoloHak — 3-Minute Hackathon Demo Script

## 0:00 – 0:30 | The Hook & Problem
- **Say**: "Filing an RTI in India is a citizen's superpower, but most people don't know *which* department to write to or *how* to phrase legal questions without getting rejected. Typing on a phone in regional languages makes it even harder."
- **Show**: Open `http://localhost:8080` (running with zero `.env` / zero API keys). Point out the clean mobile-first UI, the three large language buttons (**English / हिन्दी / മലയാളം**), and the status badge: `"AI drafting: key not set, using template mode"`.

## 0:30 – 1:45 | Live Voice-First / Demo Mode Walkthrough
- **Say**: "Let's run BoloHak in Malayalam (or Hindi) — and to make sure our demo works reliably even in a noisy hall, we built a **Demo Mode** that drives the exact same state machine."
- **Action**: Select `Demo: മലയാളം` in the top-right dropdown and click **Demo Mode**.
- **Narrate as steps progress**:
  1. **Step 1 (Problem)**: Citizen describes potholes and asks how much money was spent and who the contractor is.
  2. **Step 2 (Department)**: BoloHak automatically matches `പൊതുമരാമത്ത് വകുപ്പ് (PWD) / മുനിസിപ്പാലിറ്റി` from `authorities.json` and asks for confirmation.
  3. **Step 3–5 (Period, Name, Address)**: Quick voice-driven collection (with "Skip" option for period).
  4. **Step 6 (Confirm)**: Reads back summary; supports voice commands like `"confirm"`, `"change name"`, `"change address"` in English, Hindi, and Malayalam.

## 1:45 – 2:30 | The Output: Legal English + Local Summary
- **Show Step 7**:
  - Point out the **Plain-Language Summary** in Malayalam so the citizen knows exactly what they are signing.
  - Scroll to the **Formal RTI Application (English)** under Section 6(1) of the RTI Act, 2005 — numbered, neutral, answerable questions (funds sanctioned, contractor details, inspection reports), fee note, citizen declaration, and signature block.
  - Point out **"What happens next"** (fee payment, 30-day response, First Appeal) and the state-variation disclaimer.
- **Action**: Click **Save as PDF** to show the clean A4 print preview (no buttons, no clutter).

## 2:30 – 3:00 | Architecture & Resilience Close
- **Say**: "BoloHak runs with `docker compose up` with zero secrets, zero database, and zero PII stored on the server. If an optional `LLM_API_KEY` is added, it upgrades question drafting automatically and falls back to our rule-based template engine on any failure. In production, we can swap Web Speech API for Bhashini or Sarvam Indic speech APIs and expand to consumer complaints and FIR drafts. Thank you!"
