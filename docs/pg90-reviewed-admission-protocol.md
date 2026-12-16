# PG90: protocol for releasing a passage from REVIEW_ONLY

Status at creation: **no approved PG90 passages**. No data import, citation release or production switch is authorized by this document.

## Separate page identities

Maintain distinct fields for:
1. The actual SHA-256 of the **local PDF** (not a claim about an Internet Archive PDF).
2. The Internet Archive **item identifier** and its actual DjVu `scanPage`.
3. The local PDF's zero/one-based physical page index and a documented match to the archive scan.
4. The **printed PG column(s)** read from the original scanned page.
5. Author, work, section, exact excerpt and surrounding argument.

Never infer PG columns from a single arithmetic formula. PDF pages around 477–489 require specific review for repeated/misordered material; nearby image similarity is not enough for textual identity.

## Independent reference transcription

- Reviewer A reads the Greek passage directly from the scanned page, without seeing the OCR candidate.
- Reviewer B independently transcribes the same bounded passage without seeing reviewer A's text or the OCR.
- Resolve disagreements explicitly from an enlarged, contextual scan. Record disputed diacritics, punctuation, ligatures and textual lacunae.
- Compare resulting canonical reference with the **exact** OCR candidate. Store the exact UTF-8 source bytes and SHA-256 used by the runtime; Unicode normalization must not be silent.
- Do not mark AI-generated guesses, partial cropped words, OCR model agreement or a single visual pass as double verification.

## Bibliographic and rights review

- Verify attribution to the author, exact work and section using independently checkable catalog evidence.
- Identify if a passage is the author's teaching, quotation, refutation, interlocutor response or editorial note.
- Confirm that rights permit the intended commercial reuse of the *specific scan / transcription*, and log the basis and reviewer.
- A reviewer must explicitly approve public quotation, not just staging/indexing.

## Release mechanism

The code-reviewed, immutable `APPROVED_PG90_PASSAGES` ledger in `src/lib/patristics/pg90-reviewed-admission.mjs` is currently empty. Each future entry must bind the archive identifier, archive scan page, exact OCR passage SHA-256, reviewed author and work, independently verified local PDF and printed PG columns, and passage-level evidence. Do not generate approval entries automatically from source CSVs.

`authorizeReviewedPg90Passage()` checks an exact match against that ledger and calls `evaluatePg90Citation()`. No entry means DENY. Caller-supplied `approved`, `rightsCleared` or `quotationPermission` fields cannot grant access.

After a passage is admitted, run:
- `node --test tests/pg90-citation-gate.test.mjs tests/pg90-live-context-wiring.test.mjs tests/pg90-reviewed-admission.test.mjs`
- GitHub Actions: **PG90 Citation Gate CI**
- Full project TypeScript, lint, build, and isolated migration CI
- End-to-end question tests with original scan links and verified references

Keep the draft PR separate from `main` until all required checks and a real reviewed evidence record exist. PG91 and other volumes are separate sources, not evidence that PG90 is correct.
