const SPELL_RADIUS = 0.25;
const SPELL_STEP = 0.2;
let currentSpells = [];

/** Launch the selected mage's starter projectile using room tile coordinates. */
function createSpell() {
  const angle = getMouseAngleRadians(tileToPixelX(playerCol), tileToPixelY(playerRow));
  const starter = STARTER_SPELLS[playerMage];
  currentSpells.push({
    type: playerMage,
    baseDamage: starter.baseDamage,
    row: playerRow,
    col: playerCol,
    rowStep: Math.sin(angle) * SPELL_STEP,
    colStep: Math.cos(angle) * SPELL_STEP,
    expiresAt: millis() + 10000
  });
}

/** Check whether the projectile touches a wall, solid object, or the room boundary. */
function spellHitsBarrier(tiles, spell) {
  for (let row = Math.floor(spell.row - SPELL_RADIUS);
    row <= Math.floor(spell.row + SPELL_RADIUS); row++) {
    for (let col = Math.floor(spell.col - SPELL_RADIUS);
      col <= Math.floor(spell.col + SPELL_RADIUS); col++) {
      if (isWalkable(tiles, row, col)) continue;
      const dr = spell.row - Math.max(row, Math.min(row + 1, spell.row));
      const dc = spell.col - Math.max(col, Math.min(col + 1, spell.col));
      if (Math.hypot(dr, dc) <= SPELL_RADIUS) return true;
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
    Math.max(0, dc - hitbox.size / 2)) <= SPELL_RADIUS;
}

/** Advance each projectile and consume it on its first impact. */
function updateSpells(room, now, onHit) {
  currentSpells = currentSpells.filter(spell => {
    if (now >= spell.expiresAt) return false;
    spell.row += spell.rowStep;
    spell.col += spell.colStep;
    if (spellHitsBarrier(room.tiles, spell)) return false;
    const enemy = room.enemies.find(target =>
      target.health > 0 && isEnemyOverlappingSpell(spell, target));
    if (enemy) onHit(enemy, spell, now);
    return !enemy;
  });
}

/** Remove projectiles when leaving a room. */
function clearSpells() {
  currentSpells = [];
}
