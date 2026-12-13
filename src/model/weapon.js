//unfinished, needs to check weapon type. 
// Get all important hitbox information, then find the relevant weapon type and check if an enemy was hit.
function isEnemyOverlappingWeapon(enemy, playerCol, playerRow, weaponType) {
    let hitbox = ENEMY_HITBOXES[enemy.type];
    let enemyHitboxSize = hitbox.size / 2;
    // unfinished, when more weapons are added it would check weapon type and
    // then use that to check if an enemy has been hit.
    if (weaponType === "sword") {
        return checkSwordWeaponAttack(playerCol, playerRow, enemyHitboxSize, enemy.col, enemy.row);
    } else if (weaponType === "scythe") {
        return checkScytheWeaponAttack(playerCol, playerRow, enemyHitboxSize, hitbox, enemy.col, enemy.row)
    }
    return false; //something is wrong if it reaches this, but it's a fallback. 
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
    betweenWeaponAnglesCheck(startAngle, endAngle, topLeft, topRight, bottomLeft, bottomRight));
}

//Checks for one of the corners being between the angles. 
function betweenWeaponAnglesCheck(startAngle, endAngle, topLeft, topRight, bottomLeft, bottomRight) {
    if (startAngle > endAngle) {
        return ((topLeft >= startAngle || topLeft <= endAngle) ||
        (topRight >= startAngle || topRight <= endAngle) ||
        (bottomLeft >= startAngle || bottomLeft <= endAngle) ||
        (bottomRight >= startAngle || bottomRight <= endAngle))
    } else {
        return ((startAngle <= topLeft && topLeft <= endAngle) ||
        (startAngle <= topRight && topRight <= endAngle) ||
        (startAngle <= bottomLeft && bottomLeft <= endAngle) ||
        (startAngle <= bottomRight && bottomRight <= endAngle) )
    }
}

// The scythe collision check advances through these eight sectors of its sweep.
const SCYTHE_SECTORS = [
  [0, 1.5], [0, 2], [0.5, 2.5], [1, 3],
  [2, 4], [2.5, 4.5], [3, 5], [3.5, 5]
];

//checks if a Scythe attack is hitting an enemy, works the same way as the sword attack so explanation is there
function checkScytheWeaponAttack(playerCol, playerRow, enemyHitboxSize, hitbox, enemyCol, enemyRow) {
    let attackSize = 2 + enemyHitboxSize;
    let angle = getMouseAngleRadians(tileToPixelX(playerCol), tileToPixelY(playerRow)) - QUARTER_PI * 2.5; //left most angle
    const [start, end] = SCYTHE_SECTORS[weaponFrame];
    const startAngle = ((angle + start * QUARTER_PI) % TWO_PI + TWO_PI) % TWO_PI;
    const endAngle = ((angle + end * QUARTER_PI) % TWO_PI + TWO_PI) % TWO_PI;

    let topLeft = getAngleBetweenPoints(playerCol, playerRow, enemyCol - enemyHitboxSize, enemyRow - enemyHitboxSize); //angle between player and top left corner
    topLeft = ((topLeft % TWO_PI) + TWO_PI) % TWO_PI;
    let topRight = getAngleBetweenPoints(playerCol, playerRow, enemyCol + enemyHitboxSize, enemyRow - enemyHitboxSize);//angle between player and top right corner
    topRight = ((topRight % TWO_PI) + TWO_PI) % TWO_PI;
    let bottomLeft = getAngleBetweenPoints(playerCol, playerRow, enemyCol - enemyHitboxSize, enemyRow + enemyHitboxSize); //angle between player and bottom left corner
    bottomLeft = ((bottomLeft % TWO_PI) + TWO_PI) % TWO_PI;
    let bottomRight = getAngleBetweenPoints(playerCol, playerRow, enemyCol + enemyHitboxSize, enemyRow + enemyHitboxSize); //angle between player and bottom right corner
    bottomRight = ((bottomRight % TWO_PI) + TWO_PI) % TWO_PI;
    const dr = Math.abs(playerRow - enemyRow - hitbox.rowOffset);
    const dc = Math.abs(playerCol - enemyCol - hitbox.colOffset);
    return (Math.hypot(Math.max(0, dr - hitbox.size / 2),
    Math.max(0, dc - hitbox.size / 2)) <= attackSize && 
    betweenWeaponAnglesCheck(startAngle, endAngle, topLeft, topRight, bottomLeft, bottomRight));
}