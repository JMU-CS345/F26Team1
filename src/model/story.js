//The story bits. The intro that plays at the start of every run, and the dialog boxes.
//No p5 in this file so it can be tested with Jasmine.

//Panels of the opening, in order. story-view draws the picture for each key,
//the text types itself out under it. The last one is the title card.
let INTRO_PANELS = [
  { key: "lesson", text: "Vael taught the four of us in his tower. Brann, Sera, Lio, and me." },
  { key: "tower", text: "Then one night he found the Heartstone, and the tower did not sleep." },
  { key: "study", text: "He said it would make us stronger. I watched it feed on them. I was the only one who said no." },
  { key: "locks", text: "By morning they were gone. He had chained what was left of them in the dungeons under the hills." },
  { key: "door", text: "He had no use for the one who said no. His mistake. What it took from them, I am taking back." },
  { key: "title", text: "" },
  //The walk into the first dungeon. Plays itself out, then the game starts.
  { key: "cave", text: "The first of them was under the hills north of the tower.", auto: 4200 }
];
let INTRO_WALK_TIME = 3400;    //How long the mage takes to reach the cave
let INTRO_TYPE_SPEED = 36;     //letters per second
let INTRO_FADE_TIME = 400;     //fade in from black at the start of a panel
let HEARTBEAT_PERIOD = 1150;

//The ending. Plays after the archmage, before the credits. You choose what to do with the stone.
let ENDING_PANELS = [
  { key: "over", text: "It was over. Vael was gone, and the stone lay on the floor, still beating." },
  { key: "over", text: "I could feel what it was offering." },
  { key: "over", text: "Keep it, and I would be stronger than he ever was. Break it, and they come back." },
  { key: "choice", text: "" }
];
let KEEP_PANELS = [
  { key: "keep", text: "I picked it up. It was warm, and it knew my name." },
  { key: "keepEnd", text: "It never needed Vael. It only needed hands. Now it has mine." }
];
let BREAK_PANELS = [
  { key: "break", text: "I broke it. It screamed, or maybe I did." },
  { key: "home", text: "We walked home." }
];
let ENDING_GROW_STEP = 1600;   //Milliseconds between each size the mage grows on the keep ending

//The intro that is playing right now, or null
let intro = null;
//The ending that is playing right now, or null
let ending = null;
//Which button is lit on the choice panel
let endingPick = "keep";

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

//--- Typing helpers shared by the intro and the ending. A show is { panels, panel, startedAt }.

function showTypedCount(show, now) {
  if (show === null) {
    return 0;
  }
  let panel = show.panels[show.panel];
  let typingTime = now - show.startedAt - INTRO_FADE_TIME;
  let count = Math.floor(typingTime * INTRO_TYPE_SPEED / 1000);
  return Math.max(0, Math.min(panel.text.length, count));
}

function showTextDone(show, now) {
  if (show === null) {
    return true;
  }
  return showTypedCount(show, now) >= show.panels[show.panel].text.length;
}

//Enter. Finishes the typing first, then turns the page. Returns true when the show is over.
function advanceShow(show, now) {
  if (show === null) {
    return true;
  }
  let panel = show.panels[show.panel];
  if (!showTextDone(show, now)) {
    show.startedAt = now - INTRO_FADE_TIME - panel.text.length * 1000 / INTRO_TYPE_SPEED - 1;
    return false;
  }
  show.panel++;
  if (show.panel >= show.panels.length) {
    return true;
  }
  show.startedAt = now;
  return false;
}

//How many letters of the panel text should be on screen
function introTypedCount(now) {
  if (intro === null) {
    return 0;
  }
  return showTypedCount({ panels: INTRO_PANELS, panel: intro.panel, startedAt: intro.startedAt }, now);
}

function introTypedText(now) {
  let panel = currentIntroPanel();
  if (panel === null) {
    return "";
  }
  return panel.text.substring(0, introTypedCount(now));
}

function introTextDone(now) {
  if (intro === null) {
    return true;
  }
  return showTextDone({ panels: INTRO_PANELS, panel: intro.panel, startedAt: intro.startedAt }, now);
}

//Returns true when the intro is over and the game should start.
function advanceIntro(now) {
  if (intro === null) {
    return true;
  }
  let show = { panels: INTRO_PANELS, panel: intro.panel, startedAt: intro.startedAt };
  let over = advanceShow(show, now);
  intro.panel = show.panel;
  intro.startedAt = show.startedAt;
  if (over) {
    intro = null;
  }
  return over;
}

//--- The ending

function startEnding(now) {
  ending = { panels: ENDING_PANELS.slice(), panel: 0, startedAt: now, choice: null };
  endingPick = "keep";
}

function skipEnding() {
  ending = null;
}

function currentEndingPanel() {
  if (ending === null) {
    return null;
  }
  return ending.panels[ending.panel];
}

function endingPanelTime(now) {
  if (ending === null) {
    return 0;
  }
  return now - ending.startedAt;
}

function endingTypedText(now) {
  let panel = currentEndingPanel();
  if (panel === null) {
    return "";
  }
  return panel.text.substring(0, showTypedCount(ending, now));
}

function endingTextDone(now) {
  return showTextDone(ending, now);
}

//Locks in keep or break and adds that ending's panels. Does nothing off the choice panel.
function chooseEnding(choice, now) {
  let panel = currentEndingPanel();
  if (panel === null || panel.key !== "choice" || ending.choice !== null) {
    return false;
  }
  ending.choice = choice;
  let extra = choice === "keep" ? KEEP_PANELS : BREAK_PANELS;
  ending.panels = ending.panels.concat(extra);
  ending.panel++;
  ending.startedAt = now;
  return true;
}

//Enter. On the choice panel it picks what is lit. Returns true when the ending is over.
function advanceEnding(now) {
  if (ending === null) {
    return true;
  }
  let panel = currentEndingPanel();
  if (panel.key === "choice") {
    chooseEnding(endingPick, now);
    return false;
  }
  let over = advanceShow(ending, now);
  if (over) {
    ending = null;
  }
  return over;
}

//How many sizes the mage has grown on the keep panel, 1 to 3
function endingGrowth(now) {
  let panel = currentEndingPanel();
  if (panel === null) {
    return 1;
  }
  if (panel.key === "keepEnd") {
    return 3;
  }
  if (panel.key !== "keep") {
    return 1;
  }
  return Math.min(3, 1 + Math.floor(endingPanelTime(now) / ENDING_GROW_STEP));
}

//How far the three have come forward and knelt on the keep panel, 0 to 1
function endingKneel(now) {
  let panel = currentEndingPanel();
  if (panel === null) {
    return 0;
  }
  if (panel.key === "keepEnd") {
    return 1;
  }
  if (panel.key !== "keep") {
    return 0;
  }
  return Math.max(0, Math.min(1, (endingPanelTime(now) - 800) / (ENDING_GROW_STEP * 2)));
}

//How far the stone has shattered and the three have come back on the break panel, 0 to 1
function endingShatter(now) {
  let panel = currentEndingPanel();
  if (panel === null) {
    return 0;
  }
  if (panel.key === "home") {
    return 1;
  }
  if (panel.key !== "break") {
    return 0;
  }
  return Math.max(0, Math.min(1, endingPanelTime(now) / 1500));
}

//True when a panel that plays itself has run its course
function introAutoDone(now) {
  let panel = currentIntroPanel();
  if (panel === null || !panel.auto) {
    return false;
  }
  return introPanelTime(now) >= panel.auto;
}

//How far along the walk to the cave is, 0 to 1
function introWalkProgress(now) {
  return Math.max(0, Math.min(1, introPanelTime(now) / INTRO_WALK_TIME));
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
