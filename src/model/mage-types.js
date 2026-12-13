//Mage types and which picture goes with each one.
//No p5 in this file so it can be tested with Jasmine.

let MAGE_TYPES = {
  fire: "mage-fire-sheet.png",
  ice: "mage-ice-sheet.png",
  mind: "mage-mind-sheet.png",
};

let DEFAULT_MAGE_TYPE = "fire";

//Returns the image file name for a mage type.
//If the type is unknown or missing it falls back to the fire mage.
function getMageImageFile(mageType) {
  if (MAGE_TYPES[mageType]) {
    return MAGE_TYPES[mageType];
  }
  return MAGE_TYPES[DEFAULT_MAGE_TYPE];
}

const BURN_FRACTION = 0.6;
const BURN_TICKS = 4;
const BURN_INTERVAL = 500;
const MAGE_PASSIVES = {
  fire: `Hits burn for ${BURN_FRACTION * 100}% extra damage over 2 seconds.`,
  ice: "Hits slow enemies by 40% for 2 seconds.",
  mind: "Each hit has a 20% chance to stun for 0.75 seconds."
};

function applyMagePassive(enemy, mage, now, hitDamage, roll = Math.random) {
  if (enemy.health <= 0) return;
  if (mage === "fire") {
    // Every landed hit contributes its full burn, including each Volley orb.
    enemy.burns ??= [];
    enemy.burns.push({
      damage: hitDamage * BURN_FRACTION / BURN_TICKS,
      nextTick: now + BURN_INTERVAL,
      remaining: BURN_TICKS
    });
    enemy.burnUntil = now + BURN_TICKS * BURN_INTERVAL;
  } else if (mage === "ice") {
    enemy.chilledUntil = now + 2000;
  } else if (mage === "mind" && roll() < 0.2) {
    enemy.stunnedUntil = now + 750;
  }
}

function tickBurn(enemy, now) {
  if (!enemy.burns?.length || enemy.health <= 0) return 0;
  let damage = 0;
  for (const burn of enemy.burns) {
    while (burn.remaining > 0 && burn.nextTick <= now) {
      burn.nextTick += BURN_INTERVAL;
      burn.remaining--;
      if (!enemy.isBoss || !isBossInvulnerable(enemy)) damage += burn.damage;
    }
  }
  if (!damage && enemy.burnUntil > now) return 0;
  enemy.burns = enemy.burns.filter(burn => burn.remaining > 0);
  damage = Math.min(damage, enemy.health);
  enemy.health -= damage;
  return damage;
}
