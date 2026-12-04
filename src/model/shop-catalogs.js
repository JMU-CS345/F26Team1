// A price for each purchasable level also defines the level cap.
const PLAYER_UPGRADE_PRICES = [100, 150, 225, 340, 510, 765, 1150, 1725, 2590, 3885];
const PLAYER_UPGRADE_CAPS = { 1: 5, 2: PLAYER_UPGRADE_PRICES.length };
const PLAYER_UPGRADES = {
  health: { name: "Maximum Health", description: "Increases your maximum hearts.", step: 0.20 },
  damage: { name: "Damage", description: "Increases damage dealt to enemies.", step: 0.10 },
  defense: { name: "Defense", description: "Reduces incoming damage.", step: 0.10 },
  speed: { name: "Movement Speed", description: "Move faster in towns and dungeons.", step: 0.05 }
};

// Provisional weapon balancing. Each weapon tracks these levels independently.
const WEAPON_UPGRADE_PRICES = [100, 150, 225, 340, 510];
const WEAPON_UPGRADES = {
  damage: { name: "Weapon Damage", step: 0.10 },
  fireRate: { name: "Weapon Fire Rate", step: 0.10 }
};

// Spells: { id, name, description, price, icon?, repeatable? }
// Weapons: { id, name, description, price, baseDamage, baseFireRate, icon? }
// IDs identify the same unlock across towns.
const SHOP_CATALOGS = {
  1: { spells: [], weapons: [] },
  2: { spells: [], weapons: [] }
};

// Item definitions keyed by ID: { name, description, sellPrice, permanent, sellable, icon? }
const LOOT_CATALOG = {};
