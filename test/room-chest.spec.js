describe("room chests", function () {
  it("rolls a 10 percent locked-room chest only on first entry outside start and boss rooms", function () {
    let room = { visited: false };

    expect(maybeSpawnRoomChest(room, 1, 0.099)).toBe(true);
    expect(room.enemyChest).toEqual({ reward: 100 });
    expect(maybeSpawnRoomChest(room, 1, 0)).toBe(false);

    expect(maybeSpawnRoomChest({ visited: true }, 1, 0)).toBe(false);
    expect(maybeSpawnRoomChest({ isStart: true }, 1, 0)).toBe(false);
    expect(maybeSpawnRoomChest({ isExit: true }, 1, 0)).toBe(false);
    expect(maybeSpawnRoomChest({ lootChest: {} }, 1, 0)).toBe(false);
    expect(maybeSpawnRoomChest({ visited: false }, 1, 0.1)).toBe(false);
  });

  it("scales locked-room chest rewards by dungeon", function () {
    let expectedRewards = [100, 200, 300];
    for (let dungeonNumber = 1; dungeonNumber <= 3; dungeonNumber++) {
      let room = { visited: false };
      expect(maybeSpawnRoomChest(room, dungeonNumber, 0)).toBe(true);
      expect(room.enemyChest.reward).toBe(expectedRewards[dungeonNumber - 1]);
    }
  });

  it("awards locked-room chest gold only after the room is clear, then removes it", function () {
    let progression = new Progression();
    let room = {
      enemyChest: { reward: 200 },
      enemies: [{ health: 1 }],
    };

    expect(isExitLocked(room)).toBe(true);
    expect(openRoomChest(room, progression)).toBe(false);
    expect(progression.getGold()).toBe(0);

    room.enemies[0].health = 0;
    expect(openRoomChest(room, progression)).toBe(true);
    expect(room.enemyChest).toBeUndefined();
    expect(isExitLocked(room)).toBe(false);
    expect(progression.getGold()).toBe(200);
    expect(openRoomChest(room, progression)).toBe(false);
  });

  it("reserves a safe, reachable tile for one guaranteed map chest per dungeon", function () {
    let dungeon = generateDungeon(1234);
    let room = assignGuaranteedMapChest(dungeon, 0);
    let chest = room.lootChest;

    expect(dungeon.mapChestRoom).toBe(room);
    expect(room.isStart).toBe(false);
    expect(room.isExit).toBe(false);
    expect(chest.type).toBe("map");
    expect(room.tiles[chest.row][chest.col]).toBe(FLOOR);
    expect(isInDoorLane(chest.row, chest.col)).toBe(false);
    expect(chestTileHasDecoration(room, chest.row, chest.col)).toBe(false);
  });

  it("rolls loot chests at 20 percent only in eligible rooms", function () {
    let room = makeRoom(0, 0);
    room.enemies = [];

    expect(maybeSpawnLootChest(room, 5.5, 7.5, 0.199)).toBe(true);
    expect(room.lootChest.type).toBe("gold");

    expect(maybeSpawnLootChest(makeRoom(0, 0), 5.5, 7.5, 0.2)).toBe(false);
    expect(maybeSpawnLootChest(
      { isStart: true }, 5.5, 7.5, 0)).toBe(false);
    expect(maybeSpawnLootChest(
      { isExit: true }, 5.5, 7.5, 0)).toBe(false);
    expect(maybeSpawnLootChest(
      { enemyChest: {}, tiles: makeEmptyRoom(), decor: [], enemies: [] },
      5.5, 7.5, 0)).toBe(false);
  });

  it("awards a random 50-100 gold amount scaled by dungeon and leaves an open chest", function () {
    const expectedGold = {
      1: [50, 100],
      2: [100, 200],
      3: [150, 300],
    };
    for (let dungeonNumber = 1; dungeonNumber <= 3; dungeonNumber++) {
      for (const [index, roll] of [0, 0.999].entries()) {
        let progression = new Progression();
        let dungeon = { mapRevealed: false };
        let room = {
          lootChest: { type: "gold", state: "closed", row: 3, col: 4 },
        };

        expect(collectRoomLootChest(room, 3.5, 4.5, dungeon,
          dungeonNumber, progression, roll)).toBe(true);
        expect(progression.getGold()).toBe(expectedGold[dungeonNumber][index]);
        expect(room.lootChest.state).toBe("open");
        expect(collectRoomLootChest(room, 3.5, 4.5, dungeon,
          dungeonNumber, progression, roll)).toBe(false);
      }
    }
  });

  it("multiplies both chest payouts and records the displayed loot amount", () => {
    const progress = new Progression();
    progress.setGold(100);
    expect(progress.upgradePlayer("coins", 2)).toBeTrue();
    expect(openRoomChest({ enemyChest: { reward: 200 } }, progress)).toBeTrue();
    expect(progress.getGold()).toBe(400);
    const room = { lootChest: { type: "gold", state: "closed", row: 3, col: 4 } };
    expect(collectRoomLootChest(room, 3.5, 4.5, {}, 1, progress, 0)).toBeTrue();
    expect(room.lootChest.gold).toBe(100);
    expect(progress.getGold()).toBe(500);
  });

  it("reveals the full map when the map chest is collected", function () {
    let progression = new Progression();
    let dungeon = { mapRevealed: false };
    let room = {
      lootChest: { type: "map", state: "closed", row: 3, col: 4 },
    };

    expect(collectRoomLootChest(room, 3.5, 4.5, dungeon,
      1, progression)).toBe(true);
    expect(dungeon.mapRevealed).toBe(true);
    expect(room.lootChest.state).toBe("open");
    expect(progression.getGold()).toBe(0);
  });
});
