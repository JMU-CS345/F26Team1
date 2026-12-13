//The story bits. The intro that plays at the start of every run, and the dialog boxes.
//No p5 in this file so it can be tested with Jasmine.

//Panels of the opening, in order. story-view draws the picture for each key,
//the text types itself out under it. The last one is the title card.
let INTRO_PANELS = [
  { key: "lesson", text: "Vael taught the four of us in his tower. Brann, Sera, Lio, and me." },
  { key: "tower", text: "Then one night he found the Heartstone, and the tower did not sleep." },
  { key: "study", text: "He said it would make us stronger. The others believed him. I did not trust the stone." },
  { key: "locks", text: "By morning they were gone. He had turned them into monsters and sealed each one deep in the dungeons." },
  { key: "door", text: "He forgot the one who refused it. The stone did not. A piece of it is in me now, and it wants him." },
  { key: "title", text: "" }
];
let INTRO_TYPE_SPEED = 36;     //letters per second
let INTRO_FADE_TIME = 400;     //fade in from black at the start of a panel
let HEARTBEAT_PERIOD = 1150;

//The intro that is playing right now, or null
let intro = null;

function startIntro(now) {
  intro = { panel: 0, startedAt: now };
}

function skipIntro() {
  intro = null;
}

function currentIntroPanel() {
  if (intro === null) {
    return null;
  }
  return INTRO_PANELS[intro.panel];
}

//Milliseconds since the current panel started
function introPanelTime(now) {
  if (intro === null) {
    return 0;
  }
  return now - intro.startedAt;
}

//How many letters of the panel text should be on screen
function introTypedCount(now) {
  let panel = currentIntroPanel();
  if (panel === null) {
    return 0;
  }
  let typingTime = introPanelTime(now) - INTRO_FADE_TIME;
  let count = Math.floor(typingTime * INTRO_TYPE_SPEED / 1000);
  return Math.max(0, Math.min(panel.text.length, count));
}

function introTypedText(now) {
  let panel = currentIntroPanel();
  if (panel === null) {
    return "";
  }
  return panel.text.substring(0, introTypedCount(now));
}

function introTextDone(now) {
  let panel = currentIntroPanel();
  if (panel === null) {
    return true;
  }
  return introTypedCount(now) >= panel.text.length;
}

//Enter. Finishes the typing first, then turns the page.
//Returns true when the intro is over and the game should start.
function advanceIntro(now) {
  if (intro === null) {
    return true;
  }
  let panel = currentIntroPanel();
  if (!introTextDone(now)) {
    intro.startedAt = now - INTRO_FADE_TIME - panel.text.length * 1000 / INTRO_TYPE_SPEED - 1;
    return false;
  }
  intro.panel++;
  if (intro.panel >= INTRO_PANELS.length) {
    intro = null;
    return true;
  }
  intro.startedAt = now;
  return false;
}

//Two thumps then a rest, like a real one. 0 to 1.
function heartbeat(now) {
  let t = (now % HEARTBEAT_PERIOD) / HEARTBEAT_PERIOD;
  let a = Math.exp(-Math.pow(t * 14, 2)) + 0.7 * Math.exp(-Math.pow((t - 0.22) * 14, 2));
  return Math.min(1, a);
}

//How far each apprentice is into turning into their boss on the locks panel, 0 to 1.
//They go one after another, Brann first.
function introLockProgress(index, now) {
  let seconds = introPanelTime(now) / 1000;
  let t = (seconds - 0.8 - index * 0.9) / 1.6;
  return Math.max(0, Math.min(1, t));
}

//When that boss finished landing, for the little shake. Milliseconds into the panel.
function introLockLandedAt(index) {
  return (0.8 + index * 0.9 + 1.6) * 1000;
}

//How far open the tower door is on the door panel, 0 to 1
function introDoorOpen(now) {
  let t = (introPanelTime(now) - 3200) / 900;
  return Math.max(0, Math.min(1, t));
}

//Small seeded random so the stars and weather stay put between frames
function seededRandom(seed) {
  let state = seed % 2147483647;
  if (state <= 0) {
    state += 2147483646;
  }
  return function () {
    state = (state * 16807) % 2147483647;
    return (state - 1) / 2147483646;
  };
}

//--- Dialog boxes. A dialog is a list of pages. Enter or click goes to the next page.

//The dialog that is open right now, or null
let storyDialog = null;

//Opens a dialog on its first page
function openStoryDialog(pages) {
  storyDialog = { pages: pages, page: 0 };
}

//Goes to the next page. Closes the dialog after the last one. Returns true if it closed.
function advanceStoryDialog() {
  if (storyDialog === null) {
    return true;
  }
  storyDialog.page++;
  if (storyDialog.page >= storyDialog.pages.length) {
    storyDialog = null;
    return true;
  }
  return false;
}

function closeStoryDialog() {
  storyDialog = null;
}

//The page that should be on screen right now, or null
function currentStoryPage() {
  if (storyDialog === null) {
    return null;
  }
  return storyDialog.pages[storyDialog.page];
}
