const SPELL_COLORS = {
  fire: { rim: "#c83415", body: "#ff8220", core: "#fff6a0" },
  ice: { rim: "#1854be", body: "#49bdff", core: "#e4ffff" },
  mind: { rim: "#6224a9", body: "#c872ff", core: "#fff0ff" }
};

function drawSpells() {
  const tile = getTileSize();
  const now = gameMillis();
  for (const spell of currentSpells) {
    const palette = SPELL_COLORS[spell.type];
    const radius = spell.radius * tile;
    const wave = Math.sin(now / 90);
    const blast = Boolean(spell.hitEnemies);
    push();
    translate(tileToPixelX(spell.col), tileToPixelY(spell.row));
    rotate(Math.atan2(spell.rowStep, spell.colStep));
    noStroke();

    // Keep trails narrow enough for adjacent volley shots to read separately.
    const trail = radius * (blast ? 2.2 : 3.3);
    fill(palette.rim + "99");
    triangle(0, -radius * 0.85, -trail, 0, 0, radius * 0.85);
    fill(palette.body);
    triangle(0, -radius * 0.58, -trail * 0.8, 0, 0, radius * 0.58);
    fill(palette.body + "44");
    circle(0, 0, radius * (2.45 + wave * 0.12));
    fill(palette.rim);
    circle(0, 0, radius * 2);
    fill(palette.body);
    circle(0, 0, radius * 1.72);
    fill(palette.core);
    circle(radius * 0.18, 0, radius * (1.08 + wave * 0.12));

    if (blast) {
      rotate(now / 320);
      noFill();
      stroke(palette.core);
      strokeWeight(Math.max(1, radius * 0.055));
      for (let i = 0; i < 3; i++) {
        arc(0, 0, radius * 2.22, radius * 2.22, 0, 1.35);
        rotate(TWO_PI / 3);
      }
    }
    pop();
  }
}
