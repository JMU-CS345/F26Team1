const SPELL_RADIUS = 0.25;
const SPELL_STEP = 0.2 * MOVEMENT_SCALE;
let currentSpells = [];

/** Build one cast in tile coordinates. Each piercing orb remembers its own hits. */
function castSpell(spell, row, col, angle, now) {
  const forwardRow = Math.sin(angle);
  const forwardCol = Math.cos(angle);
  for (let i = 0; i < spell.count; i++) {
    // Offset across the aim line so each shot keeps its own lane.
    const offset = (i - (spell.count - 1) / 2) * (spell.spacing ?? 0);
    currentSpells.push({
      type: spell.mage, baseDamage: spell.baseDamage,
      row: row + forwardCol * offset,
      col: col - forwardRow * offset,
      radius: SPELL_RADIUS * spell.size,
      rowStep: forwardRow * SPELL_STEP,
      colStep: forwardCol * SPELL_STEP,
      hitEnemies: spell.piercing ? new Set() : null,
      expiresAt: now + 10000
    });
  }
  return now + spell.cooldownMs;
}

/** Check whether the projectile touches a wall, solid object, or the room boundary. */
function spellHitsBarrier(tiles, spell) {
  const radius = spell.radius ?? SPELL_RADIUS;
  for (let row = Math.floor(spell.row - radius);
    row <= Math.floor(spell.row + radius); row++) {
    for (let col = Math.floor(spell.col - radius);
      col <= Math.floor(spell.col + radius); col++) {
      if (isWalkable(tiles, row, col)) continue;
      const dr = spell.row - Math.max(row, Math.min(row + 1, spell.row));
      const dc = spell.col - Math.max(col, Math.min(col + 1, spell.col));
      if (Math.hypot(dr, dc) <= radius) return true;
    }
  }
  return false;
}

/** Check the projectile against an enemy's dungeon hitbox. */
function isEnemyOverlappingSpell(spell, enemy) {
  const hitbox = ENEMY_HITBOXES[enemy.type];
  const dr = Math.abs(spell.row - enemy.row - hitbox.rowOffset);
  const dc = Math.abs(spell.col - enemy.col - hitbox.colOffset);
  return Math.hypot(Math.max(0, dr - hitbox.size / 2),
    Math.max(0, dc - hitbox.size / 2)) <= (spell.radius ?? SPELL_RADIUS);
}

/** Advance each projectile and resolve impacts. */
function updateSpells(room, now, onHit) {
  currentSpells = currentSpells.filter(spell => {
    if (now >= spell.expiresAt) return false;
    spell.row += spell.rowStep;
    spell.col += spell.colStep;
    if (spellHitsBarrier(room.tiles, spell)) return false;
    for (const enemy of room.enemies) {
      if (enemy.health <= 0 || spell.hitEnemies?.has(enemy) ||
          !isEnemyOverlappingSpell(spell, enemy)) continue;
      onHit(enemy, spell, now);
      if (!spell.hitEnemies) return false;
      spell.hitEnemies.add(enemy);
    }
    return true;
  });
}

/** Remove projectiles when leaving a room. */
function clearSpells() {
  currentSpells = [];
}
