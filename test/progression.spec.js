describe("Progression", () => {
  let progress;
  const weapon = { id: "staff", price: 250, baseDamage: 20, baseFireRate: 2 };
  const spell = { id: "spark", price: 100 };
  const loot = { id: "shard", quantity: 3, sellPrice: 25, sellable: true };

  beforeEach(() => { progress = new Progression(); });

  it("starts at zero and supports adding, setting, spending and resetting gold", () => {
    expect(progress.getGold()).toBe(0);
    expect(progress.addGold(25)).toBeTrue();
    expect(progress.setGold(80)).toBeTrue();
    expect(progress.canAfford(80)).toBeTrue();
    expect(progress.spendGold(30)).toBeTrue();
    expect(progress.getGold()).toBe(50);
    expect(progress.spendGold(51)).toBeFalse();
    expect(progress.getGold()).toBe(50);
    progress.resetGold();
    expect(progress.getGold()).toBe(0);
  });

  it("rejects invalid gold values and balances beyond safe integer precision", () => {
    for (const amount of [-1, Infinity, NaN, 1.2, "10", null, undefined]) {
      expect(progress.addGold(amount)).toBeFalse();
      expect(progress.spendGold(amount)).toBeFalse();
      expect(progress.setGold(amount)).toBeFalse();
    }
    progress.setGold(Number.MAX_SAFE_INTEGER);
    expect(progress.addGold(1)).toBeFalse();
    expect(progress.getGold()).toBe(Number.MAX_SAFE_INTEGER);
  });

  it("charges every configured price and applies additive multipliers to every upgrade", () => {
    const prices = [100, 150, 225, 340, 510];
    const increments = { health: 0.2, defense: 0.1, speed: 0.05 };
    for (const [stat, step] of Object.entries(increments)) {
      expect(progress.playerMultiplier(stat)).toBe(1);
      prices.forEach((price, i) => {
        progress.setGold(price - 1);
        expect(progress.upgradePlayer(stat)).toBeFalse();
        expect(progress.playerLevel(stat)).toBe(i);
        expect(progress.getGold()).toBe(price - 1);

        progress.setGold(price);
        expect(progress.upgradePlayer(stat)).toBeTrue();
        expect(progress.playerLevel(stat)).toBe(i + 1);
        expect(progress.getGold()).toBe(0);
        expect(progress.playerMultiplier(stat)).toBeCloseTo(1 + (i + 1) * step);
      });
      progress.setGold(999);
      expect(progress.upgradePlayer(stat)).toBeFalse();
      expect(progress.getGold()).toBe(999);
    }
  });

  it("caps the coin multiplier at 6x across towns and keeps it on death", () => {
    [100, 300, 600, 1000, 1500].forEach((price, i) => {
      progress.setGold(price - 1);
      expect(progress.upgradePlayer("coins")).toBeFalse();
      progress.setGold(price);
      expect(progress.upgradePlayer("coins")).toBeTrue();
      expect(progress.getGold()).toBe(0);
      expect(progress.playerMultiplier("coins")).toBe(i + 2);
    });
    progress.setGold(5000);
    expect(progress.upgradePlayer("coins", 1)).toBeFalse();
    expect(progress.upgradePlayer("coins", 2)).toBeFalse();
    expect(progress.getGold()).toBe(5000);
    progress.onDeath();
    progress.rewardDefeat({}, 1);
    progress.rewardDefeat({ isBoss: true }, 2);
    expect(progress.getGold()).toBe(1260);
    progress.reset();
    expect(progress.playerMultiplier("coins")).toBe(1);
  });

  it("unlocks five additional levels only in Town 2", () => {
    const prices = [765, 1150, 1725, 2590, 3885];
    for (const [stat, maximum] of Object.entries({
      health: 3, defense: 2, speed: 1.5
    })) {
      progress.setGold(2000);
      for (let level = 0; level < 5; level++) {
        expect(progress.upgradePlayer(stat, 1)).toBeTrue();
      }
      prices.forEach(price => {
        progress.setGold(price);
        expect(progress.upgradePlayer(stat, 1)).toBeFalse();
        expect(progress.getGold()).toBe(price);
        expect(progress.upgradePlayer(stat, 2)).toBeTrue();
        expect(progress.getGold()).toBe(0);
      });
      expect(progress.playerLevel(stat)).toBe(10);
      expect(progress.playerMultiplier(stat)).toBeCloseTo(maximum);
      progress.setGold(5000);
      expect(progress.upgradePlayer(stat, 2)).toBeFalse();
      expect(progress.getGold()).toBe(5000);
    }
  });

  it("shares upgrade levels and prices between towns", () => {
    progress.setGold(475);
    expect(progress.upgradePlayer("defense", 1)).toBeTrue();
    expect(progress.upgradePlayer("defense", 1)).toBeTrue();
    expect(progress.playerLevel("defense")).toBe(2);
    expect(progress.upgradePlayer("defense", 2)).toBeTrue();
    expect(progress.getGold()).toBe(0);
  });

  it("adds new maximum health to current health while preserving missing health", () => {
    const player = makePlayer();
    hurtPlayer(player, 2, 0);
    progress.addGold(100);
    progress.upgradePlayer("health");
    applyHealthUpgrade(player, progress);
    applyHealthUpgrade(player, progress);
    expect(player.maxHealth).toBe(6);
    expect(player.health).toBe(4);
    const respawn = makePlayer();
    applyHealthUpgrade(respawn, progress);
    expect(respawn.health).toBe(6);
  });

  it("increases damage by 20% per blacksmith level only for that weapon", () => {
    progress.setGold(2000);
    expect(progress.upgradeWeapon(weapon.id, "damage")).toBeFalse();
    expect(progress.buyWeapon(weapon)).toBeTrue();
    expect(progress.buyWeapon({ ...weapon, id: "other" })).toBeTrue();
    for (let i = 0; i < 3; i++) expect(progress.upgradeWeapon(weapon.id, "damage")).toBeTrue();
    expect(progress.upgradePlayer("damage")).toBeFalse();
    expect(progress.upgradeWeapon(weapon.id, "fireRate")).toBeTrue();
    expect(progress.effectiveDamage(20, weapon.id)).toBeCloseTo(32);
    expect(progress.effectiveDamage(20, "other")).toBeCloseTo(20);
    expect(progress.effectiveFireRate(2, weapon.id)).toBeCloseTo(2.2);
    expect(progress.effectiveFireRate(2, "other")).toBe(2);
    expect(progress.ownedWeapons().length).toBe(2);
  });

  it("charges once for unique weapons and spells and supports repeatable spells", () => {
    expect(progress.buySpell(spell)).toBeFalse();
    expect(progress.buyWeapon(weapon)).toBeFalse();
    progress.setGold(500);
    expect(progress.buyWeapon(weapon)).toBeTrue();
    expect(progress.buyWeapon(weapon)).toBeFalse();
    expect(progress.buySpell(spell)).toBeTrue();
    expect(progress.buySpell(spell)).toBeFalse();
    expect(progress.buySpell({ ...spell, repeatable: true })).toBeTrue();
    expect(progress.getGold()).toBe(50);
  });

  it("sells valid quantities, protects restricted items and can sell all eligible stacks", () => {
    progress.addItem(loot);
    progress.addItem({ ...loot, id: "other", quantity: 2, sellPrice: 10 });
    progress.addItem({ ...loot, id: "bound", sellable: false });
    progress.addItem({ ...loot, id: "equipped", equipped: true });
    progress.addItem({ ...loot, id: "quest", protected: true });
    for (const quantity of [0, -1, 4, 1.5, NaN, 1n]) {
      expect(progress.sellItem(loot.id, quantity)).toBeFalse();
    }
    for (const id of ["bound", "equipped", "quest"]) {
      expect(progress.sellItem(id, 1)).toBeFalse();
    }
    expect(progress.addItem(loot, 1n)).toBeFalse();
    expect(progress.getGold()).toBe(0);
    expect(progress.sellItem(loot.id, 2)).toBeTrue();
    expect(progress.getGold()).toBe(50);
    expect(progress.sellableItems().find(item => item.id === loot.id).quantity).toBe(1);
    expect(progress.sellAllItems()).toBeTrue();
    expect(progress.getGold()).toBe(95);
    expect(progress.sellableItems()).toEqual([]);
    expect([...progress.inventory.keys()]).toEqual(["bound", "equipped", "quest"]);
  });

  it("scales defeat rewards and lets the mage spend them on upgrades", () => {
    progress.rewardDefeat({}, 1);
    expect(progress.getGold()).toBe(10);
    expect(progress.upgradePlayer("health")).toBeFalse();
    progress.rewardDefeat({ isBoss: true }, 1);
    expect(progress.upgradePlayer("health")).toBeTrue();
    expect(progress.getGold()).toBe(10);
    progress.rewardDefeat({}, 2);
    progress.rewardDefeat({ isBoss: true }, 2);
    expect(progress.getGold()).toBe(230);
    progress.rewardDefeat({}, 3);
    expect(progress.getGold()).toBe(260);
  });

  it("preserves only player stats on death and clears everything on replay", () => {
    progress.setGold(1000);
    progress.upgradePlayer("health");
    progress.buySpell(spell);
    progress.buyWeapon(weapon);
    progress.upgradeWeapon(weapon.id, "damage");
    progress.addItem(loot);
    progress.addItem({ ...loot, id: "relic", permanent: true });
    expect(progress.getGold()).toBe(450);
    progress.onDeath();

    expect(progress.getGold()).toBe(0);
    const mage = makePlayer();
    applyHealthUpgrade(mage, progress);
    expect(mage.maxHealth).toBe(PLAYER_MAX_HEALTH * 1.2);
    expect(mage.health).toBe(mage.maxHealth);
    expect(progress.playerLevel("health")).toBe(1);
    expect(progress.ownsSpell(spell.id)).toBeFalse();
    expect(progress.ownsWeapon(weapon.id)).toBeFalse();
    expect(progress.weaponLevel(weapon.id, "damage")).toBe(0);
    expect(progress.inventory.size).toBe(0);

    progress.reset();
    expect(progress.getGold()).toBe(0);
    expect(progress.playerLevel("health")).toBe(0);
    expect(progress.ownsSpell(spell.id)).toBeFalse();
    expect(progress.ownedWeapons()).toEqual([]);
    expect(progress.weaponLevel(weapon.id, "damage")).toBe(0);
    expect(progress.inventory.size).toBe(0);
  });
});
