// Index to little, measured from the visible knuckle to the distal pad.
// Fractions of middle reach, middle breadth and whole hand length respectively.
export const freeLength=Object.freeze([.88,1,.94,.72]);
// A digit with neighbours on both sides starts at their mean crease.
export function baseCreases([a,b,c]) {
  return [a,(a+b)/2,(b+c)/2,c];
}
export const pipBreadth=Object.freeze([.99,1,.93,.81]);
export const setback=Object.freeze([.010,0,.024,.075]);
export const distalBend=Object.freeze([.75,.75,.75,.57]);
export const tipRadius=.79;
