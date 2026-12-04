describe("Starter spell projectiles", function () {
  let room;
  let onHit;

  beforeEach(function () {
    room = { tiles: makeEmptyRoom(), enemies: [] };
    onHit = jasmine.createSpy("onHit").and.callFake(enemy => { enemy.health -= STARTER_SPELLS.fire.baseDamage; });
    clearSpells();
  });

  afterEach(function () {
    clearSpells();
  });

  function launch(col) {
    currentSpells.push({ row: 5.5, col, rowStep: 0, colStep: SPELL_STEP, expiresAt: 1000 });
  }

  it("disappears on the first enemy hit and takes ten hits against a fresh zombie", function () {
    const zombie = { type: "zombie", row: 5.5, col: 7.5, health: COMMON_ENEMY_HEALTH };
    const behind = { ...zombie };
    room.enemies = [zombie, behind];
    for (let hit = 1; hit <= 10; hit++) {
      launch(6.6);
      updateSpells(room, hit, onHit);
      expect(currentSpells.length).toBe(0);
      expect(zombie.health).toBe(COMMON_ENEMY_HEALTH - hit * STARTER_SPELLS.fire.baseDamage);
    }
    expect(onHit.calls.count()).toBe(10);
    expect(behind.health).toBe(COMMON_ENEMY_HEALTH);
  });

  it("disappears on walls and solid objects without hitting enemies behind them", function () {
    for (const tile of [WALL, SOLID]) {
      room.tiles[5][7] = tile;
      room.enemies = [{ type: "zombie", row: 5.5, col: 7.6, health: COMMON_ENEMY_HEALTH }];
      launch(6.6);
      updateSpells(room, 0, onHit);
      expect(currentSpells.length).toBe(0);
    }
    expect(onHit).not.toHaveBeenCalled();
  });

  it("keeps moving through open tiles", function () {
    launch(5);
    updateSpells(room, 0, onHit);
    expect(currentSpells[0].col).toBeCloseTo(5.2);
  });
});
