function drawMaxLevel(right, top) {
  push();
  textAlign(RIGHT, TOP);
  shopText("MAX LEVEL", right, top, 10, "#f5cb73");
  pop();
}

function multiplierLabel(value) {
  return `${value.toFixed(2)}x`;
}

function shopNumber(value) {
  return Number(value.toFixed(2));
}

function drawUpgradeShop({ portrait, details, list }) {
  drawMagePortrait(shopImages.get(`upgrade-shop/${playerMage}-merchant`), ...portrait);
  const [x, y] = details;
  const mageName = playerMage[0].toUpperCase() + playerMage.slice(1);
  shopText(`${mageName} Mage`, x, y, 11);
  shopText(`Max HP ${shopNumber(player.maxHealth)}   SPD ${multiplierLabel(
    progression.playerMultiplier("speed"))}`, x, y + 12, 9);
  shopText(`Gold ${progression.playerMultiplier("coins")}x   DEF ${
    multiplierLabel(progression.playerMultiplier("defense"))}`, x, y + 23, 9);

  shopRows(list, Object.entries(PLAYER_UPGRADES), 34, ([id, upgrade], left, top, w) => {
    const level = progression.playerLevel(id);
    const prices = upgrade.prices ?? PLAYER_UPGRADE_PRICES;
    const cap = prices.length;
    const townCap = Math.min(cap, PLAYER_UPGRADE_CAPS[currentTown]);
    const price = prices[level];
    shopText(upgrade.name, left, top + 4, 12);
    shopText(upgrade.description, left, top + 18, 9, "#c9bccc", w * 0.52, 14);
    const current = multiplierLabel(progression.playerMultiplier(id));
    const next = level < townCap ? ` → ${multiplierLabel(
      progression.playerMultiplier(id, level + 1))}` : "";
    const info = left + w * 0.48;
    shopText(`Level ${level}/${cap}`, info, top + 4, 9, "#d9c8d5");
    shopText(current + next, info, top + 17, 10);
    if (level === cap) {
      drawMaxLevel(left + w - 9, top + 11);
    } else if (level >= townCap) {
      push();
      textAlign(RIGHT, TOP);
      shopText(`Levels ${townCap + 1}–${cap} in Town 2`, left + w - 9, top + 11, 10, "#c9bccc");
      pop();
    } else {
      shopGold(price, left + w - 112, top + 10, 10);
      interfaceButton(shopFrame, "Upgrade", left + w - 30, top + 17, 57, 20, () => {
        if (progression.upgradePlayer(id, currentTown) && id === "health") {
          applyHealthUpgrade(player, progression);
        }
      }, progression.canAfford(price));
    }
  });
}

function drawCatalogRow(entry, left, top, w, label, action, enabled = true, iconSize = 30) {
  if (entry.icon) {
    shopImageFit(shopImages.get(entry.icon), left, top + (40 - iconSize) / 2, iconSize, iconSize);
    left += iconSize + 6;
    w -= iconSize + 6;
  }
  shopText(entry.name, left, top + 4, 12, "#f5e6d0", w - 120, 16);
  shopText(entry.description, left, top + 19, 9, "#c9bccc", w - 120, 23);
  if (entry.price !== undefined) shopGold(entry.price, left + w - 117, top + 14, 10);
  interfaceButton(shopFrame, label, left + w - 34, top + 20, 64, 21, action, enabled);
}

function drawSpellShop({ portrait, details, list }) {
  shopImageFit(shopImages.get("spell-shop/spell-merchant"), ...portrait);
  const [x, y, w, h] = details;
  shopText("Spell Merchant", x, y, 11);
  shopText("Equipped: " + progression.equippedSpell.name, x, y + 14, 10, "#c9bccc", w, h - 14);

  const spells = availableSpells(playerMage);
  shopRows(list, spells, 44, (spell, left, top, rowWidth) => {
    const owned = progression.ownsSpell(spell.id);
    const equipped = progression.equippedSpell.id === spell.id;
    const label = equipped ? "Equipped" : owned ? "Equip" : "Buy";
    const damage = spell.count > 1 ? `${spell.count} × ${spell.baseDamage}` : spell.baseDamage;
    const entry = {
      ...spell, price: owned ? undefined : spell.price,
      name: spell.name + (owned ? " · Owned" : ""),
      description: `${spell.description} · ${damage} dmg · ${spell.cooldownMs / 1000}s cooldown`
    };
    drawCatalogRow(entry, left, top, rowWidth, label,
      () => owned ? progression.equipSpell(spell) : progression.buySpell(spell),
      !equipped && (owned || progression.canAfford(spell.price)), 40);
  }, "No spells available.");
}

function drawBlacksmithShop({ details, actions, list }) {
  const catalog = new Map(WEAPON_CATALOG.map(item => [item.id, item]));
  for (const weapon of progression.ownedWeapons()) catalog.set(weapon.id, weapon);
  const weapon = catalog.get(shop.selected ?? currentWeaponType.id);
  shopRows(list, [...catalog.values()], 44, (entry, x, y, w) => {
    const owned = progression.ownsWeapon(entry.id);
    drawCatalogRow({ ...entry, price: owned ? undefined : entry.price },
      x, y, w, entry.id === currentWeaponType.id ? "Equipped" : "View",
      () => { shop.selected = entry.id; });
  }, "No weapons available.");
  if (!weapon) return;

  const [x, y, w, h] = details;
  const owned = progression.ownsWeapon(weapon.id);
  const damage = shopNumber(progression.effectiveDamage(weapon.baseDamage, weapon.id));
  const rate = shopNumber(progression.effectiveFireRate(weapon.baseFireRate, weapon.id));
  shopText(weapon.name, x, y, 13, "#f5e6d0", w, 17);
  shopText(weapon.description, x, y + 18, 10, "#c9bccc", w, h - 49);
  shopText(`Damage ${damage}   Hits/sec ${rate}`, x, y + h - 28, 10);
  if (!owned) {
    shopGold(weapon.price, x, y + h - 13);
    shopText("Available", x + 82, y + h - 13, 10);
  }

  const [ax, ay, aw] = actions;
  if (!owned) {
    interfaceButton(shopFrame, "Buy weapon", ax + aw / 2, ay + 18, 108, 24,
      () => {
        if (progression.buyWeapon(weapon)) currentWeaponType = weapon;
      }, progression.canAfford(weapon.price));
    return;
  }

  const equipped = currentWeaponType.id === weapon.id;
  interfaceButton(shopFrame, equipped ? "Equipped" : "Equip", x + w / 2, y + h - 5, 84, 17,
    () => { currentWeaponType = weapon; }, !equipped);

  Object.entries(WEAPON_UPGRADES).forEach(([id, upgrade], i) => {
    const level = progression.weaponLevel(weapon.id, id);
    const price = WEAPON_UPGRADE_PRICES[level];
    const top = ay + i * 45;
    const effective = id === "damage"
      ? n => progression.effectiveDamage(weapon.baseDamage, weapon.id, n)
      : n => progression.effectiveFireRate(weapon.baseFireRate, weapon.id, n);
    const next = price === undefined ? "" : ` → ${shopNumber(effective(level + 1))}`;
    shopText(`${upgrade.name}  ${level}/${WEAPON_UPGRADE_PRICES.length}`, ax, top, 10);
    const stat = shopNumber(effective(level)) + next;
    textSize(10);
    const statSize = Math.min(10, 54 * 10 / textWidth(stat));
    shopText(stat, ax, top + 17, statSize);
    if (price === undefined) {
      drawMaxLevel(ax + aw - 8, top + 17);
    } else {
      shopGold(price, ax + 54, top + 16, 9);
      interfaceButton(shopFrame, "Upgrade", ax + aw - 31, top + 21, 58, 19,
        () => progression.upgradeWeapon(weapon.id, id), progression.canAfford(price));
    }
  });
}

function drawSellShop({ details, actions, list }) {
  const items = progression.sellableItems();
  const selected = items.find(item => item.id === shop.selected);
  shopRows(list, items, 44, (item, x, y, w) => {
    drawCatalogRow({ ...item, description: item.rarity ?? item.description, name: `${item.name} ×${item.quantity}`, price: item.sellPrice },
      x, y, w, "View", () => {
        shop.selected = item.id;
        shop.quantity = 1;
        shop.confirmSale = false;
      });
  }, "No items to sell.");
  if (!items.length) return;

  const [x, y, w, h] = details;
  const [ax, ay, aw] = actions;
  if (shop.confirmSale) {
    const total = items.reduce((sum, item) => sum + item.quantity * item.sellPrice, 0);
    shopText(`Sell all ${items.length} eligible item stacks?`, x, y, 11, "#f5e6d0", w, h);
    shopGold(total, x, y + 28);
    interfaceButton(shopFrame, "Confirm", ax + 40, ay + 23, 70, 22, () => {
      if (progression.sellAllItems()) shop.confirmSale = false;
    }, Progression.validGold(total + progression.getGold()));
    interfaceButton(shopFrame, "Cancel", ax + aw - 40, ay + 23, 70, 22,
      () => { shop.confirmSale = false; });
    return;
  }

  if (selected) {
    const quantity = Math.min(shop.quantity, selected.quantity);
    shopText(`${selected.name} ×${selected.quantity}`, x, y, 12, "#f5e6d0", w, 16);
    const detail = selected.rarity ? selected.rarity + " · " + selected.description : selected.description;
    shopText(detail, x, y + 17, 10, "#c9bccc", w, 38);
    shopText("Each", x, y + 56, 10);
    shopGold(selected.sellPrice, x + 27, y + 54, 10);
    shopText("Total", x + 90, y + 56, 10);
    shopGold(selected.sellPrice * quantity, x + 117, y + 54, 10);
    interfaceButton(shopFrame, "−", x + 9, y + 76, 16, 16,
      () => { shop.quantity = quantity - 1; }, quantity > 1);
    shopText(quantity, x + 23, y + 70, 11);
    interfaceButton(shopFrame, "+", x + 64, y + 76, 16, 16,
      () => { shop.quantity = quantity + 1; }, quantity < selected.quantity);
    const canSell = count => Progression.validGold(
      progression.getGold() + count * selected.sellPrice);
    interfaceButton(shopFrame, "Sell", ax + 40, ay + 10, 70, 18,
      () => progression.sellItem(selected.id, quantity), canSell(quantity));
    interfaceButton(shopFrame, "Sell stack", ax + aw - 40, ay + 10, 70, 18,
      () => progression.sellItem(selected.id, selected.quantity), canSell(selected.quantity));
  }
  interfaceButton(shopFrame, "Sell all items", ax + aw / 2, ay + 34, 110, 18,
    () => { shop.confirmSale = true; });
}
