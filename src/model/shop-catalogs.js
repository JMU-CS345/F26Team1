// A price for each purchasable level also defines the level cap.
const PLAYER_UPGRADE_PRICES = [100, 150, 225, 340, 510, 765, 1150, 1725, 2590, 3885];
const PLAYER_UPGRADE_CAPS = { 1: 5, 2: PLAYER_UPGRADE_PRICES.length };
const PLAYER_UPGRADES = {
  health: { name: "Maximum Health", description: "Increases your maximum hearts.", step: 0.20 },
  damage: { name: "Damage", description: "Increases weapon damage.", step: 0.10 },
  defense: { name: "Defense", description: "Reduces incoming damage.", step: 0.10 },
  speed: { name: "Movement Speed", description: "Move faster in towns and dungeons.", step: 0.05 }
};

// Provisional weapon balancing. Each weapon tracks these levels independently.
const WEAPON_UPGRADE_PRICES = [100, 150, 225, 340, 510];
const WEAPON_UPGRADES = {
  damage: { name: "Weapon Damage", step: 0.10 },
  fireRate: { name: "Weapon Hit Rate", step: 0.10 }
};

const STARTER_SPELLS = Object.fromEntries(Object.keys(MAGE_TYPES).map(mage => [
  mage, {
    id: `${mage}-bolt`,
    name: `${mage[0].toUpperCase()}${mage.slice(1)} Bolt`,
    description: "A single-target projectile.",
    mage,
    baseDamage: 10,
    price: 0,
    icon: `assets/shops/spells/${mage}-spell.png`
  }
]));

const STARTER_SWORD = {
  id: "sword",
  name: "Starter Sword",
  description: "A basic short-range sword.",
  baseDamage: 25,
  baseFireRate: 0.8,
  price: 0,
  icon: "assets/shops/weapons/starter-sword.png"
};

const VAMPIRIC_SCYTHE = {
  id: "scythe",
  name: "Vampiric Scythe",
  description: "A dark scythe with life stealing properties",
  baseDamage: 30,
  baseFireRate: 0.143,
  hasHealed: false,
  price: 200,
}

// Spells: { id, name, description, price, icon?, repeatable? }
// Weapons: { id, name, description, price, baseDamage, baseFireRate, icon? }
// IDs identify the same unlock across towns.
// Future spell unlocks should cost less than weapons. Price the next weapon above
// the total cost of fully upgrading the current one across both upgrade tracks.
const SHOP_CATALOGS = {
  1: { spells: Object.values(STARTER_SPELLS), weapons: [STARTER_SWORD] },
  2: { spells: Object.values(STARTER_SPELLS), weapons: [STARTER_SWORD] }
};

// Item definitions keyed by ID: { name, description, sellPrice, permanent, sellable, icon? }
const LOOT_CATALOG = {};
