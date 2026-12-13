// Effects are anchored in room coordinates and removed when the player leaves.
let combatEffects = [];
let shakeUntil = 0;

function showHit(enemy, amount, now, color = "#fff3d5") {
  // Combine simultaneous hits from a volley into a single readable number.
  const recent = combatEffects.find(effect => effect.target === enemy &&
    effect.color === color && now - effect.start < 100);
  if (recent) {
    recent.amount += amount;
    return;
  }
  combatEffects.push({ target: enemy, row: enemy.row, col: enemy.col, amount, start: now, color });
}

function showGold(amount, row, col) {
  if (amount > 0) combatEffects.push({ gold: true, row, col, amount, start: gameMillis() });
}

function drawCombatEffects(now) {
  combatEffects = combatEffects.filter(effect => now - effect.start < 850);
  for (const effect of combatEffects) {
    const t = (now - effect.start) / 850;
    const x = constrain(tileToPixelX(effect.col), 40, width - 40);
    const rise = effect.gold ? 0 : getTileSize() * 0.62 + 36;
    const y = Math.max(20, tileToPixelY(effect.row) - rise - 38 * t);
    push();
    drawingContext.globalAlpha = Math.min(1, (1 - t) * 3);
    translate(x, y);
    textAlign(CENTER, CENTER);
    textStyle(BOLD);
    textSize(18);
    stroke("#160e21");
    strokeWeight(3);
    if (effect.gold) {
      imageMode(CENTER);
      const spin = Math.abs(Math.cos(t * Math.PI * 3));
      image(shopImages.get("gold-coin"), -21, 0, 6 + spin * 24, 28);
      fill("#ffdb65");
      text("+" + effect.amount, 14, 0);
    } else {
      fill(effect.color);
      text(Number(effect.amount.toFixed(1)), 0, 0);
    }
    pop();
  }
}

function shakeRoom(now) {
  const intensity = Math.max(0, shakeUntil - now) / 50;
  if (intensity) translate(Math.sin(now * 0.13) * intensity, Math.cos(now * 0.19) * intensity);
}

function runTimeLabel() {
  const seconds = Math.floor(((runEndedAt ?? gameMillis()) - runStartedAt) / 1000);
  return String(Math.floor(seconds / 60)).padStart(2, "0") + ":" +
    String(seconds % 60).padStart(2, "0");
}

function drawRunTimer() {
  push();
  rectMode(CENTER);
  fill("#171221");
  stroke("#a77e42");
  strokeWeight(1);
  rect(width / 2, 21, 82, 27, 7);
  noStroke();
  fill("#ffe6a9");
  textAlign(CENTER, CENTER);
  textFont("monospace");
  textSize(16);
  text(runTimeLabel(), width / 2, 21);
  pop();
}

function drawCooldowns(now) {
  const spell = progression.equippedSpell;
  const cooldowns = [
    ["Spell", spellWaitUntil - now, spell.cooldownMs, "#b79aff"],
    [currentWeaponType.id === "scythe" ? "Scythe" : "Sword", weaponWaitUntil - now, weaponCooldown(), "#ffca72"],
    ["Dash", dashReadyAt - now, DASH_COOLDOWN, "#77e2ed"]
  ];
  push();
  translate(width / 2, height - (width < 650 ? 132 : 32));
  scale(Math.min(1, width / 420));
  rectMode(CENTER);
  textSize(13);
  textStyle(BOLD);
  textAlign(CENTER, CENTER);
  noStroke();
  cooldowns.forEach(([name, remaining, duration, accent], index) => {
    const x = (index - 1) * 108;
    fill("#181323");
    rect(x, 0, 102, 36, 6);
    fill(remaining > 0 ? "#e4dbea" : accent);
    const status = remaining > 0 ? (Math.ceil(remaining / 100) / 10).toFixed(1) + "s" : "Ready";
    text(name + "  " + status, x, -4);
    fill("#463d51");
    rect(x, 10, 88, 3);
    const length = 88 * constrain(1 - remaining / duration, 0, 1);
    fill(accent);
    rect(x - 44 + length / 2, 10, length, 3);
  });
  pop();
}
