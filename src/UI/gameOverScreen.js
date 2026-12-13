//Game over screen. Shows up when the mage runs out of hearts.
//Uses the button helpers from endScreens.js so it matches the other screens.

let gameOverStartedAt = 0;
let gameOverDungeon = 1;

//Remembers which dungeon you died in and switches to the game over screen
function beginGameOver(dungeonNumber) {
  gameOverStartedAt = millis();
  gameOverDungeon = dungeonNumber;
  screen = "gameOver";
}

//Where the back button sits
function getGameOverButton() {
  let buttonWidth = min(260, width * 0.3);
  return { x: width / 2, y: height * 0.72, w: buttonWidth, h: 62 };
}

function clickedGameOverButton(x, y) {
  return isInsideScreenButton(x, y, getGameOverButton());
}

function drawGameOverScreen() {
  drawEndingBackground();

  //Fade the text in so it is not so sudden
  let elapsed = millis() - gameOverStartedAt;
  let alpha = min(255, elapsed / 4);

  push();
  noStroke();
  textAlign(CENTER, CENTER);
  textFont("Georgia");
  textStyle(BOLD);
  fill(214, 40, 56, alpha);
  textSize(min(70, width * 0.095));
  text("YOU DIED", width / 2, height * 0.36);
  drawEndingDiamond(width / 2, height * 0.47, 15);
  fill(223, 213, 224, alpha);
  textStyle(NORMAL);
  textSize(min(24, width * 0.028));
  text("You lost your gold, loot, and purchased gear.",
    width / 2, height * 0.54);
  text("Restart Dungeon 1 with your stats and starter gear.",
    width / 2, height * 0.60);
  textSize(min(18, width * 0.025));
  text("Run time  " + runTimeLabel(), width / 2, height * 0.23);
  pop();

  if (elapsed > 600) {
    drawFantasyButton("Restart Run", getGameOverButton());
  }
}
