describe("intro", function () {
  let firstText = INTRO_PANELS[0].text;

  it("starts on the first panel with nothing typed yet", function () {
    startIntro(1000);
    expect(currentIntroPanel().key).toBe("lesson");
    expect(introTypedText(1000)).toBe("");
    expect(introTypedText(1000 + INTRO_FADE_TIME)).toBe("");
    skipIntro();
  });

  it("types the text out over time and stops at the end", function () {
    startIntro(0);
    let oneSecondIn = INTRO_FADE_TIME + 1000;
    expect(introTypedCount(oneSecondIn)).toBe(INTRO_TYPE_SPEED);
    expect(introTypedText(oneSecondIn)).toBe(firstText.substring(0, INTRO_TYPE_SPEED));
    expect(introTextDone(oneSecondIn)).toBe(false);
    expect(introTypedCount(60000)).toBe(firstText.length);
    expect(introTextDone(60000)).toBe(true);
    skipIntro();
  });

  it("enter finishes the typing first, then turns the page", function () {
    startIntro(0);
    expect(advanceIntro(500)).toBe(false);
    expect(currentIntroPanel().key).toBe("lesson");
    expect(introTextDone(500)).toBe(true);
    expect(advanceIntro(600)).toBe(false);
    expect(currentIntroPanel().key).toBe("tower");
    expect(introTypedText(600)).toBe("");
    skipIntro();
  });

  it("is over after the title card", function () {
    startIntro(0);
    let now = 0;
    let finished = false;
    for (let i = 0; i < INTRO_PANELS.length * 2 && !finished; i++) {
      now += 60000;
      finished = advanceIntro(now);
    }
    expect(finished).toBe(true);
    expect(currentIntroPanel()).toBe(null);
    expect(advanceIntro(now)).toBe(true);
  });

  it("the walk into the cave plays itself out and then the intro is over", function () {
    startIntro(0);
    while (currentIntroPanel().key !== "cave") {
      advanceIntro(60000 * (intro.panel + 1));
    }
    let start = intro.startedAt;
    expect(introAutoDone(start + 100)).toBe(false);
    expect(introWalkProgress(start + INTRO_WALK_TIME / 2)).toBeCloseTo(0.5, 5);
    expect(introWalkProgress(start + INTRO_WALK_TIME + 1000)).toBe(1);
    expect(introAutoDone(start + 4200)).toBe(true);
    skipIntro();
    expect(introAutoDone(1)).toBe(false);
  });

  it("can be skipped", function () {
    startIntro(0);
    skipIntro();
    expect(currentIntroPanel()).toBe(null);
    expect(introTypedText(5000)).toBe("");
  });

  it("the heartbeat thumps at the start of each beat and rests after", function () {
    expect(heartbeat(0)).toBeCloseTo(1, 1);
    expect(heartbeat(HEARTBEAT_PERIOD * 0.7)).toBeLessThan(0.05);
    expect(heartbeat(HEARTBEAT_PERIOD)).toBeCloseTo(1, 1);
    for (let t = 0; t < HEARTBEAT_PERIOD; t += 50) {
      expect(heartbeat(t)).toBeGreaterThanOrEqual(0);
      expect(heartbeat(t)).toBeLessThanOrEqual(1);
    }
  });

  it("the apprentices change one after another and the door opens late", function () {
    startIntro(0);
    expect(introLockProgress(0, 0)).toBe(0);
    expect(introLockProgress(0, 1600)).toBeGreaterThan(0);
    expect(introLockProgress(1, 1600)).toBe(0);
    expect(introLockProgress(2, introLockLandedAt(2))).toBe(1);
    expect(introLockLandedAt(1)).toBeGreaterThan(introLockLandedAt(0));
    expect(introDoorOpen(1000)).toBe(0);
    expect(introDoorOpen(3200 + 900)).toBe(1);
    skipIntro();
  });

  it("seeded random gives the same numbers for the same seed", function () {
    let a = seededRandom(7);
    let b = seededRandom(7);
    let first = a();
    expect(first).toBeGreaterThanOrEqual(0);
    expect(first).toBeLessThan(1);
    expect(b()).toBe(first);
    expect(a()).not.toBe(first);
  });
});

describe("story dialog", function () {
  let pages = [
    { who: "Heartstone", text: "Brann is below." },
    { who: "Heartstone", text: "He will not know your face." }
  ];

  it("starts on the first page and turns pages until it closes", function () {
    openStoryDialog(pages);
    expect(currentStoryPage().who).toBe("Heartstone");
    expect(currentStoryPage().text).toBe(pages[0].text);
    expect(advanceStoryDialog()).toBe(false);
    expect(currentStoryPage().text).toBe(pages[1].text);
    expect(advanceStoryDialog()).toBe(true);
    expect(currentStoryPage()).toBe(null);
  });

  it("can be closed early", function () {
    openStoryDialog(pages);
    closeStoryDialog();
    expect(currentStoryPage()).toBe(null);
    expect(advanceStoryDialog()).toBe(true);
  });
});

describe("ending", function () {
  it("walks to the choice, locks it in, and plays that ending to the credits", function () {
    startEnding(0);
    expect(currentEndingPanel().key).toBe("over");
    let now = 0;
    while (currentEndingPanel().key !== "choice") {
      now += 60000;
      advanceEnding(now);
    }
    endingPick = "break";
    expect(advanceEnding(now)).toBe(false);
    expect(ending.choice).toBe("break");
    expect(currentEndingPanel().key).toBe("break");
    //Cannot choose twice
    expect(chooseEnding("keep", now)).toBe(false);
    now += 60000;
    expect(advanceEnding(now)).toBe(false);
    expect(currentEndingPanel().key).toBe("home");
    now += 60000;
    expect(advanceEnding(now)).toBe(true);
    expect(currentEndingPanel()).toBe(null);
  });

  it("keep makes the mage grow a size at a time and the three kneel", function () {
    startEnding(0);
    let now = 0;
    while (currentEndingPanel().key !== "choice") {
      now += 60000;
      advanceEnding(now);
    }
    chooseEnding("keep", now);
    expect(currentEndingPanel().key).toBe("keep");
    expect(endingGrowth(now)).toBe(1);
    expect(endingKneel(now)).toBe(0);
    expect(endingGrowth(now + ENDING_GROW_STEP)).toBe(2);
    expect(endingGrowth(now + ENDING_GROW_STEP * 5)).toBe(3);
    expect(endingKneel(now + ENDING_GROW_STEP * 5)).toBe(1);
    expect(endingShatter(now)).toBe(0);
    skipEnding();
    expect(currentEndingPanel()).toBe(null);
  });

  it("break shatters the stone over the first panel", function () {
    startEnding(0);
    let now = 0;
    while (currentEndingPanel().key !== "choice") {
      now += 60000;
      advanceEnding(now);
    }
    chooseEnding("break", now);
    expect(endingShatter(now)).toBe(0);
    expect(endingShatter(now + 750)).toBeCloseTo(0.5, 5);
    expect(endingShatter(now + 5000)).toBe(1);
    skipEnding();
  });
});
