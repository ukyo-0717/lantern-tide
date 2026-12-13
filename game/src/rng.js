/** Make a repeatable random source from a 32 bit seed. */
export function makeRng(seed) {
  let state = seed >>> 0;
  return function random() {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}
