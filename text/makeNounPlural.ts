/**
 * Comprehensive pluralization function that pluralizes the last word in a string
 * Handles various English pluralization rules including irregular words
 */

// Irregular plurals mapping
const IRREGULAR_PLURALS: Record<string, string> = {
  // Common irregular plurals
  child: 'children',
  person: 'people',
  man: 'men',
  woman: 'women',
  tooth: 'teeth',
  foot: 'feet',
  mouse: 'mice',
  goose: 'geese',
  ox: 'oxen',
  deer: 'deer',
  sheep: 'sheep',
  fish: 'fish',
  moose: 'moose',
  species: 'species',
  series: 'series',
  aircraft: 'aircraft',
  spacecraft: 'spacecraft',
  scissors: 'scissors',
  pants: 'pants',
  glasses: 'glasses',
  clothes: 'clothes',
  police: 'police',
  cattle: 'cattle',

  // Latin/Greek origins
  datum: 'data',
  medium: 'media',
  bacterium: 'bacteria',
  curriculum: 'curricula',
  memorandum: 'memoranda',
  addendum: 'addenda',
  corpus: 'corpora',
  genus: 'genera',
  alumnus: 'alumni',
  alumni: 'alumni',
  cactus: 'cacti',
  fungus: 'fungi',
  nucleus: 'nuclei',
  radius: 'radii',
  stimulus: 'stimuli',
  focus: 'foci',
  locus: 'loci',
  analysis: 'analyses',
  basis: 'bases',
  crisis: 'crises',
  diagnosis: 'diagnoses',
  ellipsis: 'ellipses',
  hypothesis: 'hypotheses',
  oasis: 'oases',
  parenthesis: 'parentheses',
  synopsis: 'synopses',
  thesis: 'theses',
  phenomenon: 'phenomena',
  criterion: 'criteria',
  automaton: 'automata',
}

// Words that end in 'us' but follow regular rules
const US_EXCEPTIONS = new Set([
  'bus',
  'campus',
  'genus',
  'bonus',
  'virus',
  'campus',
  'chorus',
  'circus',
])

// Uncountable words (same in singular and plural)
const UNCOUNTABLE_WORDS = new Set([
  'advice',
  'air',
  'aircraft',
  'anger',
  'art',
  'beef',
  'bread',
  'butter',
  'chess',
  'coal',
  'coffee',
  'deer',
  'education',
  'electricity',
  'entertainment',
  'equipment',
  'evidence',
  'fish',
  'food',
  'furniture',
  'gold',
  'grass',
  'happiness',
  'homework',
  'honey',
  'ice',
  'information',
  'jewelry',
  'knowledge',
  'labor',
  'luck',
  'luggage',
  'meat',
  'milk',
  'money',
  'moose',
  'music',
  'news',
  'oil',
  'paper',
  'patience',
  'police',
  'pollution',
  'progress',
  'rain',
  'research',
  'rice',
  'sand',
  'series',
  'sheep',
  'shopping',
  'software',
  'species',
  'sugar',
  'tea',
  'traffic',
  'travel',
  'trouble',
  'water',
  'weather',
  'work',
  'wood',
])

/**
 * Pluralizes a single word based on English pluralization rules
 */
export function makeNounPlural(word: string): string {
  if (!word) return word

  const lowerWord = word.toLowerCase()

  // Check if word is uncountable
  if (UNCOUNTABLE_WORDS.has(lowerWord)) {
    return word
  }

  // Check irregular plurals
  if (IRREGULAR_PLURALS[lowerWord]) {
    // Preserve original case
    const plural = IRREGULAR_PLURALS[lowerWord]
    return preserveCase(word, plural)
  }

  // Handle compound words with irregular components
  if (
    lowerWord.includes('man') &&
    lowerWord !== 'human' &&
    lowerWord !== 'woman'
  ) {
    return word
      .replace(/man$/i, 'men')
      .replace(/Man$/g, 'Men')
  }

  // Rule-based pluralization

  // Words ending in 's', 'ss', 'sh', 'ch', 'x', 'z' → add 'es'
  if (
    /[sxz]$/.test(lowerWord) ||
    /[sc]h$/.test(lowerWord)
  ) {
    return word + 'es'
  }

  // Words ending in consonant + 'y' → change 'y' to 'ies'
  if (/[bcdfghjklmnpqrstvwxyz]y$/i.test(word)) {
    return word.slice(0, -1) + 'ies'
  }

  // Words ending in vowel + 'y' → add 's'
  if (/[aeiou]y$/i.test(word)) {
    return word + 's'
  }

  // Words ending in 'f' or 'fe' → change to 'ves'
  if (/fe?$/i.test(word)) {
    // Exceptions that just add 's'
    const fExceptions = [
      'roof',
      'proof',
      'chief',
      'belief',
      'chef',
      'cliff',
      'safe',
    ]
    if (
      !fExceptions.some((exception) =>
        lowerWord.endsWith(exception),
      )
    ) {
      return word.replace(/fe?$/i, 'ves')
    }
  }

  // Words ending in consonant + 'o' → usually add 'es'
  if (/[bcdfghjklmnpqrstvwxyz]o$/i.test(word)) {
    // Common exceptions that just add 's'
    const oExceptions = [
      'photo',
      'piano',
      'halo',
      'solo',
      'auto',
      'memo',
      'pro',
    ]
    if (
      oExceptions.some((exception) =>
        lowerWord.endsWith(exception),
      )
    ) {
      return word + 's'
    }
    return word + 'es'
  }

  // Words ending in vowel + 'o' → add 's'
  if (/[aeiou]o$/i.test(word)) {
    return word + 's'
  }

  // Words ending in 'us' (Latin origin) → change to 'i' or 'uses'
  if (/us$/i.test(word) && !US_EXCEPTIONS.has(lowerWord)) {
    // Most Latin words ending in 'us' become 'i'
    if (
      [
        'cactus',
        'fungus',
        'nucleus',
        'radius',
        'stimulus',
        'focus',
        'locus',
      ].includes(lowerWord)
    ) {
      return word.slice(0, -2) + 'i'
    }
    // Some become 'uses'
    return word + 'es'
  }

  // Words ending in 'is' → change to 'es'
  if (/is$/i.test(word)) {
    return word.slice(0, -2) + 'es'
  }

  // Words ending in 'on' (Greek origin) → change to 'a'
  if (
    /on$/i.test(word) &&
    ['phenomenon', 'criterion', 'automaton'].includes(
      lowerWord,
    )
  ) {
    return word.slice(0, -2) + 'a'
  }

  // Default rule: add 's'
  return word + 's'
}

/**
 * Preserves the original case pattern when applying pluralization
 */
function preserveCase(
  original: string,
  plural: string,
): string {
  if (original === original.toLowerCase()) {
    return plural.toLowerCase()
  }
  if (original === original.toUpperCase()) {
    return plural.toUpperCase()
  }
  if (
    original[0] &&
    original[0] === original[0].toUpperCase()
  ) {
    return (
      plural.charAt(0).toUpperCase() +
      plural.slice(1).toLowerCase()
    )
  }
  return plural
}
