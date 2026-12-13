const MAGE_CHOICES = [
  { id: "fire", name: "Fire Mage", accent: "#ffac69", shade: "#773323",
    description: "Control the flames and burn your enemies to the ground." },
  { id: "ice", name: "Ice Mage", accent: "#93e3ff", shade: "#20577d",
    description: "Use powers of ice to slow and freeze the monsters of the dungeon in place." },
  { id: "mind", name: "Mind Mage", accent: "#e2aeff", shade: "#593184",
    description: "Have a mastery over the minds of your opponents." }
];

const mageFlip = new Map();

// Use the same scaled card bounds for drawing and clicking.
function mageCards() {
  const compact = width < height * 0.9;
  const factor = compact ? Math.min(width / 440, height / 620) :
    Math.min(width / 890, height / 570, 1.65);
  return MAGE_CHOICES.map((mage, i) => ({
    ...mage, compact, factor,
    x: width / 2 + (compact ? 0 : (i - 1) * 276 * factor),
    y: height / 2 + (compact ? 55 + (i - 1) * 158 : 46) * factor,
    w: compact ? 388 : 248, h: compact ? 140 : 366
  }));
}

function hoveredMage(cards = mageCards()) {
  return cards.find(card => Math.abs(mouseX - card.x) <= card.w * card.factor / 2 &&
    Math.abs(mouseY - card.y) <= card.h * card.factor / 2)?.id;
}

function createMageSelect() {
  const cards = mageCards();
  const selected = hoveredMage(cards);
  const { factor, compact } = cards[0];
  push();
  drawTitleBackground();
  rectMode(CORNER);
  noStroke();
  fill(10, 7, 26, 165);
  rect(0, 0, width, height);
  textFont("Georgia");
  textAlign(CENTER, CENTER);
  textStyle(BOLD);
  push();
  translate(width / 2, height / 2 - (compact ? 244 : 205) * factor);
  scale(factor);
  textSize(compact ? 36 : 48);
  fill("#ffebbb");
  text("Choose Your Mage", 0, 0);
  stroke("#c39351");
  strokeWeight(1.5);
  line(-142, 44, -14, 44);
  line(14, 44, 142, 44);
  drawEndingDiamond(0, 44, 9);
  pop();
  for (const card of cards) drawMageCard(card, selected === card.id);
  pop();
}

function drawMageCard(card, hover) {
  const { x, y, w, h, factor, compact, accent, shade } = card;
  push();
  translate(x, y);
  const previous = mageFlip.get(card.id) ?? 0;
  const flip = constrain(previous + (hover ? 1 : -1) * deltaTime / 300, 0, 1);
  mageFlip.set(card.id, flip);
  scale(factor * Math.max(0.01, Math.abs(Math.cos(Math.PI * flip))), factor);
  rectMode(CENTER);
  fill("#100e20");
  stroke(hover ? "#ffe095" : "#b48a53");
  strokeWeight(hover ? 3 : 2);
  rect(0, 0, w, h, 14);
  noFill();
  strokeWeight(1);
  stroke(hover ? accent : "#56405a");
  rect(0, 0, w - 13, h - 13, 10);

  if (flip >= 0.5) {
    noStroke();
    fill(accent);
    textSize(compact ? 22 : 27);
    const titleY = compact ? -46 : -119;
    text(card.name, 0, titleY);
    stroke("#99744c");
    line(-76, titleY + 25, 76, titleY + 25);
    drawEndingDiamond(0, titleY + 25, 7);
    noStroke();
    fill("#ffebcd");
    textStyle(NORMAL);
    textSize(compact ? 14 : 18);
    textLeading(compact ? 16 : 23);
    text(card.description, 0, compact ? 0 : -30, w - 38, compact ? 39 : 116);
    fill(accent);
    textStyle(BOLD);
    textSize(compact ? 14 : 16);
    textLeading(compact ? 16 : 21);
    text(MAGE_PASSIVES[card.id], 0, compact ? 40 : 88, w - 44, compact ? 38 : 116);
    pop();
    return;
  }

  // Frame the original pixel sprite against a softly lit elemental backdrop.
  push();
  translate(compact ? -119 : 0, compact ? 0 : -35);
  if (compact) scale(0.56);
  const halo = drawingContext.createRadialGradient(0, 0, 4, 0, 0, 110);
  halo.addColorStop(0, shade);
  halo.addColorStop(1, "#100e20");
  drawingContext.fillStyle = halo;
  drawingContext.fillRect(-110, -110, 220, 220);
  stroke(shade);
  circle(0, 0, 184);
  circle(0, 0, 194);
  noStroke();
  for (const [dx, dy] of [[-83,-49],[76,55],[-74,62],[58,-80]]) {
    fill(accent);
    quad(dx, dy-6, dx+3, dy, dx, dy+6, dx-3, dy);
  }
  const sprite = mageImages[card.id];
  const frameWidth = sprite.width / 4;
  const frameHeight = sprite.height / 3;
  imageMode(CENTER);
  image(sprite, 0, 0, 154 * frameWidth / frameHeight, 154, 0, 0, frameWidth, frameHeight);
  pop();

  translate(compact ? 57 : 0, compact ? -8 : 98);
  noStroke();
  fill(accent);
  textSize(28);
  text(card.name, 0, 0);
  stroke("#65506a");
  line(-78, 25, 78, 25);
  drawEndingDiamond(0, 25, 6);
  pop();
}
