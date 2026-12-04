/** Holds currency, upgrades and inventory for one playthrough. */
class Progression {
  /** Start a new playthrough with empty progression. */
  constructor() {
    this.reset();
  }

  /** Clear all progression after victory. */
  reset() {
    this.resetGold();
    this.levels = new Map();
    this.spells = new Map();
    this.weapons = new Map();
    this.inventory = new Map();
  }

  /** Return the current balance. */
  getGold() {
    return this.gold;
  }

  /** Check whether an amount is a nonnegative whole number with exact representation. */
  static validGold(amount) {
    return Number.isSafeInteger(amount) && amount >= 0;
  }

  /** Replace the balance with a validated amount. */
  setGold(amount) {
    if (!Progression.validGold(amount)) return false;
    this.gold = amount === 0 ? 0 : amount;
    return true;
  }

  /** Credit a validated amount, rejecting overflow. */
  addGold(amount) {
    return Progression.validGold(amount) && this.setGold(this.gold + amount);
  }

  /** Reset currency alone. */
  resetGold() {
    this.gold = 0;
  }

  /** Check whether a valid amount can be spent. */
  canAfford(amount) {
    return Progression.validGold(amount) && this.gold >= amount;
  }

  /** Debit a validated amount without overdrawing the balance. */
  spendGold(amount) {
    return this.canAfford(amount) && this.setGold(this.gold - amount);
  }

  /** Read a player's upgrade level. */
  playerLevel(stat) {
    return this.levels.get(stat) ?? 0;
  }

  /** Return the effective stat multiplier, optionally previewing a level. */
  playerMultiplier(stat, level = this.playerLevel(stat)) {
    return 1 + level * (PLAYER_UPGRADES[stat]?.step ?? 0);
  }

  /** Buy the next shared player upgrade level if the current town offers it. */
  upgradePlayer(stat, town = 1) {
    const level = this.playerLevel(stat);
    if (!Object.hasOwn(PLAYER_UPGRADES, stat) || !Object.hasOwn(PLAYER_UPGRADE_CAPS, town) ||
        level >= PLAYER_UPGRADE_CAPS[town] ||
        !this.spendGold(PLAYER_UPGRADE_PRICES[level])) return false;
    this.levels.set(stat, level + 1);
    return true;
  }

  /** Return whether a spell is unlocked. */
  ownsSpell(id) {
    return this.spells.has(id);
  }

  /** Purchase a catalog spell, respecting its repeatable flag. */
  buySpell(spell) {
    if (!spell.id || (this.ownsSpell(spell.id) && spell.repeatable !== true) ||
        !this.spendGold(spell.price)) return false;
    this.spells.set(spell.id, (this.spells.get(spell.id) ?? 0) + 1);
    return true;
  }

  /** Return whether a weapon is owned. */
  ownsWeapon(id) {
    return this.weapons.has(id);
  }

  /** List the definitions of owned weapons. */
  ownedWeapons() {
    return Array.from(this.weapons.values(), ({ definition }) => definition);
  }

  /** Purchase one copy of a weapon. */
  buyWeapon(weapon) {
    if (!weapon.id || this.ownsWeapon(weapon.id) || !this.spendGold(weapon.price)) {
      return false;
    }
    this.weapons.set(weapon.id, { definition: weapon, levels: new Map() });
    return true;
  }

  /** Return the level of one weapon upgrade. */
  weaponLevel(id, stat) {
    return this.weapons.get(id)?.levels.get(stat) ?? 0;
  }

  /** Purchase an upgrade for an owned weapon. */
  upgradeWeapon(id, stat) {
    const weapon = this.weapons.get(id);
    const level = this.weaponLevel(id, stat);
    if (!weapon || !Object.hasOwn(WEAPON_UPGRADES, stat) ||
        !this.spendGold(WEAPON_UPGRADE_PRICES[level])) return false;
    weapon.levels.set(stat, level + 1);
    return true;
  }

  /** Calculate weapon damage with both weapon and player modifiers. Also works for base attacks. */
  effectiveDamage(baseDamage, id, level = this.weaponLevel(id, "damage")) {
    return baseDamage * (1 + level * WEAPON_UPGRADES.damage.step) *
      this.playerMultiplier("damage");
  }

  /** Calculate attacks per unit time, optionally previewing an upgrade. */
  effectiveFireRate(baseFireRate, id, level = this.weaponLevel(id, "fireRate")) {
    return baseFireRate * (1 + level * WEAPON_UPGRADES.fireRate.step);
  }

  /** Add copies to an inventory stack using an item definition with an ID. */
  addItem(item, quantity = item.quantity ?? 1) {
    if (!item.id || !Progression.validGold(quantity) || quantity === 0) return false;
    const previous = this.inventory.get(item.id);
    const total = (previous?.quantity ?? 0) + quantity;
    if (!Progression.validGold(total)) return false;
    this.inventory.set(item.id, { ...(previous ?? item), quantity: total });
    return true;
  }

  /** List the inventory stacks eligible for sale. */
  sellableItems() {
    return Array.from(this.inventory.values()).filter(item =>
      item.sellable === true && !item.equipped && !item.protected &&
      Progression.validGold(item.sellPrice));
  }

  /** Sell a positive quantity of a single eligible stack. */
  sellItem(id, quantity) {
    const item = this.sellableItems().find(entry => entry.id === id);
    if (!item || !Progression.validGold(quantity) || quantity === 0 ||
        quantity > item.quantity || !this.addGold(item.sellPrice * quantity)) return false;
    item.quantity -= quantity;
    if (item.quantity === 0) this.inventory.delete(id);
    return true;
  }

  /** Sell all eligible stacks together, after the caller obtains confirmation. */
  sellAllItems() {
    const items = this.sellableItems();
    const total = items.reduce((sum, item) => sum + item.quantity * item.sellPrice, 0);
    if (!items.length || !this.addGold(total)) return false;
    for (const item of items) this.inventory.delete(item.id);
    return true;
  }

  /** Retain permanent loot and all other progression after death. */
  onDeath() {
    for (const [id, item] of this.inventory) {
      if (item.permanent !== true) this.inventory.delete(id);
    }
  }
}

/** Synchronize live health with progression while preserving missing hearts. */
function applyHealthUpgrade(player, progression) {
  const maximum = PLAYER_MAX_HEALTH * progression.playerMultiplier("health");
  player.health = Math.min(maximum, player.health + maximum - player.maxHealth);
  player.maxHealth = maximum;
}
