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
let PLAYER_SPEED = 0.09;
let weaponInputPressed = false;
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
let retryDungeon = null;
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
  loadMageSelectImages();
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
    createMageSelectBackGround();
    createMageSelect();
  } else if (screen === "game") {
    if (!developerMenu && !lairIntroOpen) {
      previousPlayerRow = playerRow;
      previousPlayerCol = playerCol;
      movePlayer();
      checkDoors();

      // checkDoors() might have switched us into a town.
      if (screen === "game") {
        collectCurrentRoomLootChest();
        updateSpells(currentRoom, millis(), hitEnemyWithSpell);
        checkAttackInput();
        if (!weaponCanAttack && millis() >= weaponWaitUntil) weaponCanAttack = true;
        if (weaponCanAttack && weaponInputPressed) {
          weaponCanAttack = false;
          weaponAttacking = true;
          const rate = progression.effectiveFireRate(STARTER_SWORD.baseFireRate, STARTER_SWORD.id);
          weaponWaitUntil = millis() + 1000 / rate;
          for (const enemy of currentRoom.enemies) enemy.weaponOverlapping = false;
        }
        if (weaponAttacking) checkWeaponEnemyContact();
        if (weaponAttacking) reflectBoltsNearPlayer(playerRow, playerCol, findBoss(currentRoom), millis());
        drawEnemyMovement();
        checkEnemyPlayerContact();
      }
    }

    //Boss bolts fly even while the player is safe, they just do not land
    if (screen === "game" && !developerMenu && !lairIntroOpen) {
      let boltHits = updateBossBolts(currentRoom.tiles, millis(), playerRow, playerCol, PLAYER_SIZE,
        findBoss(currentRoom), hitBossWithFireball);
      boltHits += updateFirePatches(millis(), playerRow, playerCol, PLAYER_SIZE);
      if (boltHits > 0) {
        hurtPlayer(player, 1, millis());
        if (isPlayerDead(player)) {
          progression.onDeath();
          beginGameOver(dungeonNumber);
          clearRoomAttacks();
        }
      }
    }

    //Getting hit might have ended the run.
    if (screen === "game") {
      drawRoom(currentRoom, dungeon.theme);
      //If attacking is true draw the weapon's attack
      if (weaponAttacking) {
        drawAttack(tileToPixelX(playerCol), tileToPixelY(playerRow), Boolean(developerMenu));
      }
      drawSpells();
      drawFirePatches();
      drawBossBolts();
      drawRoomEnemies(currentRoom);
      drawBossEffects(currentRoom);
      //The mage blinks while it is safe after a hit
      if (!isPlayerSafe(player, millis()) || Math.floor(millis() / 100) % 2 === 0) {
        drawPlayer(tileToPixelX(playerCol),
          tileToPixelY(playerRow), playerMage, Boolean(developerMenu));
      }
      drawDungeonLabel(dungeonNumber, dungeon.theme);
      drawPlayerHealth(player);
      drawControlHints();
      drawBossHealthBar(findBoss(currentRoom));
      drawDungeonMinimap(dungeon, currentRoom, playerMage);
      if (!drawItemNotification(itemNotification, millis())) {
        itemNotification = null;
      }
      if (lairIntroOpen) {
        drawLairIntro(findBoss(currentRoom));
      }
    }
  } else if (screen === "intro") {
    drawStoryIntro(millis());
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

  if (developerMenu) drawDeveloperMenu();
  if (screen === "game" || screen === "town") drawGoldHud();
}

// Generate a new random dungeon. The mage type stays the same.
function startDungeon() {
  clearRoomAttacks();
  weaponWaitUntil = 0;
  weaponCanAttack = true;
  spellWaitUntil = 0;
  itemNotification = null;
  dungeon = generateDungeon();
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
    startedAt: millis(),
  };
}

function collectCurrentRoomLootChest() {
  const chest = currentRoom.lootChest;
  if (!chest || !collectRoomLootChest(currentRoom, playerRow, playerCol,
      dungeon, dungeonNumber, progression)) {
    return false;
  }

  showItemNotification(chest.type === "map" ? "a map" : chest.gold + " gold");
  return true;
}

function openCurrentRoomChest() {
  const reward = currentRoom.enemyChest?.reward;
  if (reward === undefined || !openRoomChest(currentRoom, progression)) {
    return false;
  }

  showItemNotification(reward + " gold");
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
    beginVictory();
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
    finishedThreeDungeons, retryDungeon);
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
    finishedThreeDungeons, retryDungeon);
  portalConfirmationOpen = false;
  portalNeedsExit = false;

  if (nextDungeon === null) {
    return;
  }

  dungeonNumber = nextDungeon;
  retryDungeon = null;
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
  progression.buySpell(STARTER_SPELLS[playerMage]);
  progression.buyWeapon(STARTER_SWORD);
  player = makePlayer();
  applyHealthUpgrade(player, progression);
  shop = null;
  shopNeedsExit = null;
  dungeonNumber = 1;
  currentTown = 1;
  retryDungeon = null;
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
  startDungeon();
  screen = "game";
}

function respawnInTown() {
  retryDungeon = dungeonNumber;
  restorePlayerHealth(player);
  player.hurtUntil = 0;
  enterTown(getTownAfterDeath(retryDungeon));
}

// Move in dungeon tile coordinates. Wall collision is unchanged.
function movePlayer() {
  let newRow = playerRow;
  let newCol = playerCol;
  const speed = PLAYER_SPEED * progression.playerMultiplier("speed");

  if (keyIsDown(87) || keyIsDown(UP_ARROW)) newRow -= speed;
  if (keyIsDown(83) || keyIsDown(DOWN_ARROW)) newRow += speed;
  if (keyIsDown(65) || keyIsDown(LEFT_ARROW)) newCol -= speed;
  if (keyIsDown(68) || keyIsDown(RIGHT_ARROW)) newCol += speed;

  if (canStandAt(newRow, playerCol)) playerRow = newRow;
  if (canStandAt(playerRow, newCol)) playerCol = newCol;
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

// Regular DOOR tiles change rooms. EXIT tiles go to the town.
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
  clearSpells();
  clearBossBolts();
  clearFirePatches();
  weaponAttacking = false;
  weaponFrame = 0;
  weaponFrameCount = 0;
}

function hitEnemyWithSpell(enemy, spell, now) {
  let amount = spell.baseDamage;
  if (enemy.isBoss) {
    amount *= bossDamageMultiplier(enemy, "spell", spell.type, spell.row, spell.col);
    if (amount === 0) {
      enemy.blockedFlashUntil = now + 400;
      return;
    }
  }
  damageEnemy(enemy, spell.row, spell.col, now, amount);
  if (enemy.isBoss) {
    softenBossKnockback(enemy);
  }
}

//A fireball the player knocked back has reached the boss
function hitBossWithFireball(boss, bolt) {
  let amount = (boss.maxHealth / EMBER_RETURNS_TO_KILL) * bossDamageMultiplier(boss, "fireball", null, bolt.row, bolt.col);
  if (amount === 0) {
    return;
  }
  boss.returns++;
  damageEnemy(boss, bolt.row, bolt.col, millis(), amount);
  softenBossKnockback(boss);
}

//Check if each enemy is being hit by the weapon.
function checkWeaponEnemyContact() {
  for (let i = currentRoom.enemies.length - 1; i >= 0; i--) {
    let enemy = currentRoom.enemies[i];
    if (enemy.health > 0 && !enemy.weaponOverlapping &&
        isEnemyOverlappingWeapon(enemy, playerCol, playerRow)) {
      enemy.weaponOverlapping = true;
      let amount = progression.effectiveDamage(STARTER_SWORD.baseDamage, STARTER_SWORD.id);
      if (enemy.isBoss) {
        amount *= bossDamageMultiplier(enemy, "sword", null, playerRow, playerCol);
        if (amount === 0) {
          enemy.blockedFlashUntil = millis() + 400;
          continue;
        }
      }
      damageEnemy(enemy, playerRow, playerCol, millis(), amount);
      if (enemy.isBoss) {
        softenBossKnockback(enemy);
      }
    }
  }
}

function checkEnemyPlayerContact() {
  for (let i = currentRoom.enemies.length - 1; i >= 0; i--) {
    let enemy = currentRoom.enemies[i];
    if (enemy.health <= 0) {
      currentRoom.enemies.splice(i, 1);
      //Beating the final boss wins the game
      if (enemy.isBoss && enemy.kind === "archmage") {
        if (currentRoom.enemyChest &&
            currentRoom.enemies.some(other => other.health > 0)) {
          currentRoom.bossDefeated = true;
          continue;
        }
        openCurrentRoomChest();
        finishDungeon();
        return;
      }
      continue;
    }
    //You cannot touch the wraith while it is faded out
    if (enemy.isBoss && enemy.kind === "wraith" && isBossInvulnerable(enemy)) {
      continue;
    }
    let overlapping = isPlayerOverlappingEnemy(
      enemy, playerRow, playerCol, PLAYER_SIZE);

    //Touching an enemy takes hearts, but only once per cooldown
    if (overlapping) {
      const damage = getEnemyDamage(enemy.type) / progression.playerMultiplier("defense");
      hurtPlayer(player, damage, millis());
      if (isPlayerDead(player)) {
        progression.onDeath();
        beginGameOver(dungeonNumber);
        clearRoomAttacks();
        return;
      }

    }
  }

  openCurrentRoomChest();
  if (currentRoom.bossDefeated && currentRoom.enemies.length === 0) {
    finishDungeon();
  }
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
  if (keyIsDown(69)) weaponInputPressed = true;
  else weaponInputPressed = false;
}

function mouseClicked() {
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

  if (screen === "game" && millis() > spellWaitUntil) {
    createSpell();
    spellWaitUntil = millis() + 600
  }

  if (screen === "playAgain") {
    if (clickedPlayAgainButton(mouseX, mouseY)) {
      restartMageQuest();
    }
    return;
  }

  if (screen === "gameOver") {
    if (clickedGameOverButton(mouseX, mouseY)) {
      respawnInTown();
    }
    return;
  }

  if (screen === "start" && mouseOverButton()) {
    screen = "mageSelect";
  } else if (screen === "mageSelect") {
    if (mouseOverFireSelectButton()) {
      mageSelectButtonPressed("fire");
    } else if (mouseOverIceSelectButton()) {
      mageSelectButtonPressed("ice");
    } else if (mouseOverMindSelectButton()) {
      mageSelectButtonPressed("mind");
    }
  }
}

function mageSelectButtonPressed(mage) {
  playerMage = mage;
  beginDungeonOne();
}

function keyPressed(event) {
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

  // Enter also returns the defeated mage to their respawn village.
  if (screen === "gameOver" && keyCode === ENTER) {
    respawnInTown();
    return false;
  }

  // Town interactions activate on entry. E is reserved for dungeon weapon attacks.
  // Optional quick test: ?testFlow=1 and N advances to the next area.
  let testMode = new URLSearchParams(
    window.location.search).has("testFlow");

  if (testMode && (key === "n" || key === "N")) {
    if (screen === "game") {
      finishDungeon();
    } else if (screen === "intro") {
    drawStoryIntro(millis());
  } else if (screen === "town") {
      useTownPortal(true);
    }
  }
}

function mouseWheel(event) {
  if (shop) return scrollShop(event);
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
}

function drawEnemyMovement() {
  let baseSpeed = 0.015;
  let randomness = 0.2;

  for (let i = 0; i < currentRoom.enemies.length; i++) {
    let enemy = currentRoom.enemies[i];

    if (enemy.isBoss) {
      moveBoss(enemy);
      continue;
    }

    if (enemy.knockbackUntil > millis()) {
      moveEnemy(enemy,
        enemy.row + enemy.knockbackRow * 0.05,
        enemy.col + enemy.knockbackCol * 0.05);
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

    let speed = baseSpeed * (enemy.speedMultiplier || 1);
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
  let wanted = updateBoss(boss, playerRow, playerCol, millis(), canStandAt, others, Math.random());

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
  //A charging boss does not slide along walls, it slams into them and gets dazed
  if (boss.mode === "charge") {
    if (canStandAt(wanted.row, wanted.col)) {
      boss.row = wanted.row;
      boss.col = wanted.col;
    } else {
      bossHitWall(boss, millis());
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
