// loops through all the spells and draws them based on their position.
function drawSpells() {
    for (let i = 0; i < currentSpells.length; i++) {
        let spell = currentSpells[i];
        push();
        noStroke();
        if (spell.type === "fire") {
            fill(255, 0, 0);
        } else if (spell.type === "ice") {
            fill(30, 119, 143);
        } else {
            fill(182, 28, 199);
        }
        circle(tileToPixelX(spell.col), tileToPixelY(spell.row), SPELL_RADIUS * 2 * getTileSize());
        pop();
    }
}