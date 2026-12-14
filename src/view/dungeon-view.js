//Draws one dungeon room so it fills the screen, like a Zelda room.
//All the p5 drawing for dungeons lives here.

//Pictures for the walls and decor, loaded by loadDecorImages()
let decorImages = {};
let chestEnemyImage;
let chestClosedImage;
let chestOpenImage;

//Colors for each dungeon theme
let THEME_COLORS = {
  stone: { wall: [70, 60, 80], floor: [150, 128, 96], floorAlt: [140, 118, 88], door: [40, 30, 40] },
  lava: { wall: [60, 20, 20], floor: [120, 60, 40], floorAlt: [110, 52, 34], door: [30, 10, 10] },
  ice: { wall: [60, 90, 130], floor: [170, 200, 225], floorAlt: [158, 190, 218], door: [30, 50, 80] },
};

//Loads the wall picture and every decor piece for every theme.
//Call this from preload() in sketch.js.
function loadDecorImages() {
  chestEnemyImage = loadImage("assets/chest_enemy.png");
  chestClosedImage = loadImage("assets/chest_closed.png");
  chestOpenImage = loadImage("assets/chest_open.png");
  for (let theme in THEME_JOBS) {
    decorImages[theme] = {};
    decorImages[theme].wall = loadImage("assets/decor/" + theme + "-wall.png");
    let jobs = THEME_JOBS[theme];
    for (let i = 0; i < jobs.length; i++) {
      decorImages[theme][jobs[i]] = loadImage("assets/decor/" + theme + "-" + jobs[i] + ".png");
    }
  }
}

//How big one tile is on screen. The room always fits the window.
function getTileSize() {
  return Math.floor(Math.min(width / ROOM_COLS, height / ROOM_ROWS));
}

//Where the top left of the room is, so the room sits in the middle of the window
function getRoomOffsetX() {
  return (width - getTileSize() * ROOM_COLS) / 2;
}

function getRoomOffsetY() {
  return (height - getTileSize() * ROOM_ROWS) / 2;
}

//Turns a tile position into the pixel in the middle of that tile
function tileToPixelX(col) {
  return getRoomOffsetX() + col * getTileSize();
}

function tileToPixelY(row) {
  return getRoomOffsetY() + row * getTileSize();
}

//Draws every tile in the room using the theme's colors
function drawRoom(room, theme) {
  let colors = THEME_COLORS[theme];
  if (!colors) {
    colors = THEME_COLORS.stone;
  }

  let size = getTileSize();
  let offsetX = getRoomOffsetX();
  let offsetY = getRoomOffsetY();
  let pictures = decorImages[theme];

  push();
  rectMode(CORNER);
  imageMode(CORNER);
  noStroke();

  for (let row = 0; row < ROOM_ROWS; row++) {
    for (let col = 0; col < ROOM_COLS; col++) {
      let tile = room.tiles[row][col];
      let x = offsetX + col * size;
      let y = offsetY + row * size;

      if (tile === WALL) {
        //Brick picture if we have one, flat color if not
        if (pictures && pictures.wall) {
          image(pictures.wall, x, y, size, size);
          continue;
        }
        fill(colors.wall);
      } else if (tile === DOOR && isExitLocked(room)) {
        fill(colors.wall);
      } else if (tile === DOOR) {
        fill(colors.door);
      } else if ((row + col) % 2 === 0) {
        //FLOOR, SOLID and EXIT all get a floor square first
        fill(colors.floor);
      } else {
        fill(colors.floorAlt);
      }
      rect(x, y, size, size);

      if (tile === DOOR && isExitLocked(room)) {
        stroke(150, 135, 115);
        strokeWeight(Math.max(1, size * 0.04));
        if (row === 0 || row === ROOM_ROWS - 1) {
          line(x + size * 0.3, y + size * 0.15,
            x + size * 0.3, y + size * 0.85);
          line(x + size * 0.7, y + size * 0.15,
            x + size * 0.7, y + size * 0.85);
        } else {
          line(x + size * 0.15, y + size * 0.3,
            x + size * 0.85, y + size * 0.3);
          line(x + size * 0.15, y + size * 0.7,
            x + size * 0.85, y + size * 0.7);
        }
        noStroke();
      }
    }
  }

  drawRoomDecor(room, theme);
  if (room.isExit) drawDungeonPortal(isExitLocked(room));
  drawRoomChest(room);
  pop();
}

// Draw after the floor so the arch can rise above the walkable exit tile.
let portalArt;
let portalFrame = -1;

function drawDungeonPortal(locked) {
  const tile = getTileSize();
  const x = tileToPixelX(MIDDLE_COL + 0.5);
  const y = tileToPixelY(MIDDLE_ROW + 0.5);
  const time = gameMillis() / 1000;
  const frame = locked ? -2 : Math.floor(time * 16);
  if (!portalArt) {
    portalArt = createGraphics(48, 56);
    portalArt.pixelDensity(1);
    portalArt.noStroke();
  }
  if (portalFrame !== frame) {
    paintPortal(portalArt, locked, time);
    portalFrame = frame;
  }

  push();
  translate(x, y);
  noStroke();
  fill(16, 9, 28, 96);
  ellipse(0, tile * 0.39, tile * 1.48, tile * 0.36);
  if (!locked) {
    const glow = drawingContext.createRadialGradient(0, 0, 0, 0, 0, tile * 1.12);
    glow.addColorStop(0, "#73ffffaa");
    glow.addColorStop(0.5, "#398bff66");
    glow.addColorStop(1, "#335aff00");
    drawingContext.fillStyle = glow;
    drawingContext.fillRect(-tile * 1.2, -tile * 1.2, tile * 2.4, tile * 2.4);
  }
  imageMode(CORNER);
  const unit = tile / 32;
  image(portalArt, -24 * unit, -39 * unit, 48 * unit, 56 * unit);
  pop();
}

function paintPortal(g, locked, time) {
  g.clear();
  const ink = "#19152c";
  const stone = "#564965";
  const edge = "#a99ab0";
  const gold = "#d58b39";
  const light = locked ? "#ff7447" : "#92ffff";
  function block(x, y, w, h, color) {
    g.fill(color);
    g.rect(x, y, w, h);
  }

  // The stepped silhouette and individual stones share the dungeon's pixel grid.
  for (let y = 4; y < 46; y++) {
    const dy = Math.max(0, 23 - y);
    const half = Math.round(Math.sqrt(19 * 19 - dy * dy));
    block(24 - half, y, half * 2, 1, ink);
  }
  for (let i = 0; i < 9; i++) {
    const angle = (i + 0.5) * Math.PI / 9;
    const x = Math.round(24 - 16 * Math.cos(angle));
    const y = Math.round(23 - 16 * Math.sin(angle));
    block(x - 4, y - 4, 8, 8, ink);
    block(x - 3, y - 3, 6, 6, stone);
    block(x - 3, y - 3, 6, 1, edge);
    block(x - 3, y - 2, 1, 4, "#80718f");
  }

  // Sample the swirl on the same pixel grid as the masonry.
  const blues = ["#18104c", "#232079", "#2334ae", "#1855dc", "#148fee", "#51dfff", "#c2ffff"];
  for (let y = 10; y <= 44; y++) {
    for (let x = 10; x < 38; x++) {
      const dx = x - 23.5;
      const dy = y - 24;
      const arch = Math.hypot(dx, Math.min(0, dy));
      if (arch > 14) continue;
      let color = "#241d37";
      if (arch > 13) color = gold;
      else if (arch > 12) color = ink;
      else if (!locked) {
        const radius = Math.hypot(dx, (y - 29) * 0.75);
        const turn = Math.atan2((y - 29) * 0.75, dx) + radius * 0.56 - time * 2.6;
        const intensity = 2.8 + 1.7 * Math.cos(turn * 2) + 0.9 * Math.sin(turn * 3)
          + Math.max(0, 4 - radius) - radius * 0.09;
        color = arch > 11 ? light : blues[Math.max(0, Math.min(6, Math.round(intensity)))];
      }
      block(x, y, 1, 1, color);
    }
  }

  for (const x of [4, 36]) {
    for (let y = 23; y < 44; y += 7) {
      block(x, y, 8, 7, ink);
      block(x + 1, y + 1, 6, 6, stone);
      block(x + 1, y + 1, 2, 5, edge);
    }
    for (const y of [21, 41]) {
      block(x - 2, y, 12, 5, ink);
      block(x - 1, y + 1, 10, 2, gold);
      block(x, y + 1, 8, 1, "#ffe095");
    }
    block(x + 3, 29, 2, 6, light);
    block(x + 2, 31, 4, 2, light);
  }

  if (locked) {
    for (let x = 15; x <= 33; x += 6) {
      const top = Math.abs(x - 24) === 9 ? 18 : 13;
      block(x - 1, top, 3, 45 - top, ink);
      block(x, top, 1, 45 - top, "#776782");
    }
    block(12, 29, 24, 4, ink);
    block(12, 30, 24, 1, stone);
    block(19, 22, 10, 9, "#ffcf72");
    block(21, 24, 6, 6, ink);
    block(17, 27, 14, 12, ink);
    block(18, 28, 12, 9, gold);
    block(18, 28, 12, 2, "#ffe69e");
    block(22, 31, 4, 3, ink);
    block(23, 34, 2, 2, ink);
  }

  for (let i = 0; i < 3; i++) {
    block(10 - i * 3, 44 + i * 3, 28 + i * 6, 4, ink);
    block(11 - i * 3, 44 + i * 3, 26 + i * 6, 2, locked ? stone : "#5267ac");
    block(12 - i * 3, 44 + i * 3, 24 + i * 6, 1, locked ? edge : "#8de8ff");
  }
  for (let y = -5; y <= 5; y++) {
    const half = 6 - Math.abs(y);
    block(24 - half, 6 + y, half * 2, 1, gold);
    if (half > 2) block(26 - half, 6 + y, half * 2 - 4, 1, light);
  }
  if (!locked) {
    for (let i = 0; i < 8; i++) {
      const x = Math.round(23 + 10 * Math.sin(i * 8 + time));
      const y = 43 - Math.floor((time * 10 + i * 13) % 25);
      block(x, y, 1, 2, "#ffffff");
    }
  }
}

function drawRoomChest(room) {
  let size = getTileSize();
  if (room.enemyChest) {
    imageMode(CENTER);
    image(chestEnemyImage, tileToPixelX(MIDDLE_COL + 0.5),
      tileToPixelY(MIDDLE_ROW + 0.5), size, size);
  }

  if (room.lootChest) {
    let chestImage = room.lootChest.state === "open" ?
      chestOpenImage : chestClosedImage;
    imageMode(CENTER);
    image(chestImage,
      tileToPixelX(room.lootChest.col + 0.5),
      tileToPixelY(room.lootChest.row + 0.5), size, size);
  }
}

function drawItemNotification(notification, now) {
  if (!notification) {
    return false;
  }

  const elapsed = now - notification.startedAt;
  const duration = 2000;
  if (elapsed < 0 || elapsed >= duration) {
    return false;
  }

  const progress = elapsed / duration;
  push();
  textAlign(CENTER, CENTER);
  textStyle(BOLD);
  textSize(24);
  noStroke();
  if (notification.pickup) {
    const item = notification.pickup;
    drawingContext.globalAlpha = 1 - progress;
    const y = height * 0.28 - progress * 35;
    textSize(18);
    const label = "+1 " + item.name;
    const iconSize = 28;
    const gap = 8;
    const left = (width - textWidth(label) - iconSize - gap) / 2;
    imageMode(CORNER);
    shopImageFit(shopImages.get(item.icon), left, y - iconSize / 2, iconSize, iconSize);
    textAlign(LEFT, CENTER);
    fill(RARITY_COLORS[item.rarity]);
    stroke("#15111f");
    strokeWeight(2);
    text(label, left + iconSize + gap, y);
    pop();
    return true;
  }
  fill(255, 255 * (1 - progress));
  text(notification.text, width / 2, height * 0.28 - progress * 40);
  pop();
  return true;
}

//Draws every decor piece in the room on top of the tiles.
//SOLID tiles are drawn as floor first so the piece sits on floor, not on a wall color.
function drawRoomDecor(room, theme) {
  let pictures = decorImages[theme];
  if (!pictures || !room.decor) {
    return;
  }
  let size = getTileSize();
  let offsetX = getRoomOffsetX();
  let offsetY = getRoomOffsetY();

  for (let i = 0; i < room.decor.length; i++) {
    let piece = room.decor[i];
    let img = pictures[piece.job];
    if (!img) {
      continue;
    }
    let wide = DECOR_JOBS[piece.job].wide;
    let tall = DECOR_JOBS[piece.job].tall;
    image(img, offsetX + piece.col * size, offsetY + piece.row * size, size * wide, size * tall);
  }
}

//Little reminder of the controls along the top
function drawControlHints() {
  if (width < 850) return;
  push();
  noStroke();
  fill(255, 255, 255, 170);
  textAlign(RIGHT, TOP);
  textSize(13);
  textStyle(NORMAL);
  text("WASD move   Space dash   E attack   Click spell", width - 66, 10);
  pop();
}

//Small label in the corner so you can tell which dungeon you are in
function drawDungeonLabel(dungeonNumber, theme) {
  push();
  fill(255);
  noStroke();
  textAlign(LEFT, TOP);
  textSize(18);
  textStyle(NORMAL);
  const suffix = width < 550 ? "" : "  (" + theme + ")";
  text("Dungeon " + dungeonNumber + suffix, 12, 10);
  pop();
}

function getMageMinimapColor(mageType) {
  if (mageType === "ice") {
    return [65, 145, 225];
  }
  if (mageType === "mind") {
    return [165, 90, 205];
  }
  return [215, 65, 60];
}

function drawDungeonMinimap(dungeon, currentRoom, mageType) {
  if (!dungeon || !currentRoom) {
    return;
  }

  let cellSize = 12;
  let gap = 4;
  let padding = 8;
  let titleHeight = 14;
  let gridWidth = DUNGEON_GRID_COLS * cellSize +
    (DUNGEON_GRID_COLS - 1) * gap;
  let gridHeight = DUNGEON_GRID_ROWS * cellSize +
    (DUNGEON_GRID_ROWS - 1) * gap;
  let panelWidth = gridWidth + padding * 2;
  let panelHeight = gridHeight + padding * 2 + titleHeight;
  let x = width - panelWidth - 12;
  let y = height - panelHeight - 12;
  let gridX = x + padding;
  let gridY = y + padding + titleHeight;
  let currentColor = getMageMinimapColor(mageType);

  push();
  rectMode(CORNER);
  fill(15, 11, 20, 200);
  stroke(181, 146, 91, 220);
  strokeWeight(1);
  rect(x, y, panelWidth, panelHeight);

  noStroke();
  fill(235, 220, 195);
  textAlign(LEFT, TOP);
  textSize(10);
  textStyle(BOLD);
  text("MAP", gridX, y + 4);

  stroke(128, 112, 93);
  strokeWeight(2);
  let revealMap = dungeon.mapRevealed === true;
  for (let row = 0; row < DUNGEON_GRID_ROWS; row++) {
    for (let col = 0; col < DUNGEON_GRID_COLS; col++) {
      let room = dungeon.rooms[row][col];
      if (!room || (!room.visited && !revealMap)) {
        continue;
      }

      for (let i = 0; i < DIRECTIONS.length; i++) {
        let direction = DIRECTIONS[i];
        if (direction.name === "up" || direction.name === "left" ||
            !room.doors[direction.name]) {
          continue;
        }
        let neighbor = dungeon.rooms[
          row + direction.rowStep][col + direction.colStep];
        if (!neighbor || (!neighbor.visited && !revealMap)) {
          continue;
        }
        let centerX = gridX + col * (cellSize + gap) + cellSize / 2;
        let centerY = gridY + row * (cellSize + gap) + cellSize / 2;
        let neighborX = gridX + neighbor.col * (cellSize + gap) + cellSize / 2;
        let neighborY = gridY + neighbor.row * (cellSize + gap) + cellSize / 2;
        line(centerX, centerY, neighborX, neighborY);
      }
    }
  }

  noStroke();
  for (let row = 0; row < DUNGEON_GRID_ROWS; row++) {
    for (let col = 0; col < DUNGEON_GRID_COLS; col++) {
      let room = dungeon.rooms[row][col];
      if (!room || (!room.visited && !revealMap)) {
        continue;
      }

      if (room === currentRoom) {
        fill(currentColor);
      } else {
        fill(190, 170, 135);
      }
      if (revealMap && room.isExit) {
        stroke(255, 215, 72);
        strokeWeight(2);
      } else {
        noStroke();
      }
      rect(gridX + col * (cellSize + gap),
        gridY + row * (cellSize + gap), cellSize, cellSize);
    }
  }
  pop();
}

function drawCollectibles(room, now) {
  const tile = getTileSize();
  const size = Math.min(34, tile * 0.52);
  push();
  imageMode(CORNER);
  noStroke();
  fill(0, 95);
  for (const drop of room.collectibles) {
    const x = tileToPixelX(drop.col + 0.5);
    const y = tileToPixelY(drop.row + 0.5);
    const bob = Math.sin(now / 330 + drop.phase) * tile * 0.045;
    ellipse(x, y + size / 2, size * 0.8, size * 0.2);
    shopImageFit(shopImages.get(LOOT_CATALOG[drop.itemId].icon),
      x - size / 2, y - size / 2 + bob, size, size);
  }
  pop();
}
