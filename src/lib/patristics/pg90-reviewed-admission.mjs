import { createHash } from 'node:crypto';
import { evaluatePg90Citation } from './pg90-citation-gate.mjs';

/**
 * Immutable, code-reviewed ledger of approved PG90 passages.
 *
 * No entries are approved yet. Do not add rows from automatic OCR, user-provided
 * flags, or PDF-page formulas. Each row must be reviewed against the scanned
 * original with a second independent transcription and rights clearance.
 *
 * IMPORTANT: archive.org scanPage and our locally numbered PDF page are NOT
 * interchangeable. A future approval must bind both identifiers explicitly.
 */
const APPROVED_PG90_PASSAGES = Object.freeze([]);

export function pg90TextSha256(text) {
  if (typeof text !== 'string') return null;
  return createHash('sha256').update(text, 'utf8').digest('hex');
}

/**
 * A candidate may be published only when its exact OCR text, archive item,
 * archive scan page, local PDF page and checked PG columns match a reviewed
 * entry in the server-owned ledger. Caller-supplied status flags are ignored.
 */
export function authorizeReviewedPg90Passage(candidate) {
  const deny = reason => Object.freeze({ decision: 'DENY', reason });
  if (!candidate || candidate.pgVolume !== 90) return deny('NOT_PG90');
  if (typeof candidate.originalText !== 'string' || !candidate.originalText.trim()) return deny('NO_PASSAGE_TEXT');
  if (typeof candidate.archiveIdentifier !== 'string' || !candidate.archiveIdentifier) return deny('NO_ARCHIVE_IDENTIFIER');
  if (!Number.isSafeInteger(candidate.scanPage) || candidate.scanPage < 1) return deny('INVALID_ARCHIVE_SCAN_PAGE');
  const digest = pg90TextSha256(candidate.originalText);
  const record = APPROVED_PG90_PASSAGES.find(entry =>
    entry.archiveIdentifier === candidate.archiveIdentifier &&
    entry.archiveScanPage === candidate.scanPage &&
    entry.originalTextSha256 === digest
  );
  if (!record) return deny('NO_APPROVED_EXACT_PASSAGE');
  const reviewed = evaluatePg90Citation(record.pageMapping, record.reviewedEvidence);
  if (reviewed.decision !== 'ALLOW') return reviewed;
  return Object.freeze({ decision: 'ALLOW', pgReference: reviewed, workTitle: record.workTitle });
}

export function approvedPg90PassageCount() {
  return APPROVED_PG90_PASSAGES.length;
}
