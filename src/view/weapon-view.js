let weaponFrame = 0;
let weaponFrameCount = 0;

function drawAttack(x, y, weapon, paused = false) {
    if (weapon.id === "sword") {
        drawSwordAttack(x, y, paused);
    } else if (weapon.id === "scythe") {
        drawScytheAttack(x, y, weapon, paused);
    }
}
// draw the weapon attack animation from the player position in the direction of the 
function drawSwordAttack(x, y, paused) {
    let attackSize = getTileSize() * 2.5
    let angle = getMouseAngleRadians(x, y) - QUARTER_PI * 2.5; //get's the left side's angle (sorta) and builds the drawing from there.
    //all this is animation
    if (weaponFrame === 0) {
        noFill();
        stroke(150);
        strokeWeight(3);
        arc(x, y, attackSize, attackSize, angle + QUARTER_PI, angle + PI);
        strokeWeight(10);
        arc(x, y, attackSize * 0.93, attackSize* 0.93, angle + HALF_PI, angle + PI);
        strokeWeight(20);
        arc(x, y, attackSize * 0.8, attackSize* 0.8, angle + QUARTER_PI * 3, angle + PI);
    }
    else if (weaponFrame === 1) {
        noFill();
        stroke(150);
        strokeWeight(15);
        arc(x, y, attackSize, attackSize, angle + QUARTER_PI, angle + PI);
        strokeWeight(25);
        arc(x, y, attackSize * 0.8, attackSize * 0.8, angle + HALF_PI, angle + PI);
        arc(x, y, attackSize * 0.5, attackSize * 0.5, angle + QUARTER_PI * 3, angle + PI);
        noFill();
        stroke(240);
        strokeWeight(2)
        arc(x, y, attackSize, attackSize, angle + QUARTER_PI * 1.2, angle + PI);
        arc(x, y, attackSize * 0.8, attackSize * 0.8, angle + QUARTER_PI * 2.2, angle + PI);
    } 
    else if (weaponFrame === 2) {
        noFill()
        stroke(150);
        strokeWeight(14)
        arc(x, y, attackSize, attackSize, angle + QUARTER_PI * 0.9, angle + QUARTER_PI * 3.9);
        strokeWeight(7)
        arc(x, y, attackSize * 0.88, attackSize* 0.88, angle + QUARTER_PI, angle + QUARTER_PI * 3.9);
        fill(150);
        noStroke();
        arc(x, y, attackSize, attackSize, angle + QUARTER_PI, angle + PI);
        stroke(240);
        strokeWeight(2);
        noFill();
        arc(x, y, attackSize, attackSize, angle + QUARTER_PI , angle + QUARTER_PI * 3.9);
        arc(x, y, attackSize * 0.7, attackSize * 0.7, angle + QUARTER_PI * 1.5, angle + QUARTER_PI * 3.9);
    }
    else if (weaponFrame === 3) { 
        fill(150);
        noStroke();
        arc(x, y, attackSize, attackSize, angle + QUARTER_PI, angle + HALF_PI);
        noFill()
        strokeWeight(7);
        stroke(150)
        arc(x, y, attackSize * 0.96, attackSize *0.96, angle + QUARTER_PI * 1.1, angle + QUARTER_PI * 3.5);
        strokeWeight(14);
        arc(x, y, attackSize * 0.9, attackSize * 0.9, angle + QUARTER_PI * 1.2, angle + QUARTER_PI * 3);
        strokeWeight(25);
        arc(x, y, attackSize * 0.75, attackSize * 0.75, angle + QUARTER_PI * 1.4, angle + HALF_PI* 1.3);
        strokeWeight(40);
        arc(x, y, attackSize * 0.5, attackSize * 0.5, angle + QUARTER_PI * 1.7, angle + HALF_PI);
        strokeWeight(2);
        stroke(240)
        arc(x, y, attackSize* 0.93, attackSize * 0.93, angle + QUARTER_PI * 1.1, angle + HALF_PI * 1.35);
        arc(x, y, attackSize * 0.7, attackSize * 0.7, angle + QUARTER_PI * 1.1, angle + HALF_PI * 1.2);
    }
    else if (weaponFrame === 4) { 
        fill(150);
        noStroke();
        arc(x, y, attackSize, attackSize, angle + QUARTER_PI, angle + QUARTER_PI * 1.2);
        noFill()
        strokeWeight(4);
        stroke(150)
        arc(x, y, attackSize * 0.98, attackSize *0.98, angle + QUARTER_PI * 1.1, angle + QUARTER_PI * 2.5);
        strokeWeight(8);
        arc(x, y, attackSize * 0.94, attackSize *0.94, angle + QUARTER_PI * 1.1, angle + HALF_PI);
        strokeWeight(14);
        arc(x, y, attackSize * 0.85, attackSize *0.85, angle + QUARTER_PI * 1.15, angle + QUARTER_PI * 1.5);
        strokeWeight(16);
        arc(x, y, attackSize * 0.7, attackSize *0.7, angle + QUARTER_PI * 1.2, angle + QUARTER_PI * 1.27);
    }

    if (hitboxesVisible) {
        let endX = 0;
        let endY = 0;
        noFill();
        stroke(255, 230, 38);
        strokeWeight(2);
        arc(x, y, attackSize, attackSize, angle + QUARTER_PI, angle + PI);
        endX = getXEndpoint(x, attackSize / 2, angle + QUARTER_PI);
        endY = getYEndpoint(y, attackSize / 2, angle + QUARTER_PI);
        line(x, y, endX, endY);
        endX = getXEndpoint(x, attackSize / 2, angle + PI);
        endY = getYEndpoint(y, attackSize / 2, angle + PI);
        line(x, y, endX, endY);
    }

    if (paused) return; // stops the game from changing frames 
    weaponFrameCount = weaponFrameCount + 1;
    //current frameRate of attack is 15 frames per sec, only has 5 frames though. 
    if (weaponFrameCount % 4 === 3) weaponFrame++;
    // end loop after 5th frame
    if (weaponFrameCount === 20) {
        weaponAttacking = false;
        weaponFrameCount = 0;
        weaponFrame = 0;
    }
}

function drawScytheAttack(x, y, weapon, paused) {
    let attackSize = getTileSize() * 4;
    let angle = getMouseAngleRadians(x, y) - QUARTER_PI * 2.5;
    let endAngle = angle + 1.5 * QUARTER_PI;

    //how frames are done temporarily 
    if (weaponFrame === 1) {
        endAngle = angle + 2 * QUARTER_PI;
    } else if (weaponFrame === 2) {
        angle = angle + 0.5 * QUARTER_PI;
        endAngle = angle + 2 * QUARTER_PI;
    } else if (weaponFrame === 3) {
        angle = angle + 1 * QUARTER_PI;
        endAngle = angle + 2 * QUARTER_PI;
    } else if (weaponFrame === 4) {
        angle = angle + 2 * QUARTER_PI;
        endAngle = angle + 2 * QUARTER_PI;
    } else if (weaponFrame === 5) {
        angle = angle + 2.5 * QUARTER_PI;
        endAngle = angle + 2 * QUARTER_PI;
    } else if (weaponFrame === 6) {
        angle = angle + 3 * QUARTER_PI;
        endAngle = angle + 2 * QUARTER_PI;
    } else if (weaponFrame === 7) {
        angle = angle + 3.5 * QUARTER_PI;
        endAngle = angle + 1.5 * QUARTER_PI;
    }


    fill(150);
    stroke(150);
    strokeWeight(3);
    arc(x, y, attackSize, attackSize, angle, endAngle);


    if (hitboxesVisible) {
        let endX = 0;
        let endY = 0;
        noFill();
        stroke(255, 230, 38);
        strokeWeight(2);
        arc(x, y, attackSize, attackSize, angle, endAngle);
        endX = getXEndpoint(x, attackSize / 2, angle);
        endY = getYEndpoint(y, attackSize / 2, angle);
        line(x, y, endX, endY);
        endX = getXEndpoint(x, attackSize / 2, endAngle);
        endY = getYEndpoint(y, attackSize / 2, endAngle);
        line(x, y, endX, endY);
    }

    if (paused) return; // stops the game from changing frames 
    weaponFrameCount = weaponFrameCount + 1;
    //current frameRate of attack is 15 frames per sec, only has 5 frames though. 
    if (weaponFrameCount % 4 === 3) weaponFrame++;
    // end loop after 5th frame
    if (weaponFrameCount === 31) {
        weaponAttacking = false;
        weaponFrameCount = 0;
        weaponFrame = 0;
        weapon.hasHealed = false;
    }
}