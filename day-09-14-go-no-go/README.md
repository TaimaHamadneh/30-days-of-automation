# Days 9–14 · Tender Autopsy + Go / No-Go (n8n + Gemini)

Closes **Week 2 (n8n + AI)** of my 30 Days of Automation.

- **Day 9 – Tender Autopsy:** upload a tender PDF and get a compliance checklist, key dates and disqualification risks.
- **Week 2 upgrade – Go / No-Go:** the same workflow now checks every requirement against our own company data, then answers the question every BD team asks: **"Should we bid or not?"**

## How it works

```
Form (PDF) → size check ─┬────────────────────────────────────────────┐
                         └→ Read Profile → Past Projects → Certifications → Team → Build knowledge ─┤
                                                                         Merge (PDF + knowledge) ←──┘
→ Gemini: analyze PDF + match each item with company data → Parse → Days left → Score & decide
→ Urgency switch → Google Sheets (summary + checklist) · Telegram · Result page
```

1. Gemini reads the tender and builds the checklist, the same as on Day 9.
2. For each item it also adds `status` (met / partial / not_met / unknown), `evidence`, `gap` and `action`.
   It may only use our company data, which lives in 4 tabs of the same Google Sheet.
3. **Score & decide** is plain code, not AI:

| Rule | Decision |
|---|---|
| A mandatory item is `not_met`, the deadline has passed, or fit < 50% | 🔴 NO-GO |
| Fit 50–79%, or any gap / unknown | 🟡 GO WITH CONDITIONS |
| Fit ≥ 80% and no gaps | 🟢 GO |

`fit = (met + 0.5 × partial) / total × 100`. If fewer than 3 days are left, it adds a warning.

**Why the AI does not decide:** the same tender should always get the same answer,
and a manager should be able to see exactly why it was a No-Go.

## Files

| File | What |
|---|---|
| `Tender_GoNoGo_Advisor.json` | The n8n workflow |
| `code/` | Code-node scripts and the Gemini prompt, kept readable |
| `test_harness.js` + `fake_ai_output.json` | Tests the decision rules without n8n: `node test_harness.js` |
| `samples/*.pdf` | Two fictional tenders: one should pass with conditions, one should fail |
| `kb/` | Private company data (gitignored – never pushed) |

## What I learned

- AI is great at reading and matching. Code is better at deciding.
- Mark missing company data as `TBC`, so the AI says "unknown" instead of guessing.
- A Merge node is a clean way to send a file and extra context into the same AI call.
