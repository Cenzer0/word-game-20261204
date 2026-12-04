// The spinning letter wheel: 12 letter tiles on a ring, turning under a fixed
export const SLOT_COUNT = 12;
export const SLOT_DEGREES = 360 / SLOT_COUNT;
/** Degrees per second the wheel turns: one full turn in about 3.6 seconds. */
export const WHEEL_SPEED = 100;

/** English letter frequencies, as a bag to draw from. */
const LETTER_BAG = 'EEEEEEEEEEEEAAAAAAAAAIIIIIIIIOOOOOOOONNNNNNRRRRRRTTTTTTLLLLSSSSUUUUDDDDGGGBBCCMMPPFFHHVVWWYYKJXQZ';
const VOWELS = 'AEIOU';

/** Draw one letter from the bag. */
export function drawLetter(random) {
  return random.pick(LETTER_BAG);
}

/** Fill a wheel with 12 letters, always holding at least 3 vowels. */
export function fillWheel(random) {
  const letters = [];
  for (let i = 0; i < SLOT_COUNT; i += 1) letters.push(drawLetter(random));
  let vowels = letters.filter((l) => VOWELS.includes(l)).length;
  for (let i = 0; vowels < 3 && i < SLOT_COUNT; i += 1) {
    if (!VOWELS.includes(letters[i])) {
      letters[i] = random.pick(VOWELS);
      vowels += 1;
    }
  }
  return letters;
}

export function createWheel(random) {
  return {
    letters: fillWheel(random),
    /** Degrees turned since the round began; slot 0 sits at the top when 0. */
    angle: 0,
    speed: WHEEL_SPEED,
    /** The slot shown in gold: a word using its letter earns a bonus. */
    hotSlot: random.int(SLOT_COUNT),
  };
}

/** Angle of slot `i` in degrees, 0 at the top, clockwise. */
export function slotAngle(wheel, i) {
  return (((wheel.angle + i * SLOT_DEGREES) % 360) + 360) % 360;
}

/** The slot nearest the catcher at the top right now. */
export function catcherSlot(wheel) {
  let best = 0;
  let bestDistance = 360;
  for (let i = 0; i < SLOT_COUNT; i += 1) {
    const a = slotAngle(wheel, i);
    const distance = Math.min(a, 360 - a);
    if (distance < bestDistance) {
      bestDistance = distance;
      best = i;
    }
  }
  return best;
}

/** Advance the wheel by `dt` seconds. */
export function tickWheel(wheel, dt) {
  wheel.angle = (wheel.angle + wheel.speed * dt) % 360;
}

/**
 * Take the letter under the catcher out of the wheel and refill that slot with a
 * fresh letter. Returns the taken letter and whether it was the hot one.
 */
export function grabAtCatcher(wheel, random) {
  const slot = catcherSlot(wheel);
  const letter = wheel.letters[slot];
  const hot = slot === wheel.hotSlot;
  let replacement = drawLetter(random);
  const vowels = wheel.letters.filter((l) => VOWELS.includes(l)).length;
  if (vowels <= 3 && !VOWELS.includes(replacement)) replacement = random.pick(VOWELS);
  wheel.letters[slot] = replacement;
  return { letter, hot, slot };
}

/** Pick a new gold (hot) slot, different from the current one. */
export function newHotSlot(wheel, random) {
  let slot = random.int(SLOT_COUNT);
  while (slot === wheel.hotSlot) slot = random.int(SLOT_COUNT);
  wheel.hotSlot = slot;
}
