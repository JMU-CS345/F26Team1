//Draws the mage's hearts in the top left corner of the dungeon.
//All the p5 drawing for health lives here.

let heartImages = {};
let HEART_SIZE = 28;
let HEART_GAP = 4;

//Loads the full and empty heart pictures. Call this from preload() in sketch.js.
function loadHeartImages() {
  heartImages.full = loadImage("assets/heart-full.png");
  heartImages.empty = loadImage("assets/heart-empty.png");
}

//Hearts lying on the dungeon floor, bobbing a little
function drawFloorHearts(room, now) {
  if (!room.hearts || room.hearts.length === 0) return;
  const tile = getTileSize();
  const size = Math.min(26, tile * 0.42);
  push();
  imageMode(CENTER);
  noStroke();
  for (const heart of room.hearts) {
    const x = tileToPixelX(heart.col + 0.5);
    const y = tileToPixelY(heart.row + 0.5);
    const bob = Math.sin(now / 300 + heart.phase) * tile * 0.05;
    fill(0, 95);
    ellipse(x, y + size / 2, size * 0.8, size * 0.2);
    image(heartImages.full, x, y + bob, size, size);
  }
  pop();
}

//One heart per max health, full ones first then empty ones.
//Sits under the dungeon label.
function drawPlayerHealth(player) {
  let x = 12;
  let y = 36;

  push();
  const available = width < 700 ? width - 80 : width * 0.24 - x;
  const factor = Math.min(1, available / (player.maxHealth * (HEART_SIZE + HEART_GAP)));
  translate(x, y);
  scale(factor);
  x = 0;
  y = 0;
  imageMode(CORNER);
  for (let i = 0; i < player.maxHealth; i++) {
    const left = x + i * (HEART_SIZE + HEART_GAP);
    const fraction = Math.min(1, Math.max(0, player.health - i));
    image(heartImages.empty, left, y, HEART_SIZE, HEART_SIZE);
    if (fraction > 0) {
      const full = heartImages.full;
      image(full, left, y, HEART_SIZE * fraction, HEART_SIZE,
        0, 0, full.width * fraction, full.height);
    }
  }
  pop();
}
