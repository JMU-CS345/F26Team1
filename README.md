Yo this is aidan kleen
## Town shops and progression

Walk into a shop entrance in either town to open its menu. Use **Esc** or **×** to
close it, then leave the entrance before returning. Hover over a list and scroll
to see additional entries.

Gold starts at zero. With developer mode enabled, press **G** during town or dungeon
play, enter a nonnegative whole number, and choose **Set Gold** or **Add Gold**.
**Reset Gold** clears the balance. Set `DEVELOPER_MODE` to `false` in
`src/UI/developer-menu.js` before release.

- Edit player and provisional weapon upgrade prices and multiplier increments in
  `src/model/shop-catalogs.js`. Town 1 sells levels 1–5 and Town 2 unlocks
  levels 6–10. Both towns share the same player upgrade levels.
- Add spell and weapon definitions to `SHOP_CATALOGS[1]` or `SHOP_CATALOGS[2]`.
  Use consistent IDs for items shared across towns. Spell casting and weapon
  equipping can consume these unlocks when those systems are implemented.
- Define future loot in `LOOT_CATALOG`. When a loot system awards an item, call
  `progression.addItem({ id, ...LOOT_CATALOG[id] }, quantity)`. Set `sellable: true`
  to allow sales and `permanent: true` to retain the item after death.
- Player damage scales existing enemy contact hits. Future weapons can use
  `progression.effectiveDamage(baseDamage, weaponId)` and
  `progression.effectiveFireRate(baseFireRate, weaponId)`. Defense divides
  incoming damage by the defense multiplier. Health upgrades preserve missing
  hearts and movement speed scales both town and dungeon movement.
- Progression is shared across towns and dungeons. Death removes temporary loot
  and keeps permanent progression when selecting a mage again. Either **Yes**
  button after victory clears progression and starts Dungeon 1.
