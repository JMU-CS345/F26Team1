// Panel coordinates are measured on each artwork at a reference width of 620 pixels.
const SHOP_ART_WIDTH = 620;
const SHOP_LAYOUTS = {
  fire: { art: "upgrade-shop/fire-upgrade", portrait: [47, 59, 121, 106],
    details: [47, 187, 123, 47], list: [196, 60, 384, 172], controls: [465, 62] },
  ice: { art: "upgrade-shop/ice-upgrade", portrait: [37, 83, 112, 96],
    details: [36, 203, 114, 34], list: [177, 81, 403, 156], controls: [465, 83] },
  mind: { art: "upgrade-shop/mind-upgrade", portrait: [50, 68, 106, 96],
    details: [49, 189, 108, 45], list: [181, 62, 383, 170], controls: [449, 64] },
  spellShop: { art: "spell-shop/spell-shop", portrait: [36, 72, 116, 102],
    details: [37, 197, 114, 37], list: [177, 73, 404, 159], controls: [466, 75] },
  blacksmithShop: { art: "blacksmith-shop/blacksmith", details: [414, 108, 168, 75],
    actions: [414, 207, 168, 94], list: [36, 88, 352, 214], controls: [467, 86] },
  sellShop: { art: "sell-shop/sell", details: [415, 82, 174, 87],
    actions: [415, 187, 174, 46], list: [36, 60, 356, 173], controls: [451, 62] }
};

const TOWN_SHOPS = new Set(["upgradeShop", "spellShop", "blacksmithShop", "sellShop"]);
const shopImages = new Map();
const magePortraitBounds = new WeakMap();
let shop = null;
let shopNeedsExit = null;
let shopFrame = null;

function preloadShops() {
  const paths = [
    ...Object.values(SHOP_LAYOUTS).map(layout => layout.art),
    ...Object.keys(MAGE_TYPES).map(mage => `upgrade-shop/${mage}-merchant`),
    "spell-shop/spell-merchant", "gold-coin"
  ];
  for (const path of paths) {
    shopImages.set(path, loadImage(`assets/shops/${path}.png`));
  }
  const catalogs = Object.values(SHOP_CATALOGS).flatMap(town => [...town.spells, ...town.weapons]);
  for (const { icon } of [...catalogs, ...Object.values(LOOT_CATALOG)]) {
    if (icon && !shopImages.has(icon)) shopImages.set(icon, loadImage(icon));
  }
}

function checkTownShopEntry() {
  const entrances = getTownObjects(townMap, "Interactions");
  const inside = object => isInsideTownObject(object, townPlayer.x, townPlayer.y);
  if (shopNeedsExit && !inside(shopNeedsExit)) shopNeedsExit = null;
  const entrance = entrances.find(object =>
    TOWN_SHOPS.has(object.name) && object !== shopNeedsExit && inside(object));
  if (entrance) {
    shop = { entrance, offset: 0, selected: null, quantity: 1, confirmSale: false };
  }
}

function closeShop() {
  shopNeedsExit = shop.entrance;
  shop = null;
  shopFrame = null;
}

function interfaceShade() {
  push();
  rectMode(CORNER);
  noStroke();
  fill(0, 190);
  rect(0, 0, width, height);
  pop();
}

function interfaceFrame(w, h, limit = Infinity) {
  const factor = Math.min(width * 0.94 / w, height * 0.90 / h, limit);
  return { x: (width - w * factor) / 2, y: (height - h * factor) / 2,
    factor, buttons: [] };
}

function interfacePoint(frame) {
  return [(mouseX - frame.x) / frame.factor, (mouseY - frame.y) / frame.factor];
}

function pointInPanel(x, y, [left, top, w, h]) {
  return x >= left && x <= left + w && y >= top && y <= top + h;
}

function interfaceButton(frame, label, x, y, w, h, action, enabled = true, close = false) {
  const button = { x, y, w, h };
  const [mx, my] = interfacePoint(frame);
  const inClip = (px, py, clip) => !clip || pointInPanel(px, py, clip);
  const clip = frame.clip;
  const hit = (px, py) => inClip(px, py, clip) && isInsideScreenButton(px, py, button);
  const hover = enabled && hit(mx, my);
  if (enabled) frame.buttons.push({ hit, action });

  const grow = hover ? BUTTON_HOVER_SCALE : 1;
  push();
  rectMode(CENTER);
  stroke(close ? "#ffc0b9" : hover ? "#eebe5b" : "#716477");
  strokeWeight(1);
  if (close) {
    fill(hover ? "#e04439" : "#a82121");
  } else {
    fill(hover ? "#562e78" : enabled ? "#333039" : "#25232a");
  }
  rect(x, y, w * grow, h * grow, 3);
  textAlign(CENTER, CENTER);
  shopText(label, x, y, close ? 17 * grow : Math.min(12, h * 0.61), enabled ? "#fff0d6" : "#a098a2");
  pop();
}

function clickInterface(frame) {
  if (!frame) return;
  const [x, y] = interfacePoint(frame);
  frame.buttons.findLast(button => button.hit(x, y))?.action();
}

function shopText(label, x, y, size = 11, color = "#f5e6d0", w, h) {
  noStroke();
  fill(color);
  textSize(size);
  if (w === undefined) text(label, x, y);
  else text(label, x, y, w, h);
}

function shopImageFit(img, x, y, w, h) {
  if (!img?.width || !img?.height) return;
  const factor = Math.min(w / img.width, h / img.height);
  const dw = img.width * factor;
  const dh = img.height * factor;
  image(img, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh);
}

// Fit the visible portrait, excluding the transparent padding baked into each PNG.
function drawMagePortrait(img, x, y, w, h) {
  if (!magePortraitBounds.has(img)) {
    const ctx = img.canvas.getContext("2d");
    const pixels = ctx.getImageData(0, 0, img.width, img.height).data;
    let left = img.width;
    let top = img.height;
    let right = -1;
    let bottom = -1;
    for (let row = 0; row < img.height; row++) {
      for (let col = 0; col < img.width; col++) {
        if (pixels[(row * img.width + col) * 4 + 3] === 0) continue;
        left = Math.min(left, col);
        top = Math.min(top, row);
        right = Math.max(right, col);
        bottom = Math.max(bottom, row);
      }
    }
    magePortraitBounds.set(img, [left, top, right - left + 1, bottom - top + 1]);
  }

  const [left, top, sw, sh] = magePortraitBounds.get(img);
  if (sw <= 0 || sh <= 0) return;
  const factor = 0.90 * Math.min(w / sw, h / sh);
  const dw = sw * factor;
  const dh = sh * factor;
  image(img, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh, left, top, sw, sh);
}

const goldNumberFormat = new Intl.NumberFormat("en-US");

function drawGoldHud() {
  const balance = goldNumberFormat.format(progression.getGold());
  push();
  rectMode(CORNER);
  imageMode(CORNER);
  textAlign(LEFT, TOP);
  textFont("Georgia");
  textStyle(BOLD);
  shopImageFit(shopImages.get("gold-coin"), 9, height - 53, 54, 50);
  shopText(balance, 57, height - 42, 24, "#f5cb73");
  pop();
}

function shopGold(value, x, y, size = 11) {
  shopImageFit(shopImages.get("gold-coin"), x - 5, y - 7, 28, 25);
  shopText(goldNumberFormat.format(value), x + 20, y, size, "#f5cb73");
}

function shopEmpty(label, [x, y, w, h]) {
  push();
  textAlign(CENTER, CENTER);
  shopText(label, x + w / 2, y + h / 2, 13, "#bfb1c3");
  pop();
}

function shopRows(panel, rows, rowHeight, drawRow, emptyLabel) {
  const [x, y, w, h] = panel;
  const frame = shopFrame;
  frame.list = panel;
  frame.maxOffset = Math.max(0, rows.length * rowHeight - h);
  shop.offset = Math.min(shop.offset, frame.maxOffset);
  if (!rows.length) {
    shopEmpty(emptyLabel, panel);
    return;
  }

  const ctx = drawingContext;
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();
  frame.clip = panel;
  rows.forEach((entry, i) => {
    const top = y + i * rowHeight - shop.offset;
    if (top + rowHeight <= y || top >= y + h) return;
    noStroke();
    fill(i % 2 ? "#282031" : "#211b2a");
    rect(x + 1, top + 1, w - 3, rowHeight - 2, 3);
    drawRow(entry, x + 7, top, w - 14);
  });
  frame.clip = null;
  ctx.restore();
  if (frame.maxOffset > 0) {
    const thumb = h * h / (h + frame.maxOffset);
    noStroke();
    fill("#8b708e");
    rect(x + w - 2, y + (h - thumb) * shop.offset / frame.maxOffset, 2, thumb, 2);
  }
}

function scrollShop(event) {
  if (shopFrame?.list && pointInPanel(...interfacePoint(shopFrame), shopFrame.list)) {
    const delta = event.deltaY ?? event.delta ?? 0;
    shop.offset = Math.max(0, Math.min(shopFrame.maxOffset,
      shop.offset + delta / shopFrame.factor));
  }
  return false;
}

function drawShop() {
  const type = shop.entrance.name;
  const layout = SHOP_LAYOUTS[type === "upgradeShop" ? playerMage : type];
  const art = shopImages.get(layout.art);
  const artHeight = art.height * SHOP_ART_WIDTH / art.width;
  const hudLimit = Math.max(1, height - 80) / artHeight;
  const frame = interfaceFrame(SHOP_ART_WIDTH, artHeight, hudLimit);
  shopFrame = frame;

  interfaceShade();
  push();
  translate(frame.x, frame.y);
  scale(frame.factor);
  noSmooth();
  rectMode(CORNER);
  imageMode(CORNER);
  textFont("Georgia");
  textAlign(LEFT, TOP);
  image(art, 0, 0, SHOP_ART_WIDTH, artHeight);

  const [goldX, goldY] = layout.controls;
  // Keep large balances inside the available panel width.
  const balance = progression.getGold();
  const balanceLength = goldNumberFormat.format(balance).length;
  if (type === "sellShop") shopText("Gold", layout.details[0], goldY + 1);
  shopGold(balance, goldX, goldY + 1, Math.min(11, 136 / balanceLength));

  const list = [...layout.list];
  if (goldX > list[0] && goldX < list[0] + list[2]) {
    list[1] += 18;
    list[3] -= 18;
  }
  const panels = { ...layout, list };
  if (type === "upgradeShop") drawUpgradeShop(panels);
  if (type === "spellShop") drawSpellShop(panels);
  if (type === "blacksmithShop") drawBlacksmithShop(panels);
  if (type === "sellShop") drawSellShop(panels);
  interfaceButton(frame, "×", SHOP_ART_WIDTH - 22, 25, 20, 20, closeShop, true, true);
  pop();
}
