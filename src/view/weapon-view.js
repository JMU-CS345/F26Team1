let weaponFrame = 0;
let weaponFrameCount = 0;

// draw the weapon attack
function drawAttack(x, y) {
    let attackSize = getTileSize() * 2.5
    if (weaponFrame === 0) {
        push();
        noFill();
        stroke(170);
        strokeWeight(2);
        arc(x, y, attackSize, attackSize, PI + QUARTER_PI, TWO_PI);
        pop();
    }
    if (weaponFrame === 1) {
        fill(150);
        noStroke();
        arc(x, y, attackSize, attackSize, PI + QUARTER_PI, TWO_PI);
    } 


    weaponFrameCount = weaponFrameCount + 1;
    if (weaponFrameCount % 5 === 4) weaponFrame++;
    // end loop after 2nd frame
    if (weaponFrameCount === 15) {
        weaponAttacking = false;
        weaponFrameCount = 0;
        weaponFrame = 0;
    }
}