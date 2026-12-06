// Evaluates a short expression string with the usual order (× : before + −,
// brackets first). Moved here from reasoning-test-oracles.ts so production
// generators can use it too (exprBracketsStory drops any trap whose value
// equals the correct answer); the test oracles re-export it.
/** Evaluates `12 + 3 × (8 − 2) : 3` with the usual order (× : before + −, brackets first). */
export function evalExpr(text: string): number {
  const tokens = text.match(/\d+|[+−×:()]/g) ?? [];
  let i = 0;
  const peek = () => tokens[i];
  const atom = (): number => {
    const tok = tokens[i++];
    if (tok === '(') {
      const v = sum();
      i++;
      return v;
    }
    return Number(tok);
  };
  const product = (): number => {
    let v = atom();
    while (peek() === '×' || peek() === ':') v = tokens[i++] === '×' ? v * atom() : v / atom();
    return v;
  };
  const sum = (): number => {
    let v = product();
    while (peek() === '+' || peek() === '−')
      v = tokens[i++] === '+' ? v + product() : v - product();
    return v;
  };
  return sum();
}
