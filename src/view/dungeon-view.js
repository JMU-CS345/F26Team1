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

      //The exit is a dark doorway with a gold frame.
      //While the room is locked it is shut with bars across it.
      if (tile === EXIT) {
        let locked = isExitLocked(room);
        fill(20, 15, 25);
        rect(x + size * 0.2, y + size * 0.1, size * 0.6, size * 0.8);
        if (locked) {
          stroke(120, 110, 100);
          strokeWeight(3);
          for (let i = 1; i <= 3; i++) {
            let barX = x + size * 0.2 + size * 0.15 * i;
            line(barX, y + size * 0.1, barX, y + size * 0.9);
          }
          stroke(140, 120, 60);
        } else {
          stroke(230, 190, 70);
        }
        strokeWeight(3);
        noFill();
        rect(x + size * 0.2, y + size * 0.1, size * 0.6, size * 0.8);
        noStroke();
      }
    }
  }

  drawRoomDecor(room, theme);
  drawRoomChest(room);
  pop();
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
  push();
  noStroke();
  fill(255, 255, 255, 170);
  textAlign(RIGHT, TOP);
  textSize(13);
  textStyle(NORMAL);
  text("WASD move   E sword   Click spell", width - 12, 10);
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
  text("Dungeon " + dungeonNumber + "  (" + theme + ")", 12, 10);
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
