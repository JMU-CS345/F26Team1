# Sprint Review Report: Sprint 3

---

## 1. Meeting Details

**Date:** 12/4

**Scrum Master:** Callie DuBois (Zaina Olibah took over for the review since Callie was out sick)

**Attendees:** Zaina Olibah, Aidan Kleen, Devin Shifflett

**Absent:** Callie DuBois

**Presenter:** Zaina Olibah

**Deployed build reviewed:** (https://jmu-cs345.github.io/F26Team1/)

**Release PR into `production`:** (https://github.com/JMU-CS345/F26Team1/pull/71)

---

## 2. Sprint Goal

*Tell the stakeholder whether the sprint delivered what it set out to.*

**The goal we set:** Want functional items and weapons, and a working combat system.

**Did we meet it?** Yes. The mage has hearts, enemies take hearts away when they touch you, you can swing a sword and cast your mage type's spell to kill enemies, dying ends the run and sends you back to the village, and the towns have shops where you can spend gold on potions, upgrades, weapons and spells.

_

---

## 3. Committed Items: Done or Not Done

*Done means the item meets every point of your Definition of Done, including "works in the deployed build." There is no "mostly done."*

*The presenter credits the members who built each story during the demo.*

| Issue # | User story | Estimate | Owner | Done? | Built by |
|---------|------------|----------|-------|-------|----------|
|  61     | Town shops                   |    8     |  Devin   | [x]    | Devin
|  17     | Taking damage                |    5     |  Zaina   | [x]    | Zaina
|  47     | Player health                |    3     |  Zaina   | [x]    | Zaina
|  59     | Starting weapon              |    3     |  Callie  | [x]    | Callie
|  60     | Starting spell by mage type  |    5     |  Callie  | [x]    | Callie, Devin fixed the hit check
|  58     | Dealing damage               |    5     |  Aidan   | [x]    | Aidan
|  62     | Hitboxes                     |    5     |  Aidan   | [x]    | Aidan

---

## 4. Metrics

| Points |
| Committed | 34|
| Completed | 34|
| Completion rate | 100% |

**Velocity history:**

| Sprint | Committed | Completed |
|--------|-----------|-----------|
| 1      | 14        | 14        |
| 2      | 16        | 16        |
| 3      | 34        | 34        |
| 4      |           |           |

**Burndown or board snapshot:** https://github.com/orgs/JMU-CS345/projects/23/views/5 (Everything in the done category)

**What explains the difference between committed and completed?** No difference. This was a two week sprint so we committed about double, and everything got merged and works in the deployed build.

---

## 5. Demo

### Issue #61: Town shops

- [x] Walk up to a shop in town and a menu opens
- [x] Buy potions, upgrades, weapons and spells with gold
- [x] What you buy stays with you after you leave the shop

### Issue #17: Taking damage

- [x] Touching an enemy takes hearts away, slime and skeleton take 1 and zombie takes 2
- [x] The mage blinks for a second after a hit so you cannot get melted
- [x] Running out of hearts shows the You Died screen and the run is over

### Issue #47: Player health

- [x] Hearts show in the top left during a dungeon
- [x] Hearts update as you lose and gain health
- [x] Finishing a dungeon heals you to full and a new run starts at full

### Issue #59: Starting weapon

- [x] Every run starts with a sword
- [x] E swings it toward the mouse with a short cooldown
- [x] Enemies in the swing take damage

### Issue #60: Starting spell by mage type

- [x] Fire, ice and mind each start with their own bolt
- [x] Clicking shoots it toward the mouse and it stops at the first wall or enemy
- [x] The enemy it hits takes damage

### Issue #58: Dealing damage

- [x] Enemies have health and a health bar once they are hurt
- [x] Enemies flash red and get knocked back when hit
- [x] Enemies disappear when their health hits 0

### Issue #62: Hitboxes

- [x] The mage and every enemy have a hitbox that follows them
- [x] Pressing H shows the hitboxes for testing

---

## 6. Incomplete Work

*What happens to each item that is not done? Return it to the backlog and re-estimate it, even if the estimate stays the same. (Sprint 4: write "n/a")*

| Issue # | What remains | New estimate | Back in backlog? |
|---------|--------------|--------------|------------------|
 N/A      |   N/A        |    N/A       |     N/A

---

## 7. Stakeholder Feedback

Next sprint polish and add currency and bosses.

---

## 8. Backlog Changes

**New stories added:** N/A

**Priorities changed:** Player currency #21, Miniboss #43 and Final Boss #18 moved to the top for Sprint 4 since Riley asked for currency and bosses next.

**Stories removed:** N/A

**If no change was needed, why not?** n/a

---

## 9. Quality

**CI status on `production`:** Passing

**Number of specs:** 61

**Known bugs in the deployed build:** Pressing G opens a developer menu that gives you gold and items. It was left on for testing and needs to be turned off before the final release.

---

## 10. Checklist

- [x] Demo given from the deployed GitHub Pages build
- [x] Demo given by one presenter, crediting the members who built each story
- [x] Release PR merged before the review begins
- [x] Every committed item marked Done or Not Done
- [x] Every item marked Done has all its acceptance criteria checked in section 5
- [x] Metrics filled in, with the committed/completed difference explained
- [x] Stakeholder feedback recorded (Sprint 4: n/a)
- [x] Backlog updated, or the reason no change was needed explained (Sprint 4: n/a)
- [x] Report committed to `scrum/review/` via pull request by 11:59 p.m. on the day of the review
