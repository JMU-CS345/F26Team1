// Prices are per copy. Sales use base prices even with a dungeon coin upgrade.
function collectible(id, name, rarity, sellPrice, description) {
  return { id, name, rarity, sellPrice, description, icon: `assets/loot/${id}.png`,
    permanent: false, sellable: true };
}

const LOOT_CATALOG = Object.fromEntries([
  collectible("copper-ore", "Copper Ore", "Common", 10, "A rough nugget streaked with copper."),
  collectible("iron-ore", "Iron Ore", "Common", 15, "Dense ore prized by village smiths."),
  collectible("ancient-coin", "Ancient Coin", "Uncommon", 25, "A worn token of a forgotten kingdom."),
  collectible("silver-ore", "Silver Ore", "Uncommon", 35, "A bright vein of silver in dark stone."),
  collectible("amethyst", "Amethyst", "Rare", 60, "A violet gem with a cloudy heart."),
  collectible("ruby", "Ruby", "Rare", 85, "A scarlet jewel warm to the touch."),
  collectible("ancient-relic", "Ancient Relic", "Epic", 150, "A fragment etched with lost runes."),
  collectible("arcane-crystal", "Arcane Crystal", "Legendary", 300, "Starlight trapped in a crystal.")
].map(item => [item.id, item]));

const ROOM_LOOT_MIN = 2;
const ROOM_LOOT_MAX = 4;
// Percentages per dungeon, in the same order as LOOT_RARITIES.
const LOOT_RARITIES = ["Common", "Uncommon", "Rare", "Epic", "Legendary"];
const LOOT_WEIGHTS = {
  1: [60, 28, 10, 1.8, 0.2],
  2: [40, 35, 19, 5, 1],
  3: [25, 30, 30, 12, 3]
};

function rollLoot(level, rarityRoll, itemRoll) {
  let threshold = 0;
  const index = LOOT_WEIGHTS[level].findIndex(weight => {
    threshold += weight;
    return rarityRoll * 100 < threshold;
  });
  const pool = Object.values(LOOT_CATALOG).filter(item => item.rarity === LOOT_RARITIES[index]);
  return pool[Math.floor(itemRoll * pool.length)].id;
}

function lootAt(room, row, col) {
  return room.collectibles?.some(drop => drop.row === row && drop.col === col);
}

// Decor generation guarantees connected floor. Reserve positions before enemies and chests.
function placeRoomLoot(room, level, seed) {
  if (room.collectibles) return;
  const candidates = [];
  for (let row = 2; row < ROOM_ROWS - 2; row++) {
    for (let col = 2; col < ROOM_COLS - 2; col++) {
      if (!chestTileIsAvailable(room, row, col)) continue;
      if (!isWalkable(room.tiles, row - 1, col) || !isWalkable(room.tiles, row + 1, col) ||
          !isWalkable(room.tiles, row, col - 1) || !isWalkable(room.tiles, row, col + 1)) continue;
      candidates.push({ row, col });
    }
  }
  room.collectibles = [];
  const count = randomInt(ROOM_LOOT_MIN, ROOM_LOOT_MAX);
  if (candidates.length < count) console.warn("Too few clear loot tiles", seed, room.row, room.col);
  for (let i = 0; i < count && candidates.length; i++) {
    const [position] = candidates.splice(randomInt(0, candidates.length - 1), 1);
    room.collectibles.push({
      ...position, instanceId: `${seed}:${room.row}:${room.col}:${i}`,
      itemId: rollLoot(level, nextRandom(), nextRandom()), phase: nextRandom() * Math.PI * 2
    });
  }
}

function collectNearbyLoot(room, row, col, progress) {
  const index = room.collectibles.findIndex(drop =>
    Math.hypot(drop.row + 0.5 - row, drop.col + 0.5 - col) <= 0.55);
  if (index < 0) return null;
  const item = LOOT_CATALOG[room.collectibles[index].itemId];
  if (!progress.addItem(item)) return null;
  room.collectibles.splice(index, 1);
  return item;
}
