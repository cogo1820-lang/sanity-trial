import test from 'node:test';
import assert from 'node:assert/strict';
import {getArtworkViews} from '../src/artwork-views.js';

test('main view remains first, followed by Sanity editorial order', () => {
  const result=getArtworkViews({imageUrl:'main.webp',alt:'main',additionalImages:[{_key:'second',imageUrl:'bottom.webp',alt:'Bottom'},{_key:'third',imageUrl:'profile.webp',alt:'Profile'}]});
  assert.deepEqual(result.map(i=>i.imageUrl), ['main.webp','bottom.webp','profile.webp']);
  assert.equal(result[1].alt,'Bottom');
});
test('missing or empty additional images stay single-view', () => {
  for (const additionalImages of [null,undefined,[]]) {
    assert.equal(getArtworkViews({imageUrl:'main.webp',additionalImages}).length,1);
  }
});
test('incomplete and duplicate references are omitted', () => {
  const result=getArtworkViews({imageUrl:'main.webp',additionalImages:[null,{imageUrl:null},{imageUrl:'main.webp'},{imageUrl:'one.webp'},{imageUrl:'one.webp'}]});
  assert.deepEqual(result.map(i=>i.imageUrl),['main.webp','one.webp']);
});
