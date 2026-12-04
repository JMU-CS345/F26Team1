//Loads the mage pictures and draws the player on the canvas.
//All the p5 drawing for the player lives here.

let mageImages = {};
let MAGE_SCALE = 1.25;
let playerFrame = 0;
let playerFrameCount = 0;
let direction = "";

//Loads one picture per mage type. Call this from preload() in sketch.js.
function loadMageImages() {
  for (let type in MAGE_TYPES) {
    mageImages[type] = loadImage("assets/" + MAGE_TYPES[type]);
  }
}

//Draws the player's mage with its center at (x, y).
function drawPlayer(x, y, mageType, paused = false) {
  let file = getMageImageFile(mageType);
  let img = null;

  //Find the loaded image that matches the file name
  for (let type in MAGE_TYPES) {
    if (MAGE_TYPES[type] === file) {
      img = mageImages[type];
    }
  }

  const charWidth = img.width / 4;
  const charHeight = img.height / 3;

  //frames per second
  const playerMovementFramerate = 4;
  
  push();
  imageMode(CENTER);

  // checking if the player is moving, doing frame calculations, then animating the player.
  if (!paused && checkPlayerMovingInDirection()) {
    playerFrameCount = (playerFrameCount + 1) % (60 / playerMovementFramerate);
    if (playerFrameCount === 14) {
      playerFrame = (playerFrame + 1) % 4;
    }
    if (direction === "up") {
      image(img, x, y, charWidth * MAGE_SCALE, charHeight * MAGE_SCALE, charWidth * playerFrame, charHeight, charWidth, charHeight);
    } else if (direction === "left") {
      image(img, x, y, charWidth * MAGE_SCALE, charHeight * MAGE_SCALE, charWidth * playerFrame, 2 * charHeight, charWidth, charHeight);
    } else if (direction === "down") {
      image(img, x, y, charWidth * MAGE_SCALE, charHeight * MAGE_SCALE, charWidth * playerFrame, 0, charWidth, charHeight);
    } else {
      scale(-1, 1);
      image(img, -x , y, charWidth * MAGE_SCALE, charHeight * MAGE_SCALE, charWidth * playerFrame, 2 * charHeight, charWidth, charHeight);
    }
  } else {
    playerFrameCount = 0;
    image(img, x, y, charWidth * MAGE_SCALE, charHeight * MAGE_SCALE, 0, 0, charWidth, charHeight);
  }
  pop();

  if (hitboxesVisible) {
    push();
    noFill();
    stroke(0, 255, 0);
    strokeWeight(2);
    rectMode(CENTER);
    let hitboxSize = getTileSize() * PLAYER_SIZE;
    rect(x, y, hitboxSize, hitboxSize);
    pop();
  }
}

// Checks if the any of the WASD keys are currently held down, 
// and sets direction and returns true if so. Otherwise returns false.
function checkPlayerMovingInDirection() {
  // W
  if ((keyIsDown(87) || keyIsDown(UP_ARROW)) && (!keyIsDown(83) && !keyIsDown(DOWN_ARROW))) {
    direction = "up";
  } //S
  else if ((keyIsDown(83) || keyIsDown(DOWN_ARROW)) && (!keyIsDown(87) && !keyIsDown(UP_ARROW))){
    direction = "down"
  } //A
  else if ((keyIsDown(65) || keyIsDown(LEFT_ARROW)) && (!keyIsDown(68) && !keyIsDown(RIGHT_ARROW))) {
    direction = "left"
  } // D
  else if ((keyIsDown(68) || keyIsDown(RIGHT_ARROW)) && (!keyIsDown(65) && !keyIsDown(LEFT_ARROW))) {
    direction = "right"
  }
  else {
    direction = "";
    return false;
  }
  return true;
}