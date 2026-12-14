//Creates random enemy positions and types for a room entry.
let MIN_ROOM_SKELETONS = 1;
let MAX_ROOM_SKELETONS = 3;
let ENEMY_TYPES = ["skeleton", "slime", "zombie"];
const COMMON_ENEMY_HEALTH = 100;
function enemyDifficultyForDungeon(dungeonNumber) {
  if (dungeonNumber >= 3) {
    return { health: 3, speed: 1.5 };
  }
  if (dungeonNumber === 2) {
    return { health: 2, speed: 1.3 };
  }
  return { health: 1, speed: 1 };
}

let ENEMY_HITBOXES = {
  slime: { size: 0.5, rowOffset: 0.1, colOffset: 0 },
  skeleton: { size: 0.8, rowOffset: 0, colOffset: 0 },
  zombie: { size: 1, rowOffset: 0, colOffset: 0 }
};

function isPlayerOverlappingEnemy(enemy, playerRow, playerCol, playerSize) {
  let hitbox = ENEMY_HITBOXES[enemy.type];
  let overlapDistance = playerSize / 2 + hitbox.size / 2;
  let hitboxRow = enemy.row + hitbox.rowOffset;
  let hitboxCol = enemy.col + hitbox.colOffset;

  return Math.abs(playerRow - hitboxRow) < overlapDistance &&
    Math.abs(playerCol - hitboxCol) < overlapDistance;
}

/** Damage an enemy and knock it away from the player. */
function damageEnemy(enemy, playerRow, playerCol, now, amount = 1) {
  enemy.health -= amount;
  enemy.redFlashUntil = now + 1000;

  let hitbox = ENEMY_HITBOXES[enemy.type];
  let rowDirection = enemy.row + hitbox.rowOffset - playerRow;
  let colDirection = enemy.col + hitbox.colOffset - playerCol;
  let distance = Math.sqrt(
    rowDirection * rowDirection + colDirection * colDirection);

  if (distance === 0) {
    rowDirection = -1;
    colDirection = 0;
  } else {
    rowDirection /= distance;
    colDirection /= distance;
  }

  enemy.knockbackRow = rowDirection;
  enemy.knockbackCol = colDirection;
  enemy.knockbackUntil = now + 200;
}

function spawnEnemies(room, playerRow, playerCol, dungeonNumber = 1) {
  let difficulty = enemyDifficultyForDungeon(dungeonNumber);
  let candidates = [];
  let playerTileRow = Math.floor(playerRow);
  let playerTileCol = Math.floor(playerCol);

  for (let row = 1; row < ROOM_ROWS - 1; row++) {
    for (let col = 1; col < ROOM_COLS - 1; col++) {
      if (room.tiles[row][col] !== WALL &&
          room.tiles[row][col] !== SOLID &&
          room.tiles[row][col] !== EXIT &&
          !lootAt(room, row, col) &&
      (!room.lootChest ||
        room.lootChest.row !== row || room.lootChest.col !== col) &&
          (row !== playerTileRow || col !== playerTileCol)) {
        candidates.push({ row: row, col: col });
      }
    }
  }

  let count = MIN_ROOM_SKELETONS +
    Math.floor(Math.random() * (MAX_ROOM_SKELETONS - MIN_ROOM_SKELETONS + 1));
  let enemies = [];

  for (let i = 0; i < count; i++) {
    let candidateIndex = Math.floor(Math.random() * candidates.length);
    let position = candidates.splice(candidateIndex, 1)[0];
    let type = ENEMY_TYPES[Math.floor(Math.random() * ENEMY_TYPES.length)];
    let health = COMMON_ENEMY_HEALTH * difficulty.health;
    enemies.push({
      row: position.row + 0.5,
      col: position.col + 0.5,
      type: type,
      health: health,
      maxHealth: health,
      speedMultiplier: difficulty.speed,
      weaponOverlapping: false,
      redFlashUntil: 0,
      knockbackUntil: 0,
      knockbackRow: 0,
      knockbackCol: 0
    });
  }

  return enemies;
}
