/**
 * PG90 citation policy. No publication from provisional OCR or inferred page maps.
 * Call with trusted, server-side evidence only (never client-supplied flags).
 * Separate publication authorization is required for every source passage.
 */
const DENY = (reason) => Object.freeze({ decision: 'DENY', reason });
const validInteger = (n) => Number.isSafeInteger(n) && n > 0;

export function evaluatePg90Citation(entry, evidence) {
  if (!entry || typeof entry !== 'object') return DENY('NO_PAGE_RECORD');
  if (!evidence || typeof evidence !== 'object') return DENY('NO_PASSAGE_EVIDENCE');
  if (!validInteger(entry.pdfPage) || !validInteger(entry.pgLeft) || !validInteger(entry.pgRight)) return DENY('INVALID_MAPPING');
  if (entry.pgRight !== entry.pgLeft + 1) return DENY('NONCONSECUTIVE_PG_COLUMNS');
  if (entry.mappingStatus === 'REPEATED_PG_PAGE_REVIEW_REQUIRED' || entry.duplicateGroup) return DENY('DUPLICATE_OR_ORDER_AMBIGUITY');
  if (entry.visualAnchorVerified !== true || entry.mappingStatus !== 'VISUALLY_VERIFIED') return DENY('PG_MAPPING_UNVERIFIED');
  if (evidence.sourcePdfSha256 !== '40511ca20f1d146d16bde0fe24724f192929cf30754e0bf920c787539220b76f') return DENY('PDF_PROVENANCE_UNVERIFIED');
  if (evidence.pageNumber !== entry.pdfPage) return DENY('PAGE_MISMATCH');
  if (evidence.authorVerified !== true || evidence.workVerified !== true || evidence.sectionVerified !== true) return DENY('ATTRIBUTION_UNVERIFIED');
  if (evidence.transcriptIndependentlyVerified !== true || evidence.exactQuotationVerified !== true) return DENY('TEXT_UNVERIFIED');
  if (evidence.rightsCleared !== true) return DENY('RIGHTS_UNVERIFIED');
  if (evidence.publicationApproved !== true || entry.quotationPermission !== 'ALLOW') return DENY('PUBLICATION_NOT_APPROVED');
  return Object.freeze({ decision: 'ALLOW', pgLeft: entry.pgLeft, pgRight: entry.pgRight, pdfPage: entry.pdfPage });
}

/** Converts provisional CSV rows into non-authorizing records.
 * A legacy mapping can NEVER set visualAnchorVerified, authorization or passage evidence.
 */
export function provisionalPg90Row(row) {
  return {
    pdfPage: Number(row.pdf_page),
    pgLeft: row.pg_left_candidate ? Number(row.pg_left_candidate) : null,
    pgRight: row.pg_right_candidate ? Number(row.pg_right_candidate) : null,
    mappingStatus: row.mapping_status || 'UNVERIFIED',
    duplicateGroup: Boolean(row.duplicate_pg_pages),
    visualAnchorVerified: false,
    quotationPermission: 'DENY',
  };
}

/** Live retrieval has no validated, passage-level PG90 proof yet. */
export function isProvisionalPg90LiveMatch(match) {
  return match?.pgVolume === 90;
}

/**
 * Gate before composing live model context or source metadata. Never treat
 * an OCR retrieval hit as publication authorization.
 */
export function selectSafeLivePgMatches(matches, limit = 5) {
  if (!Array.isArray(matches)) return [];
  if (!Number.isSafeInteger(limit) || limit < 1) return [];
  return matches
    .filter(match => match && !isProvisionalPg90LiveMatch(match))
    .slice(0, limit);
}
