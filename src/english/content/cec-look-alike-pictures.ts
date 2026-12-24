// CEC bank words whose pictures a child could take for each other: a leaf and the leaves, a rain
// cloud and a storm cloud. A board that asks for one of them does not show the other, because then
// two pictures would be right and only one would count.

export const CEC_LOOK_ALIKE_PICTURES: readonly (readonly string[])[] = [
  ['leaf', 'leaves'],
  ['tired', 'sleep'],
  ['rain', 'storm'],
  ['face', 'happy'],
  ['night', 'moon'],
  ['girl', 'hair'],
  ['up', 'upstairs'],
];

/** True when the two words' pictures could be taken for each other. */
export function picturesLookAlike(a: string, b: string): boolean {
  return CEC_LOOK_ALIKE_PICTURES.some((family) => family.includes(a) && family.includes(b));
}
