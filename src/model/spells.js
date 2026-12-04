

let currentSpells = []

//creates a spell at player location and gives it values based on spell type.
function createSpell() { 
    let spellX = tileToPixelX(playerCol);
    let spellY = tileToPixelY(playerRow);
    let spellAngle = getMouseAngleRadians(spellX, spellY);
    currentSpells.push ({
        type: playerMage,
        currentX: spellX,
        currentY: spellY,
        angle: spellAngle,
        timeUntil: millis() + 10000,
        diameter: getTileSize() * 0.5,
        distancePerFrame: getTileSize() * 0.2
    });
}

//check an enemy is within a certain radius of the spell.
function isEnemyOverlappingSpell(spell, enemy) {
    let hitbox = ENEMY_HITBOXES[enemy.type];
    const overlapDistance = spell.diameter / 2 + hitbox.size * getTileSize() / 2;
    const hitboxX = tileToPixelX(enemy.col + hitbox.colOffset);
    const hitboxY = tileToPixelY(enemy.row + hitbox.rowOffset);

    return Math.abs(spell.currentY - hitboxY) < overlapDistance &&
        Math.abs(spell.currentX - hitboxX) < overlapDistance;
}

//move the current location of every spell.
function moveSpells() {
    const now = millis();
    currentSpells = currentSpells.filter(spell => now < spell.timeUntil);
    for (let i = 0; i < currentSpells.length; i++) {
        let spell = currentSpells[i];
        spell.currentX = getXEndpoint(spell.currentX, spell.distancePerFrame, spell.angle);
        spell.currentY = getYEndpoint(spell.currentY, spell.distancePerFrame, spell.angle);
    }
}

//resets the amount of spells.
function clearSpells() {
    currentSpells = [];
}