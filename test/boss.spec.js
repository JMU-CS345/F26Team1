describe("bossKindForDungeon", function () {
  it("gives dungeon 3 the final boss every time", function () {
    expect(bossKindForDungeon(3, "stone", 0)).toBe("archmage");
    expect(bossKindForDungeon(3, "ice", 0.99)).toBe("archmage");
  });

  it("matches the miniboss to the dungeon theme", function () {
    expect(bossKindForDungeon(1, "stone", 0.5)).toBe("golem");
    expect(bossKindForDungeon(2, "lava", 0.5)).toBe("ember");
    expect(bossKindForDungeon(1, "ice", 0.5)).toBe("wraith");
  });

  it("falls back to a random miniboss for a theme it does not know", function () {
    let kinds = [];
    for (let r = 0; r < 1; r += 0.1) {
      let kind = bossKindForDungeon(1, "swamp", r);
      expect(MINIBOSS_POOL).toContain(kind);
      if (kinds.indexOf(kind) < 0) kinds.push(kind);
    }
    expect(kinds.length).toBe(MINIBOSS_POOL.length);
  });
});

describe("makeBoss", function () {
  it("is a lot tougher and bigger than a normal enemy", function () {
    let boss = makeBoss("golem", 5, 7);
    expect(boss.isBoss).toBe(true);
    expect(boss.health).toBeGreaterThan(COMMON_ENEMY_HEALTH);
    expect(boss.scale).toBeGreaterThan(1);
    expect(ENEMY_HITBOXES.golem.size).toBeGreaterThan(ENEMY_HITBOXES.zombie.size);
    expect(getEnemyDamage("archmage")).toBeGreaterThan(getEnemyDamage("zombie"));
  });

  it("scales boss health and movement speed by dungeon", function () {
    let dungeonTwoBoss = makeBoss("golem", 5, 7, 2);
    let dungeonThreeBoss = makeBoss("archmage", 5, 7, 3);

    expect(dungeonTwoBoss.health).toBe(BOSS_KINDS.golem.health * 2);
    expect(dungeonTwoBoss.maxHealth).toBe(dungeonTwoBoss.health);
    expect(dungeonTwoBoss.speedMultiplier).toBe(1.3);
    expect(dungeonThreeBoss.health).toBe(BOSS_KINDS.archmage.health * 3);
    expect(dungeonThreeBoss.maxHealth).toBe(dungeonThreeBoss.health);
    expect(dungeonThreeBoss.speedMultiplier).toBe(1.5);
  });
});

describe("stepToward", function () {
  it("applies the boss dungeon speed multiplier", function () {
    let boss = makeBoss("golem", 5, 5, 2);
    let next = stepToward(boss, 5, 10, BOSS_KINDS.golem.speed);

    expect(next.col - boss.col).toBeCloseTo(BOSS_KINDS.golem.speed * MOVEMENT_SCALE * 1.3);
  });
});

describe("isExitLocked", function () {
  it("keeps the exit shut while the boss is alive and opens it after", function () {
    let d = generateDungeon(9);
    let room = d.rooms[d.exitRow][d.exitCol];
    let boss = makeBoss("ember", MIDDLE_ROW, MIDDLE_COL);
    room.enemies = [boss];
    expect(isExitLocked(room)).toBe(true);
    boss.health = 0;
    expect(isExitLocked(room)).toBe(false);
  });

  it("never locks a room that is not the exit", function () {
    let d = generateDungeon(9);
    let room = d.rooms[d.startRow][d.startCol];
    room.enemies = [makeBoss("golem", 3, 3)];
    expect(isExitLocked(room)).toBe(false);
  });
});

describe("bossDamageMultiplier", function () {
  it("golem shrugs off hits unless it is dazed", function () {
    let boss = makeBoss("golem", 5, 5);
    expect(bossDamageMultiplier(boss, "sword", null, 5, 4)).toBe(GOLEM_ARMOR);
    boss.mode = "stunned";
    expect(bossDamageMultiplier(boss, "sword", null, 5, 4)).toBe(1);
  });

  it("ember blocks hits from the front but not from behind", function () {
    let boss = makeBoss("ember", 5, 5);
    boss.facingRow = 0;
    boss.facingCol = 1;
    expect(bossDamageMultiplier(boss, "sword", null, 5, 6)).toBe(0);
    expect(bossDamageMultiplier(boss, "sword", null, 5, 4)).toBe(1);
  });

  it("ember ignores fire and hates ice", function () {
    let boss = makeBoss("ember", 5, 5);
    expect(bossDamageMultiplier(boss, "spell", "fire", 5, 4)).toBe(0);
    expect(bossDamageMultiplier(boss, "spell", "ice", 5, 4)).toBe(EMBER_ICE_BONUS);
  });

  it("wraith can only be hurt while solid", function () {
    let boss = makeBoss("wraith", 5, 5);
    boss.mode = "solid";
    expect(bossDamageMultiplier(boss, "sword", null, 5, 4)).toBe(1);
    boss.mode = "gone";
    expect(bossDamageMultiplier(boss, "sword", null, 5, 4)).toBe(0);
  });

  it("archmage cannot be hurt behind his shield", function () {
    let boss = makeBoss("archmage", 5, 5);
    expect(bossDamageMultiplier(boss, "spell", "fire", 5, 4)).toBe(1);
    boss.shielded = true;
    expect(bossDamageMultiplier(boss, "spell", "fire", 5, 4)).toBe(0);
  });
});

describe("updateBoss", function () {
  let anywhere = function () { return true; };

  it("golem winds up, charges, and is dazed after hitting a wall", function () {
    let boss = makeBoss("golem", 5, 5);
    boss.nextMoveAt = 0;
    updateBoss(boss, 5, 10, 1000, anywhere, 0, 0.5);
    expect(boss.mode).toBe("windup");
    updateBoss(boss, 5, 10, 1000 + GOLEM_WINDUP, anywhere, 0, 0.5);
    expect(boss.mode).toBe("charge");
    let step = updateBoss(boss, 5, 10, 1000 + GOLEM_WINDUP + 10, anywhere, 0, 0.5);
    expect(step.col).toBeGreaterThan(5);
    bossHitWall(boss, 2000);
    expect(boss.mode).toBe("stunned");
    updateBoss(boss, 5, 10, 2000 + GOLEM_STUN_TIME, anywhere, 0, 0.5);
    expect(boss.mode).toBe("walk");
  });

  it("wraith goes solid, fades, teleports and comes back", function () {
    let boss = makeBoss("wraith", 5, 5);
    updateBoss(boss, 5, 10, 1000, anywhere, 0, 0.5);
    expect(boss.mode).toBe("solid");
    updateBoss(boss, 5, 10, 1000 + WRAITH_SOLID_TIME, anywhere, 0, 0.5);
    expect(boss.mode).toBe("fade");
    updateBoss(boss, 5, 10, 1000 + WRAITH_SOLID_TIME + WRAITH_FADE_TIME, anywhere, 0, 0.5);
    expect(boss.mode).toBe("gone");
    expect(isBossInvulnerable(boss)).toBe(true);
    updateBoss(boss, 5, 10, 1000 + WRAITH_SOLID_TIME + WRAITH_FADE_TIME + WRAITH_GONE_TIME, anywhere, 0, 0.5);
    expect(boss.mode).toBe("appear");
  });

  it("archmage shields and calls minions at half health, drops it when they die", function () {
    let boss = makeBoss("archmage", 5, 5);
    boss.health = boss.maxHealth / 2;
    let result = updateBoss(boss, 5, 10, 1000, anywhere, 0, 0.5);
    expect(boss.phase).toBe(2);
    expect(boss.shielded).toBe(true);
    expect(result.spawn.length).toBe(2);
    updateBoss(boss, 5, 10, 1100, anywhere, 2, 0.5);
    expect(boss.shielded).toBe(true);
    updateBoss(boss, 5, 10, 1200, anywhere, 0, 0.5);
    expect(boss.shielded).toBe(false);
  });

  it("archmage goes to phase 3 at a quarter health", function () {
    let boss = makeBoss("archmage", 5, 5);
    boss.phase = 2;
    boss.health = boss.maxHealth / 4;
    updateBoss(boss, 5, 10, 1000, anywhere, 0, 0.5);
    expect(boss.phase).toBe(3);
  });
});

describe("boss bolts", function () {
  it("fly toward the player and hit them", function () {
    clearBossBolts();
    let tiles = makeEmptyRoom();
    let boss = makeBoss("wraith", 5, 3);
    fireBossBolt(boss, 5, 7, 0);
    expect(bossBolts.length).toBe(1);
    let hits = 0;
    for (let i = 0; i < 60 && hits === 0; i++) {
      hits = updateBossBolts(tiles, i * 16, 5, 7, 0.6);
    }
    expect(hits).toBe(1);
    expect(bossBolts.length).toBe(0);
  });

  it("break on walls", function () {
    clearBossBolts();
    let tiles = makeEmptyRoom();
    let boss = makeBoss("archmage", 5, 3);
    fireBossBolt(boss, 5, -5, 0);
    for (let i = 0; i < 60; i++) {
      updateBossBolts(tiles, i * 16, 1, 1, 0.6);
    }
    expect(bossBolts.length).toBe(0);
  });
});
