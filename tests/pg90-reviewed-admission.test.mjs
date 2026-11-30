import test from 'node:test';
import assert from 'node:assert/strict';
import { authorizeReviewedPg90Passage, approvedPg90PassageCount, pg90TextSha256 } from '../src/lib/patristics/pg90-reviewed-admission.mjs';

const source = () => ({pgVolume:90,archiveIdentifier:'patrologicursus55migngoog',scanPage:270,originalText:'Ὡς ἀληθῶς'});
test('reviewed ledger begins empty, so no PG90 passages can be published', () => {
  assert.equal(approvedPg90PassageCount(),0);
  assert.equal(authorizeReviewedPg90Passage(source()).reason,'NO_APPROVED_EXACT_PASSAGE');
});
test('caller-provided approval flags cannot create a reviewed entry', () => {
  const x={...source(),rightsCleared:true,publicationApproved:true,transcriptIndependentlyVerified:true,visualAnchorVerified:true,quotationPermission:'ALLOW'};
  assert.equal(authorizeReviewedPg90Passage(x).decision,'DENY');
});
test('other volumes cannot use PG90 admission records', () => {
  assert.equal(authorizeReviewedPg90Passage({...source(),pgVolume:91}).reason,'NOT_PG90');
});
test('source identity and archive scan page are mandatory', () => {
  assert.equal(authorizeReviewedPg90Passage({...source(),archiveIdentifier:''}).reason,'NO_ARCHIVE_IDENTIFIER');
  assert.equal(authorizeReviewedPg90Passage({...source(),scanPage:0}).reason,'INVALID_ARCHIVE_SCAN_PAGE');
});
test('empty and malformed text cannot enter the ledger', () => {
  assert.equal(authorizeReviewedPg90Passage({...source(),originalText:'  '}).reason,'NO_PASSAGE_TEXT');
  assert.equal(pg90TextSha256(null),null);
});
test('text hashing preserves Unicode changes, including accent distinctions', () => {
  assert.match(pg90TextSha256('Ὡς'),/^[0-9a-f]{64}$/);
  assert.notEqual(pg90TextSha256('Ὡς'),pg90TextSha256('Ὃς'));
});
