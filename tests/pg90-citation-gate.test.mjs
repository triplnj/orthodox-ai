import test from 'node:test';
import assert from 'node:assert/strict';
import { evaluatePg90Citation, provisionalPg90Row, isProvisionalPg90LiveMatch, selectSafeLivePgMatches } from '../src/lib/patristics/pg90-citation-gate.mjs';

const pdfSha = '40511ca20f1d146d16bde0fe24724f192929cf30754e0bf920c787539220b76f';
const verified = () => ({pdfPage:270,pgLeft:533,pgRight:534,mappingStatus:'VISUALLY_VERIFIED',visualAnchorVerified:true,quotationPermission:'ALLOW'});
const evidence = () => ({sourcePdfSha256:pdfSha,pageNumber:270,authorVerified:true,workVerified:true,sectionVerified:true,transcriptIndependentlyVerified:true,exactQuotationVerified:true,rightsCleared:true,publicationApproved:true});

test('a fully documented and explicitly approved quotation may pass', () => {
  assert.deepEqual(evaluatePg90Citation(verified(),evidence()),{decision:'ALLOW',pdfPage:270,pgLeft:533,pgRight:534});
});
test('missing evidence never publishes', () => assert.equal(evaluatePg90Citation(verified(),null).decision,'DENY'));
test('provisional CSV cannot self-approve, even if it says ALLOW', () => {
  const raw = {pdf_page:'270',pg_left_candidate:'533',pg_right_candidate:'534',mapping_status:'VISUALLY_VERIFIED',visual_anchor_checked:'1',quotation_permission:'ALLOW'};
  assert.equal(evaluatePg90Citation(provisionalPg90Row(raw),evidence()).decision,'DENY');
});
test('duplicate marker blocks citations', () => {
  assert.equal(evaluatePg90Citation({...verified(),duplicateGroup:'477'},evidence()).reason,'DUPLICATE_OR_ORDER_AMBIGUITY');
});
test('PDF page mismatch blocks citations', () => assert.equal(evaluatePg90Citation(verified(),{...evidence(),pageNumber:271}).reason,'PAGE_MISMATCH'));
test('inferred mapping blocks citations', () => assert.equal(evaluatePg90Citation({...verified(),mappingStatus:'FORMULA_ONLY_NOT_VERIFIED'},evidence()).reason,'PG_MAPPING_UNVERIFIED'));
test('bad PG column range blocks citation', () => assert.equal(evaluatePg90Citation({...verified(),pgRight:535},evidence()).reason,'NONCONSECUTIVE_PG_COLUMNS'));
test('unverified rights block citations', () => assert.equal(evaluatePg90Citation(verified(),{...evidence(),rightsCleared:false}).reason,'RIGHTS_UNVERIFIED'));
test('unverified transcription blocks citations', () => assert.equal(evaluatePg90Citation(verified(),{...evidence(),transcriptIndependentlyVerified:false}).reason,'TEXT_UNVERIFIED'));
test('missing explicit publication approval blocks citations', () => assert.equal(evaluatePg90Citation(verified(),{...evidence(),publicationApproved:false}).reason,'PUBLICATION_NOT_APPROVED'));
test('wrong source file blocks citations', () => assert.equal(evaluatePg90Citation(verified(),{...evidence(),sourcePdfSha256:'wrong'}).reason,'PDF_PROVENANCE_UNVERIFIED'));
test('unknown pages block citations', () => assert.equal(evaluatePg90Citation({...verified(),pdfPage:0},evidence()).reason,'INVALID_MAPPING'));

test('unverified PG90 live OCR is quarantined', () => {
  assert.equal(isProvisionalPg90LiveMatch({pgVolume:90,scanPage:270}),true);
});
test('other PG volumes continue through existing retrieval', () => {
  assert.equal(isProvisionalPg90LiveMatch({pgVolume:91,scanPage:270}),false);
  assert.equal(isProvisionalPg90LiveMatch({pgVolume:46,scanPage:13}),false);
});

test('live PG90 quarantine precedes source assembly and keeps safe volume results', () => {
  const matches = [
    {pgVolume:90,scanPage:270,originalText:'UNVERIFIED_PG90'},
    {pgVolume:91,scanPage:19,originalText:'PG91'},
    {pgVolume:46,scanPage:13,originalText:'PG46'},
  ];
  assert.deepEqual(selectSafeLivePgMatches(matches,2), matches.slice(1));
  assert.deepEqual(selectSafeLivePgMatches(matches.slice(0,1),5), []);
});
test('live selector honors bounds and invalid input', () => {
  assert.deepEqual(selectSafeLivePgMatches(null,5), []);
  assert.deepEqual(selectSafeLivePgMatches([{pgVolume:91}],0), []);
  assert.deepEqual(selectSafeLivePgMatches([{pgVolume:91}],2), [{pgVolume:91}]);
});
