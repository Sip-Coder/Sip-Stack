// Rebuild the same samples after leaving a room or reloading a save.
export function seeded(seed){
  return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
}
