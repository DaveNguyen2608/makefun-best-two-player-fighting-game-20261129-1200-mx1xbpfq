import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const source = readFileSync(new URL('./game/fight.js', import.meta.url), 'utf8');
new vm.Script(source);
for (const feature of ['KeyA', 'ArrowLeft', 'KeyF', 'KeyK', "kind === 'jab' ? 104 : 176", 'a.hit = true', 'target.hp <= 0', 'fighters[winner].wins++', "params.get('shot')"]) {
  assert.ok(source.includes(feature), `missing game feature: ${feature}`);
}
