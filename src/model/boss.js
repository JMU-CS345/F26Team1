//Bosses. Each dungeon ends in a boss room and each boss has its own trick.
//A boss is a normal enemy object with a few extra fields, so the sword, spells,
//hit flash and health bar all work on it. The extra behavior lives here.
//No p5 in this file so it can be tested with Jasmine.

//How big (tiles), how tough and what each boss says when you walk in.
//Figuring out how to beat each one is part of the fight, so no hints here.
let BOSS_KINDS = {
  golem: {
    name: "Stone Golem", health: 160, damage: 2, speed: 0.012, scale: 2, hitbox: 1.4,
    line: "The floor shakes. Something made of stone is waking up."
  },
  ember: {
    name: "Ember Knight", health: 180, damage: 2, speed: 0.03, scale: 2, hitbox: 1.2,
    line: "A knight in cracked black armor turns to face you. Heat rolls off him."
  },
  wraith: {
    name: "Frost Wraith", health: 140, damage: 1, speed: 0.02, scale: 2, hitbox: 1.2,
    line: "The air goes cold. A pale shape drifts out of the wall."
  },
  archmage: {
    name: "Dark Archmage", health: 600, damage: 3, speed: 0.018, scale: 4, hitbox: 1.8,
    line: "So the little mage made it this far. Let us end this."
  }
};

//Each dungeon theme has its own miniboss
let THEME_BOSS = { stone: "golem", lava: "ember", ice: "wraith" };
let MINIBOSS_POOL = ["golem", "ember", "wraith"];

//How much of a hit gets through in each situation
let GOLEM_ARMOR = 0.3;        //Golem takes this much unless it is dazed
//Ember only really gets hurt by his own fireballs knocked back at him with the sword
let EMBER_SPELL_DAMAGE = { fire: 0, ice: 1, mind: 0.5 };
let EMBER_RETURNS_TO_KILL = 4;  //Returned fireballs it takes, whatever his health is
let EMBER_THROW_EVERY = 2200;
let EMBER_WINDUP = 450;
let EMBER_KEEP_DISTANCE = 4;    //Tiles he tries to stay away from you
let EMBER_SPEEDUP = 0.2;        //Every return makes the next throw this much faster
let EMBER_DOUBLE_THROW_HEALTH = 0.25; //Below this he throws two at once (dungeon 1 only)
let FIREBALL_LIFE = 2800;       //A fireball burns out after this long
let FIREBALL_TURN = 0.028;      //Radians per frame a fireball can bend toward you
let FIRE_PATCH_TIME = 3000;     //A dodged fireball burns the floor this long (dungeon 2 and up)
let FIRE_PATCH_SIZE = 1.1;      //Tiles across
let BOSS_KNOCKBACK = 0.15;    //Bosses barely move when hit

//Timings in milliseconds
let GOLEM_CHARGE_EVERY = 3500;
let GOLEM_WINDUP = 700;
let GOLEM_CHARGE_TIME = 2500;    //Longest a charge can go on without hitting a wall
let GOLEM_STUN_TIME = 2200;
let WRAITH_SOLID_TIME = 3000;
let WRAITH_FADE_TIME = 500;
let WRAITH_GONE_TIME = 900;
let WRAITH_SHOT_EVERY = 1400;
let ARCHMAGE_SHOT_EVERY = 1400;
let ARCHMAGE_FAST_SHOT_EVERY = 800;
let ARCHMAGE_TELEPORT_EVERY = 5000;
let ARCHMAGE_CHARGE_EVERY = 4000;

//Bolts the bosses shoot at the player
let bossBolts = [];
let firePatches = [];
let BOLT_SPEED = 0.12 * MOVEMENT_SCALE;
let BOLT_SIZE = 0.3;
let FIREBALL_SPEED = 0.08 * MOVEMENT_SCALE;   //Slow enough to time a swing
let RETURN_SPEED = 0.2 * MOVEMENT_SCALE;      //Fast on the way back
let REFLECT_REACH = 1.5;        //How close a fireball has to be to the player to get hit back

//Let the rest of the game know how big the bosses are and how hard they hit.
//These maps live in enemy.js and player.js and already handle the small enemies.
for (let kind in BOSS_KINDS) {
  ENEMY_HITBOXES[kind] = { size: BOSS_KINDS[kind].hitbox, rowOffset: 0, colOffset: 0 };
  ENEMY_DAMAGE[kind] = BOSS_KINDS[kind].damage;
}

//Picks which miniboss guards this dungeon. randomValue is 0 to 1 so tests can pin it.
function pickMiniboss(randomValue) {
  let index = Math.floor(randomValue * MINIBOSS_POOL.length);
  if (index >= MINIBOSS_POOL.length) {
    index = MINIBOSS_POOL.length - 1;
  }
  return MINIBOSS_POOL[index];
}

//Dungeon 3 gets the final boss. The others get the miniboss that fits the theme,
//and a random one if the theme is something new.
function bossKindForDungeon(dungeonNumber, theme, randomValue) {
  if (dungeonNumber >= 3) {
    return "archmage";
  }
  if (THEME_BOSS[theme]) {
    return THEME_BOSS[theme];
  }
  return pickMiniboss(randomValue);
}

//Makes the boss enemy object. Same shape as spawnEnemies makes, plus boss fields.
function makeBoss(kind, row, col, dungeonNumber = 1) {
  let info = BOSS_KINDS[kind];
  let difficulty = enemyDifficultyForDungeon(dungeonNumber);
  return {
    type: kind,
    kind: kind,
    isBoss: true,
    row: row,
    col: col,
    health: info.health * difficulty.health,
    maxHealth: (info.maxHealth || info.health) * difficulty.health,
    speedMultiplier: difficulty.speed,
    scale: info.scale,
    alpha: 255,
    redFlashUntil: 0,
    knockbackUntil: 0,
    knockbackRow: 0,
    knockbackCol: 0,
    weaponOverlapping: false,
    //boss state
    mode: "walk",
    modeUntil: 0,
    nextMoveAt: 0,
    nextShotAt: 0,
    nextTeleportAt: 0,
    chargeRow: 0,
    chargeCol: 0,
    facingRow: 1,
    facingCol: 0,
    phase: 1,
    shielded: false,
    summoned: false,
    blockedFlashUntil: 0,
    dungeonNumber: dungeonNumber,
    returns: 0
  };
}

//True while a room chest is closed or a boss guards the dungeon exit.
function isExitLocked(room) {
  if (!room) {
    return false;
  }
  if (room.enemyChest) {
    return true;
  }
  if (!room.isExit || !room.enemies) {
    return false;
  }
  for (let i = 0; i < room.enemies.length; i++) {
    if (room.enemies[i].isBoss && room.enemies[i].health > 0) {
      return true;
    }
  }
  return false;
}

//Finds the boss in a room, or null
function findBoss(room) {
  if (!room || !room.enemies) {
    return null;
  }
  for (let i = 0; i < room.enemies.length; i++) {
    if (room.enemies[i].isBoss) {
      return room.enemies[i];
    }
  }
  return null;
}

//True while the boss cannot be hurt at all
function isBossInvulnerable(boss) {
  if (boss.kind === "wraith") {
    return boss.mode !== "solid" && boss.mode !== "walk";
  }
  if (boss.kind === "archmage") {
    return boss.shielded;
  }
  return false;
}

//How much of a hit lands. source is "sword" or "spell".
//spellType is fire, ice or mind for spells. fromRow/fromCol is where the hit came from.
function bossDamageMultiplier(boss, source, spellType, fromRow, fromCol) {
  if (isBossInvulnerable(boss)) {
    return 0;
  }
  if (boss.kind === "golem") {
    if (boss.mode === "stunned") {
      return 1;
    }
    return GOLEM_ARMOR;
  }
  if (boss.kind === "ember") {
    if (source === "fireball") {
      return 1;
    }
    if (source === "spell") {
      if (EMBER_SPELL_DAMAGE[spellType] === undefined) {
        return 0.5;
      }
      return EMBER_SPELL_DAMAGE[spellType];
    }
    //The sword clanks off his armor
    return 0;
  }
  return 1;
}

//Called after damageEnemy so the boss does not go flying
function softenBossKnockback(boss) {
  boss.knockbackRow *= BOSS_KNOCKBACK;
  boss.knockbackCol *= BOSS_KNOCKBACK;
}

//Shoots one bolt from the boss toward the player
function fireBossBolt(boss, playerRow, playerCol, now) {
  let dRow = playerRow - boss.row;
  let dCol = playerCol - boss.col;
  let length = Math.sqrt(dRow * dRow + dCol * dCol);
  if (length === 0) {
    return;
  }
  let kind = "arcane";
  let speed = BOLT_SPEED;
  if (boss.kind === "wraith") {
    kind = "shard";
  }
  if (boss.kind === "ember") {
    kind = "fireball";
    speed = FIREBALL_SPEED * (1 + boss.returns * EMBER_SPEEDUP);
  }
  bossBolts.push({
    kind: kind,
    row: boss.row,
    col: boss.col,
    rowStep: (dRow / length) * speed,
    colStep: (dCol / length) * speed,
    reflected: false,
    //Fireballs bend toward you, and burn the floor if you dodge them in a later dungeon
    homing: kind === "fireball",
    burns: kind === "fireball" && boss.dungeonNumber >= 2,
    expiresAt: now + (kind === "fireball" ? FIREBALL_LIFE : 4000)
  });
}

//Ember's throw. One fireball, or two fanned out when he is low in dungeon 1.
function emberThrow(boss, playerRow, playerCol, now) {
  fireBossBolt(boss, playerRow, playerCol, now);
  let low = boss.health <= boss.maxHealth * EMBER_DOUBLE_THROW_HEALTH;
  if (boss.dungeonNumber === 1 && low) {
    let first = bossBolts[bossBolts.length - 1];
    let angle = Math.atan2(first.rowStep, first.colStep) + 0.5;
    let speed = Math.sqrt(first.rowStep * first.rowStep + first.colStep * first.colStep);
    bossBolts.push({
      kind: "fireball",
      row: boss.row,
      col: boss.col,
      rowStep: Math.sin(angle) * speed,
      colStep: Math.cos(angle) * speed,
      reflected: false,
      homing: true,
      burns: first.burns,
      expiresAt: now + FIREBALL_LIFE
    });
    //The first one flies straight so the pair is readable
    first.homing = false;
  }
}

//How often ember throws right now. Faster every time you hit him with his own fireball.
function emberThrowEvery(boss) {
  return EMBER_THROW_EVERY / (1 + boss.returns * EMBER_SPEEDUP);
}

//Bends a homing bolt a little toward the player, keeping its speed
function steerBolt(bolt, playerRow, playerCol) {
  let speed = Math.sqrt(bolt.rowStep * bolt.rowStep + bolt.colStep * bolt.colStep);
  if (speed === 0) {
    return;
  }
  let current = Math.atan2(bolt.rowStep, bolt.colStep);
  let wanted = Math.atan2(playerRow - bolt.row, playerCol - bolt.col);
  let diff = wanted - current;
  while (diff > Math.PI) diff -= 2 * Math.PI;
  while (diff < -Math.PI) diff += 2 * Math.PI;
  let turn = Math.max(-FIREBALL_TURN, Math.min(FIREBALL_TURN, diff));
  bolt.rowStep = Math.sin(current + turn) * speed;
  bolt.colStep = Math.cos(current + turn) * speed;
}

//A dodged fireball bursts and leaves fire on the floor
function burstBolt(bolt, now) {
  if (bolt.burns && !bolt.reflected) {
    firePatches.push({ row: bolt.row, col: bolt.col, until: now + FIRE_PATCH_TIME });
  }
}

//Burns the player if they stand in fire. Returns how many patches they are in.
function updateFirePatches(now, playerRow, playerCol, playerSize) {
  let hits = 0;
  let kept = [];
  for (let i = 0; i < firePatches.length; i++) {
    let patch = firePatches[i];
    if (now >= patch.until) {
      continue;
    }
    let reach = playerSize / 2 + FIRE_PATCH_SIZE / 2;
    if (Math.abs(patch.row - playerRow) < reach && Math.abs(patch.col - playerCol) < reach) {
      hits++;
    }
    kept.push(patch);
  }
  firePatches = kept;
  return hits;
}

function clearFirePatches() {
  firePatches = [];
}

//Knocks any fireball near the player back at the boss. Returns how many went back.
//Called while the sword is swinging.
function reflectBoltsNearPlayer(playerRow, playerCol, boss, now) {
  let sent = 0;
  for (let i = 0; i < bossBolts.length; i++) {
    let bolt = bossBolts[i];
    if (bolt.kind !== "fireball" || bolt.reflected) {
      continue;
    }
    if (Math.abs(bolt.row - playerRow) > REFLECT_REACH || Math.abs(bolt.col - playerCol) > REFLECT_REACH) {
      continue;
    }
    let dRow = boss ? boss.row - bolt.row : bolt.rowStep * -1;
    let dCol = boss ? boss.col - bolt.col : bolt.colStep * -1;
    let length = Math.sqrt(dRow * dRow + dCol * dCol);
    if (length === 0) {
      continue;
    }
    bolt.rowStep = (dRow / length) * RETURN_SPEED;
    bolt.colStep = (dCol / length) * RETURN_SPEED;
    bolt.reflected = true;
    bolt.expiresAt = now + 4000;
    sent++;
  }
  return sent;
}

//Moves every bolt. Bolts that hit a wall or run out of time go away.
//Returns how many bolts hit the player this frame.
//boss and onBossHit are optional. A returned fireball that reaches the boss
//calls onBossHit(boss, bolt) instead of hurting the player.
function updateBossBolts(tiles, now, playerRow, playerCol, playerSize, boss, onBossHit) {
  let hits = 0;
  let kept = [];
  for (let i = 0; i < bossBolts.length; i++) {
    let bolt = bossBolts[i];
    if (now >= bolt.expiresAt) {
      burstBolt(bolt, now);
      continue;
    }
    if (bolt.homing && !bolt.reflected) {
      steerBolt(bolt, playerRow, playerCol);
    }
    let lastRow = bolt.row;
    let lastCol = bolt.col;
    bolt.row += bolt.rowStep;
    bolt.col += bolt.colStep;
    if (!isWalkable(tiles, Math.floor(bolt.row), Math.floor(bolt.col))) {
      bolt.row = lastRow;
      bolt.col = lastCol;
      burstBolt(bolt, now);
      continue;
    }
    if (bolt.reflected) {
      if (boss && boss.health > 0) {
        let bossReach = boss.scale / 2;
        if (Math.abs(bolt.row - boss.row) < bossReach && Math.abs(bolt.col - boss.col) < bossReach) {
          if (onBossHit) {
            onBossHit(boss, bolt);
          }
          continue;
        }
      }
      kept.push(bolt);
      continue;
    }
    let reach = playerSize / 2 + BOLT_SIZE / 2;
    if (Math.abs(bolt.row - playerRow) < reach && Math.abs(bolt.col - playerCol) < reach) {
      hits++;
      continue;
    }
    kept.push(bolt);
  }
  bossBolts = kept;
  return hits;
}

function clearBossBolts() {
  bossBolts = [];
}

//Snaps the boss facing to up, down, left or right
function snappedFacing(boss) {
  if (Math.abs(boss.facingRow) >= Math.abs(boss.facingCol)) {
    return { row: boss.facingRow >= 0 ? 1 : -1, col: 0 };
  }
  return { row: 0, col: boss.facingCol >= 0 ? 1 : -1 };
}

//Which sprite to show for the facing: front, back, left or right
function facingName(boss) {
  let facing = snappedFacing(boss);
  if (facing.row === 1) {
    return "front";
  }
  if (facing.row === -1) {
    return "back";
  }
  return facing.col === 1 ? "right" : "left";
}

//Turns the boss a little toward the player. Ember turns slowly so you can get behind him.
function turnToward(boss, playerRow, playerCol, turnSpeed) {
  let dRow = playerRow - boss.row;
  let dCol = playerCol - boss.col;
  let length = Math.sqrt(dRow * dRow + dCol * dCol);
  if (length === 0) {
    return;
  }
  boss.facingRow += (dRow / length - boss.facingRow) * turnSpeed;
  boss.facingCol += (dCol / length - boss.facingCol) * turnSpeed;
  let faceLength = Math.sqrt(boss.facingRow * boss.facingRow + boss.facingCol * boss.facingCol);
  if (faceLength > 0) {
    boss.facingRow /= faceLength;
    boss.facingCol /= faceLength;
  }
}

//One step toward the player at the given speed
function stepToward(boss, targetRow, targetCol, speed) {
  let dRow = targetRow - boss.row;
  let dCol = targetCol - boss.col;
  let length = Math.sqrt(dRow * dRow + dCol * dCol);
  if (length < 0.05) {
    return { row: boss.row, col: boss.col };
  }
  let scaledSpeed = speed * MOVEMENT_SCALE * (boss.speedMultiplier || 1);
  return {
    row: boss.row + (dRow / length) * scaledSpeed,
    col: boss.col + (dCol / length) * scaledSpeed
  };
}

//Picks a spot a few tiles away from the player for the wraith and archmage to teleport to.
//canStand(row, col) comes from the game so the spot is not inside a wall.
function pickTeleportSpot(playerRow, playerCol, canStand, randomValue) {
  for (let tries = 0; tries < 12; tries++) {
    let angle = (randomValue * 6.283) + tries * 0.9;
    let distance = 3 + (tries % 3);
    let row = playerRow + Math.sin(angle) * distance;
    let col = playerCol + Math.cos(angle) * distance;
    if (canStand(row, col)) {
      return { row: row, col: col };
    }
  }
  return null;
}

//The golem charged into a wall. Called by the game when a charging golem stops moving.
function bossHitWall(boss, now) {
  if (boss.kind === "golem" && boss.mode === "charge") {
    boss.mode = "stunned";
    boss.modeUntil = now + GOLEM_STUN_TIME;
    boss.nextMoveAt = now + GOLEM_STUN_TIME + GOLEM_CHARGE_EVERY;
  }
}

//Runs the boss for one frame. Returns where it wants to move to, or null to stay put.
//Can also set result.spawn to a list of enemy types to add to the room.
//otherEnemiesAlive is how many non boss enemies are still up, used for the archmage shield.
function updateBoss(boss, playerRow, playerCol, now, canStand, otherEnemiesAlive, randomValue) {
  let info = BOSS_KINDS[boss.kind];
  let result = { row: null, col: null, spawn: null };

  if (boss.kind === "golem") {
    if (boss.mode === "stunned") {
      if (now >= boss.modeUntil) {
        boss.mode = "walk";
      }
      return result;
    }
    if (boss.mode === "windup") {
      if (now >= boss.modeUntil) {
        boss.mode = "charge";
        boss.modeUntil = now + GOLEM_CHARGE_TIME;
      }
      return result;
    }
    if (boss.mode === "charge") {
      if (now >= boss.modeUntil) {
        boss.mode = "walk";
        boss.nextMoveAt = now + GOLEM_CHARGE_EVERY;
        return result;
      }
      //Keeps going in the direction it picked, 10 times normal speed, until it hits a wall
      let next = stepToward(boss, boss.chargeRow, boss.chargeCol, info.speed * 10);
      result.row = next.row;
      result.col = next.col;
      return result;
    }
    //walk
    if (now >= boss.nextMoveAt) {
      boss.mode = "windup";
      boss.modeUntil = now + GOLEM_WINDUP;
      //Aims past the player so it keeps charging into the wall behind them
      let dRow = playerRow - boss.row;
      let dCol = playerCol - boss.col;
      boss.chargeRow = boss.row + dRow * 20;
      boss.chargeCol = boss.col + dCol * 20;
      return result;
    }
    let next = stepToward(boss, playerRow, playerCol, info.speed);
    result.row = next.row;
    result.col = next.col;
    return result;
  }

  if (boss.kind === "ember") {
    //Faces you so the sprite shows where the next throw is coming from
    turnToward(boss, playerRow, playerCol, 0.12);
    boss.facing = facingName(boss);
    if (boss.mode === "windup") {
      if (now >= boss.modeUntil) {
        boss.mode = "walk";
        emberThrow(boss, playerRow, playerCol, now);
        boss.nextShotAt = now + emberThrowEvery(boss);
      }
      return result;
    }
    if (boss.nextShotAt === 0) {
      boss.nextShotAt = now + 1000;
    }
    if (now >= boss.nextShotAt) {
      boss.mode = "windup";
      boss.modeUntil = now + EMBER_WINDUP;
      return result;
    }
    //Hangs back at throwing range, closes in if you run, backs off if you rush him
    let dRow = playerRow - boss.row;
    let dCol = playerCol - boss.col;
    let distance = Math.sqrt(dRow * dRow + dCol * dCol);
    if (distance > EMBER_KEEP_DISTANCE + 1) {
      let next = stepToward(boss, playerRow, playerCol, info.speed);
      result.row = next.row;
      result.col = next.col;
    } else if (distance < EMBER_KEEP_DISTANCE - 1) {
      let next = stepToward(boss, boss.row - dRow, boss.col - dCol, info.speed * 0.6);
      result.row = next.row;
      result.col = next.col;
    }
    return result;
  }

  if (boss.kind === "wraith") {
    if (boss.mode === "walk") {
      boss.mode = "solid";
      boss.modeUntil = now + WRAITH_SOLID_TIME;
      boss.nextShotAt = now + 600;
    }
    if (boss.mode === "solid") {
      boss.alpha = 255;
      if (now >= boss.nextShotAt) {
        fireBossBolt(boss, playerRow, playerCol, now);
        boss.nextShotAt = now + WRAITH_SHOT_EVERY;
      }
      if (now >= boss.modeUntil) {
        boss.mode = "fade";
        boss.modeUntil = now + WRAITH_FADE_TIME;
      }
      let next = stepToward(boss, playerRow, playerCol, info.speed);
      result.row = next.row;
      result.col = next.col;
      return result;
    }
    if (boss.mode === "fade") {
      boss.alpha = Math.max(0, 255 * (boss.modeUntil - now) / WRAITH_FADE_TIME);
      if (now >= boss.modeUntil) {
        boss.mode = "gone";
        boss.modeUntil = now + WRAITH_GONE_TIME;
        boss.alpha = 0;
        let spot = pickTeleportSpot(playerRow, playerCol, canStand, randomValue);
        if (spot !== null) {
          boss.row = spot.row;
          boss.col = spot.col;
        }
      }
      return result;
    }
    if (boss.mode === "gone") {
      if (now >= boss.modeUntil) {
        boss.mode = "appear";
        boss.modeUntil = now + WRAITH_FADE_TIME;
      }
      return result;
    }
    if (boss.mode === "appear") {
      boss.alpha = 255 - Math.max(0, 255 * (boss.modeUntil - now) / WRAITH_FADE_TIME);
      if (now >= boss.modeUntil) {
        boss.mode = "solid";
        boss.modeUntil = now + WRAITH_SOLID_TIME;
        boss.alpha = 255;
      }
      return result;
    }
  }

  if (boss.kind === "archmage") {
    //Phases change with health
    if (boss.phase === 1 && boss.health <= boss.maxHealth / 2) {
      boss.phase = 2;
      boss.shielded = true;
      boss.summoned = true;
      result.spawn = ["skeleton", "zombie"];
    } else if (boss.phase === 2 && boss.shielded && otherEnemiesAlive === 0) {
      //Minions are dead, the shield comes down
      boss.shielded = false;
    }
    if (boss.phase === 2 && boss.health <= boss.maxHealth / 4) {
      boss.phase = 3;
      boss.shielded = false;
    }

    let shotEvery = boss.phase === 3 ? ARCHMAGE_FAST_SHOT_EVERY : ARCHMAGE_SHOT_EVERY;
    if (boss.nextShotAt === 0) {
      boss.nextShotAt = now + 1200;
      boss.nextTeleportAt = now + ARCHMAGE_TELEPORT_EVERY;
      boss.nextMoveAt = now + ARCHMAGE_CHARGE_EVERY;
    }
    if (now >= boss.nextShotAt) {
      fireBossBolt(boss, playerRow, playerCol, now);
      boss.nextShotAt = now + shotEvery;
    }
    if (now >= boss.nextTeleportAt) {
      let spot = pickTeleportSpot(playerRow, playerCol, canStand, randomValue);
      if (spot !== null) {
        boss.row = spot.row;
        boss.col = spot.col;
      }
      boss.nextTeleportAt = now + ARCHMAGE_TELEPORT_EVERY;
      return result;
    }

    //Phase 3 adds charges like the golem
    if (boss.phase === 3) {
      if (boss.mode === "charge") {
        if (now >= boss.modeUntil) {
          boss.mode = "walk";
          boss.nextMoveAt = now + ARCHMAGE_CHARGE_EVERY;
        } else {
          let next = stepToward(boss, boss.chargeRow, boss.chargeCol, info.speed * 5);
          result.row = next.row;
          result.col = next.col;
          return result;
        }
      } else if (now >= boss.nextMoveAt) {
        boss.mode = "charge";
        boss.modeUntil = now + GOLEM_CHARGE_TIME;
        boss.chargeRow = boss.row + (playerRow - boss.row) * 6;
        boss.chargeCol = boss.col + (playerCol - boss.col) * 6;
        return result;
      }
    }

    //Keeps its distance, backs off if you get close
    let dRow = playerRow - boss.row;
    let dCol = playerCol - boss.col;
    let distance = Math.sqrt(dRow * dRow + dCol * dCol);
    if (distance < 3) {
      let next = stepToward(boss, boss.row - dRow, boss.col - dCol, info.speed);
      result.row = next.row;
      result.col = next.col;
    } else if (distance > 5) {
      let next = stepToward(boss, playerRow, playerCol, info.speed);
      result.row = next.row;
      result.col = next.col;
    }
    return result;
  }

  return result;
}
