describe("getMageImageFile", function () {
  it("returns the fire image for fire", function () {
    expect(getMageImageFile("fire")).toBe("mage-fire-sheet.png");
  });

  it("returns the ice image for ice", function () {
    expect(getMageImageFile("ice")).toBe("mage-ice-sheet.png");
  });

  it("returns the mind image for mind", function () {
    expect(getMageImageFile("mind")).toBe("mage-mind-sheet.png");
  });

  it("falls back to fire for an unknown type", function () {
    expect(getMageImageFile("water")).toBe("mage-fire-sheet.png");
  });

  it("falls back to fire when no type is given", function () {
    expect(getMageImageFile()).toBe("mage-fire-sheet.png");
  });
});

describe("Mage passives", () => {
  it("burns for 60% of all three Volley hits over two seconds", () => {
    const enemy = { health: 100 };
    for (let i = 0; i < 3; i++) applyMagePassive(enemy, "fire", 0, 15);
    expect(tickBurn(enemy, 499)).toBe(0);
    expect(tickBurn(enemy, 500)).toBe(6.75);
    expect(tickBurn(enemy, 2000)).toBe(20.25);
    expect(tickBurn(enemy, 3000)).toBe(0);
    expect(enemy.health).toBe(73);
  });

  it("keeps separate schedules for an upgraded sword and a later Blast", () => {
    const enemy = { health: 200 };
    applyMagePassive(enemy, "fire", 0, 30);
    applyMagePassive(enemy, "fire", 750, 75);
    expect(tickBurn(enemy, 1000)).toBe(9);
    expect(tickBurn(enemy, 2750)).toBe(54);
    expect(enemy.burns).toEqual([]);
  });

  it("respects boss shields and never awards excess burn damage", () => {
    const boss = { health: 2, isBoss: true, kind: "archmage", shielded: true };
    applyMagePassive(boss, "fire", 0, 25);
    expect(tickBurn(boss, 500)).toBe(0);
    boss.shielded = false;
    expect(tickBurn(boss, 1000)).toBe(2);
    expect(boss.health).toBe(0);
  });

  it("refreshes chill and only stuns on the lowest fifth of rolls", () => {
    const enemy = { health: 100 };
    applyMagePassive(enemy, "ice", 100);
    applyMagePassive(enemy, "ice", 600);
    expect(enemy.chilledUntil).toBe(2600);
    applyMagePassive(enemy, "mind", 600, 10, () => 0.2);
    expect(enemy.stunnedUntil).toBeUndefined();
    applyMagePassive(enemy, "mind", 600, 10, () => 0.19);
    expect(enemy.stunnedUntil).toBe(1350);
  });
});
