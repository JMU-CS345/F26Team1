const ROOM_CHEST_CHANCE = 0.1;
const ROOM_LOOT_CHEST_CHANCE = 0.2;

function maybeSpawnRoomChest(room, dungeonNumber, randomValue = Math.random()) {
  if (room.visited || room.isStart || room.isExit ||
      room.lootChest || room.enemyChest ||
      randomValue >= ROOM_CHEST_CHANCE) {
    return false;
  }

  const dungeon = Math.min(3, Math.max(1, dungeonNumber));
  room.enemyChest = { reward: dungeon * 100 };
  return true;
}

function openRoomChest(room, progression) {
  if (!room.enemyChest ||
      room.enemies?.some(enemy => enemy.health > 0)) {
    return false;
  }

  if (!progression.earnGold(room.enemyChest.reward)) {
    return false;
  }
  delete room.enemyChest;
  return true;
}

function chestTileHasDecoration(room, row, col) {
  return room.decor?.some(piece => {
    const size = DECOR_JOBS[piece.job];
    return row >= piece.row && row < piece.row + size.tall &&
      col >= piece.col && col < piece.col + size.wide;
  }) ?? false;
}

function chestTileIsAvailable(room, row, col, playerRow, playerCol) {
  if (room.tiles[row][col] !== FLOOR || isInDoorLane(row, col) ||
      lootAt(room, row, col) || chestTileHasDecoration(room, row, col)) {
    return false;
  }

  if (Number.isFinite(playerRow) && Number.isFinite(playerCol) &&
      Math.hypot(row + 0.5 - playerRow, col + 0.5 - playerCol) < 1) {
    return false;
  }

  return !room.enemies?.some(enemy =>
    Math.hypot(row + 0.5 - enemy.row, col + 0.5 - enemy.col) < 1);
}

function findLootChestPosition(room, playerRow, playerCol, randomValue = Math.random()) {
  const available = [];
  for (let row = 1; row < ROOM_ROWS - 1; row++) {
    for (let col = 1; col < ROOM_COLS - 1; col++) {
      if (chestTileIsAvailable(room, row, col, playerRow, playerCol)) {
        available.push({ row, col });
      }
    }
  }
  if (!available.length) {
    return null;
  }
  const index = Math.min(available.length - 1,
    Math.floor(randomValue * available.length));
  return available[index];
}

function assignGuaranteedMapChest(dungeon, randomValue = Math.random()) {
  const eligible = [];
  for (const row of dungeon.rooms) {
    for (const room of row) {
      if (room && !room.isStart && !room.isExit &&
          findLootChestPosition(room, undefined, undefined, 0)) {
        eligible.push(room);
      }
    }
  }
  if (!eligible.length) {
    throw new Error("Cannot place the guaranteed dungeon map chest.");
  }

  const roomIndex = Math.min(eligible.length - 1,
    Math.floor(randomValue * eligible.length));
  const room = eligible[roomIndex];
  const position = findLootChestPosition(room, undefined, undefined);
  if (!position) {
    throw new Error("Cannot find an unoccupied tile for the dungeon map chest.");
  }
  room.lootChest = { type: "map", state: "closed", ...position };
  dungeon.mapChestRoom = room;
  dungeon.mapRevealed = false;
  return room;
}

function maybeSpawnLootChest(room, playerRow, playerCol,
  randomValue = Math.random()) {
  if (room.isStart || room.isExit || room.enemyChest || room.lootChest ||
      randomValue >= ROOM_LOOT_CHEST_CHANCE) {
    return false;
  }

  const position = findLootChestPosition(room, playerRow, playerCol);
  if (!position) {
    return false;
  }
  room.lootChest = { type: "gold", state: "closed", ...position };
  return true;
}

function collectRoomLootChest(room, playerRow, playerCol, dungeon,
  dungeonNumber, progression, goldRoll = Math.random()) {
  const chest = room.lootChest;
  if (!chest || chest.state !== "closed" ||
      Math.hypot(chest.row + 0.5 - playerRow,
        chest.col + 0.5 - playerCol) > 0.8) {
    return false;
  }

  if (chest.type === "map") {
    dungeon.mapRevealed = true;
  } else {
    const base = (50 + Math.floor(goldRoll * 51)) *
      Math.min(3, Math.max(1, dungeonNumber));
    const gold = progression.earnGold(base);
    if (!gold) {
      return false;
    }
    chest.gold = gold;
  }
  chest.state = "open";
  return true;
}
