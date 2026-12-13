let weaponFrame = 0;
let weaponFrameCount = 0;

// Draw a curved ribbon that narrows to a point behind the blade.
function drawSlash(radius, head, length, thickness, shade) {
  fill(shade);
  beginShape();
  for (let i = 0; i <= 24; i++) {
    const angle = head - length * i / 24;
    vertex(radius * Math.cos(angle), radius * Math.sin(angle));
  }
  for (let i = 24; i >= 0; i--) {
    const t = i / 24;
    const angle = head - length * t;
    const inner = radius - thickness * (1 - t) * (1 - t);
    vertex(inner * Math.cos(angle), inner * Math.sin(angle));
  }
  endShape(CLOSE);
}

function drawAttack(x, y, weapon, paused = false) {
  const scythe = weapon.id === "scythe";
  const frames = scythe ? 31 : 20;
  const progress = weaponFrameCount / (frames - 1);
  const tile = getTileSize();
  const reach = tile * (scythe ? 2 : 1.25);
  const sweep = QUARTER_PI * (scythe ? 5 : 3);
  const angle = getMouseAngleRadians(x, y) - sweep / 2;
  const head = sweep * (0.5 - Math.cos(progress * Math.PI) / 2);
  const length = Math.min(head, scythe ? 1.85 : 1.5);
  const opacity = Math.min(1, (1 - progress) * 5);

  push();
  translate(x, y);
  rotate(angle);
  noStroke();
  push();
  drawingContext.globalAlpha *= opacity;
  drawSlash(reach, head, length, tile * 0.46, scythe ? "#8b164c88" : "#357cd788");
  drawSlash(reach, head, length, tile * 0.22, scythe ? "#ff3868dd" : "#97e7ffdd");
  drawSlash(reach, head, length, tile * 0.065, scythe ? "#ffe2aa" : "#f4ffff");
  drawSlash(reach * 0.79, head, length * 0.7, tile * 0.045, scythe ? "#ff8099" : "#ceeaff");

  // Both PNGs point diagonally up. Pivot at the handle as the mage extends the arm.
  rotate(head);
  translate(tile * (0.18 + 0.14 * Math.sin(progress * Math.PI)), 0);
  rotate(scythe ? 1.08 : QUARTER_PI);
  const size = tile * (scythe ? 2.2 : 1.05);
  imageMode(CORNER);
  const sprite = shopImages.get(weapon.icon);
  image(sprite, -size * 0.24, -size * (scythe ? 0.76 : 0.8), size, size);
  pop();

  if (hitboxesVisible) {
    const [start, end] = scythe ? SCYTHE_SECTORS[weaponFrame] : [0, 3];
    noFill();
    stroke(255, 230, 38);
    strokeWeight(2);
    arc(0, 0, reach * 2, reach * 2, start * QUARTER_PI, end * QUARTER_PI, PIE);
  }
  pop();

  // Keep the original hit detection and animation timing in sync.
  if (paused) return;
  weaponFrameCount++;
  if (weaponFrameCount % 4 === 3) weaponFrame++;
  if (weaponFrameCount === frames) {
    weaponAttacking = false;
    weaponFrameCount = 0;
    weaponFrame = 0;
    if (scythe) weapon.hasHealed = false;
  }
}
