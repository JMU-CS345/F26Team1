//Draws the opening panels and the story dialog box.
//The panels are 275 by 190 pixel art pictures scaled up by a whole number so
//they stay crisp, with the moving parts (glow, lightning, weather, text) drawn on top.

let INTRO_WIDTH = 275;
let INTRO_HEIGHT = 190;
let storyImages = {};

//Call this from preload() in sketch.js
function loadStoryImages() {
  let panels = ["lesson", "tower", "study", "locks", "door", "cave"];
  for (let i = 0; i < panels.length; i++) {
    storyImages[panels[i]] = loadImage("assets/story/intro-" + panels[i] + ".png");
  }
  storyImages.room = loadImage("assets/story/ending-room.png");
  storyImages.brann = loadImage("assets/story/brann.png");
  storyImages.sera = loadImage("assets/story/sera.png");
  storyImages.lio = loadImage("assets/story/lio.png");
}

//How many screen pixels one panel pixel gets
function introScale() {
  return Math.max(1, Math.floor(Math.min(width / INTRO_WIDTH, height / INTRO_HEIGHT)));
}

function drawStoryIntro(now) {
  let panel = currentIntroPanel();
  if (panel === null) {
    return;
  }
  let s = introScale();
  let offsetX = Math.floor((width - INTRO_WIDTH * s) / 2);
  let offsetY = Math.floor((height - INTRO_HEIGHT * s) / 2);
  let beat = heartbeat(now);
  let elapsed = introPanelTime(now);

  background(0);
  push();
  translate(offsetX, offsetY);
  scale(s);
  imageMode(CORNER);
  rectMode(CORNER);
  noStroke();

  if (panel.key === "lesson") {
    drawLessonPanel(now);
  } else if (panel.key === "tower") {
    drawTowerPanel(now, beat);
  } else if (panel.key === "study") {
    drawStudyPanel(beat);
  } else if (panel.key === "locks") {
    drawLocksPanel(now, elapsed);
  } else if (panel.key === "door") {
    drawDoorPanel(now, beat, elapsed);
  } else if (panel.key === "title") {
    drawTitlePanel(now, beat, elapsed);
  } else if (panel.key === "cave") {
    drawCavePanel(now, beat, elapsed);
  }

  //Text box
  if (panel.text) {
    fill(0, 0, 0, 185);
    rect(0, INTRO_HEIGHT - 32, INTRO_WIDTH, 32);
    fill(235);
    textAlign(LEFT, TOP);
    textSize(8.5);
    textStyle(NORMAL);
    text(introTypedText(now), 9, INTRO_HEIGHT - 28, INTRO_WIDTH - 18, 28);
    if (introTextDone(now) && Math.floor(now / 500) % 2 === 0) {
      fill(160);
      textSize(5.5);
      textAlign(RIGHT, BOTTOM);
      text("Enter", INTRO_WIDTH - 8, INTRO_HEIGHT - 3);
    }
  }
  fill(150, 140, 160, 200);
  textSize(5.5);
  textAlign(RIGHT, TOP);
  text("Esc  skip", INTRO_WIDTH - 8, 4);

  //Fade in from black
  if (elapsed < INTRO_FADE_TIME) {
    fill(0, 0, 0, 255 * (1 - elapsed / INTRO_FADE_TIME));
    rect(0, 0, INTRO_WIDTH, INTRO_HEIGHT);
  }
  pop();
}

//--- The ending

//Where the two choice buttons sit, in panel pixels
function endingButtons() {
  return {
    keep: { x: 28, y: 110, w: 100, h: 20 },
    break: { x: 147, y: 110, w: 100, h: 20 }
  };
}

//Which button a mouse position lands on, in screen pixels. null if neither.
function endingButtonAt(mx, my) {
  let s = introScale();
  let offsetX = Math.floor((width - INTRO_WIDTH * s) / 2);
  let offsetY = Math.floor((height - INTRO_HEIGHT * s) / 2);
  let px = (mx - offsetX) / s;
  let py = (my - offsetY) / s;
  let buttons = endingButtons();
  for (let name in buttons) {
    let b = buttons[name];
    if (px >= b.x && px <= b.x + b.w && py >= b.y && py <= b.y + b.h) {
      return name;
    }
  }
  return null;
}

function drawStoryEnding(now) {
  let panel = currentEndingPanel();
  if (panel === null) {
    return;
  }
  let s = introScale();
  let offsetX = Math.floor((width - INTRO_WIDTH * s) / 2);
  let offsetY = Math.floor((height - INTRO_HEIGHT * s) / 2);
  let beat = heartbeat(now);
  let elapsed = endingPanelTime(now);

  background(0);
  push();
  translate(offsetX, offsetY);
  scale(s);
  imageMode(CORNER);
  rectMode(CORNER);
  noStroke();

  if (panel.key === "over" || panel.key === "choice") {
    drawEndingRoom(now, beat, panel.key === "choice");
  } else if (panel.key === "keep" || panel.key === "keepEnd") {
    drawKeepPanel(now, beat);
  } else {
    drawBreakPanel(now);
  }

  if (panel.text) {
    fill(0, 0, 0, 185);
    rect(0, INTRO_HEIGHT - 32, INTRO_WIDTH, 32);
    fill(235);
    textAlign(LEFT, TOP);
    textSize(8.5);
    textStyle(NORMAL);
    text(endingTypedText(now), 9, INTRO_HEIGHT - 28, INTRO_WIDTH - 18, 28);
    if (endingTextDone(now) && Math.floor(now / 500) % 2 === 0) {
      fill(160);
      textSize(5.5);
      textAlign(RIGHT, BOTTOM);
      text("Enter", INTRO_WIDTH - 8, INTRO_HEIGHT - 3);
    }
  }
  if (elapsed < INTRO_FADE_TIME) {
    fill(0, 0, 0, 255 * (1 - elapsed / INTRO_FADE_TIME));
    rect(0, 0, INTRO_WIDTH, INTRO_HEIGHT);
  }
  pop();
}

//The stone on the floor
function drawHeartstone(x, y, beat, size) {
  drawBloom(x, y, 255, 40, 80, [[(26 + 10 * beat) * size, 35], [16 * size, 70], [9 * size, 130]]);
  stroke(90, 10, 40);
  strokeWeight(1);
  fill(255, 70, 110);
  quad(x, y - 6 * size, x + 5 * size, y, x, y + 6 * size, x - 5 * size, y);
  noStroke();
  fill(255, 220, 235);
  quad(x, y - 3 * size, x + 2 * size, y, x, y + 3 * size, x - 2 * size, y);
}

//Vael's room at dawn, the mage standing over the stone
function drawEndingRoom(now, beat, withButtons) {
  image(storyImages.room, 0, 0);
  let img = mageImages[playerMage];
  if (img) {
    image(img, 70, 112, 30, 43, 0, 0, 30, 43);
  }
  drawHeartstone(123, 151, beat, 1);
  drawVignette(0.2 * beat);
  if (withButtons) {
    let buttons = endingButtons();
    let labels = { keep: "Keep the stone", break: "Break the stone" };
    for (let name in buttons) {
      let b = buttons[name];
      let lit = endingPick === name;
      stroke(230, 190, 70);
      strokeWeight(1);
      fill(lit ? 120 : 40, lit ? 40 : 20, lit ? 70 : 40, 235);
      rect(b.x, b.y, b.w, b.h);
      noStroke();
      fill(240, 230, 240);
      textAlign(CENTER, CENTER);
      textSize(8.5);
      text(labels[name], b.x + b.w / 2, b.y + b.h / 2);
    }
  }
}

//Keep. The mage grows a size at a time, the three come forward and kneel, lightning up the walls.
function drawKeepPanel(now, beat) {
  image(storyImages.room, 0, 0);
  let grow = endingGrowth(now);
  let kneel = endingKneel(now);
  let bosses = [enemyImages.golem, enemyImages.ember, enemyImages.wraith];
  let startX = [30, 100, 210];
  let shift = [18, -40, -24];
  for (let i = 0; i < 3; i++) {
    if (!bosses[i]) continue;
    let x = startX[i] + shift[i] * kneel;
    let y = 72 + 44 * kneel;
    let h = kneel > 0.8 ? 28 : 36;
    tint(26 + (255 - 26) * kneel, 14 + (255 - 14) * kneel, 30 + (255 - 30) * kneel);
    image(bosses[i], x, y, 36, h, 0, 0, 32, Math.round(32 * h / 36));
    noTint();
  }
  let img = mageImages[playerMage];
  let mx = 137 - 15 * grow;
  let my = 150 - 43 * grow + 6;
  if (img) {
    image(img, mx, my, 30 * grow, 43 * grow, 0, 0, 30, 43);
    if (grow >= 2 || endingPanelTime(now) > ENDING_GROW_STEP * 0.5) {
      //Red eyes
      fill(255, 60, 80);
      rect(mx + 10 * grow, my + 19 * grow, 2 * grow, grow);
      rect(mx + 16 * grow, my + 19 * grow, 2 * grow, grow);
    }
  }
  let cx = mx + 15 * grow;
  let cy = my + 24 * grow;
  drawBloom(cx, cy, 255, 60, 110, [[(14 + 8 * beat) * grow * 0.7, 40], [8 * grow * 0.7, 90], [3 * grow, 200]]);
  //A flash on each growth step
  let sinceStep = endingPanelTime(now) % ENDING_GROW_STEP;
  if (currentEndingPanel().key === "keep" && grow > 1 && sinceStep < 120) {
    fill(255, 220, 240, 120 * (1 - sinceStep / 120));
    rect(0, 0, INTRO_WIDTH, INTRO_HEIGHT);
  }
  if (grow >= 3 && now % 420 < 170) {
    let bolt = seededRandom(Math.floor(now / 420) + 5);
    stroke(255, 200, 225);
    strokeWeight(1);
    let ends = [[20, 6], [260, 14], [120, 0], [275, 100], [0, 120]];
    for (let k = 0; k < 3; k++) {
      let end = ends[Math.floor(bolt() * ends.length)];
      let px = cx;
      let py = cy;
      for (let i = 1; i <= 6; i++) {
        let t = i / 6;
        let nx = i === 6 ? end[0] : cx + (end[0] - cx) * t + (bolt() - 0.5) * 14;
        let ny = i === 6 ? end[1] : cy + (end[1] - cy) * t + (bolt() - 0.5) * 10;
        line(px, py, nx, ny);
        px = nx;
        py = ny;
      }
    }
    noStroke();
  }
  drawVignette((0.3 + 0.2 * grow) * beat);
}

//Break. The stone bursts into shards, the three fade back in as themselves.
function drawBreakPanel(now) {
  image(storyImages.room, 0, 0);
  let t = endingShatter(now);
  let r = seededRandom(4);
  for (let k = 0; k < 18; k++) {
    let a = r() * Math.PI * 2;
    let dist = t * (20 + r() * 50);
    if (t < 1) {
      fill(255, 120, 160, 255 * (1 - t));
      rect(Math.floor(123 + Math.cos(a) * dist), Math.floor(151 + Math.sin(a) * dist * 0.6 - t * 10), 1, 1);
    }
  }
  if (t < 1) {
    push();
    drawHeartstone(123, 151, 0, 1 - t);
    pop();
  }
  let friends = [storyImages.brann, storyImages.sera, storyImages.lio];
  for (let i = 0; i < 3; i++) {
    if (!friends[i]) continue;
    tint(255, 255 * t);
    image(friends[i], 150 + i * 34, 112);
    noTint();
  }
  let img = mageImages[playerMage];
  if (img) {
    image(img, 100, 112, 30, 43, 0, 0, 30, 43);
  }
}

//Soft glow made of rings. rings is a list of [radius, alpha].
function drawBloom(x, y, r, g, b, rings) {
  noStroke();
  for (let i = 0; i < rings.length; i++) {
    fill(r, g, b, rings[i][1]);
    ellipse(x, y, rings[i][0] * 2, rings[i][0] * 2);
  }
}

//Red edges that pulse with the heartbeat
function drawVignette(strength) {
  if (strength <= 0) {
    return;
  }
  noFill();
  strokeWeight(1);
  for (let i = 0; i < 6; i++) {
    stroke(255, 30, 70, strength * (70 - i * 11));
    rect(i * 4 + 0.5, i * 4 + 0.5, INTRO_WIDTH - 1 - i * 8, INTRO_HEIGHT - 1 - i * 8);
  }
  noStroke();
}

//Daytime. Vael teaching, the three apprentices and whichever mage you picked, sparks over the staffs.
function drawLessonPanel(now) {
  image(storyImages.lesson, 0, 0);
  //The player stands at the end of the row
  let img = mageImages[playerMage];
  if (img) {
    image(img, 132 + 3 * 34, 104, 30, 43, 0, 0, 30, 43);
  }
  let colors = [[200, 200, 220], [255, 160, 60], [170, 240, 170], [255, 200, 80]];
  let active = Math.floor(now / 333) % 4;
  let sx = 132 + active * 34 + 26;
  let sy = 106;
  fill(colors[active][0], colors[active][1], colors[active][2]);
  ellipse(sx, sy, 7, 7);
  fill(255);
  ellipse(sx, sy, 3, 3);
}

//Night. The window beats, stars twinkle, lightning now and then.
function drawTowerPanel(now, beat) {
  image(storyImages.tower, 0, 0);
  let twinkle = seededRandom(Math.floor(now / 160));
  for (let i = 0; i < 25; i++) {
    let x = Math.floor(twinkle() * INTRO_WIDTH);
    let y = Math.floor(twinkle() * 110);
    fill(twinkle() < 0.5 ? 255 : 110, 255, 255);
    rect(x, y, 1, 1);
  }
  drawBloom(140, 69, 255, 60, 120, [[26 + 14 * beat, 30], [20, 50 + 40 * beat], [12, 90], [7, 120]]);
  let flashSlot = Math.floor(now / 750);
  if (now % 750 < 170) {
    let bolt = seededRandom(flashSlot + 11);
    stroke(255, 200, 225);
    strokeWeight(1);
    let ends = [[182, 30], [100, 36], [148, 8], [122, 14], [170, 50]];
    for (let k = 0; k < 3; k++) {
      let end = ends[Math.floor(bolt() * ends.length)];
      let px = 140;
      let py = 69;
      for (let i = 1; i <= 6; i++) {
        let t = i / 6;
        let nx = i === 6 ? end[0] : 140 + (end[0] - 140) * t + (bolt() - 0.5) * 10;
        let ny = i === 6 ? end[1] : 69 + (end[1] - 69) * t + (bolt() - 0.5) * 8;
        line(px, py, nx, ny);
        px = nx;
        py = ny;
      }
    }
    noStroke();
    if (now % 750 < 85) {
      fill(255, 220, 240, 40);
      rect(0, 0, INTRO_WIDTH, INTRO_HEIGHT);
    }
  }
  drawVignette(0.5 * beat);
}

//Vael holds up the stone. It beats and the room flushes red with it.
function drawStudyPanel(beat) {
  image(storyImages.study, 0, 0);
  drawBloom(122, 50, 255, 40, 80, [[26 + 10 * beat, 35], [16, 70], [9, 130]]);
  fill(255, 40, 80, 10 + 26 * beat);
  rect(0, 0, INTRO_WIDTH, INTRO_HEIGHT);
  drawVignette(0.6 * beat);
}

//Three dungeons. Each apprentice fades into their boss while the weather falls.
function drawLocksPanel(now, elapsed) {
  let shakeX = 0;
  let shakeY = 0;
  for (let i = 0; i < 3; i++) {
    let since = elapsed - introLockLandedAt(i);
    if (since >= 0 && since < 250) {
      let r = seededRandom(Math.floor(now / 40));
      shakeX = r() < 0.5 ? -2 : 2;
      shakeY = r() < 0.5 ? -1 : 1;
    }
  }
  push();
  translate(shakeX, shakeY);
  image(storyImages.locks, 0, 0);
  let columnWidth = Math.floor(INTRO_WIDTH / 3);
  let apprentices = [storyImages.brann, storyImages.sera, storyImages.lio];
  let bosses = [enemyImages.golem, enemyImages.ember, enemyImages.wraith];
  for (let i = 0; i < 3; i++) {
    let x0 = i * columnWidth;
    let t = introLockProgress(i, now);
    if (t < 1) {
      tint(255, 255 * (1 - t));
      image(apprentices[i], x0 + columnWidth / 2 - 30, 60, 60, 86);
    }
    if (t > 0 && bosses[i]) {
      tint(255, 255 * t);
      image(bosses[i], x0 + columnWidth / 2 - 48, 52, 96, 96);
    }
    noTint();
    if (t > 0 && t < 1) {
      fill(255, 255, 255, 60 * Math.sin(t * Math.PI));
      rect(x0, 0, columnWidth, INTRO_HEIGHT);
    }
    //Dust, embers, snow
    let r = seededRandom(i * 999 + 1);
    for (let k = 0; k < 18; k++) {
      let px = x0 + Math.floor(r() * columnWidth);
      let speed = 0.6 + r() * 1.0;
      let phase = r() * INTRO_HEIGHT;
      let frames = now / 83;
      let py;
      let wobble = Math.floor(2 * Math.sin((frames + phase) / 6));
      if (i === 0) {
        py = (phase + frames * speed * 0.5) % INTRO_HEIGHT;
        fill(150, 146, 160);
        rect(px, Math.floor(py), 1, 1);
      } else if (i === 1) {
        py = ((phase - frames * speed) % INTRO_HEIGHT + INTRO_HEIGHT) % INTRO_HEIGHT;
        let xx = Math.min(x0 + columnWidth - 1, Math.max(x0, px + wobble));
        fill(255, 170, 60);
        rect(xx, Math.floor(py), 1, 1);
        if (k % 3 === 0) {
          fill(255, 100, 30);
          rect(xx, Math.floor(py) + 1, 1, 1);
        }
      } else {
        py = (phase + frames * speed * 0.7) % INTRO_HEIGHT;
        let xx = Math.min(x0 + columnWidth - 1, Math.max(x0, px + wobble));
        fill(235, 245, 255);
        rect(xx, Math.floor(py), 1, 1);
      }
    }
  }
  pop();
}

//The shut door, the mage in front of it, the stone starting to beat in their chest.
function drawDoorPanel(now, beat, elapsed) {
  image(storyImages.door, 0, 0);
  let dx = 138;
  let dy = 146;
  let opening = introDoorOpen(now);
  if (opening > 0) {
    let gap = Math.floor(62 * opening);
    fill(8, 5, 12);
    rect(dx - 31, dy - 80, gap, 80);
    ellipse(dx - 31 + gap / 2, dy - 80, Math.max(gap, 2), 62);
    fill(30, 22, 40);
    for (let k = 0; k < 5; k++) {
      let sy = dy - 10 - k * 14;
      if (gap > 6) {
        rect(dx - 29, sy, Math.min(gap - 4, 58), 3);
      }
    }
    drawBloom(dx - 31 + gap, dy - 50, 255, 60, 110, [[20 * opening, 40], [8 * opening, 90]]);
  }
  let img = mageImages[playerMage];
  let mx = dx - 30;
  let my = dy - 80;
  if (img) {
    image(img, mx, my, 60, 86, 0, 0, 30, 43);
  }
  let grow = Math.min(1, elapsed / 2000);
  drawBloom(mx + 30, my + 60, 255, 150, 190, [[(20 + 12 * beat) * grow, 50], [12 * grow, 120], [5 * grow, 230]]);
  drawVignette(0.7 * beat * grow);
}

//The mage walks up the path and into the cave. The screen goes dark as they step in.
function drawCavePanel(now, beat, elapsed) {
  image(storyImages.cave, 0, 0);
  let t = introWalkProgress(now);
  let startX = 20;
  let endX = 206;
  let x = startX + (endX - startX) * t;
  let y = 135 - 18 * t;
  let img = mageImages[playerMage];
  if (img) {
    //Side view frames face left on the sheet, so flip to walk right.
    //They fade into the dark of the cave over the last stretch.
    let frame = t < 1 ? Math.floor(now / 150) % 4 : 0;
    push();
    if (t > 0.78) {
      tint(255, 255 * Math.max(0, 1 - (t - 0.78) / 0.22));
    }
    translate(x + 30, 0);
    scale(-1, 1);
    image(img, 0, y, 30, 43, frame * 30, 86, 30, 43);
    noTint();
    pop();
  }
  drawBloom(212, 144, 255, 60, 110, [[8 + 4 * beat, 30], [4, 70]]);
  if (elapsed > INTRO_WALK_TIME) {
    fill(0, 0, 0, 255 * Math.min(1, (elapsed - INTRO_WALK_TIME) / 700));
    rect(0, 0, INTRO_WIDTH, INTRO_HEIGHT);
  }
}

//Title card. The stone beats under the name.
function drawTitlePanel(now, beat, elapsed) {
  fill(10, 6, 16);
  rect(0, 0, INTRO_WIDTH, INTRO_HEIGHT);
  let r = seededRandom(3);
  for (let i = 0; i < 60; i++) {
    let x = Math.floor(r() * INTRO_WIDTH);
    let y = Math.floor(r() * INTRO_HEIGHT);
    let shade = 60 + Math.floor(r() * 3) * 30;
    if (r() < 0.5 || (Math.floor(now / 83) + x) % 9 !== 0) {
      fill(shade, shade - 10, shade + 20);
      rect(x, y, 1, 1);
    }
  }
  let cx = Math.floor(INTRO_WIDTH / 2);
  let cy = 78;
  drawBloom(cx, cy, 255, 40, 80, [[34 + 16 * beat, 35], [22, 70], [12, 130]]);
  stroke(90, 10, 40);
  strokeWeight(1);
  fill(255, 70, 110);
  quad(cx, cy - 12, cx + 9, cy, cx, cy + 12, cx - 9, cy);
  noStroke();
  fill(255, 220, 235);
  quad(cx, cy - 6, cx + 4, cy, cx, cy + 6, cx - 4, cy);
  fill(255, 200, 220);
  for (let k = 0; k < 6; k++) {
    let a = now / 500 + k * 1.05;
    let rad = 18 + 4 * Math.sin(now / 333 + k);
    rect(Math.floor(cx + Math.cos(a) * rad), Math.floor(cy + Math.sin(a) * rad * 0.7), 1, 1);
  }
  let alpha = Math.min(255, 255 * Math.max(0, (elapsed - 500) / 800));
  textAlign(CENTER, TOP);
  textStyle(BOLD);
  textSize(11);
  fill(240, 230, 240, alpha);
  text("MAGE QUEST", cx, 109);
  textStyle(NORMAL);
  textSize(8.5);
  fill(200, 120, 160, alpha);
  text("The Fourth Apprentice", cx, 125);
  if (elapsed > 2000 && Math.floor(now / 500) % 2 === 0) {
    textSize(5.5);
    fill(170);
    text("Enter", cx, 150);
  }
  drawVignette(0.5 * beat);
}

//Draws the story dialog box. Same look as the boss intro so it all matches.
function drawStoryDialog() {
  let page = currentStoryPage();
  if (page === null) {
    return;
  }
  let boxWidth = Math.min(640, width * 0.8);
  let boxHeight = 120;
  let x = width / 2 - boxWidth / 2;
  let y = height - boxHeight - 30;
  let last = storyDialog.page === storyDialog.pages.length - 1;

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
  textSize(20);
  textStyle(BOLD);
  text(page.who, x + 20, y + 14);

  fill(235);
  textSize(16);
  textStyle(NORMAL);
  text(page.text, x + 20, y + 46, boxWidth - 40);

  fill(160);
  textSize(13);
  textAlign(RIGHT, BOTTOM);
  text(last ? "Enter to close" : "Enter for more", x + boxWidth - 16, y + boxHeight - 10);
  pop();
}
