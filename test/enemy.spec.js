describe("spawnEnemies", function () {
  it("spawns between one and three enemies with supported types", function () {
    let dungeon = generateDungeon(12);
    let room = dungeon.rooms[dungeon.startRow][dungeon.startCol];
    let enemies = spawnEnemies(room, MIDDLE_ROW + 0.5, MIDDLE_COL + 0.5);

    expect(enemies.length).toBeGreaterThanOrEqual(1);
    expect(enemies.length).toBeLessThanOrEqual(3);
    for (let i = 0; i < enemies.length; i++) {
      expect(ENEMY_TYPES).toContain(enemies[i].type);
      expect(enemies[i].health).toBe(100);
      expect(enemies[i].maxHealth).toBe(enemies[i].health);
      expect(enemies[i].speedMultiplier).toBe(1);
    }
  });

  it("scales enemy health and speed by dungeon", function () {
    let dungeon = generateDungeon(12);
    let room = dungeon.rooms[dungeon.startRow][dungeon.startCol];
    let dungeonTwoEnemies = spawnEnemies(
      room, MIDDLE_ROW + 0.5, MIDDLE_COL + 0.5, 2);
    let dungeonThreeEnemies = spawnEnemies(
      room, MIDDLE_ROW + 0.5, MIDDLE_COL + 0.5, 3);

    for (let i = 0; i < dungeonTwoEnemies.length; i++) {
      expect(dungeonTwoEnemies[i].health).toBe(200);
      expect(dungeonTwoEnemies[i].maxHealth).toBe(200);
      expect(dungeonTwoEnemies[i].speedMultiplier).toBe(1.3);
    }
    for (let i = 0; i < dungeonThreeEnemies.length; i++) {
      expect(dungeonThreeEnemies[i].health).toBe(300);
      expect(dungeonThreeEnemies[i].maxHealth).toBe(300);
      expect(dungeonThreeEnemies[i].speedMultiplier).toBe(1.5);
    }
  });

  it("places enemies on distinct walkable tiles away from the player", function () {
    let dungeon = generateDungeon(24);
    let room = dungeon.rooms[dungeon.startRow][dungeon.startCol];
    let playerRow = MIDDLE_ROW + 0.5;
    let playerCol = MIDDLE_COL + 0.5;
    let enemies = spawnEnemies(room, playerRow, playerCol);
    let positions = [];

    for (let i = 0; i < enemies.length; i++) {
      let enemy = enemies[i];
      let row = Math.floor(enemy.row);
      let col = Math.floor(enemy.col);
      let key = row + "," + col;
      expect(room.tiles[row][col]).not.toBe(WALL);
      expect(room.tiles[row][col]).not.toBe(EXIT);
      expect(key).not.toBe(Math.floor(playerRow) + "," + Math.floor(playerCol));
      expect(positions.indexOf(key)).toBe(-1);
      positions.push(key);
    }
  });

  it("damages the enemy and sets a knockback direction away from the player", function () {
    let enemy = {
      type: "skeleton",
      row: 3,
      col: 4,
      health: 3,
      redFlashUntil: 0,
      knockbackUntil: 0,
      knockbackRow: 0,
      knockbackCol: 0
    };

    damageEnemy(enemy, 3, 3, 500);

    expect(enemy.health).toBe(2);
    expect(enemy.redFlashUntil).toBe(1500);
    expect(enemy.knockbackUntil).toBe(700);
    expect(enemy.knockbackRow).toBe(0);
    expect(enemy.knockbackCol).toBe(1);
  });

  it("uses smaller, offset hitboxes for slimes and smaller hitboxes for skeletons", function () {
    let slime = { type: "slime", row: 5, col: 5 };
    let skeleton = { type: "skeleton", row: 5, col: 5 };

    expect(isPlayerOverlappingEnemy(slime, 5.6, 5, 0.6)).toBe(true);
    expect(isPlayerOverlappingEnemy(slime, 5.7, 5, 0.6)).toBe(false);
    expect(isPlayerOverlappingEnemy(skeleton, 5.75, 5, 0.6)).toBe(false);
  });
});
