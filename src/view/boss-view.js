//Draws the boss extras: bolts, the big health bar, shield and daze effects,
//and the text box when you walk into a boss room.
//The boss sprite itself is drawn by drawEnemy in enemy-view.js like any enemy.

//Loads one picture per boss into the same map the enemies use.
//Call this from preload() in sketch.js after loadEnemyImages().
function loadBossImages() {
  for (let kind in BOSS_KINDS) {
    enemyImages[kind] = loadImage("assets/boss-" + kind + ".png");
  }
  //Ember has a picture for each way he can face so you can see his visor
  let sides = ["back", "left", "right"];
  for (let i = 0; i < sides.length; i++) {
    enemyImages["ember-" + sides[i]] = loadImage("assets/boss-ember-" + sides[i] + ".png");
  }
}

//Fire left on the floor by fireballs you did not hit back
function drawFirePatches() {
  let size = getTileSize() * FIRE_PATCH_SIZE;
  push();
  noStroke();
  for (let i = 0; i < firePatches.length; i++) {
    let patch = firePatches[i];
    let x = tileToPixelX(patch.col);
    let y = tileToPixelY(patch.row);
    let left = patch.until - gameMillis();
    let flicker = 0.85 + 0.15 * Math.sin(gameMillis() / 60 + i);
    let fade = Math.min(1, left / 600);
    fill(255, 90, 20, 150 * fade);
    ellipse(x, y, size * flicker, size * 0.7 * flicker);
    fill(255, 190, 60, 180 * fade);
    ellipse(x, y - size * 0.1, size * 0.5 * flicker, size * 0.35 * flicker);
    fill(255, 240, 150, 200 * fade);
    ellipse(x, y - size * 0.15, size * 0.2, size * 0.15);
  }
  pop();
}

//Shards and arcane bolts flying at the player
function drawBossBolts() {
  let size = getTileSize() * BOLT_SIZE;
  push();
  noStroke();
  for (let i = 0; i < bossBolts.length; i++) {
    let bolt = bossBolts[i];
    let x = tileToPixelX(bolt.col);
    let y = tileToPixelY(bolt.row);
    if (bolt.kind === "fireball") {
      //Orange on the way out, white hot on the way back
      fill(255, 110, 20);
      ellipse(x, y, size * 2.2, size * 2.2);
      if (bolt.reflected) {
        fill(255, 255, 255);
      } else {
        fill(255, 220, 90);
      }
      ellipse(x, y, size * 1.2, size * 1.2);
    } else if (bolt.kind === "shard") {
      fill(190, 235, 255);
      triangle(x, y - size, x - size * 0.5, y + size * 0.5, x + size * 0.5, y + size * 0.5);
      fill(255);
      triangle(x, y - size * 0.5, x - size * 0.2, y + size * 0.2, x + size * 0.2, y + size * 0.2);
    } else {
      fill(170, 60, 220);
      ellipse(x, y, size * 1.3, size * 1.3);
      fill(255, 150, 255);
      ellipse(x, y, size * 0.7, size * 0.7);
    }
  }
  pop();
}

//Shield ring, daze stars and the block flash, drawn on top of the boss
function drawBossEffects(room) {
  let boss = findBoss(room);
  if (!boss || boss.health <= 0) {
    return;
  }
  let x = tileToPixelX(boss.col);
  let y = tileToPixelY(boss.row);
  let size = getTileSize() * boss.scale;

  push();
  if (boss.shielded) {
    noFill();
    stroke(170, 60, 220, 150 + 80 * Math.sin(gameMillis() / 150));
    strokeWeight(4);
    ellipse(x, y, size * 1.1, size * 1.1);
  }
  if (boss.mode === "stunned") {
    //Little stars going around its head
    noStroke();
    fill(255, 230, 90);
    for (let i = 0; i < 3; i++) {
      let angle = gameMillis() / 300 + i * 2.1;
      ellipse(x + Math.cos(angle) * size * 0.35, y - size * 0.55 + Math.sin(angle) * size * 0.1, 8, 8);
    }
  }
  if (boss.mode === "windup" && boss.kind === "golem") {
    //Warning flash before a charge
    noFill();
    stroke(255, 80, 60, 120 + 100 * Math.sin(gameMillis() / 60));
    strokeWeight(3);
    rectMode(CENTER);
    rect(x, y, size * 0.9, size * 0.9);
  }
  if (boss.blockedFlashUntil > gameMillis()) {
    noStroke();
    fill(255, 255, 255, 180);
    textAlign(CENTER, CENTER);
    textSize(16);
    text("CLANK", x, y - size * 0.7);
  }
  pop();
}

//Wide health bar across the top with the boss name
function drawBossHealthBar(boss) {
  if (!boss || boss.health <= 0) {
    return;
  }
  let info = BOSS_KINDS[boss.kind];
  let barWidth = Math.min(520, width * 0.5);
  let barHeight = 14;
  let x = width / 2 - barWidth / 2;
  let y = width < 700 ? 74 : 44;
  let filled = barWidth * Math.max(0, boss.health / boss.maxHealth);

  push();
  rectMode(CORNER);
  noStroke();
  fill(0, 0, 0, 160);
  rect(x - 4, y - 4, barWidth + 8, barHeight + 8, 4);
  fill(40);
  rect(x, y, barWidth, barHeight);
  fill(190, 40, 60);
  rect(x, y, filled, barHeight);
  fill(255);
  textAlign(CENTER, TOP);
  textSize(14);
  textStyle(BOLD);
  text(info.name, width / 2, y + barHeight + 4);
  pop();
}

//The box that shows when you walk into the boss room. The game pauses until Enter.
function drawLairIntro(boss) {
  let info = BOSS_KINDS[boss.kind];
  let boxWidth = Math.min(640, width * 0.8);
  let boxHeight = 120;
  let x = width / 2 - boxWidth / 2;
  let y = height - boxHeight - 30;

  push();
  rectMode(CORNER);
  fill(0, 0, 0, 120);
  noStroke();
  rect(0, 0, width, height);

  fill(20, 14, 30, 240);
  stroke(230, 190, 70);
  strokeWeight(3);
  rect(x, y, boxWidth, boxHeight, 6);

  noStroke();
  textAlign(LEFT, TOP);
  fill(230, 190, 70);
  textSize(22);
  textStyle(BOLD);
  text(info.name, x + 20, y + 16);

  fill(235);
  textSize(16);
  textStyle(NORMAL);
  text(info.line, x + 20, y + 54, boxWidth - 40);

  fill(160);
  textSize(13);
  textAlign(RIGHT, BOTTOM);
  text("Enter or click to fight", x + boxWidth - 16, y + boxHeight - 10);
  pop();
}
