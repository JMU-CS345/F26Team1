let weaponFrame = 0;
let weaponFrameCount = 0;

// draw the weapon attack
function drawAttack(x, y) {
    let attackSize = getTileSize() * 2.5
    //all this is animation
    if (weaponFrame === 0) {
        push();
        noFill();
        stroke(150);
        strokeWeight(3);
        arc(x, y, attackSize, attackSize, PI + QUARTER_PI, TWO_PI);
        strokeWeight(10);
        arc(x, y, attackSize * 0.93, attackSize* 0.93, PI + HALF_PI, TWO_PI);
        strokeWeight(20);
        arc(x, y, attackSize * 0.8, attackSize* 0.8, TWO_PI - QUARTER_PI, TWO_PI);
        pop();
    }
    if (weaponFrame === 1) {
        noFill();
        stroke(150);
        strokeWeight(15);
        arc(x, y, attackSize, attackSize, PI + QUARTER_PI, TWO_PI);
        strokeWeight(25);
        arc(x, y, attackSize * 0.8, attackSize * 0.8, PI + HALF_PI, TWO_PI);
        arc(x, y, attackSize * 0.5, attackSize * 0.5, TWO_PI - QUARTER_PI, TWO_PI);
        noFill();
        stroke(240);
        strokeWeight(2)
        arc(x, y, attackSize, attackSize, PI + QUARTER_PI * 1.2, TWO_PI);
        arc(x, y, attackSize * 0.8, attackSize * 0.8, TWO_PI - QUARTER_PI * 1.8, TWO_PI);
    } 
    if (weaponFrame === 2) {
        noFill()
        stroke(150);
        strokeWeight(14)
        arc(x, y, attackSize, attackSize, PI + QUARTER_PI * 0.9, TWO_PI - QUARTER_PI * 0.1);
        strokeWeight(7)
        arc(x, y, attackSize * 0.88, attackSize* 0.88, PI + QUARTER_PI, TWO_PI - QUARTER_PI * 0.1);
        fill(150);
        noStroke();
        arc(x, y, attackSize, attackSize, PI + QUARTER_PI, TWO_PI);
        stroke(240);
        strokeWeight(2);
        noFill();
        arc(x, y, attackSize, attackSize, PI + QUARTER_PI , TWO_PI - QUARTER_PI * 0.1);
        arc(x, y, attackSize * 0.7, attackSize * 0.7, PI + QUARTER_PI * 1.5, TWO_PI - QUARTER_PI * 0.1);
    }
    if (weaponFrame === 3) { 
        fill(150);
        noStroke();
        arc(x, y, attackSize, attackSize, PI + QUARTER_PI, PI + HALF_PI);
        noFill()
        strokeWeight(7);
        stroke(150)
        arc(x, y, attackSize * 0.96, attackSize *0.96, PI + QUARTER_PI * 1.1, TWO_PI - QUARTER_PI * 0.5);
        strokeWeight(14);
        arc(x, y, attackSize * 0.9, attackSize * 0.9, PI + QUARTER_PI * 1.2, TWO_PI - QUARTER_PI);
        strokeWeight(25);
        arc(x, y, attackSize * 0.75, attackSize * 0.75, PI + QUARTER_PI * 1.4, PI + HALF_PI* 1.3);
        strokeWeight(40);
        arc(x, y, attackSize * 0.5, attackSize * 0.5, PI + QUARTER_PI * 1.7, PI + HALF_PI);
        strokeWeight(2);
        stroke(240)
        arc(x, y, attackSize* 0.93, attackSize * 0.93, PI + QUARTER_PI * 1.1, PI + HALF_PI * 1.35);
        arc(x, y, attackSize * 0.7, attackSize * 0.7, PI + QUARTER_PI * 1.1, PI + HALF_PI * 1.2);
    }
    if (weaponFrame === 4) { 
        fill(150);
        noStroke();
        arc(x, y, attackSize, attackSize, PI + QUARTER_PI, PI + QUARTER_PI * 1.2);
        noFill()
        strokeWeight(4);
        stroke(150)
        arc(x, y, attackSize * 0.98, attackSize *0.98, PI + QUARTER_PI * 1.1, TWO_PI - QUARTER_PI * 1.5);
        strokeWeight(8);
        arc(x, y, attackSize * 0.94, attackSize *0.94, PI + QUARTER_PI * 1.1, PI + HALF_PI);
        strokeWeight(14);
        arc(x, y, attackSize * 0.85, attackSize *0.85, PI + QUARTER_PI * 1.15, PI + QUARTER_PI * 1.5);
        strokeWeight(16);
        arc(x, y, attackSize * 0.7, attackSize *0.7, PI + QUARTER_PI * 1.2, PI + QUARTER_PI * 1.27);
    }


    weaponFrameCount = weaponFrameCount + 1;
    if (weaponFrameCount % 4 === 3) weaponFrame++;
    // end loop after 5th frame
    if (weaponFrameCount === 20) {
        weaponAttacking = false;
        weaponFrameCount = 0;
        weaponFrame = 0;
    }
}