const RARITY_COLORS = {
  Common: "#bcb7c2", Uncommon: "#76df92", Rare: "#64afff",
  Epic: "#ca91ff", Legendary: "#ffd262"
};
let inventoryOpen = false;
let inventoryFrame = null;
let inventoryRow = 0;
let pausedAt = 0;
let pausedTime = 0;

// Freeze deadlines as well as movement while the backpack is open.
function gameMillis() {
  return (inventoryOpen ? pausedAt : millis()) - pausedTime;
}

function toggleInventory() {
  if (inventoryOpen) {
    pausedTime += millis() - pausedAt;
    waitForSwordRelease = keyIsDown(69);
  } else {
    pausedAt = millis();
    inventoryRow = 0;
    inventoryFrame = null;
  }
  inventoryOpen = !inventoryOpen;
}

function backpackVisible() {
  return (screen === "game" || screen === "town") &&
    !shop && !developerMenu && !portalConfirmationOpen && !lairIntroOpen;
}

function overBackpack() {
  return pointInPanel(mouseX, mouseY, [width - 56, 8, 46, 46]);
}

function drawBackpack() {
  push();
  translate(width - 33, 31);
  scale(overBackpack() ? BUTTON_HOVER_SCALE : 1);
  rectMode(CENTER);
  strokeWeight(2);
  stroke("#dca951");
  fill(overBackpack() ? "#562e78" : "#241c30");
  rect(0, 0, 44, 44, 6);
  stroke("#261325");
  fill("#e3a352");
  rect(0, -12, 12, 9, 2);
  fill("#94502d");
  rect(0, 2, 30, 24, 3);
  fill("#bf7137");
  rect(0, 1, 23, 29, 4);
  fill("#e39948");
  rect(0, -6, 24, 12, 3);
  rect(0, 8, 17, 8, 2);
  fill("#ffe48c");
  rect(0, 0, 6, 7);
  pop();
}

function scrollInventory(event) {
  const maxRow = inventoryFrame?.maxRow ?? 0;
  inventoryRow = Math.max(0, Math.min(maxRow, inventoryRow + Math.sign(event.deltaY ?? event.delta ?? 0)));
  return false;
}

function drawInventory() {
  interfaceShade();
  // Leave the backpack clear of the panel on either the top or right edge.
  const clearance = Math.max((height - 118) / 326, (width - 118) / 440);
  const frame = interfaceFrame(440, 326, Math.min(1.6, Math.max(0.3, clearance)));
  inventoryFrame = frame;
  const items = Array.from(progression.inventory.values()).filter(item => LOOT_CATALOG[item.id]);
  const columns = 4;
  frame.maxRow = Math.max(0, Math.ceil(items.length / columns) - 2);
  const [mx, my] = interfacePoint(frame);
  let hovered;
  push();
  translate(frame.x, frame.y);
  scale(frame.factor);
  rectMode(CORNER);
  imageMode(CORNER);
  textAlign(CENTER, CENTER);
  textFont("Georgia");
  fill("#171222");
  strokeWeight(2);
  stroke("#efc36c");
  rect(1, 1, 438, 324, 8);
  strokeWeight(1);
  stroke("#88623e");
  rect(7, 7, 426, 312, 5);
  shopText("Inventory", 220, 34, 24, "#ffda8a");
  interfaceButton(frame, "Close", 384, 33, 62, 23, toggleInventory);
  if (!items.length) shopText("Your inventory is empty.", 220, 163, 16);
  const start = inventoryRow * columns;
  items.slice(start, start + 8).forEach((item, i) => {
    const x = 46 + (i % columns) * 90;
    const y = 61 + Math.floor(i / columns) * 83;
    const hover = pointInPanel(mx, my, [x, y, 78, 72]);
    if (hover) hovered = item;
    fill(hover ? "#493358" : "#292136");
    stroke(RARITY_COLORS[item.rarity]);
    strokeWeight(hover ? 3 : 1.5);
    rect(x, y, 78, 72, 5);
    shopImageFit(shopImages.get(item.icon), x + 14, y + 2, 50, 50);
    shopText("×" + item.quantity, x + 39, y + 59, 13);
  });
  if (hovered) {
    shopText(hovered.name + " · " + hovered.rarity, 220, 243, 16, RARITY_COLORS[hovered.rarity]);
    shopText(hovered.description, 220, 267, 13);
    shopText("Sells for " + hovered.sellPrice + " gold each", 220, 292, 13, "#ffda8a");
  } else if (items.length) {
    shopText("Hover over an item for details.", 220, 252, 14);
    shopText("Sell loot in town before you die.", 220, 275, 13, "#c9bccc");
    if (frame.maxRow) shopText("Scroll for more items", 220, 297, 12);
  }
  pop();
}
