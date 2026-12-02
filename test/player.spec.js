describe("makePlayer", function () {
  it("starts a new run at full health", function () {
    let player = makePlayer();
    expect(player.health).toBe(PLAYER_MAX_HEALTH);
    expect(player.maxHealth).toBe(PLAYER_MAX_HEALTH);
    expect(isPlayerDead(player)).toBe(false);
  });
});

describe("hurtPlayer", function () {
  it("takes hearts away when an enemy hits you", function () {
    let player = makePlayer();
    let landed = hurtPlayer(player, 1, 500);
    expect(landed).toBe(true);
    expect(player.health).toBe(PLAYER_MAX_HEALTH - 1);
  });

  it("does not let a second hit land during the cooldown", function () {
    let player = makePlayer();
    hurtPlayer(player, 1, 500);
    let landed = hurtPlayer(player, 1, 500 + HURT_COOLDOWN - 1);
    expect(landed).toBe(false);
    expect(player.health).toBe(PLAYER_MAX_HEALTH - 1);
  });

  it("lets a hit land again once the cooldown is over", function () {
    let player = makePlayer();
    hurtPlayer(player, 1, 500);
    let landed = hurtPlayer(player, 1, 500 + HURT_COOLDOWN);
    expect(landed).toBe(true);
    expect(player.health).toBe(PLAYER_MAX_HEALTH - 2);
  });

  it("never goes below zero and counts as dead at zero", function () {
    let player = makePlayer();
    hurtPlayer(player, PLAYER_MAX_HEALTH + 3, 0);
    expect(player.health).toBe(0);
    expect(isPlayerDead(player)).toBe(true);
  });

  it("takes more hearts from a zombie than a slime", function () {
    expect(getEnemyDamage("zombie")).toBeGreaterThan(getEnemyDamage("slime"));
    expect(getEnemyDamage("skeleton")).toBe(ENEMY_DAMAGE.skeleton);
    expect(getEnemyDamage("dragon")).toBe(1);
  });
});

describe("healPlayer", function () {
  it("gives hearts back but never more than the max", function () {
    let player = makePlayer();
    hurtPlayer(player, 3, 0);
    healPlayer(player, 1);
    expect(player.health).toBe(PLAYER_MAX_HEALTH - 2);
    healPlayer(player, 10);
    expect(player.health).toBe(PLAYER_MAX_HEALTH);
  });

  it("goes back to full when a dungeon is finished", function () {
    let player = makePlayer();
    hurtPlayer(player, 4, 0);
    restorePlayerHealth(player);
    expect(player.health).toBe(player.maxHealth);
  });
});
