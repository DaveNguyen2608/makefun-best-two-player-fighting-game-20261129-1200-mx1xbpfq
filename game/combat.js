export const MOVES = {
  jab: { range: 104, damage: 10, windup: 5, active: 6, lifetime: 30, cooldown: 34 },
  arc: { range: 176, damage: 17, windup: 11, active: 9, lifetime: 44, cooldown: 58 },
};

export function attackIsActive(attack) {
  const move = MOVES[attack.kind];
  return attack.age >= move.windup && attack.age < move.windup + move.active;
}

export function attackConnects(attack, attacker, target) {
  const forwardGap = (target.x - attacker.x) * attack.face;
  return forwardGap >= 0 && forwardGap < MOVES[attack.kind].range && Math.abs(target.y - attacker.y) < 100;
}
