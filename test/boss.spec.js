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

  it("ember shrugs off the sword and fire, ice gets through, returned fireballs land", function () {
    let boss = makeBoss("ember", 5, 5);
    expect(bossDamageMultiplier(boss, "sword", null, 5, 6)).toBe(0);
    expect(bossDamageMultiplier(boss, "spell", "fire", 5, 4)).toBe(0);
    expect(bossDamageMultiplier(boss, "spell", "ice", 5, 4)).toBe(1);
    expect(bossDamageMultiplier(boss, "spell", "mind", 5, 4)).toBe(0.5);
    expect(bossDamageMultiplier(boss, "fireball", null, 5, 4)).toBe(1);
  });

  it("ember facing snaps to the four sprite directions", function () {
    let boss = makeBoss("ember", 5, 5);
    boss.facingRow = 0.3;
    boss.facingCol = 0.9;
    expect(facingName(boss)).toBe("right");
    boss.facingRow = -0.8;
    boss.facingCol = 0.2;
    expect(facingName(boss)).toBe("back");
    boss.facingRow = 0.9;
    boss.facingCol = -0.1;
    expect(facingName(boss)).toBe("front");
    boss.facingRow = 0.1;
    boss.facingCol = -0.9;
    expect(facingName(boss)).toBe("left");
  });

  it("ember throws a fireball after a windup and keeps his distance", function () {
    clearBossBolts();
    let boss = makeBoss("ember", 5, 5);
    let canStand = function () { return true; };
    //Far away, he walks in
    let step = updateBoss(boss, 5, 15, 0, canStand, 0, 0.5);
    expect(step.col).toBeGreaterThan(5);
    //Too close, he backs off
    step = updateBoss(boss, 5, 6, 10, canStand, 0, 0.5);
    expect(step.col).toBeLessThan(5);
    //Throw time: windup first, then the fireball
    updateBoss(boss, 5, 10, 1000, canStand, 0, 0.5);
    expect(boss.mode).toBe("windup");
    expect(bossBolts.length).toBe(0);
    updateBoss(boss, 5, 10, 1000 + EMBER_WINDUP, canStand, 0, 0.5);
    expect(boss.mode).toBe("walk");
    expect(bossBolts.length).toBe(1);
    expect(bossBolts[0].kind).toBe("fireball");
    expect(bossBolts[0].colStep).toBeGreaterThan(0);
    clearBossBolts();
  });

  it("fireballs bend toward the player but not once they are sent back", function () {
    clearBossBolts();
    let d = generateDungeon(9);
    let tiles = d.rooms[d.startRow][d.startCol].tiles;
    bossBolts.push({ kind: "fireball", row: 5, col: 2, rowStep: 0, colStep: FIREBALL_SPEED, reflected: false, homing: true, burns: false, expiresAt: 9999 });
    //Player is above the line of flight, the fireball should start curving up
    updateBossBolts(tiles, 100, 3, 6, 0.6);
    expect(bossBolts[0].rowStep).toBeLessThan(0);
    let speed = Math.sqrt(bossBolts[0].rowStep * bossBolts[0].rowStep + bossBolts[0].colStep * bossBolts[0].colStep);
    expect(speed).toBeCloseTo(FIREBALL_SPEED, 5);
    //It cannot turn more than the limit in one frame
    expect(Math.abs(Math.atan2(bossBolts[0].rowStep, bossBolts[0].colStep))).toBeCloseTo(FIREBALL_TURN, 5);
    bossBolts[0].reflected = true;
    let before = bossBolts[0].rowStep;
    updateBossBolts(tiles, 101, 1, 6, 0.6);
    expect(bossBolts[0].rowStep).toBe(before);
    clearBossBolts();
  });

  it("a dodged fireball burns the floor in dungeon 2 but not in dungeon 1", function () {
    clearBossBolts();
    clearFirePatches();
    let d = generateDungeon(9);
    let tiles = d.rooms[d.startRow][d.startCol].tiles;
    let early = makeBoss("ember", 5, 5, 1);
    fireBossBolt(early, 5, 9, 0);
    expect(bossBolts[0].burns).toBe(false);
    updateBossBolts(tiles, 5000, 1, 1, 0.6);
    expect(firePatches.length).toBe(0);
    let later = makeBoss("ember", 5, 5, 2);
    fireBossBolt(later, 5, 9, 0);
    expect(bossBolts[0].burns).toBe(true);
    updateBossBolts(tiles, 5000, 1, 1, 0.6);
    expect(firePatches.length).toBe(1);
    //Standing in it hurts, and it goes out after a while
    expect(updateFirePatches(5100, firePatches[0].row, firePatches[0].col, 0.6)).toBe(1);
    expect(updateFirePatches(5100, 1, 1, 0.6)).toBe(0);
    expect(updateFirePatches(5000 + FIRE_PATCH_TIME + 1, firePatches[0].row, firePatches[0].col, 0.6)).toBe(0);
    expect(firePatches.length).toBe(0);
  });

  it("ember throws faster after every return and doubles up when low in dungeon 1", function () {
    clearBossBolts();
    let boss = makeBoss("ember", 5, 5, 1);
    let fresh = emberThrowEvery(boss);
    boss.returns = 2;
    expect(emberThrowEvery(boss)).toBeLessThan(fresh);
    fireBossBolt(boss, 5, 9, 0);
    let fast = Math.sqrt(bossBolts[0].rowStep * bossBolts[0].rowStep + bossBolts[0].colStep * bossBolts[0].colStep);
    expect(fast).toBeGreaterThan(FIREBALL_SPEED);
    clearBossBolts();
    emberThrow(boss, 5, 9, 0);
    expect(bossBolts.length).toBe(1);
    boss.health = boss.maxHealth * EMBER_DOUBLE_THROW_HEALTH;
    clearBossBolts();
    emberThrow(boss, 5, 9, 0);
    expect(bossBolts.length).toBe(2);
    expect(bossBolts[0].homing).toBe(false);
    expect(bossBolts[1].homing).toBe(true);
    //Dungeon 2 keeps it to one even when low
    let later = makeBoss("ember", 5, 5, 2);
    later.health = 1;
    clearBossBolts();
    emberThrow(later, 5, 9, 0);
    expect(bossBolts.length).toBe(1);
    clearBossBolts();
  });

  it("a sword swing sends a nearby fireball back at ember and it hurts him", function () {
    clearBossBolts();
    let boss = makeBoss("ember", 5, 9);
    bossBolts.push({ kind: "fireball", row: 5, col: 5.5, rowStep: 0, colStep: -FIREBALL_SPEED, reflected: false, expiresAt: 9999 });
    bossBolts.push({ kind: "fireball", row: 5, col: 1, rowStep: 0, colStep: -FIREBALL_SPEED, reflected: false, expiresAt: 9999 });
    expect(reflectBoltsNearPlayer(5, 5, boss, 0)).toBe(1);
    expect(bossBolts[0].reflected).toBe(true);
    expect(bossBolts[0].colStep).toBeGreaterThan(0);
    expect(bossBolts[1].reflected).toBe(false);
    //A returned fireball flies past the player and lands on the boss
    let d = generateDungeon(9);
    let tiles = d.rooms[d.startRow][d.startCol].tiles;
    let landed = 0;
    for (let i = 0; i < 40 && landed === 0; i++) {
      updateBossBolts(tiles, 100 + i, 5, 5, 0.6, boss, function () { landed++; });
    }
    expect(landed).toBe(1);
    clearBossBolts();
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
