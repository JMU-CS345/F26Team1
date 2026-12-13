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
      launch(6.65);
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
      launch(6.65);
      updateSpells(room, 0, onHit);
      expect(currentSpells.length).toBe(0);
    }
    expect(onHit).not.toHaveBeenCalled();
  });

  it("keeps moving through open tiles", function () {
    launch(5);
    updateSpells(room, 0, onHit);
    expect(currentSpells[0].col).toBeCloseTo(5 + 0.2 * MOVEMENT_SCALE, 5);
  });
});

describe("Mage spell tiers", () => {
  afterEach(clearSpells);

  it("lands all three shots on a centered slime ten tiles away", () => {
    const slime = { type: "slime", row: 5.4, col: 12.5, health: 100 };
    const room = { tiles: makeEmptyRoom(), enemies: [slime] };
    castSpell(availableSpells("fire")[1], 5.5, 2.5, 0, 0);
    for (let frame = 1; frame <= 85; frame++) {
      updateSpells(room, frame * 16, (enemy, shot) => { enemy.health -= shot.baseDamage; });
    }
    expect(slime.health).toBe(55);
    expect(currentSpells.length).toBe(0);
  });

  for (const mage of ["fire", "ice", "mind"]) {
    it("offers only " + mage + " spells and clears purchased spells on death", () => {
      const progress = new Progression();
      const [orb, volley, blast] = availableSpells(mage);
      expect(availableSpells(mage)).toEqual([orb, volley, blast]);
      expect([orb, volley, blast].every(spell => spell.mage === mage)).toBeTrue();
      expect([orb.price, volley.price, blast.price]).toEqual([0, 400, 1200]);
      progress.buySpell(orb);
      expect(progress.equippedSpell).toBe(orb);
      expect(progress.equipSpell(volley)).toBeFalse();
      progress.setGold(1199);
      expect(progress.buySpell(blast)).toBeFalse();
      progress.setGold(2400);
      expect(progress.buySpell(blast)).toBeTrue();
      expect(progress.buySpell(blast)).toBeFalse();
      expect(progress.getGold()).toBe(1200);
      expect(progress.equippedSpell).toBe(blast);
      expect(availableSpells(mage)).toContain(blast);
      expect(progress.equipSpell(orb)).toBeTrue();
      expect(progress.getGold()).toBe(1200);
      progress.onDeath();
      expect(progress.equippedSpell).toBeNull();
      expect(progress.ownsSpell(blast.id)).toBeFalse();
    });

    it("fires " + mage + " orbs, three independent volley hits and one piercing blast", () => {
      const [orb, volley, blast] = availableSpells(mage);
      const enemy = { type: "zombie", row: 5.5, col: 6.5, health: 100 };
      const room = { tiles: makeEmptyRoom(), enemies: [enemy] };
      const hit = (target, spell) => { target.health -= spell.baseDamage; };
      expect(castSpell(orb, 5.5, 5.5, 100, 5)).toBe(605);
      expect(currentSpells.length).toBe(1);
      clearSpells();
      expect(castSpell(volley, 5.5, 5.5, 0, 5)).toBe(905);
      expect(currentSpells.length).toBe(3);
      currentSpells.forEach((shot, i) => {
        expect(shot.baseDamage).toBe(15);
        expect(shot.radius).toBeCloseTo(0.08);
        expect(shot.rowStep).toBe(0);
        if (i > 0) expect(shot.row - currentSpells[i - 1].row).toBeGreaterThan(2 * shot.radius);
      });
      for (let i = 0; i < 6; i++) updateSpells(room, 10 + i, hit);
      expect(enemy.health).toBe(55);
      expect(currentSpells.length).toBe(0);
      enemy.health = 100;
      room.enemies.push({ ...enemy, col: 8.5 });
      expect(castSpell(blast, 5.5, 5.5, 0, 5)).toBe(1085);
      expect(currentSpells[0].radius).toBe(0.6);
      for (let i = 0; i < Math.ceil(4 / SPELL_STEP); i++) updateSpells(room, 20 + i, hit);
      expect(room.enemies.map(target => target.health)).toEqual([25, 25]);
      expect(currentSpells.length).toBe(1);
      room.tiles[5][10] = WALL;
      updateSpells(room, 50, hit);
      expect(currentSpells.length).toBe(0);
    });
  }
});
