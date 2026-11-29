import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { MOVES, attackConnects, attackIsActive } from './game/combat.js';

const source = readFileSync(new URL('./game/fight.js', import.meta.url), 'utf8');
new vm.Script(source.replace(/^import .* from '\.\/combat\.js';\n/, ''));
for (const feature of ['KeyA', 'ArrowLeft', 'KeyF', 'KeyK', 'attackConnects(a, f, target)', 'target.hp <= 0', 'fighters[winner].wins++', "params.get('shot')"]) {
  assert.ok(source.includes(feature), `missing game feature: ${feature}`);
}

const attacker = { x: 100, y: 505 };
assert.equal(attackConnects({ kind: 'jab', face: 1 }, attacker, { x: 180, y: 505 }), true);
assert.equal(attackConnects({ kind: 'jab', face: 1 }, attacker, { x: 90, y: 505 }), false);
assert.equal(attackConnects({ kind: 'jab', face: 1 }, attacker, { x: 210, y: 505 }), false);
assert.equal(attackIsActive({ kind: 'jab', age: MOVES.jab.windup }), true);
assert.equal(attackIsActive({ kind: 'arc', age: MOVES.arc.windup - 1 }), false);
