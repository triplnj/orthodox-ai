import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { selectAdmittedLivePgMatches, approvedPg90PassageCount } from '../src/lib/patristics/pg90-reviewed-admission.mjs';

const builder = readFileSync(new URL('../src/lib/patristics/build-live-pg-chat-context.ts', import.meta.url),'utf8');
const provider = readFileSync(new URL('../src/lib/patristics/build-patristic-research-context.ts', import.meta.url),'utf8');

test('live OCR context builder routes matches through the reviewed PG90 ledger', () => {
  assert.match(builder,/selectAdmittedLivePgMatches\(matches,\s*5\)/);
  assert.match(builder,/if\s*\(selected\.length\s*===\s*0\)\s*\{\s*return null;/);
  assert.match(builder,/uniqueSources\(\s*selected\s*,?\s*\)/);
  assert.doesNotMatch(builder,/const selected\s*=\s*matches\.slice/);
});
test('patristic research context consumes only the filtered live context', () => {
  assert.match(provider,/await buildLivePgChatContext\(query\)/);
  assert.match(provider,/if\s*\(livePg\?\.context\)/);
  assert.match(provider,/mapPgSources\(livePg\.sources\)/);
});
test('PG90-only search does not supply unsafe source metadata or context', () => {
  const pg90 = [{pgVolume:90,scanPage:270,originalText:'OCR_UNVERIFIED',pageImageUrl:'scan'}];
  const selected = selectAdmittedLivePgMatches(pg90,5);
  assert.equal(selected.length,0);
});
test('mixed result list preserves other volumes before model context assembly', () => {
  const matches = [
    {pgVolume:90,scanPage:270},
    {pgVolume:91,scanPage:250},
    {pgVolume:46,scanPage:13},
    {pgVolume:90,scanPage:480},
  ];
  assert.deepEqual(selectAdmittedLivePgMatches(matches,5),[matches[1],matches[2]]);
});

test('zero approved PG90 passages means no PG90 text can be cited via the live path', () => {
  assert.equal(approvedPg90PassageCount(), 0);
  const forged = {
    pgVolume:90, archiveIdentifier:'patrologicursus55migngoog',
    scanPage:270, authorName:'Maximus the Confessor',
    candidateWorkTitles:['Disputatio cum Pyrrho'],
    originalText:'unverified OCR',
    reviewed:true, approved:true, citationVerified:true,
    rightsCleared:true, publicationApproved:true,
  };
  assert.deepEqual(selectAdmittedLivePgMatches([forged],5), []);
});
test('PG90 citation is derived from the reviewed ledger, not the scan-page formula', () => {
  assert.match(builder,/authorizeReviewedPg90Passage\(match\)/);
  assert.match(builder,/admitted\?\.decision === "ALLOW"/);
  assert.doesNotMatch(builder,/pgReference:\s*mapScanPageToPgColumns/);
});
