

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
    let overlapDistance = 0.25 + hitbox.size / 2;
    let spellCol = spell.currentX / getTileSize();
    let spellRow = spell.currentY / getTileSize();
    let hitboxRow = (enemy.row + hitbox.rowOffset);
    let hitboxCol = (enemy.col + hitbox.colOffset) + 0.4 + ROOM_COLS / 4; //idk why I need to move the hitbox over this much but it works so whatever

    return Math.abs(spellRow - hitboxRow) < overlapDistance &&
    Math.abs(spellCol - hitboxCol) < overlapDistance;
}

//move the current location of every spell.
function moveSpells() {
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