// A price for each purchasable level also defines the level cap.
const PLAYER_UPGRADE_PRICES = [100, 150, 225, 340, 510, 765, 1150, 1725, 2590, 3885];
const PLAYER_UPGRADE_CAPS = { 1: 5, 2: PLAYER_UPGRADE_PRICES.length };
const PLAYER_UPGRADES = {
  health: { name: "Maximum Health", description: "Increases your maximum hearts.", step: 0.20 },
  coins: {
    name: "Coin Multiplier", description: "More gold from enemies and chests.",
    step: 1, prices: [100, 300, 600, 1000, 1500]
  },
  defense: { name: "Defense", description: "Reduces incoming damage.", step: 0.10 },
  speed: { name: "Movement Speed", description: "Move faster in towns and dungeons.", step: 0.05 }
};

// Provisional weapon balancing. Each weapon tracks these levels independently.
const WEAPON_UPGRADE_PRICES = [100, 150, 225, 340, 510];
const WEAPON_UPGRADES = {
  damage: { name: "Weapon Damage", step: 0.20 },
  fireRate: { name: "Weapon Hit Rate", step: 0.10 }
};

const ORB_COOLDOWN = 600;
// Names and icon basenames follow the mage order below. Size is relative to the Orb.
const SPELL_MAGES = ["fire", "ice", "mind"];
const SPELL_TIERS = [
  { id: "bolt", price: 0, baseDamage: 10, count: 1, size: 1, cooldown: 1,
    description: "Single orb", names: ["Fire Orb", "Ice Orb", "Psychic Orb"],
    icons: ["fire-spell", "ice-spell", "mind-spell"] },
  { id: "volley", price: 400, baseDamage: 15, count: 3, size: 0.32,
    spacing: 0.22, cooldown: 1.5, description: "Three parallel orbs",
    names: ["Flame Volley", "Frost Volley", "Psychic Volley"],
    icons: ["flame-volley", "frost-volley", "mind-volley"] },
  { id: "blast", price: 1200, baseDamage: 75, count: 1, size: 2.4,
    piercing: true, cooldown: 1.8, description: "Piercing orb",
    names: ["Inferno Blast", "Glacial Blast", "Psychic Blast"],
    icons: ["inferno-blast", "glacial-blast", "psychic-blast"] }
];

const SPELL_CATALOG = SPELL_MAGES.flatMap((mage, i) =>
  SPELL_TIERS.map(({ names, icons, ...tier }) => ({
    ...tier, id: `${mage}-${tier.id}`, mage, name: names[i],
    icon: `assets/shops/spells/${icons[i]}.png`,
    cooldownMs: ORB_COOLDOWN * tier.cooldown
  })));

const STARTER_SPELLS = Object.fromEntries(SPELL_CATALOG
  .filter(spell => spell.id === `${spell.mage}-bolt`).map(spell => [spell.mage, spell]));

function availableSpells(mage) {
  return SPELL_CATALOG.filter(spell => spell.mage === mage);
}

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
  icon: "assets/shops/weapons/vampiric-scythe.png"
};

// Both towns stock every weapon in this list.
const WEAPON_CATALOG = [STARTER_SWORD, VAMPIRIC_SCYTHE];
