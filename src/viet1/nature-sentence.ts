import type { ThemeSentence } from './theme-sentence';

/** A sentence about nature. One that counts things or names a colour has `seen`, not `pictures`. */
export interface NatureSentence extends ThemeSentence {
  /** The picture that fits, and two that differ from it in the number or the colour alone:
   * "🦆🦆🦆" is three ducks. `asked` is that number or colour; `wrong[i]` names `seen.wrong[i]`. */
  readonly seen?: { readonly right: string; readonly wrong: readonly [string, string] };
}
