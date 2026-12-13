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
