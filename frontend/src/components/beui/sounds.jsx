// Silent stand-ins for beUI's sound objects (see sound.js — no audio on
// this site). Every converted component that plays a sound imports one of
// these names; each is a no-op { play() {} }.
function dummySound() {
  return { play() {} };
}

export const popSound = dummySound();
export const successSound = dummySound();
export const errorSound = dummySound();
export const notifySound = dummySound();
export const closeSound = dummySound();
export const openSound = dummySound();
export const selectSound = dummySound();
export const toggleOnSound = dummySound();
export const toggleOffSound = dummySound();
export const tickSound = dummySound();
export const copySound = dummySound();
export const deleteSound = dummySound();
export const liftSound = dummySound();
export const pressSound = dummySound();
export const tapSound = dummySound();
