// Main game screens and transitions.

let screen = "title";
let titleOpacity = 0;
let titlePhase = 0;
let titleTimer = 0;

// Dungeon player positions are in tiles, not pixels.
let dungeon = null;
let currentRoom = null;
let dungeonNumber = 1;
let playerRow = 0;
let playerCol = 0;
let playerMage = DEFAULT_MAGE_TYPE;
let PLAYER_SIZE = 0.6;
const PLAYER_SPEED = 0.072 * MOVEMENT_SCALE;
let godMode = false;
let runStartedAt = 0;
let runEndedAt = null;
const DASH_COOLDOWN = 1500;
const DASH_DURATION = 160;
const DASH_DISTANCE = 2.3;
let dash = null;
let dashReadyAt = 0;
let currentWeaponType = STARTER_SWORD;
let weaponInputPressed = false;
let waitForSwordRelease = false;
let weaponWaitUntil = 0;
let weaponAttacking = false;
let weaponCanAttack = true;
let spellWaitUntil = 0;
let hitboxesVisible = false;
let itemNotification = null;

// Progression survives replacement of the live mage after death.
const progression = new Progression();
let player = makePlayer();


//Boss rooms. The intro box pauses the game until you press Enter.
let lairIntroOpen = false;
let previousPlayerRow = 0;
let previousPlayerCol = 0;

// Town progression is separate from the map artwork.
let currentTown = 1;
let finishedThreeDungeons = false;

// The town portal opens a confirmation before changing dungeons.
let portalConfirmationOpen = false;
let portalNeedsExit = false;

// Title screen images
let titleImage;
let backgroundImage;
let jellyImage;
let jellyBackground;

function preload() {
  loadMageImages();
  loadEnemyImages();
  loadBossImages();
  loadDecorImages();
  loadHeartImages();
  loadStoryImages();
  preloadTown();
  preloadShops();

  titleImage = loadImage("assets/title-image.png");
  backgroundImage = loadImage("assets/background-image.png");
  jellyImage = loadImage("assets/jelly-donut.png");
  jellyBackground = loadImage("assets/jelly-biscuit-background.png");
}

function setup() {
  createCanvas(windowWidth, windowHeight);
  textAlign(CENTER, CENTER);
  noSmooth();
  loadTownSprites();
  stopBrowserDefaults();
}

//The browser must not react to game input. No right click menu over an enemy,
//no page scroll on Space or the arrows, no dragging or selecting the canvas.
function stopBrowserDefaults() {
  document.addEventListener("contextmenu", function (event) { event.preventDefault(); });
  document.addEventListener("dragstart", function (event) { event.preventDefault(); });
  document.addEventListener("selectstart", function (event) { event.preventDefault(); });
  document.addEventListener("keydown", function (event) {
    let scrollKeys = [32, 37, 38, 39, 40];
    if (scrollKeys.indexOf(event.keyCode) !== -1 && event.target === document.body) {
      event.preventDefault();
    }
  });
  document.addEventListener("mousedown", function (event) {
    //Middle click would start autoscroll
    if (event.button === 1) event.preventDefault();
  });
}

function draw() {
  background(0);

  if (screen === "title") {
    drawIntro();
  } else if (screen === "start") {
    drawTitleBackground();
    drawGameTitle();
    drawStartButton();
  } else if (screen === "mageSelect") {
    createMageSelect();
  } else if (screen === "game") {
    if (!inventoryOpen && !developerMenu && !lairIntroOpen) {
      previousPlayerRow = playerRow;
      previousPlayerCol = playerCol;
      movePlayer();
      checkDoors();

      // checkDoors() might have switched us into a town.
      if (screen === "game") {
        collectCurrentRoomLootChest();
        collectNearbyHeart(currentRoom, playerRow, playerCol, player);
        const pickup = collectNearbyLoot(currentRoom, playerRow, playerCol, progression);
        if (pickup) itemNotification = { pickup, startedAt: gameMillis() };
        const now = gameMillis();
        for (const enemy of currentRoom.enemies) {
          const burn = tickBurn(enemy, now);
          if (burn) showHit(enemy, burn, now, "#ff983c");
        }
        updateSpells(currentRoom, gameMillis(), hitEnemyWithSpell);
        checkAttackInput();
        if (!weaponCanAttack && gameMillis() >= weaponWaitUntil) weaponCanAttack = true;
        if (weaponCanAttack && weaponInputPressed) {
          weaponCanAttack = false;
          weaponAttacking = true;
          if (currentWeaponType.id === "scythe") currentWeaponType.hasHealed = false;
          weaponWaitUntil = gameMillis() + weaponCooldown();
          for (const enemy of currentRoom.enemies) enemy.weaponOverlapping = false;
        }
        if (weaponAttacking) checkWeaponEnemyContact();
        if (weaponAttacking) reflectBoltsNearPlayer(playerRow, playerCol, findBoss(currentRoom), gameMillis());
        drawEnemyMovement();
        checkEnemyPlayerContact();
      }
    }

    //Boss bolts fly even while the player is safe, they just do not land
    if (screen === "game" && !inventoryOpen && !developerMenu && !lairIntroOpen) {
      let boltHits = updateBossBolts(currentRoom.tiles, gameMillis(), playerRow, playerCol, PLAYER_SIZE,
        findBoss(currentRoom), hitBossWithFireball);
      boltHits += updateFirePatches(gameMillis(), playerRow, playerCol, PLAYER_SIZE);
      if (boltHits > 0) takeHit(1);
    }

    //Getting hit might have ended the run.
    if (screen === "game") {
      push();
      shakeRoom(gameMillis());
      drawRoom(currentRoom, dungeon.theme);
      drawCollectibles(currentRoom, gameMillis());
      drawFloorHearts(currentRoom, gameMillis());
      //If attacking is true draw the weapon's attack
      if (weaponAttacking) {
        drawAttack(tileToPixelX(playerCol), tileToPixelY(playerRow), currentWeaponType,
          Boolean(developerMenu || inventoryOpen));
      }
      drawSpells();
      drawFirePatches();
      drawBossBolts();
      drawRoomEnemies(currentRoom);
      drawBossEffects(currentRoom);
      //The mage blinks while it is safe after a hit
      if (!isPlayerSafe(player, gameMillis()) || Math.floor(gameMillis() / 100) % 2 === 0) {
        drawPlayer(tileToPixelX(playerCol),
          tileToPixelY(playerRow), playerMage, Boolean(developerMenu || inventoryOpen));
      }
      drawCombatEffects(gameMillis());
      pop();
      drawCooldowns(gameMillis());
      drawDungeonLabel(dungeonNumber, dungeon.theme);
      drawPlayerHealth(player);
      drawControlHints();
      drawBossHealthBar(findBoss(currentRoom));
      drawDungeonMinimap(dungeon, currentRoom, playerMage);
      if (!drawItemNotification(itemNotification, gameMillis())) {
        itemNotification = null;
      }
      if (lairIntroOpen) {
        drawLairIntro(findBoss(currentRoom));
      }
    }
  } else if (screen === "intro") {
    drawStoryIntro(millis());
    if (introAutoDone(millis())) finishIntro();
  } else if (screen === "ending") {
    let hovered = endingButtonAt(mouseX, mouseY);
    if (hovered) endingPick = hovered;
    drawStoryEnding(millis());
  } else if (screen === "town") {
    drawTown();
  } else if (screen === "victory") {
    drawVictoryScreen();
  } else if (screen === "credits") {
    drawCreditsScreen();
  } else if (screen === "playAgain") {
    drawPlayAgainScreen();
  } else if (screen === "gameOver") {
    drawGameOverScreen();
  }

  if (backpackVisible() && !inventoryOpen) drawRunTimer();
  if (developerMenu) drawDeveloperMenu();
  if (screen === "game" || screen === "town") drawGoldHud();
  if (godMode && (screen === "game" || screen === "town")) {
    push();
    textAlign(CENTER, CENTER);
    textStyle(BOLD);
    stroke("#180e24");
    strokeWeight(3);
    fill("#ffda80");
    textSize(16);
    text("GOD MODE", width / 2, height - 64);
    pop();
  }
  if (inventoryOpen) drawInventory();
  if (backpackVisible()) drawBackpack();
}

// Generate a new random dungeon. The mage type stays the same.
function startDungeon() {
  clearRoomAttacks();
  weaponWaitUntil = 0;
  weaponCanAttack = true;
  spellWaitUntil = 0;
  itemNotification = null;
  dungeon = generateDungeon(undefined, dungeonNumber);
  assignGuaranteedMapChest(dungeon);
  currentRoom = dungeon.rooms[dungeon.startRow][dungeon.startCol];
  playerRow = MIDDLE_ROW + 0.5;
  playerCol = MIDDLE_COL + 0.5;
  lairIntroOpen = false;
  enterCurrentRoom();
}

function enterCurrentRoom() {
  let firstEntry = !currentRoom.visited;
  fillRoomEnemies();
  if (firstEntry) {
    if (currentRoom !== dungeon.mapChestRoom) {
      let enemyChestSpawned = maybeSpawnRoomChest(currentRoom, dungeonNumber);
      if (!enemyChestSpawned) {
        maybeSpawnLootChest(currentRoom, playerRow, playerCol);
      }
    }
  }
  currentRoom.visited = true;
  openCurrentRoomChest();
}

function showItemNotification(item) {
  itemNotification = {
    text: "You got " + item + "!",
    startedAt: gameMillis(),
  };
}

function collectCurrentRoomLootChest() {
  const chest = currentRoom.lootChest;
  if (!chest || !collectRoomLootChest(currentRoom, playerRow, playerCol,
      dungeon, dungeonNumber, progression)) {
    return false;
  }

  if (chest.type === "map") showItemNotification("a map");
  else showGold(chest.gold, chest.row + 0.5, chest.col + 0.5);
  return true;
}

function openCurrentRoomChest() {
  if (!currentRoom.enemyChest) return false;
  const before = progression.getGold();
  if (!openRoomChest(currentRoom, progression)) {
    return false;
  }

  showGold(progression.getGold() - before, MIDDLE_ROW + 0.5, MIDDLE_COL + 0.5);
  return true;
}

//Spawns the enemies for the room you just walked into, once.
//The exit room gets the boss instead of the normal crowd.
//Dungeon 2 and up throw a couple of regular enemies in with the boss.
function fillRoomEnemies() {
  if (currentRoom.enemies) {
    return;
  }
  if (!currentRoom.isExit) {
    currentRoom.enemies = spawnEnemies(
      currentRoom, playerRow, playerCol, dungeonNumber);
    return;
  }
  let kind = bossKindForDungeon(dungeonNumber, dungeon.theme, Math.random());
  //The boss waits on the far side of the room from the door you came in,
  //and never on top of the exit tile in the middle
  let bossRow = MIDDLE_ROW + 0.5;
  let bossCol = MIDDLE_COL + 0.5;
  if (Math.abs(playerRow - MIDDLE_ROW) >= Math.abs(playerCol - MIDDLE_COL)) {
    bossRow = playerRow > MIDDLE_ROW ? 2.5 : ROOM_ROWS - 3.5;
  } else {
    bossCol = playerCol > MIDDLE_COL ? 3.5 : ROOM_COLS - 4.5;
  }
  let boss = makeBoss(kind, bossRow, bossCol, dungeonNumber);
  currentRoom.enemies = [boss];
  if (dungeonNumber === 2) {
    let helpers = spawnEnemies(
      currentRoom, playerRow, playerCol, dungeonNumber).slice(0, 2);
    for (let i = 0; i < helpers.length; i++) {
      currentRoom.enemies.push(helpers[i]);
    }
  }
}

// The gold-framed EXIT leads to a town, except after Dungeon 3.
function finishDungeon() {
  //Finishing a dungeon heals you all the way
  restorePlayerHealth(player);
  clearRoomAttacks();

  if (dungeonNumber >= 3) {
    finishedThreeDungeons = true;
    runEndedAt = gameMillis();
    //The story ending plays first, then the victory screen and credits
    startEnding(millis());
    screen = "ending";
    return;
  }

  enterTown(getTownAfterDungeon(dungeonNumber));
}

function enterTown(townNumber) {
  currentTown = townNumber;
  selectTownMap(currentTown);
  resetTownPlayer();
  screen = "town";
}

// Walking into the town portal asks for confirmation first.
// skipDistanceCheck is only used by the ?testFlow=1 shortcut.
function useTownPortal(skipDistanceCheck) {
  if (screen !== "town" || portalConfirmationOpen || shop || developerMenu) {
    return;
  }

  let nextDungeon = getNextDungeonFromTown(currentTown,
    finishedThreeDungeons);
  if (nextDungeon === null) {
    return;
  }

  let portal = getTownPortal(townMap);
  if (!skipDistanceCheck &&
      (!portal || !isInsideTownObject(portal,
      townPlayer.x, townPlayer.y))) {
    return;
  }

  portalConfirmationOpen = true;
}

// Check the portal after the player moves, not when E is pressed.
function checkTownPortalEntry() {
  if (screen !== "town" || portalConfirmationOpen || shop || developerMenu) {
    return;
  }

  let portal = getTownPortal(townMap);
  let inside = portal && isInsideTownObject(portal,
    townPlayer.x, townPlayer.y);

  if (!inside) {
    // If the player chose No, they must leave before trying again.
    portalNeedsExit = false;
  } else if (!portalNeedsExit) {
    useTownPortal(false);
  }
}

function confirmTownPortal() {
  if (!portalConfirmationOpen || screen !== "town") {
    return;
  }

  let nextDungeon = getNextDungeonFromTown(currentTown,
    finishedThreeDungeons);
  portalConfirmationOpen = false;
  portalNeedsExit = false;

  if (nextDungeon === null) {
    return;
  }

  dungeonNumber = nextDungeon;
  startDungeon();
  screen = "game";
}

function cancelTownPortal() {
  portalConfirmationOpen = false;
  portalNeedsExit = true;
}

// Both Yes buttons after the credits restart in Dungeon 1.
function restartMageQuest() {
  progression.reset();
  beginDungeonOne();
}

function beginDungeonOne() {
  runEndedAt = null;
  dashReadyAt = 0;
  godMode = false;
  progression.buySpell(STARTER_SPELLS[playerMage]);
  progression.buyWeapon(STARTER_SWORD);
  currentWeaponType = STARTER_SWORD;
  player = makePlayer();
  applyHealthUpgrade(player, progression);
  shop = null;
  shopNeedsExit = null;
  dungeonNumber = 1;
  currentTown = 1;
  finishedThreeDungeons = false;
  portalConfirmationOpen = false;
  portalNeedsExit = false;
  closeStoryDialog();
  //Every run opens with the story. Enter turns the pages, Escape skips it.
  startIntro(millis());
  screen = "intro";
}

//Called when the intro ends or gets skipped. Dungeon 1 starts here.
function finishIntro() {
  skipIntro();
  //The run clock starts when the story ends, not while you are reading it
  runStartedAt = gameMillis();
  startDungeon();
  screen = "game";
}

function weaponCooldown() {
  return 1000 / progression.effectiveFireRate(currentWeaponType.baseFireRate, currentWeaponType.id);
}

function movementInput() {
  let dx = 0;
  let dy = 0;
  if (keyIsDown(65) || keyIsDown(LEFT_ARROW)) dx--;
  if (keyIsDown(68) || keyIsDown(RIGHT_ARROW)) dx++;
  if (keyIsDown(87) || keyIsDown(UP_ARROW)) dy--;
  if (keyIsDown(83) || keyIsDown(DOWN_ARROW)) dy++;
  return { dx, dy };
}

function startDash() {
  const now = gameMillis();
  if (now < dashReadyAt) return;
  let { dx, dy } = movementInput();
  if (screen === "game") {
    if (!canStandAt(playerRow, playerCol + dx * PLAYER_SPEED)) dx = 0;
    if (!canStandAt(playerRow + dy * PLAYER_SPEED, playerCol)) dy = 0;
  } else {
    if (!canWalkInTown(townMap, townPlayer.x + dx, townPlayer.y)) dx = 0;
    if (!canWalkInTown(townMap, townPlayer.x, townPlayer.y + dy)) dy = 0;
  }
  const length = Math.hypot(dx, dy);
  if (!length) return;
  dash = { dx: dx / length, dy: dy / length, until: now + DASH_DURATION, distance: 0 };
  dashReadyAt = now + DASH_COOLDOWN;
}

function movePlayer() {
  if (dash) {
    // Travel the same distance at any refresh rate, checking walls along the way.
    const remaining = Math.max(0, dash.until - gameMillis());
    const distance = DASH_DISTANCE * (1 - remaining / DASH_DURATION);
    while (dash.distance < distance) {
      const step = Math.min(0.15, distance - dash.distance);
      movePlayerStep(dash.dx * step, dash.dy * step);
      dash.distance += step;
    }
    if (!remaining) dash = null;
    return;
  }
  const { dx, dy } = movementInput();
  const speed = PLAYER_SPEED * progression.playerMultiplier("speed");
  movePlayerStep(dx * speed, dy * speed);
}

function movePlayerStep(dx, dy) {
  if (canStandAt(playerRow + dy, playerCol)) playerRow += dy;
  if (canStandAt(playerRow, playerCol + dx)) playerCol += dx;
}

function canStandAt(row, col) {
  let half = PLAYER_SIZE / 2;
  let top = Math.floor(row - half);
  let bottom = Math.floor(row + half);
  let left = Math.floor(col - half);
  let right = Math.floor(col + half);

  return canStandOnRoomTile(top, left) &&
    canStandOnRoomTile(top, right) &&
    canStandOnRoomTile(bottom, left) &&
    canStandOnRoomTile(bottom, right);
}

function canStandOnRoomTile(row, col) {
  if (!isWalkable(currentRoom.tiles, row, col)) {
    return false;
  }
  return !isExitLocked(currentRoom) ||
    currentRoom.tiles[row][col] !== DOOR;
}

// Entering the unlocked exit completes the dungeon, including the final one.
function checkDoors() {
  let row = Math.floor(playerRow);
  let col = Math.floor(playerCol);
  let tile = currentRoom.tiles[row][col];

  if (tile === EXIT) {
    if (isExitLocked(currentRoom)) {
      //Bars are down until the boss is dead, step back
      playerRow = previousPlayerRow;
      playerCol = previousPlayerCol;
      return;
    }
    finishDungeon();
  } else if (tile === DOOR) {
    if (isExitLocked(currentRoom)) {
      playerRow = previousPlayerRow;
      playerCol = previousPlayerCol;
      return;
    }
    if (row === 0) {
      goToRoom("up");
    } else if (row === ROOM_ROWS - 1) {
      goToRoom("down");
    } else if (col === 0) {
      goToRoom("left");
    } else {
      goToRoom("right");
    }
    clearRoomAttacks();
  }
}

function clearRoomAttacks() {
  dash = null;
  combatEffects = [];
  shakeUntil = 0;
  clearSpells();
  clearBossBolts();
  clearFirePatches();
  weaponAttacking = false;
  weaponFrame = 0;
  weaponFrameCount = 0;
}

function hitEnemyWithSpell(enemy, spell, now) {
  applyPlayerHit(enemy, spell.baseDamage, "spell", spell.type, spell.row, spell.col, now);
}

function applyPlayerHit(enemy, amount, source, element, row, col, now) {
  if (godMode) {
    amount = enemy.health;
  } else if (enemy.isBoss) {
    amount *= bossDamageMultiplier(enemy, source, element, row, col);
    if (amount === 0) {
      enemy.blockedFlashUntil = now + 400;
      return false;
    }
  }
  damageEnemy(enemy, row, col, now, amount);
  showHit(enemy, amount, now);
  applyMagePassive(enemy, playerMage, now, amount);
  if (amount >= 45) shakeUntil = now + 100;
  if (enemy.isBoss) softenBossKnockback(enemy);
  return true;
}

//A fireball the player knocked back has reached the boss
function hitBossWithFireball(boss, bolt) {
  let amount = boss.maxHealth / EMBER_RETURNS_TO_KILL;
  let landed = applyPlayerHit(boss, amount, "fireball", null, bolt.row, bolt.col, gameMillis());
  if (landed) {
    boss.returns++;
  }
}

//Check if each enemy is being hit by the weapon.
function checkWeaponEnemyContact() {
  for (let i = currentRoom.enemies.length - 1; i >= 0; i--) {
    let enemy = currentRoom.enemies[i];
    if (enemy.health > 0 && !enemy.weaponOverlapping &&
        isEnemyOverlappingWeapon(enemy, playerCol, playerRow, currentWeaponType.id)) {
      enemy.weaponOverlapping = true;
      const amount = progression.effectiveDamage(currentWeaponType.baseDamage, currentWeaponType.id);
      const landed = applyPlayerHit(enemy, amount, currentWeaponType.id, null, playerRow, playerCol, gameMillis());
      if (landed && currentWeaponType.id === "scythe" && !currentWeaponType.hasHealed) {
        healPlayer(player, 1);
        currentWeaponType.hasHealed = true;
      }
    }
  }
}

function takeHit(amount) {
  const now = gameMillis();
  if (godMode || dash || !hurtPlayer(player, amount, now)) return;
  shakeUntil = now + 150;
  if (isPlayerDead(player)) {
    runEndedAt = now;
    progression.onDeath();
    beginGameOver(dungeonNumber);
    clearRoomAttacks();
  }
}

function checkEnemyPlayerContact() {
  for (let i = currentRoom.enemies.length - 1; i >= 0; i--) {
    let enemy = currentRoom.enemies[i];
    if (enemy.health <= 0) {
      currentRoom.enemies.splice(i, 1);
      const before = progression.getGold();
      progression.rewardDefeat(enemy, dungeonNumber);
      showGold(progression.getGold() - before, enemy.row, enemy.col);
      dropLootFromEnemy(currentRoom, enemy, dungeonNumber);
      dropHeartFromEnemy(currentRoom, enemy);
      if (enemy.isBoss) shakeUntil = gameMillis() + 180;
      if (enemy.isBoss && enemy.kind === "archmage") clearBossBolts();
      continue;
    }
    if (enemy.stunnedUntil > gameMillis()) continue;
    //You cannot touch the wraith while it is faded out
    if (enemy.isBoss && enemy.kind === "wraith" && isBossInvulnerable(enemy)) {
      continue;
    }
    let overlapping = isPlayerOverlappingEnemy(
      enemy, playerRow, playerCol, PLAYER_SIZE);

    //Touching an enemy takes hearts, but only once per cooldown
    if (overlapping) {
      takeHit(getEnemyDamage(enemy.type) / progression.playerMultiplier("defense"));
      if (screen !== "game") return;
    }
  }

  openCurrentRoomChest();
}

// Enter the room on the other side of a dungeon door.
function goToRoom(directionName) {
  let d = getDirection(directionName);
  currentRoom = dungeon.rooms[
    currentRoom.row + d.rowStep][currentRoom.col + d.colStep];

  if (directionName === "up") {
    playerRow = ROOM_ROWS - 2 + 0.5;
    playerCol = MIDDLE_COL + 0.5;
  } else if (directionName === "down") {
    playerRow = 1 + 0.5;
    playerCol = MIDDLE_COL + 0.5;
  } else if (directionName === "left") {
    playerRow = MIDDLE_ROW + 0.5;
    playerCol = ROOM_COLS - 2 + 0.5;
  } else {
    playerRow = MIDDLE_ROW + 0.5;
    playerCol = 1 + 0.5;
  }

  enterCurrentRoom();

  //First time into the boss room, show who you are up against
  if (currentRoom.isExit && findBoss(currentRoom) && !currentRoom.lairShown) {
    currentRoom.lairShown = true;
    lairIntroOpen = true;
  }
}

function checkAttackInput() {
  const pressed = keyIsDown(69);
  if (!pressed) waitForSwordRelease = false;
  weaponInputPressed = pressed && !waitForSwordRelease;
}

function mouseClicked() {
  if (mouseButton !== LEFT) return;
  if (backpackVisible() && overBackpack()) {
    toggleInventory();
    return;
  }
  if (inventoryOpen) {
    clickInterface(inventoryFrame);
    return;
  }
  if (developerMenu) {
    clickInterface(developerMenu.frame);
    return;
  }
  if (shop) {
    clickInterface(shopFrame);
    return;
  }
  if (storyDialog) {
    advanceStoryDialog();
    return;
  }
  if (screen === "intro") {
    if (advanceIntro(millis())) {
      finishIntro();
    }
    return;
  }
  if (screen === "ending") {
    let picked = endingButtonAt(mouseX, mouseY);
    if (picked) endingPick = picked;
    if (advanceEnding(millis())) {
      beginVictory();
    }
    return;
  }
  if (screen === "town" && portalConfirmationOpen) {
    let choice = getPortalDialogChoice(mouseX, mouseY);
    if (choice === "yes") {
      confirmTownPortal();
    } else if (choice === "no") {
      cancelTownPortal();
    }
    return;
  }

  if (screen === "game" && lairIntroOpen) {
    lairIntroOpen = false;
    return;
  }

  if (screen === "game" && gameMillis() >= spellWaitUntil) {
    const angle = getMouseAngleRadians(tileToPixelX(playerCol), tileToPixelY(playerRow));
    spellWaitUntil = castSpell(progression.equippedSpell, playerRow, playerCol, angle, gameMillis());
  }

  if (screen === "playAgain") {
    if (clickedPlayAgainButton(mouseX, mouseY)) {
      restartMageQuest();
    }
    return;
  }

  if (screen === "gameOver") {
    if (clickedGameOverButton(mouseX, mouseY)) {
      beginDungeonOne();
    }
    return;
  }

  if (screen === "start" && mouseOverButton()) {
    screen = "mageSelect";
  } else if (screen === "mageSelect") {
    const mage = hoveredMage();
    if (mage) mageSelectButtonPressed(mage);
  }
}

function mageSelectButtonPressed(mage) {
  playerMage = mage;
  beginDungeonOne();
}

function keyPressed(event) {
  if (inventoryOpen) {
    if (keyCode === ESCAPE) toggleInventory();
    return false;
  }
  if (developerMenu) {
    if (keyCode === ESCAPE) closeDeveloperMenu();
    return false;
  }
  if (shop) {
    if (keyCode === ESCAPE) closeShop();
    return false;
  }
  //Enter turns the page of a story dialog, Escape skips it
  if (storyDialog) {
    if (keyCode === ENTER) {
      advanceStoryDialog();
    } else if (keyCode === ESCAPE) {
      closeStoryDialog();
    }
    return false;
  }
  //The ending. Left and right pick, Enter confirms or turns the page, Escape skips to the credits
  if (screen === "ending") {
    if (keyCode === LEFT_ARROW || key === "a" || key === "A") endingPick = "keep";
    if (keyCode === RIGHT_ARROW || key === "d" || key === "D") endingPick = "break";
    if (keyCode === ENTER) {
      if (advanceEnding(millis())) {
        beginVictory();
      }
    } else if (keyCode === ESCAPE) {
      skipEnding();
      beginVictory();
    }
    return false;
  }
  //Enter turns the intro pages, Escape skips the whole thing
  if (screen === "intro") {
    if (keyCode === ENTER) {
      if (advanceIntro(millis())) {
        finishIntro();
      }
    } else if (keyCode === ESCAPE) {
      finishIntro();
    }
    return false;
  }
  // The modal pauses the town. Enter accepts, Escape cancels.
  if (screen === "town" && portalConfirmationOpen) {
    if (keyCode === ENTER) {
      confirmTownPortal();
    } else if (keyCode === ESCAPE) {
      cancelTownPortal();
    }
    return false;
  }

  if (keyCode === 32 && (screen === "game" || screen === "town")) {
    if (!event?.repeat && !lairIntroOpen) startDash();
    return false;
  }

  if ((screen === "game" || screen === "town") && (key === "l" || key === "L")) {
    if (!event?.repeat) godMode = !godMode;
    return false;
  }

  if (DEVELOPER_MODE && (screen === "game" || screen === "town") &&
      (key === "g" || key === "G") && !event?.repeat) {
    openDeveloperMenu();
    return false;
  }

  if (key === "h" || key === "H") {
    hitboxesVisible = !hitboxesVisible;
    return false;
  }

  //Enter starts the boss fight
  if (screen === "game" && lairIntroOpen && keyCode === ENTER) {
    lairIntroOpen = false;
    return false;
  }

  if (screen === "gameOver" && keyCode === ENTER) {
    beginDungeonOne();
    return false;
  }

  // Town interactions activate on entry. E is reserved for dungeon weapon attacks.
  // Optional quick test: ?testFlow=1 and N advances to the next area.
  let testMode = new URLSearchParams(
    window.location.search).has("testFlow");

  if (testMode && (key === "n" || key === "N")) {
    if (screen === "game") {
      finishDungeon();
    } else if (screen === "town") {
      useTownPortal(true);
    }
  }
}

function mouseWheel(event) {
  if (inventoryOpen) return scrollInventory(event);
  if (shop) return scrollShop(event);
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
}

function drawEnemyMovement() {
  const baseSpeed = 0.015 * MOVEMENT_SCALE;
  let randomness = 0.2;

  for (let i = 0; i < currentRoom.enemies.length; i++) {
    let enemy = currentRoom.enemies[i];

    if (enemy.health <= 0 || enemy.stunnedUntil > gameMillis()) continue;
    if (enemy.isBoss) {
      moveBoss(enemy);
      continue;
    }

    if (enemy.knockbackUntil > gameMillis()) {
      moveEnemy(enemy,
        enemy.row + enemy.knockbackRow * 0.05 * MOVEMENT_SCALE,
        enemy.col + enemy.knockbackCol * 0.05 * MOVEMENT_SCALE);
      continue;
    }

    let rowDifference = playerRow - enemy.row;
    let colDifference = playerCol - enemy.col;

    rowDifference += (Math.random() - 0.5) * randomness;
    colDifference += (Math.random() - 0.5) * randomness;

    let distance = Math.sqrt(
      rowDifference * rowDifference +
      colDifference * colDifference);
    if (distance === 0) {
      continue;
    }

    let speed = baseSpeed * (enemy.speedMultiplier || 1) * (enemy.chilledUntil > gameMillis() ? 0.6 : 1);
    let nextRow = enemy.row + (rowDifference / distance) * speed;
    let nextCol = enemy.col + (colDifference / distance) * speed;

    moveEnemy(enemy, nextRow, nextCol);
  }
}

//Runs the boss brain and applies the move it asked for
function moveBoss(boss) {
  let others = 0;
  for (let i = 0; i < currentRoom.enemies.length; i++) {
    if (!currentRoom.enemies[i].isBoss && currentRoom.enemies[i].health > 0) {
      others++;
    }
  }
  let wanted = updateBoss(boss, playerRow, playerCol, gameMillis(), canStandAt, others, Math.random());

  if (wanted.spawn) {
    for (let i = 0; i < wanted.spawn.length; i++) {
      let minion = spawnEnemies(
        currentRoom, playerRow, playerCol, dungeonNumber)[0];
      minion.type = wanted.spawn[i];
      currentRoom.enemies.push(minion);
    }
  }

  if (wanted.row === null) {
    return;
  }
  if (boss.chilledUntil > gameMillis()) {
    wanted.row = boss.row + (wanted.row - boss.row) * 0.6;
    wanted.col = boss.col + (wanted.col - boss.col) * 0.6;
  }
  //A charging boss does not slide along walls, it slams into them and gets dazed
  if (boss.mode === "charge") {
    if (canStandAt(wanted.row, wanted.col)) {
      boss.row = wanted.row;
      boss.col = wanted.col;
    } else {
      bossHitWall(boss, gameMillis());
    }
    return;
  }
  moveEnemy(boss, wanted.row, wanted.col);
}

function moveEnemy(enemy, nextRow, nextCol) {
  if (canStandAt(nextRow, nextCol)) {
    enemy.row = nextRow;
    enemy.col = nextCol;
  } else {
    if (canStandAt(nextRow, enemy.col)) {
      enemy.row = nextRow;
    }
    if (canStandAt(enemy.row, nextCol)) {
      enemy.col = nextCol;
    }
  }
}
