// counter for how long weapon can deal damage for (how long the weapon is attacking).
let weaponCount = 0;

//Weapon types and stats
let WEAPON_TYPES = ["sword"];
let WEAPON_BASE_DAMAGE = { sword: 2 };

//unfinished, needs to check weapon type. 
// Get all important hitbox information, then find the relevant weapon type and check if an enemy was hit.
function isEnemyOverlappingWeapon(enemy, playerCol, playerRow) {
    let hitbox = ENEMY_HITBOXES[enemy.type];
    //let enemyHitboxTileSize =  hitbox.size / 2;
    //let hitboxRow = enemy.row + hitbox.rowOffset;
    //let hitboxCol = enemy.col + hitbox.colOffset;
    let enemyX = tileToPixelX(enemy.col)
    let enemyY = tileToPixelY(enemy.row)
    let enemyHitboxSize = hitbox.size / 2;
    // unfinished, when more weapons are added it would check weapon type and
    // then use that to check if an enemy has been hit./
    return checkSwordWeaponAttack(playerCol, playerRow, enemyHitboxSize, enemy.col, enemy.row); //playerCol, playerRow
}

// For a sword weapon to hit two things have to be true: The enemy hitbox has to be within striking distance,
// AND AT LEAST ONE of the corners of the enemy must be within the angle range of the attack. 
// For example: if the attack hit's the top right corner of an enemy, the right side of the enemy is within 
// striking distance and the top right corner is in between the leftmost angle and rightmost angle of the attack.
// All that to say: That's what this is checking for.
function checkSwordWeaponAttack(playerCol, playerRow, enemyHitboxSize, enemyCol, enemyRow) {
    let attackSize = 1.25 + enemyHitboxSize; //attack distance based on tiles
    let angle = getMouseAngleRadians(tileToPixelX(playerCol), tileToPixelY(playerRow)) - QUARTER_PI * 1.5; //left most angle
    let startAngle = ((angle % TWO_PI) + TWO_PI) % TWO_PI;
    let endAngle = (((angle + 3* QUARTER_PI) % TWO_PI) + TWO_PI) % TWO_PI;
    let topLeft = getAngleBetweenPoints(playerCol, playerRow, enemyCol - enemyHitboxSize, enemyRow - enemyHitboxSize); //angle between player and top left corner
    topLeft = ((topLeft % TWO_PI) + TWO_PI) % TWO_PI;
    let topRight = getAngleBetweenPoints(playerCol, playerRow, enemyCol + enemyHitboxSize, enemyRow - enemyHitboxSize);//angle between player and top right corner
    topRight = ((topRight % TWO_PI) + TWO_PI) % TWO_PI;
    let bottomLeft = getAngleBetweenPoints(playerCol, playerRow, enemyCol - enemyHitboxSize, enemyRow + enemyHitboxSize); //angle between player and bottom left corner
    bottomLeft = ((bottomLeft % TWO_PI) + TWO_PI) % TWO_PI;
    let bottomRight = getAngleBetweenPoints(playerCol, playerRow, enemyCol + enemyHitboxSize, enemyRow + enemyHitboxSize); //angle between player and bottom right corner
    bottomRight = ((bottomRight % TWO_PI) + TWO_PI) % TWO_PI;
    return (Math.abs(playerCol - enemyCol) < attackSize 
    && Math.abs(playerRow - enemyRow) < attackSize && //Checks for within striking distance
    swordWeaponAngleCheck(startAngle, endAngle, topLeft, topRight, bottomLeft, bottomRight));
}

//Checks for one of the corners being between the angles. 
function swordWeaponAngleCheck(startAngle, endAngle, topLeft, topRight, bottomLeft, bottomRight) {
    if (startAngle > endAngle) {
        return ((topLeft >= startAngle || topLeft <= endAngle) ||
        (topRight >= startAngle || topRight <= endAngle) ||
        (bottomLeft >= startAngle || bottomLeft <= endAngle) ||
        (bottomRight >= startAngle || bottomRight <= endAngle))
    } else {
        return (startAngle <= topLeft <= endAngle || 
        startAngle <= topRight <= endAngle ||
        startAngle <= bottomLeft <= endAngle ||
        startAngle <= bottomRight <= endAngle )
    }
}