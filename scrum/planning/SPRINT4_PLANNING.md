# Sprint Planning Report: Sprint 4

*Copy this file into `scrum/planning/` using your team's naming format. Fill in every field. Replace the italic guidance with your team's information.*

---

## 1. Meeting Details

**Date:** 12/7/2026

**Scrum Master:** Devin Shifflett

**Attendees:** Aidan Kleen, Zaina Olibah, Devin Shifflett

**Absent:** Callie Dubois

---

## 2. Sprint Goal

*One or two sentences describing a playable outcome, not a list of tickets. e.g., "A player can create a character and enter the first dungeon."*
Finalize the combat/item system and polish the game. 
_

---

## 3. Capacity and Velocity

**Sprint dates:** 12/7 to 12/14

**Velocity last sprint (points completed):** 34

**Average velocity so far:** 21

**Known absences or reduced availability this sprint:** Callie DuBois

**Points committed this sprint:** 27

**Why this commitment is realistic:** *(Compare it to your velocity and capacity. If you are committing more than last sprint's velocity, explain why.)*

It's more than last sprint, but only 6 points more and we all finished early last sprint so we can handle it. We needed to commit to more to add the final features and polish the game.

---

## 4. Committed Backlog Items

*Every item listed here must meet the Definition of Ready in your constitution. Items should be taken from the top of the product backlog in priority order. If you skipped a higher-priority item, explain why under "Notes".*

| Issue # | User story | Estimate | Owner | Ready? |
|---------|------------|----------|-------|--------|
| #43 | Minibosses | 3 | Zaina | [x] |
| #21 | PLayer Currency | 3 | Devin | [x] |
| #16 | Difficulty increases from dungeon to dungeon| 3 | Aidan | [x] |
| #14| Spell Variety | 3 | Callie | [x] |
| #18 | Final Boss | 5 | Zaina | [x] |
| #73 | Dungeon Chests | 3 | Aidan | [x] |
| #6 | Stats carry over between runs | 2 | Devin | [x] |
| #74 | Weapon Variety | 5 | Callie | [x] |


**Total points:** 27

**Notes:** _

---

## 5. Task Breakdown

### Issue #43: Minibosses

- [ ] Add miniboss encounters to the appropriate dungeons
- [ ] Give minibosses distinct attacks and health values
- [ ] Write Jasmine specs for miniboss damage and defeat
- [ ] Review the PR and play through a miniboss encounter

### Issue #21: Player Currency

- [ ] Award gold as the player progresses through dungeons
- [ ] Show the current gold balance and use it for shop purchases
- [ ] Write Jasmine specs for earning and spending gold, including purchases the player cannot afford
- [ ] Review the PR and playtest earning gold and spending it in town

### Issue #16: Difficulty increases from dungeon to dungeon

- [ ] Use the dungeon number to increase enemy difficulty as the player advances
- [ ] Tune the difficulty across the three dungeons
- [ ] Write Jasmine specs for difficulty scaling between dungeons
- [ ] Review the PR and playtest the transition to a harder dungeon

### Issue #14: Spell Variety

- [ ] Add spells with different effects to the existing spell catalog
- [ ] Connect new spells to the shop, spell selection, and combat
- [ ] Write Jasmine specs for the new spell effects
- [ ] Review the PR and playtest buying and casting the new spells

### Issue #18: Final Boss

- [ ] Add a final boss encounter to the last dungeon
- [ ] Implement the boss's attacks, health, and defeat behavior
- [ ] Show the victory screen when the player defeats the boss
- [ ] Write Jasmine specs for boss damage and the victory condition
- [ ] Review the PR and playtest the fight through to victory

### Issue #73: Dungeon Chests

- [ ] Place chests in dungeons and let the player open them for rewards
- [ ] Prevent an opened chest from granting the reward again
- [ ] Write Jasmine specs for opening a chest and granting its reward once
- [ ] Review the PR and playtest finding and opening a chest

### Issue #6: Stats carry over between runs

- [ ] Carry the intended player stat upgrades into the next run
- [ ] Write a Jasmine spec that checks the carried-over stats when a new run starts
- [ ] Review the PR and playtest starting a new run after buying an upgrade

### Issue #74: Weapon Variety

- [ ] Add weapons with different attack behavior to the existing weapon catalog
- [ ] Connect new weapons to the shop, equipment selection, and combat
- [ ] Write Jasmine specs for the new weapon behavior
- [ ] Review the PR and playtest buying, equipping, and attacking with the new weapons

---

## 6. Work Distribution

| Member | Stories owned | Points |
|--------|---------------|--------|
| Zaina | #43, #18 | 8 |
| Devin | #21, #6 | 5 |
| Aidan | #16, #73 | 6 |
| Callie | #14, #74 | 8 |

Everyone owns two stories. Zaina and Callie have 8 points each because their assignments include a 5-point story. Aidan has two 3-point stories. Devin has 5 points between two stories.

---

## 7. Stories Split or Deferred

*Did you split any stories that were too large for one sprint, or move stories back to the backlog? List them and say why.*

No

---

## 8. Retrospective Follow-Through

*Which action items from last sprint's retrospective are part of this sprint's plan, and how? (Sprint 1: write "n/a")*

| Action item | How it shows up in this sprint |
|-------------|--------------------------------|
| Player currency | We have to tie the currency from last sprint to this sprint by making enemies drop gold. |
| Stats carry over between runs | The stats we made in last sprint need to carry over between runs on this sprint. |

---

## 9. Risks and Dependencies

The miniboss (#43) and final boss (#18) can be built alongside dungeon difficulty scaling (#16), but we need all three working together to tune the fights across a full run. Currency (#21) needs to be in place to playtest earning gold from enemies and spending it on new spells (#14), weapons (#74), and stat upgrades that carry over between runs (#6). If dungeon chests (#73) award gold, they should use the same currency system.


---

## 10. Checklist

- [x] Sprint goal written
- [x] Every committed story meets the Definition of Ready
- [x] Every story has an owner
- [x] Board updated: committed stories in the sprint, tasks created
- [x] Commitment compared to velocity
- [x] Report committed to `scrum/planning/` via pull request
