//Draws the opening panels and the story dialog box.
//The panels are 275 by 190 pixel art pictures scaled up by a whole number so
//they stay crisp, with the moving parts (glow, lightning, weather, text) drawn on top.

let INTRO_WIDTH = 275;
let INTRO_HEIGHT = 190;
let storyImages = {};

//Call this from preload() in sketch.js
function loadStoryImages() {
  let panels = ["lesson", "tower", "study", "locks", "door"];
  for (let i = 0; i < panels.length; i++) {
    storyImages[panels[i]] = loadImage("assets/story/intro-" + panels[i] + ".png");
  }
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
