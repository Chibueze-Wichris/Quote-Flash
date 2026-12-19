# QuoteFlash eval set — starter

The game at [`/loop`](https://quote-flash.vercel.app/loop) teaches why this
folder exists (stations L10–L17). This is the working file it describes:
a small **golden set** with hand-typed answers, split into `dev` and
`holdout`.

## Files

- `golden-set.json` — raw shipper emails + the correct `RfqDraft` field
  values, typed by hand from each email. The model never writes the key.

## Field contract

Expected values follow `src/lib/contracts/rfq.ts`:

- **Blocking fields** (a miss here blocks pricing): `origin`, `destination`,
  `equipment`, `pickup_date`.
- **Advisory fields**: `weight_lbs`, `pallets`, `special_requirements`.
- `null` means *the email genuinely does not contain it* — the extractor
  should leave it null (or fill it only from history at ≥ 0.85 confidence
  **with a citation**, never from thin air).

## How to score (the rules the game drills)

1. **Exact match, per field, per case.** A date is right only if it matches
   the key's date. Report **`n of m` plus the miss list** — RFQ, field, key
   value, model value. A bare percentage is a verdict with the evidence
   removed (L12).
2. **Beat the baseline first.** Run `extractRfqFields()` from
   `src/lib/extract/heuristic.ts` on the same set and record its score
   before you touch a prompt (L11).
3. **One change at a time.** Re-score the whole set after each change and
   log provider, model id, and prompt version next to the number (L16, L17).
4. **Holdout is sacred.** Entries with `"split": "holdout"` are never used
   while tuning. If dev is 100 % and holdout is 60 %, the honest score is
   60 % — that gap is the diagnosis (L15).
5. **Check calibration.** Of the fields the extractor calls ≥ 0.85, how many
   are actually right? The fill gate is only as honest as this number (L13).

## Adding cases

Take real RFQs, keep emails verbatim (messy punctuation and all), type the
expected values by hand, assign `"split": "dev"` until the set has earned a
few holdout entries. Twenty good cases beat two hundred scraped ones.
