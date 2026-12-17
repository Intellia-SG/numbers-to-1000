// ─────────────────────────────────────────────────────────────────────────────
// Narration Scripts — Numbers to 1000 (Grade 2 Math)
// ─────────────────────────────────────────────────────────────────────────────

import { say, ask, cheer, emphasize, think, celebrate } from './audio';

export function introNarration() {
  return [
    cheer("Welcome to Numbers to 1000!"),
    say("Today we are going to learn how to count all the way to one thousand."),
    say("We will use hundreds, tens, and ones to read, write, and compare big numbers."),
    cheer("Are you ready to explore big numbers? Let's get started on our learning journey!"),
  ];
}

export function wonderNarration() {
  return [
    think("Wow, look at all those stars!"),
    emphasize("Did you know there are one thousand of them?"),
    say("Today we are going to learn how to count all the way to one thousand."),
    cheer("Are you ready to explore big numbers? Let's go!"),
  ];
}

export function getStoryNarration(slideIndex) {
  switch (slideIndex) {
    case 0:
      return [
        say("Grandpa Ben placed three big boxes on the counter."),
        emphasize("Each box had one hundred beads inside!"),
        say("Next, he counted four bags of ten beads each, and Asha counted five loose beads."),
        cheer("Three hundred and forty-five! We did it!"),
      ];
    case 1:
      return [
        think("Every digit sits in a special place. That place tells you its value."),
        emphasize("And when a shelf has zero tens, we write a zero placeholder so 407 stays 407!"),
      ];
    case 2:
      return [
        celebrate("Now you know how to count all the way to one thousand!"),
        say("Follow the mileposts along Lantern Street to compare and skip-count up to one thousand."),
      ];
    default:
      return [];
  }
}

export function simulateStationIntro(idx) {
  if (idx === 0) return [say("Station A: Tap the bead crates, bags, and loose beads to pack each customer's order!")];
  if (idx === 1) return [say("Station B: Tap the sticker packs on the shelf and set the Hundreds, Tens, and Ones register!")];
  if (idx === 2) return [say("Station C: Drive Grandpa Ben's delivery van along the Lantern Street number line to the exact shop!")];
  return [];
}

export function simulatePhaseComplete() {
  return [
    celebrate("Amazing! You completed all three simulation stations!"),
    cheer("Time to play!"),
  ];
}

export function playWorldIntro(worldName) {
  return [celebrate(`Welcome to ${worldName}!`)];
}

export function playCorrectNarration(streak = 0) {
  if (streak >= 5) return [celebrate(`${streak} in a row! Incredible!`)];
  return [celebrate('Correct! Well done!')];
}

export function playWrongNarration(attempt = 1) {
  if (attempt === 1) return [say("Let's try again! Look at the place value chart.")];
  return [say("Here's a clue! Count the hundreds first.")];
}

export function playWorldComplete(worldName, score, total) {
  return [
    celebrate(`${worldName} complete!`),
    say(`You scored ${score} out of ${total}.`),
  ];
}
