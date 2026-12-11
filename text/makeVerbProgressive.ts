export function makeVerbProgressive(verb: string): string {
  if (!verb || typeof verb !== 'string') {
    throw new Error('Verb must be a non-empty string')
  }

  const normalizedVerb = verb.toLowerCase().trim()

  // Handle irregular verbs
  const irregularVerbs: Record<string, string> = {
    be: 'being',
    have: 'having',
    do: 'doing',
    go: 'going',
    say: 'saying',
    get: 'getting',
    make: 'making',
    know: 'knowing',
    think: 'thinking',
    take: 'taking',
    see: 'seeing',
    come: 'coming',
    want: 'wanting',
    use: 'using',
    find: 'finding',
    give: 'giving',
    tell: 'telling',
    work: 'working',
    call: 'calling',
    try: 'trying',
    ask: 'asking',
    need: 'needing',
    feel: 'feeling',
    become: 'becoming',
    leave: 'leaving',
    put: 'putting',
    mean: 'meaning',
    keep: 'keeping',
    let: 'letting',
    begin: 'beginning',
    seem: 'seeming',
    help: 'helping',
    talk: 'talking',
    turn: 'turning',
    start: 'starting',
    show: 'showing',
    hear: 'hearing',
    play: 'playing',
    run: 'running',
    move: 'moving',
    live: 'living',
    believe: 'believing',
    hold: 'holding',
    bring: 'bringing',
    happen: 'happening',
    write: 'writing',
    provide: 'providing',
    sit: 'sitting',
    stand: 'standing',
    lose: 'losing',
    pay: 'paying',
    meet: 'meeting',
    include: 'including',
    continue: 'continuing',
    set: 'setting',
    learn: 'learning',
    change: 'changing',
    lead: 'leading',
    understand: 'understanding',
    watch: 'watching',
    follow: 'following',
    stop: 'stopping',
    create: 'creating',
    speak: 'speaking',
    read: 'reading',
    allow: 'allowing',
    add: 'adding',
    spend: 'spending',
    grow: 'growing',
    open: 'opening',
    walk: 'walking',
    win: 'winning',
    offer: 'offering',
    remember: 'remembering',
    love: 'loving',
    consider: 'considering',
    appear: 'appearing',
    buy: 'buying',
    wait: 'waiting',
    serve: 'serving',
    die: 'dying',
    send: 'sending',
    expect: 'expecting',
    build: 'building',
    stay: 'staying',
    fall: 'falling',
    cut: 'cutting',
    reach: 'reaching',
    kill: 'killing',
    remain: 'remaining',
    suggest: 'suggesting',
    raise: 'raising',
    pass: 'passing',
    sell: 'selling',
    require: 'requiring',
    report: 'reporting',
    decide: 'deciding',
    pull: 'pulling',
  }

  // Check for irregular verbs first
  if (irregularVerbs[normalizedVerb]) {
    return irregularVerbs[normalizedVerb]
  }

  // Rule 1: Verbs ending in 'e' (except 'ee', 'oe', 'ye') - drop 'e' and add 'ing'
  if (
    normalizedVerb.endsWith('e') &&
    !normalizedVerb.endsWith('ee') &&
    !normalizedVerb.endsWith('oe') &&
    !normalizedVerb.endsWith('ye')
  ) {
    return normalizedVerb.slice(0, -1) + 'ing'
  }

  // Rule 2: Verbs ending in 'ie' - change 'ie' to 'y' and add 'ing'
  if (normalizedVerb.endsWith('ie')) {
    return normalizedVerb.slice(0, -2) + 'ying'
  }

  // Rule 3: One-syllable verbs ending in consonant-vowel-consonant (CVC)
  // Double the final consonant and add 'ing'
  const cvcPattern =
    /^[^aeiou]*[aeiou][bcdfghjklmnpqrstvwxyz]$/
  if (
    normalizedVerb.length >= 3 &&
    cvcPattern.test(normalizedVerb)
  ) {
    // Don't double w, x, y
    const lastChar = normalizedVerb.slice(-1)
    if (
      lastChar !== 'w' &&
      lastChar !== 'x' &&
      lastChar !== 'y'
    ) {
      return normalizedVerb + lastChar + 'ing'
    }
  }

  // Rule 4: Multi-syllable verbs ending in consonant-vowel-consonant
  // where the final syllable is stressed - double the final consonant
  const stressedCvcPattern =
    /[bcdfghjklmnpqrstvwxyz][aeiou][bcdfghjklmnpqrstvwxyz]$/
  if (
    normalizedVerb.length > 3 &&
    stressedCvcPattern.test(normalizedVerb)
  ) {
    const lastChar = normalizedVerb.slice(-1)
    // Common patterns for stressed final syllables
    const stressedEndings = [
      'mit',
      'fer',
      'cur',
      'pel',
      'cel',
      'trol',
      'fer',
      'mit',
      'pel',
      'cur',
      'fer',
    ]
    const ending = normalizedVerb.slice(-3)

    if (
      stressedEndings.includes(ending) &&
      lastChar !== 'w' &&
      lastChar !== 'x' &&
      lastChar !== 'y'
    ) {
      return normalizedVerb + lastChar + 'ing'
    }
  }

  // Rule 5: Verbs ending in 'c' - add 'k' before 'ing'
  if (normalizedVerb.endsWith('c')) {
    return normalizedVerb + 'king'
  }

  // Default rule: just add 'ing'
  return normalizedVerb + 'ing'
}
