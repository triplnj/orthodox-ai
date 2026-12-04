import test from 'node:test';
import assert from 'node:assert/strict';
import { authorizeReviewedPg90Passage, approvedPg90PassageCount, pg90TextSha256, selectAdmittedLivePgMatches } from '../src/lib/patristics/pg90-reviewed-admission.mjs';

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

test('reviewed source admission remains fail-closed with forged author, work and hash', () => {
  const good = { ...source(), authorName:'Saint Maximus', candidateWorkTitles:['Ambigua'] };
  for (const fake of [
    {...good, originalText:good.originalText+'!'},
    {...good, authorName:'Other author'},
    {...good, candidateWorkTitles:['Other work']},
    {...good, archiveIdentifier:'other-archive'},
    {...good, scanPage:271},
  ]) {
    assert.equal(authorizeReviewedPg90Passage(fake).decision,'DENY');
  }
});
test('reviewed live selection allows only other PG volumes with empty ledger', () => {
  const input = [
    {...source(),pgVolume:90},
    {pgVolume:46,scanPage:13},
    {pgVolume:91,scanPage:140},
  ];
  assert.deepEqual(selectAdmittedLivePgMatches(input,5),input.slice(1));
  assert.deepEqual(selectAdmittedLivePgMatches([input[0]],5),[]);
});
test('reviewed live selector rejects malformed inputs and nonnumeric PG volume', () => {
  assert.deepEqual(selectAdmittedLivePgMatches(null),[]);
  assert.deepEqual(selectAdmittedLivePgMatches([{pgVolume:'90'}],5),[]);
  assert.deepEqual(selectAdmittedLivePgMatches([{pgVolume:91}],0),[]);
});
