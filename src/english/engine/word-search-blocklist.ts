// Words a child's letter grid must never show by chance, in any of the 8 directions: rude words,
// slurs, sexual words, unkind or scary words, and Vietnamese vulgar words typed without accents
// (the child is Vietnamese). Only 3–7 letters: a grid is at most 7 cells wide.
const ENGLISH_RUDE =
  'ass arse arses butt butts bum poo poop pee piss fart farts crap damn hell shit shits shite ' +
  'fuck fucks fuk fck fux feck dick dicks cock cocks cunt cunts twat twats prick bitch bastard ' +
  'wank wanker wanks tosser turd turds bugger bollock knob jerk git sod puke vomit snot';

const ENGLISH_SEXUAL =
  'sex sexy cum cums tit tits titty titties boob boobs nude nudes naked porn porno anal anus ' +
  'horny dildo penis vagina vulva clit slut sluts whore hoe hoes skank pube pubes rape raped ' +
  'rapes rapist milf orgy semen sperm spunk jizz kinky erotic xxx bdsm pimp hooker lust nipple thong';

const ENGLISH_SLURS =
  'nig nigs nigga niggas nigger negro coon coons wog wogs paki pakis gook gooks chink spic spics ' +
  'kike kikes dyke dykes fag fags faggot homo homos jap japs wop kraut tranny retard retards ' +
  'spaz cripple gimp gay nazi nazis hitler';

const ENGLISH_UNKIND =
  'kill kills killer die dies died dead death gun guns stab shoot murder bomb bombs blood hate ' +
  'hates ugly fat fatty dumb stupid idiot idiots moron loser freak weirdo suck sucks drug drugs ' +
  'weed meth booze drunk devil demon satan suicide';

const VIETNAMESE_VULGAR =
  'dit ditme ditmia dmm dcm dcmm dkm dml dmml dmcs dume duma dumme cmm clm vcl vkl vcc vlon ' +
  'lon loz buoi cac cak cave deo deos cut chet giet ngu occho occut nung dam';

export const WORD_SEARCH_BLOCKLIST: readonly string[] = [
  ...new Set(
    [ENGLISH_RUDE, ENGLISH_SEXUAL, ENGLISH_SLURS, ENGLISH_UNKIND, VIETNAMESE_VULGAR]
      .join(' ')
      .split(' ')
      .filter((word) => word.length >= 3 && word.length <= 7),
  ),
];
