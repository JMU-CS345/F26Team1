# Sprint Retrospective Report: Sprint 3

---

## 1. Meeting Details

**Date:** 12/4/26

**Facilitator:** Callie DuBois

**Attendees:** Zaina Olibah, Aidan Kleen, Devin Shifflett

**Absent:** Callie DuBois

---

## 2. Last Sprint's Action Items

| Action item | Owner | Done? | Did it help? |
|-------------|-------|-------|--------------|
| Communicate more with each other | Everyone | Mostly | Yes for the big stuff. We agreed on real time combat instead of turn based and split the combat work so nobody overlapped. It slipped on the small stuff, like the hitbox outlines getting pushed on and a hit check that only worked on one screen size. |
---

## 3. The Sprint in Numbers

**Points committed / completed:** 34 / 34

**PRs merged:** 7

**CI runs failed / total:** 1 / 10

**Stories carried over:** 0

---

## 4. Observations

### What went well

- Combat came together even though four people were touching it. Hitboxes, health, damage, sword, spells and shops all plug into each other and nothing had to be rewritten.
- Two week sprint let us take bigger stories. We committed double the points and still finished all of them.
- When something was broken in someone else's code it got fixed instead of waiting. Devin fixed the spell hit check while doing shops.
- Specs went from 36 to 61.

### What did not go well

- Two things got merged that would have been caught by running the branch once. The hitbox outlines were left on in the weapons PR, and the spell hit check used pixel math with a hardcoded offset so it only worked at one window size.
- Estimates were in the planning doc but never put on the board, so the board did not show points until the end of the sprint.
- Code style is drifting. Some files use let and plain functions, newer ones use const, classes and arrow functions.
- Callie could not be here for the review and retro.

### What puzzled us or what we want to try

- Dying now sends you to the village to shop instead of back to the title. That changed the game over story a bit, so we should decide if that is the roguelite feel we want.
- Spells and the sword aim at the mouse, not the direction the mage faces. It plays fine but it is different from what the story said.
- The developer menu on G is useful for testing but has to come out before the final build.

---

## 5. Root Cause

**Problem:** Code got merged that broke on other people's screens, like the spell hit check that only worked at one window size and the hitbox outlines being left on.

**Why?** The person who wrote it only tested on their own machine and window size.

**Why?** Reviewers approved from the diff on GitHub without pulling the branch and playing it.

**Why?** Nothing in our process says a reviewer has to run the branch, so approving is quick and feels like enough.

**Root cause:** Our review step checks that the code looks right, not that the game works.

---

## 6. Action Items for Next Sprint

| Action item | Owner | How we will know it worked |
|-------------|-------|----------------------------|
| Reviewer pulls the branch and plays it before approving a story PR | Everyone | No bug reaches main that a one minute play test would have caught |
| Put estimates on the board during planning, not after | Scrum Master | Every Sprint 4 item has an estimate on the board the day planning is merged |
| Stick to the existing style (let, plain functions, //comments) in files that already use it | Everyone | New PRs match the file they are editing |

---

## 7. Constitution Changes

**Proposed change:** Add to the review rules that a reviewer runs the branch locally before approving a story PR.

**Pull request:** None yet, will open it if the team agrees in the retro.

**If no change is needed, why not?** n/a

---

## 8. Checklist

- [x] Every member contributed observations
- [x] Last sprint's action items reviewed
- [x] A root cause identified
- [x] Action items have owners and success measures (Sprint 4: n/a)
- [x] Action items added to the board or next planning report (Sprint 4: n/a)
- [x] Constitution change proposed through a pull request, or the reason none is needed explained (Sprint 4: n/a)
- [x] Report committed to `scrum/retrospective/` via pull request by 11:59 p.m. on the day of the retrospective
