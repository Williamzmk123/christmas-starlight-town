const lights = new Set(['window', 'street', 'gift']);

export function createJourney() {
  const state = { scene: 'village', lit: new Set() };
  return {
    state,
    light(id) {
      if (!lights.has(id)) throw new RangeError(`Unknown light: ${id}`);
      state.lit.add(id);
    },
    enterUniverse() {
      if (state.lit.size !== lights.size) return false;
      state.scene = 'universe';
      return true;
    },
    returnToVillage() {
      state.scene = 'village';
    }
  };
}
