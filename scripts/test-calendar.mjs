import assert from 'node:assert/strict';
import {collection, nextCollections, japanDate} from '../assets/kosai-calendar.mjs';

// Published sequence on p. 1 of the city's FY2026 A and B collection calendars.
// Each row covers a month (Dec 2026 to Mar 2027), excluding days without collection.
const expected = {
  "A": [
    "可燃乾電池・スプレー缶びん可燃ペットボトル可燃不燃飲料水缶可燃ペットボトル可燃乾電池・スプレー缶びん可燃ペットボトル可燃不燃飲料水缶可燃ペットボトル可燃",
    "ペットボトル可燃乾電池・スプレー缶びん可燃ペットボトル可燃不燃飲料水缶可燃ペットボトル可燃乾電池・スプレー缶びん可燃ペットボトル可燃不燃飲料水缶可燃",
    "ペットボトル可燃乾電池・スプレー缶びん可燃ペットボトル可燃不燃飲料水缶可燃ペットボトル可燃乾電池・スプレー缶びん可燃ペットボトル可燃不燃飲料水缶可燃",
    "ペットボトル可燃乾電池・スプレー缶びん可燃ペットボトル可燃不燃飲料水缶可燃ペットボトル可燃乾電池・スプレー缶びん可燃ペットボトル可燃不燃飲料水缶可燃ペットボトル可燃乾電池・スプレー缶"
  ],
  "B": [
    "ペットボトル不燃可燃飲料水缶可燃ペットボトル乾電池・スプレー缶可燃びん可燃ペットボトル不燃可燃飲料水缶可燃ペットボトル乾電池・スプレー缶可燃びん可燃ペットボトル",
    "可燃ペットボトル不燃可燃飲料水缶可燃ペットボトル乾電池・スプレー缶可燃びん可燃ペットボトル不燃可燃飲料水缶可燃ペットボトル乾電池・スプレー缶可燃びん",
    "可燃ペットボトル不燃可燃飲料水缶可燃ペットボトル乾電池・スプレー缶可燃びん可燃ペットボトル不燃可燃飲料水缶可燃ペットボトル乾電池・スプレー缶可燃びん",
    "可燃ペットボトル不燃可燃飲料水缶可燃ペットボトル乾電池・スプレー缶可燃びん可燃ペットボトル不燃可燃飲料水缶可燃ペットボトル乾電池・スプレー缶可燃びん可燃ペットボトル不燃"
  ]
};
let checks = 0;
for (const area of ['A','B']) {
  const actual = ['', '', '', ''];
  for (let ts = Date.UTC(2026,11,1); ts < Date.UTC(2027,3,1); ts+=86400000) {
    const d = new Date(ts);
    const key = d.toISOString().slice(0,10);
    const item = collection(area,key);
    const closed = [0,6].includes(d.getUTCDay()) || (key >= '2026-12-30' && key <= '2027-01-03');
    assert.equal(item === '収集なし',closed,key);
    if (!closed) actual[(d.getUTCMonth()+1)%12] += item;
    checks++;
  }
  assert.deepEqual(actual,expected[area],area);
  assert.equal(nextCollections(area,'2026-12-29')[0].date,'2027-01-04');
  assert.equal(nextCollections(area,'2027-03-31').length,0);
  assert.equal(collection(area,'2027-04-01'),undefined);
}
assert.equal(japanDate(Date.parse('2026-12-31T15:00:00Z')), '2027-01-01');
console.log('Collection calendar OK:',checks,'district-days');
