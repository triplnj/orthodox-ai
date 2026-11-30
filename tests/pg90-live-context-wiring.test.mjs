import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { selectSafeLivePgMatches } from '../src/lib/patristics/pg90-citation-gate.mjs';

const builder = readFileSync(new URL('../src/lib/patristics/build-live-pg-chat-context.ts', import.meta.url),'utf8');
const provider = readFileSync(new URL('../src/lib/patristics/build-patristic-research-context.ts', import.meta.url),'utf8');

test('live OCR context builder routes matches through the PG90 gate', () => {
  assert.match(builder,/selectSafeLivePgMatches\(matches,\s*5\)/);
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
  const selected = selectSafeLivePgMatches(pg90,5);
  assert.equal(selected.length,0);
});
test('mixed result list preserves other volumes before model context assembly', () => {
  const matches = [
    {pgVolume:90,scanPage:270},
    {pgVolume:91,scanPage:250},
    {pgVolume:46,scanPage:13},
    {pgVolume:90,scanPage:480},
  ];
  assert.deepEqual(selectSafeLivePgMatches(matches,5),[matches[1],matches[2]]);
});
