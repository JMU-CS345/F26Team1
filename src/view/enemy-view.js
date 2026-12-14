//Loads and draws enemies on the canvas.

let ENEMY_SCALE = 1;
let enemyImages = {};

function loadEnemyImages() {
  enemyImages.skeleton = loadImage("assets/skeleton.png");
  enemyImages.slime = loadImage("assets/slime.png");
  enemyImages.zombie = loadImage("assets/zombie.png");
}

function drawRoomEnemies(room) {
  for (let i = 0; i < room.enemies.length; i++) {
    let enemy = room.enemies[i];
    drawEnemy(tileToPixelX(enemy.col), tileToPixelY(enemy.row), enemy);
  }
}

function drawEnemy(x, y, enemy) {
  let img = enemyImages[enemy.type];
  //Enemies with a facing use the picture for that side when there is one
  if (enemy.facing && enemyImages[enemy.type + "-" + enemy.facing]) {
    img = enemyImages[enemy.type + "-" + enemy.facing];
  }
  let size = getTileSize() * ENEMY_SCALE;
  //Bosses are drawn bigger than one tile
  if (enemy.scale) {
    size = getTileSize() * enemy.scale;
  }
  let hitbox = ENEMY_HITBOXES[enemy.type];
  let isBlinkingRed = enemy.redFlashUntil > gameMillis() &&
    Math.floor(gameMillis() / 100) % 2 === 0;

  push();
  imageMode(CENTER);
  if (isBlinkingRed) {
    tint(255, 0, 0);
  } else if (enemy.chilledUntil > gameMillis()) {
    tint(125, 213, 255);
  } else if (enemy.alpha !== undefined && enemy.alpha < 255) {
    //The wraith fades in and out
    tint(255, enemy.alpha);
  }
  image(img, x, y, size, size);
  noTint();
  if (hitboxesVisible) {
    noFill();
    stroke(255, 0, 0);
    strokeWeight(2);
    rectMode(CENTER);
    rect(x + hitbox.colOffset * getTileSize(),
      y + hitbox.rowOffset * getTileSize(),
      size * hitbox.size, size * hitbox.size);
  }

  //Bosses get the big bar at the top of the screen instead
  if (enemy.health > 0 && !enemy.isBoss) {
    let barWidth = size * 0.8;
    let barHeight = Math.max(4, size * 0.08);
    let barY = y - size * 0.62;
    let healthWidth = barWidth * Math.min(1, enemy.health / enemy.maxHealth);

    rectMode(CENTER);
    noStroke();
    fill("#211521");
    rect(x, barY, barWidth + 4, barHeight + 4, 3);
    fill("#69353f");
    rect(x, barY, barWidth, barHeight, 2);
    fill("#fa5661");
    rect(x - barWidth / 2 + healthWidth / 2,
      barY, healthWidth, barHeight, 2);
  }
  const now = gameMillis();
  const status = enemy.stunnedUntil > now ? "Stunned" :
    enemy.chilledUntil > now ? "Slowed" : enemy.burnUntil > now ? "Burning" : "";
  if (status) {
    stroke("#171121");
    strokeWeight(3);
    fill(status === "Burning" ? "#ffa355" : status === "Slowed" ? "#84e5ff" : "#e3afff");
    textAlign(CENTER, CENTER);
    textSize(13);
    text(status, x, Math.max(16, y - size * 0.62 - 14));
  }
  pop();
}
