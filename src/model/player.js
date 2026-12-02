//Player health. How much health the mage has, getting hurt and healing.
//No p5 in this file so it can be tested with Jasmine.

//How many hearts the mage starts with
let PLAYER_MAX_HEALTH = 5;

//How long the mage is safe after getting hit, in milliseconds.
//Stops one enemy from taking all your hearts in a second.
let HURT_COOLDOWN = 1000;

//How many hearts each enemy takes when it touches you
let ENEMY_DAMAGE = { slime: 1, skeleton: 1, zombie: 2 };

//Makes a fresh player at full health
function makePlayer() {
  return { health: PLAYER_MAX_HEALTH, maxHealth: PLAYER_MAX_HEALTH, hurtUntil: 0 };
}

//True while the mage is still safe from the last hit
function isPlayerSafe(player, now) {
  return now < player.hurtUntil;
}

//Takes hearts away unless the mage is still safe from the last hit.
//Returns true if the hit landed.
function hurtPlayer(player, amount, now) {
  if (isPlayerSafe(player, now)) {
    return false;
  }
  player.health = Math.max(0, player.health - amount);
  player.hurtUntil = now + HURT_COOLDOWN;
  return true;
}

//Gives hearts back, but never more than the max
function healPlayer(player, amount) {
  player.health = Math.min(player.maxHealth, player.health + amount);
}

//Back to full health, used when you finish a dungeon
function restorePlayerHealth(player) {
  player.health = player.maxHealth;
}

//True when the run is over
function isPlayerDead(player) {
  return player.health <= 0;
}

//How many hearts this enemy type takes. Unknown types take 1.
function getEnemyDamage(type) {
  if (ENEMY_DAMAGE[type] === undefined) {
    return 1;
  }
  return ENEMY_DAMAGE[type];
}
