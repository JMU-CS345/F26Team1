describe("Dungeon collectibles", () => {
  it("places two to four distinct accessible pickups in every room before enemy and chest spawns", () => {
    for (const level of [1, 2, 3]) {
      const dungeon = generateDungeon(2026 + level, level);
      assignGuaranteedMapChest(dungeon);
      const ids = new Set();
      for (const room of dungeon.rooms.flat().filter(Boolean)) {
        expect(room.collectibles.length).toBeGreaterThanOrEqual(2);
        expect(room.collectibles.length).toBeLessThanOrEqual(4);
        const enemies = spawnEnemies(room, 5.5, 7.5, level);
        const positions = new Set();
        for (const { row, col, instanceId, itemId } of room.collectibles) {
          expect(LOOT_CATALOG[itemId]).toBeDefined();
          expect(ids.has(instanceId)).toBeFalse();
          ids.add(instanceId);
          positions.add(row + "," + col);
          expect(room.tiles[row][col]).toBe(FLOOR);
          expect(isInDoorLane(row, col)).toBeFalse();
          expect(chestTileHasDecoration(room, row, col)).toBeFalse();
          expect(countReachableTiles(room.tiles, row, col)).toBe(countWalkableTiles(room.tiles));
          expect(enemies.some(e => e.row === row + 0.5 && e.col === col + 0.5)).toBeFalse();
          expect(room.lootChest?.row === row && room.lootChest.col === col).toBeFalse();
        }
        expect(positions.size).toBe(room.collectibles.length);
      }
    }
  });

  it("uses the requested rarity bands and equal shares within each band", () => {
    const expected = [[600, 280, 100, 18, 2], [400, 350, 190, 50, 10], [250, 300, 300, 120, 30]];
    expected.forEach((weights, level) => {
      const counts = {};
      for (let i = 0; i < 1000; i++) {
        for (const roll of [0.25, 0.75]) {
          const id = rollLoot(level + 1, (i + 0.5) / 1000, roll);
          counts[id] = (counts[id] ?? 0) + 1;
        }
      }
      for (const item of Object.values(LOOT_CATALOG)) {
        const weight = weights[LOOT_RARITIES.indexOf(item.rarity)];
        expect(counts[item.id]).toBe(weight * (["Epic", "Legendary"].includes(item.rarity) ? 2 : 1));
      }
    });
  });

  it("removes only the collected instance and never rerolls a visited room", () => {
    const room = generateDungeon(123).rooms.flat().find(Boolean);
    const [first, ...rest] = room.collectibles;
    const progress = new Progression();
    first.itemId = "ancient-coin";
    const collect = () => collectNearbyLoot(room, first.row + 0.5, first.col + 0.5, progress);
    expect(collect().id).toBe("ancient-coin");
    expect(collect()).toBeNull();
    placeRoomLoot(room, 1, 55);
    expect(room.collectibles).toEqual(rest);
    expect(progress.getGold()).toBe(0);
    expect(progress.inventory.get("ancient-coin").quantity).toBe(1);
  });

  it("stacks pickups and sells at base price even after a coin upgrade", () => {
    const progress = new Progression();
    progress.setGold(100);
    progress.upgradePlayer("coins");
    const room = { collectibles: [1, 2, 3].map(col => ({ row: 3, col, itemId: "ruby" })) };
    for (const col of [1, 2, 3]) collectNearbyLoot(room, 3.5, col + 0.5, progress);
    expect(progress.inventory.get("ruby").quantity).toBe(3);
    expect(progress.sellItem("ruby", 2)).toBeTrue();
    expect(progress.inventory.get("ruby").quantity).toBe(1);
    expect(progress.sellItem("ruby", 2)).toBeFalse();
    expect(progress.sellAllItems()).toBeTrue();
    expect(progress.sellableItems()).toEqual([]);
    expect(progress.inventory.size).toBe(0);
    expect(progress.getGold()).toBe(255);
    progress.addItem(LOOT_CATALOG.ruby);
    progress.onDeath();
    expect(progress.inventory.size).toBe(0);
    expect(progress.getGold()).toBe(0);
  });

  it("mobs drop an item one time in five and bosses always do", () => {
    const dungeon = generateDungeon(77, 2);
    const room = dungeon.rooms[dungeon.startRow][dungeon.startCol];
    const before = room.collectibles.length;
    const slime = { type: "slime", row: 5.5, col: 7.5, isBoss: false };
    expect(dropLootFromEnemy(room, slime, 2, 0.5)).toBeNull();
    expect(room.collectibles.length).toBe(before);
    const drop = dropLootFromEnemy(room, slime, 2, 0.1, 0.5, 0.5);
    expect(drop).not.toBeNull();
    expect(drop.row).toBe(5);
    expect(drop.col).toBe(7);
    expect(LOOT_CATALOG[drop.itemId]).toBeDefined();
    expect(room.collectibles.length).toBe(before + 1);
    //A second kill on the same tile lands next to the first drop, not on top of it
    const second = dropLootFromEnemy(room, slime, 2, 0.0, 0.5, 0.5);
    expect(second.row + "," + second.col).not.toBe("5,7");
    expect(room.collectibles.filter(d => d.row === 5 && d.col === 7).length).toBe(1);
    const boss = { type: "golem", row: 6.5, col: 9.5, isBoss: true };
    expect(dropLootFromEnemy(room, boss, 2, 0.99, 0.5, 0.5)).not.toBeNull();
    expect(ENEMY_DROP_CHANCE).toBe(0.2);
  });

  it("mobs drop a heart a quarter of the time and it heals one when you are hurt", () => {
    const dungeon = generateDungeon(78, 1);
    const room = dungeon.rooms[dungeon.startRow][dungeon.startCol];
    const slime = { type: "slime", row: 5.5, col: 7.5, isBoss: false };
    expect(dropHeartFromEnemy(room, slime, 0.5)).toBeNull();
    const heart = dropHeartFromEnemy(room, slime, 0.1);
    expect(heart.row).toBe(5);
    expect(heart.col).toBe(7);
    expect(room.hearts.length).toBe(1);
    const hero = makePlayer();
    //Full health walks right over it
    expect(collectNearbyHeart(room, 5.5, 7.5, hero)).toBe(false);
    expect(room.hearts.length).toBe(1);
    hero.health = 2;
    expect(collectNearbyHeart(room, 9.5, 2.5, hero)).toBe(false);
    expect(collectNearbyHeart(room, 5.5, 7.5, hero)).toBe(true);
    expect(hero.health).toBe(3);
    expect(room.hearts.length).toBe(0);
    expect(HEART_DROP_CHANCE).toBe(0.25);
  });
});
