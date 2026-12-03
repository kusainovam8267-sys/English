import { COURSE } from "./course";

/** word → [russian, IPA]. Covers every word that appears in reading texts. */
const BASE: Record<string, [string, string?]> = {
  a: ["артикль (один)", "ə"], an: ["артикль (один)", "ən"], the: ["определённый артикль", "ðə"],
  i: ["я", "aɪ"], you: ["ты, вы", "juː"], he: ["он", "hiː"], she: ["она", "ʃiː"], it: ["это, он/она (о предмете)", "ɪt"],
  we: ["мы", "wiː"], they: ["они", "ðeɪ"], me: ["меня, мне", "miː"], my: ["мой", "maɪ"], your: ["твой, ваш", "jɔː"],
  his: ["его", "hɪz"], her: ["её", "hɜː"], our: ["наш", "aʊə"], them: ["их, им", "ðem"], us: ["нас", "ʌs"],
  am: ["есть (с I)", "æm"], is: ["есть (он/она/оно)", "ɪz"], are: ["есть (мы/вы/они)", "ɑː"], was: ["был, была", "wɒz"],
  be: ["быть", "biː"], have: ["иметь", "hæv"], has: ["имеет", "hæz"], do: ["делать", "duː"], does: ["делает", "dʌz"],
  "don't": ["не (отрицание)", "dəʊnt"], "doesn't": ["не (он/она)", "ˈdʌznt"], "shouldn't": ["не следует", "ˈʃʊdnt"],
  "i'm": ["я есть (I am)", "aɪm"], "i'd": ["я бы (I would)", "aɪd"], "it's": ["это есть (it is)", "ɪts"], "that's": ["это (that is)", "ðæts"],
  hello: ["привет, здравствуйте", "həˈləʊ"], hi: ["привет", "haɪ"], goodbye: ["до свидания", "ˌɡʊdˈbaɪ"],
  yes: ["да", "jes"], no: ["нет", "nəʊ"], please: ["пожалуйста", "pliːz"], thank: ["благодарить", "θæŋk"],
  thanks: ["спасибо", "θæŋks"], name: ["имя", "neɪm"], what: ["что, какой", "wɒt"], nice: ["приятный", "naɪs"],
  meet: ["встречать, знакомиться", "miːt"], to: ["к, в; частица инфинитива", "tuː"], friend: ["друг", "frend"],
  friends: ["друзья", "frendz"], school: ["школа", "skuːl"], cat: ["кошка", "kæt"], dog: ["собака", "dɒɡ"],
  bird: ["птица", "bɜːd"], fish: ["рыба", "fɪʃ"], black: ["чёрный", "blæk"], white: ["белый", "waɪt"],
  red: ["красный", "red"], blue: ["синий", "bluː"], green: ["зелёный", "ɡriːn"], yellow: ["жёлтый", "ˈjeləʊ"],
  big: ["большой", "bɪɡ"], small: ["маленький", "smɔːl"], too: ["тоже; слишком", "tuː"], color: ["цвет", "ˈkʌlə"],
  this: ["это, этот", "ðɪs"], family: ["семья", "ˈfæməli"], mother: ["мама", "ˈmʌðə"], father: ["папа", "ˈfɑːðə"],
  sister: ["сестра", "ˈsɪstə"], brother: ["брат", "ˈbrʌðə"], doctor: ["врач", "ˈdɒktə"], teacher: ["учитель", "ˈtiːtʃə"],
  one: ["один", "wʌn"], two: ["два", "tuː"], three: ["три", "θriː"], four: ["четыре", "fɔː"], five: ["пять", "faɪv"],
  six: ["шесть", "sɪks"], seven: ["семь", "ˈsevn"], eight: ["восемь", "eɪt"], nine: ["девять", "naɪn"], ten: ["десять", "ten"],
  "twenty-four": ["двадцать четыре", "ˌtwenti ˈfɔː"], fifteen: ["пятнадцать", "ˌfɪfˈtiːn"],
  years: ["годы, лет", "jɪəz"], old: ["старый; (лет)", "əʊld"], how: ["как", "haʊ"], like: ["нравиться, любить; как", "laɪk"],
  apples: ["яблоки", "ˈæplz"], apple: ["яблоко", "ˈæpl"], milk: ["молоко", "mɪlk"], bread: ["хлеб", "bred"],
  cheese: ["сыр", "tʃiːz"], water: ["вода", "ˈwɔːtə"], juice: ["сок", "dʒuːs"], or: ["или", "ɔː"], and: ["и", "ænd"],
  for: ["для; на", "fɔː"], breakfast: ["завтрак", "ˈbrekfəst"], eat: ["есть, кушать", "iːt"], drink: ["пить; напиток", "drɪŋk"],
  can: ["мочь", "kæn"], help: ["помогать", "help"], sandwich: ["бутерброд", "ˈsænwɪtʃ"], anything: ["что-нибудь", "ˈeniθɪŋ"],
  coffee: ["кофе", "ˈkɒfi"], tea: ["чай", "tiː"], pounds: ["фунты (деньги)", "paʊndz"], here: ["здесь, вот", "hɪə"],
  usually: ["обычно", "ˈjuːʒuəli"], wakes: ["просыпается", "weɪks"], up: ["вверх", "ʌp"], at: ["в (о времени/месте)", "æt"],
  "o'clock": ["часов (ровно)", "əˈklɒk"], with: ["с", "wɪð"], goes: ["идёт, ходит", "ɡəʊz"], by: ["на (транспорте); у", "baɪ"],
  bus: ["автобус", "bʌs"], after: ["после", "ˈɑːftə"], plays: ["играет", "pleɪz"], football: ["футбол", "ˈfʊtbɔːl"],
  in: ["в", "ɪn"], evening: ["вечер", "ˈiːvnɪŋ"], homework: ["домашнее задание", "ˈhəʊmwɜːk"], reads: ["читает", "riːdz"],
  book: ["книга", "bʊk"], on: ["на; в (о днях)", "ɒn"], weekends: ["выходные", "ˌwiːkˈendz"], always: ["всегда", "ˈɔːlweɪz"],
  sleep: ["спать", "sliːp"], late: ["поздно", "leɪt"], sometimes: ["иногда", "ˈsʌmtaɪmz"], visit: ["навещать", "ˈvɪzɪt"],
  grandparents: ["бабушка и дедушка", "ˈɡrænpeərənts"], never: ["никогда", "ˈnevə"], cleans: ["убирает", "kliːnz"],
  room: ["комната", "ruːm"], so: ["поэтому; так", "səʊ"], mum: ["мама", "mʌm"], often: ["часто", "ˈɒfn"], angry: ["сердитый", "ˈæŋɡri"],
  watch: ["смотреть", "wɒtʃ"], film: ["фильм", "fɪlm"], together: ["вместе", "təˈɡeðə"], sunday: ["воскресенье", "ˈsʌndeɪ"],
  last: ["прошлый; последний", "lɑːst"], summer: ["лето", "ˈsʌmə"], went: ["ходил, ездил (go)", "went"], spain: ["Испания", "speɪn"],
  parents: ["родители", "ˈpeərənts"], stayed: ["останавливались, жили", "steɪd"], hotel: ["отель", "həʊˈtel"], near: ["рядом", "nɪə"],
  beach: ["пляж", "biːtʃ"], every: ["каждый", "ˈevri"], day: ["день", "deɪ"], swam: ["плавал (swim)", "swæm"], sea: ["море", "siː"],
  ate: ["ел (eat)", "et"], ice: ["лёд", "aɪs"], cream: ["сливки, крем", "kriːm"], saw: ["видел (see)", "sɔː"],
  dolphins: ["дельфины", "ˈdɒlfɪnz"], amazing: ["потрясающий", "əˈmeɪzɪŋ"], good: ["хороший", "ɡʊd"], morning: ["утро", "ˈmɔːnɪŋ"],
  return: ["туда и обратно; возвращаться", "rɪˈtɜːn"], ticket: ["билет", "ˈtɪkɪt"], oxford: ["Оксфорд", "ˈɒksfəd"],
  time: ["время", "taɪm"], next: ["следующий", "nekst"], train: ["поезд", "treɪn"], from: ["из, от", "frɒm"], platform: ["платформа", "ˈplætfɔːm"],
  when: ["когда", "wen"], finish: ["заканчивать", "ˈfɪnɪʃ"], "going": ["идущий; собираться (be going to)", "ˈɡəʊɪŋ"],
  take: ["брать", "teɪk"], gap: ["промежуток", "ɡæp"], year: ["год", "jɪə"], travel: ["путешествовать", "ˈtrævl"],
  around: ["вокруг, по", "əˈraʊnd"], asia: ["Азия", "ˈeɪʒə"], work: ["работать; работа", "wɜːk"], as: ["как, в качестве", "æz"],
  volunteer: ["волонтёр", "ˌvɒlənˈtɪə"], think: ["думать", "θɪŋk"], waste: ["трата, потеря", "weɪst"], of: ["(предлог родит. падежа)", "ɒv"],
  but: ["но", "bʌt"], believe: ["верить, считать", "bɪˈliːv"], will: ["будет (будущее время)", "wɪl"], grow: ["расти", "ɡrəʊ"],
  that: ["тот, что", "ðæt"], planning: ["планирую", "ˈplænɪŋ"], study: ["учиться, изучать", "ˈstʌdi"], engineering: ["инженерное дело", "ˌendʒɪˈnɪərɪŋ"],
  university: ["университет", "ˌjuːnɪˈvɜːsəti"], some: ["некоторые", "sʌm"], people: ["люди", "ˈpiːpl"], phones: ["телефоны", "fəʊnz"],
  should: ["следует", "ʃʊd"], banned: ["запрещены", "bænd"], opinion: ["мнение", "əˈpɪnjən"], useful: ["полезный", "ˈjuːsfl"],
  learning: ["обучение", "ˈlɜːnɪŋ"], because: ["потому что", "bɪˈkɒz"], look: ["смотреть", "lʊk"], things: ["вещи", "θɪŋz"],
  quickly: ["быстро", "ˈkwɪkli"], however: ["однако", "haʊˈevə"], agree: ["соглашаться", "əˈɡriː"], students: ["студенты, ученики", "ˈstjuːdnts"],
  use: ["использовать", "juːz"], during: ["во время", "ˈdjʊərɪŋ"], lessons: ["уроки", "ˈlesnz"], rule: ["правило", "ruːl"],
  would: ["бы", "wʊd"], allow: ["разрешать", "əˈlaʊ"], only: ["только", "ˈəʊnli"], breaks: ["перемены", "breɪks"],
  wife: ["жена", "waɪf"], husband: ["муж", "ˈhʌzbənd"], son: ["сын", "sʌn"], daughter: ["дочь", "ˈdɔːtə"],
  grandmother: ["бабушка", "ˈɡrænmʌðə"], grandfather: ["дедушка", "ˈɡrænfɑːðə"], children: ["дети", "ˈtʃɪldrən"],
  live: ["жить", "lɪv"], mark: ["Марк (имя)"], aunt: ["тётя", "ɑːnt"], uncle: ["дядя", "ˈʌŋkl"],
  cousin: ["двоюродный брат / сестра", "ˈkʌzn"], nephew: ["племянник", "ˈnefjuː"], niece: ["племянница", "niːs"],
  "mother-in-law": ["свекровь / тёща", "ˈmʌðər ɪn lɔː"], "father-in-law": ["свёкор / тесть", "ˈfɑːðər ɪn lɔː"],
  who: ["кто", "huː"], woman: ["женщина", "ˈwʊmən"], boy: ["мальчик", "bɔɪ"], girl: ["девочка", "ɡɜːl"],
  "he's": ["он (he is)", "hiːz"], "she's": ["она (she is)", "ʃiːz"], why: ["почему", "waɪ"], play: ["играть", "pleɪ"],
  all: ["весь, все", "ɔːl"], very: ["очень", "ˈveri"], happy: ["счастливый, радостный", "ˈhæpi"], sad: ["грустный", "sæd"],
  tired: ["уставший", "ˈtaɪəd"], scared: ["испуганный", "skeəd"], surprised: ["удивлённый", "səˈpraɪzd"],
  bored: ["скучающий", "bɔːd"], excited: ["в восторге", "ɪkˈsaɪtɪd"], worried: ["обеспокоенный", "ˈwʌrid"],
  birthday: ["день рождения", "ˈbɜːθdeɪ"], yesterday: ["вчера", "ˈjestədeɪ"], "didn't": ["не (в прошлом)", "ˈdɪdnt"],
  call: ["звонить", "kɔːl"], came: ["пришёл (come)", "keɪm"], home: ["дом, домой", "həʊm"], open: ["открывать", "ˈəʊpən"],
  door: ["дверь", "dɔː"], were: ["были", "wɜː"], there: ["там", "ðeə"], now: ["сейчас", "naʊ"], cinema: ["кино", "ˈsɪnəmə"],
  today: ["сегодня", "təˈdeɪ"], about: ["о, насчёт", "əˈbaʊt"], test: ["тест, контрольная", "test"],
  tom: ["Том (имя)"], anna: ["Анна (имя)"], lily: ["Лили (имя)"], kate: ["Кейт (имя)"], sam: ["Сэм (имя)"], max: ["Макс (имя)"],
};

export interface LexEntry {
  word: string;
  ru: string;
  ipa?: string;
}

const LEX = new Map<string, LexEntry>();
for (const [w, [ru, ipa]] of Object.entries(BASE)) LEX.set(w, { word: w, ru, ipa });
for (const unit of COURSE)
  for (const l of unit.lessons)
    for (const item of l.vocab) if (!LEX.has(item.en.toLowerCase())) LEX.set(item.en.toLowerCase(), { word: item.en, ru: item.ru });

export function normalizeToken(token: string) {
  return token.toLowerCase().replace(/[’]/g, "'").replace(/^[^a-z']+|[^a-z']+$/g, "");
}

export function lookup(token: string): LexEntry | undefined {
  const w = normalizeToken(token);
  if (!w) return undefined;
  const direct = LEX.get(w);
  if (direct) return direct;
  // possessive: husband's → husband
  if (w.endsWith("'s")) {
    const base = LEX.get(w.slice(0, -2));
    if (base) return { ...base, word: w, ru: `${base.ru} (чей? — 's)` };
  }
  // naive stemming: plural / 3rd person / -ed / -ing
  for (const suffix of ["es", "s", "ed", "d", "ing"]) {
    if (w.endsWith(suffix)) {
      const base = LEX.get(w.slice(0, -suffix.length));
      if (base) return { ...base, word: w };
    }
  }
  return undefined;
}
