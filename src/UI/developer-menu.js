// Set false before releasing to disable the developer controls.
const DEVELOPER_MODE = true;
let developerMenu = null;

function openDeveloperMenu() {
  const input = createInput("", "number");
  input.attribute("aria-label", "Gold amount");
  input.attribute("min", "0");
  input.attribute("step", "1");
  input.style("box-sizing", "border-box");
  input.style("background", "#141019");
  input.style("border", "1px solid #716477");
  input.style("color", "#fff0d6");
  input.style("padding", "0 8px");
  input.elt.addEventListener("keydown", event => {
    event.stopPropagation();
    if (event.key === "Escape") closeDeveloperMenu();
  });
  developerMenu = { input, frame: null, error: "" };
  input.elt.focus({ preventScroll: true });
}

function closeDeveloperMenu() {
  developerMenu.input.remove();
  developerMenu = null;
}

function changeDeveloperGold(setBalance) {
  const amount = developerMenu.input.elt.valueAsNumber;
  const changed = setBalance ? progression.setGold(amount) : progression.addGold(amount);
  developerMenu.error = changed ? "" : "Enter a valid whole-number gold amount.";
}

function drawDeveloperMenu() {
  const frame = interfaceFrame(340, 185, 1.2);
  developerMenu.frame = frame;
  const { input } = developerMenu;
  const canvasBounds = drawingContext.canvas.getBoundingClientRect();
  input.position(canvasBounds.left + window.scrollX + frame.x + 18 * frame.factor,
    canvasBounds.top + window.scrollY + frame.y + 66 * frame.factor);
  input.size(304 * frame.factor, 28 * frame.factor);
  input.style("font-size", `${15 * frame.factor}px`);

  interfaceShade();
  push();
  translate(frame.x, frame.y);
  scale(frame.factor);
  rectMode(CORNER);
  imageMode(CORNER);
  stroke("#77607d");
  strokeWeight(2);
  fill("#201926");
  rect(0, 0, 340, 185, 6);
  textAlign(LEFT, TOP);
  textFont("Georgia");
  shopText("Developer Menu", 18, 14, 19);
  shopText("Current gold", 18, 43, 13);
  shopGold(progression.getGold(), 95, 43, 13);
  interfaceButton(frame, "×", 318, 22, 23, 22, closeDeveloperMenu);
  interfaceButton(frame, "Set Gold", 65, 120, 88, 27, () => changeDeveloperGold(true));
  interfaceButton(frame, "Add Gold", 170, 120, 88, 27, () => changeDeveloperGold(false));
  interfaceButton(frame, "Reset Gold", 275, 120, 88, 27, () => {
    progression.resetGold();
    developerMenu.error = "";
  });
  shopText(developerMenu.error, 18, 148, 12, "#f3b6a5", 304, 32);
  pop();
}
