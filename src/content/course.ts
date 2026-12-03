import type {
  ChoiceOption,
  Exercise,
  Lesson,
  ListenBuildExercise,
  ListenChoiceExercise,
  ReadingExercise,
  ReadingQuestion,
  SpeakExercise,
  Unit,
  VocabItem,
  WriteExercise,
} from "@/lib/types";

/* ---------- compact builders ---------- */
const o = (label: string, emoji?: string): ChoiceOption => ({ label, emoji });
const lc = (audio: string, promptRu: string, options: ChoiceOption[], answer: number): ListenChoiceExercise => ({
  kind: "listen_choice", skill: "listening", audio, promptRu, options, answer,
});
const lb = (audio: string, distractors: string[] = []): ListenBuildExercise => ({
  kind: "listen_build", skill: "listening", audio, promptRu: "Собери фразу, которую слышишь", distractors,
});
const rq = (q: string, options: string[], answer: number, qRu?: string): ReadingQuestion => ({ q, qRu, options, answer });
const rd = (title: string, lines: string[], questions: ReadingQuestion[]): ReadingExercise => ({
  kind: "reading", skill: "reading", title, lines, questions,
});
const wr = (promptRu: string, answer: string, distractors: string[] = [], accept: string[] = [], hintRu?: string): WriteExercise => ({
  kind: "write", skill: "writing", promptRu, answer, distractors, accept, hintRu,
});
const sp = (phrase: string, ru: string): SpeakExercise => ({ kind: "speak", skill: "speaking", phrase, ru });
const v = (en: string, ru: string, emoji: string): VocabItem => ({ en, ru, emoji });
const lesson = (id: string, title: string, titleRu: string, vocab: VocabItem[], exercises: Exercise[]): Lesson => ({
  id, title, titleRu, vocab, exercises,
});

export const COURSE: Unit[] = [
  {
    id: "u1", order: 1, level: "preA1", emoji: "👋", color: "from-amber-400 to-orange-500",
    title: "Hello!", titleRu: "Приветствие и базовые слова",
    lessons: [
      lesson("u1l1", "Hi and bye", "Привет и пока",
        [v("hello", "привет", "👋"), v("goodbye", "до свидания", "🙋"), v("yes", "да", "👍"), v("no", "нет", "👎")],
        [
          lc("hello", "Что ты слышишь?", [o("привет", "👋"), o("пока", "🙋"), o("да", "👍")], 0),
          lc("goodbye", "Выбери картинку", [o("да", "👍"), o("до свидания", "🙋"), o("нет", "👎")], 1),
          sp("Hello!", "Привет!"),
          wr("Скажи «Привет, Анна!»", "Hello, Anna!", ["Goodbye", "yes"], ["Hi, Anna!", "Hello Anna"]),
          rd("At school", ["A: Hello!", "B: Hi! I am Tom.", "A: Goodbye, Tom!"], [
            rq("What is his name?", ["Tom", "Anna", "Sam"], 0, "Как его зовут?"),
          ]),
          lb("Hello, I am Tom", ["goodbye", "yes"]),
        ]),
      lesson("u1l2", "My name is…", "Меня зовут…",
        [v("name", "имя", "🏷️"), v("thank you", "спасибо", "🙏"), v("please", "пожалуйста", "🥺"), v("friend", "друг", "🧑‍🤝‍🧑")],
        [
          lc("thank you", "Что значит эта фраза?", [o("пожалуйста", "🥺"), o("спасибо", "🙏"), o("друг", "🧑‍🤝‍🧑")], 1),
          lc("friend", "Выбери картинку", [o("друг", "🧑‍🤝‍🧑"), o("имя", "🏷️"), o("нет", "👎")], 0),
          rd("New friend", ["A: Hi! What is your name?", "B: My name is Lily.", "A: Nice to meet you, Lily!", "B: Thank you!"], [
            rq("What is her name?", ["Lily", "Tom", "Kate"], 0, "Как её зовут?"),
          ]),
          wr("Напиши «Меня зовут Макс»", "My name is Max", ["your", "hello"], ["My name's Max"]),
          sp("My name is Max.", "Меня зовут Макс."),
          lb("Nice to meet you", ["name", "please"]),
        ]),
    ],
  },
  {
    id: "u2", order: 2, level: "preA1", emoji: "🐱", color: "from-lime-400 to-green-500",
    title: "Colors & Animals", titleRu: "Цвета и животные",
    lessons: [
      lesson("u2l1", "Colors", "Цвета",
        [v("red", "красный", "🔴"), v("blue", "синий", "🔵"), v("green", "зелёный", "🟢"), v("yellow", "жёлтый", "🟡")],
        [
          lc("red", "Какой это цвет?", [o("синий", "🔵"), o("красный", "🔴"), o("зелёный", "🟢")], 1),
          lc("yellow", "Какой это цвет?", [o("жёлтый", "🟡"), o("синий", "🔵"), o("красный", "🔴")], 0),
          lc("green", "Какой это цвет?", [o("красный", "🔴"), o("жёлтый", "🟡"), o("зелёный", "🟢")], 2),
          sp("The sky is blue.", "Небо синее."),
          wr("Напиши «красное яблоко»", "a red apple", ["blue", "the"], ["red apple"]),
          lb("I like green", ["red", "you"]),
        ]),
      lesson("u2l2", "Animals", "Животные",
        [v("cat", "кошка", "🐱"), v("dog", "собака", "🐶"), v("bird", "птица", "🐦"), v("fish", "рыба", "🐟")],
        [
          lc("dog", "Кто это?", [o("кошка", "🐱"), o("собака", "🐶"), o("птица", "🐦")], 1),
          lc("fish", "Кто это?", [o("рыба", "🐟"), o("кошка", "🐱"), o("собака", "🐶")], 0),
          rd("My pets", ["I have a cat.", "My cat is black.", "I have a dog too.", "My dog is big."], [
            rq("What color is the cat?", ["black", "white", "red"], 0, "Какого цвета кошка?"),
            rq("The dog is…", ["small", "big", "blue"], 1, "Собака…"),
          ]),
          wr("Напиши «У меня есть собака»", "I have a dog", ["cat", "is"], ["I've got a dog", "I have got a dog"]),
          sp("I have a cat.", "У меня есть кошка."),
          lb("The bird is yellow", ["dog", "blue"]),
        ]),
    ],
  },
  {
    id: "u3", order: 3, level: "A1", emoji: "👨‍👩‍👧", color: "from-sky-400 to-blue-500",
    title: "Family & Numbers", titleRu: "Семья и числа",
    lessons: [
      lesson("u3l1", "My family", "Моя семья",
        [v("mother", "мама", "👩"), v("father", "папа", "👨"), v("sister", "сестра", "👧"), v("brother", "брат", "👦")],
        [
          lc("brother", "Кто это?", [o("сестра", "👧"), o("брат", "👦"), o("папа", "👨")], 1),
          lc("mother", "Кто это?", [o("мама", "👩"), o("сестра", "👧"), o("брат", "👦")], 0),
          rd("This is my family", [
            "This is my family.", "My mother is a doctor.", "My father is a teacher.",
            "I have one sister. Her name is Kate.", "She is eight years old.",
          ], [
            rq("What is the mother's job?", ["teacher", "doctor", "driver"], 1, "Кем работает мама?"),
            rq("How old is Kate?", ["six", "seven", "eight"], 2, "Сколько лет Кейт?"),
          ]),
          wr("Напиши «Это мой брат»", "This is my brother", ["sister", "are"], ["This's my brother"]),
          sp("This is my mother.", "Это моя мама."),
          lb("My sister is ten", ["brother", "has"]),
        ]),
      lesson("u3l2", "Numbers 1–10", "Числа 1–10",
        [v("one", "один", "1️⃣"), v("three", "три", "3️⃣"), v("five", "пять", "5️⃣"), v("ten", "десять", "🔟")],
        [
          lc("five", "Какое число?", [o("3", "3️⃣"), o("5", "5️⃣"), o("10", "🔟")], 1),
          lc("seven", "Какое число?", [o("7", "7️⃣"), o("2", "2️⃣"), o("9", "9️⃣")], 0),
          lc("ten", "Какое число?", [o("1", "1️⃣"), o("6", "6️⃣"), o("10", "🔟")], 2),
          wr("Напиши «Мне девять лет»", "I am nine years old", ["ten", "is"], ["I'm nine years old", "I am nine", "I'm nine"]),
          sp("I am nine years old.", "Мне девять лет."),
          lb("I have two brothers", ["three", "sister"]),
        ]),
      lesson("u3l3", "Husband and wife", "Муж и жена",
        [v("wife", "жена", "👰"), v("husband", "муж", "🤵"), v("son", "сын", "👦"), v("daughter", "дочь", "👧"), v("grandmother", "бабушка", "👵"), v("grandfather", "дедушка", "👴")],
        [
          lc("wife", "Кто это?", [o("муж", "🤵"), o("жена", "👰"), o("дочь", "👧")], 1),
          lc("grandfather", "Кто это?", [o("дедушка", "👴"), o("бабушка", "👵"), o("сын", "👦")], 0),
          rd("Our family", [
            "My name is Anna.", "My husband's name is Mark.", "We have a son and a daughter.",
            "Our son is six and our daughter is four.", "My grandmother lives with us.",
          ], [
            rq("Who is Mark?", ["Anna's brother", "Anna's husband", "Anna's son"], 1, "Кто такой Марк?"),
            rq("How many children do they have?", ["one", "two", "three"], 1, "Сколько у них детей?"),
          ]),
          wr("Напиши «Это моя жена»", "This is my wife", ["husband", "his"], ["This's my wife"]),
          sp("This is my husband.", "Это мой муж."),
          lb("We have a son and a daughter", ["sister", "has"]),
        ]),
      lesson("u3l4", "Relatives", "Родственники",
        [
          v("aunt", "тётя", "👩‍🦰"), v("uncle", "дядя", "🧔"), v("cousin", "двоюродный брат / сестра", "🧑"),
          v("nephew", "племянник", "👦"), v("niece", "племянница", "👧"),
          v("mother-in-law", "свекровь / тёща (мама мужа или жены)", "👵"),
          v("father-in-law", "свёкор / тесть (папа мужа или жены)", "👴"),
        ],
        [
          lc("uncle", "Кто это?", [o("тётя", "👩‍🦰"), o("дядя", "🧔"), o("племянница", "👧")], 1),
          lc("nephew", "Что значит это слово?", [o("племянник", "👦"), o("двоюродный брат", "🧑"), o("дядя", "🧔")], 0),
          lc("father-in-law", "Кто такой father-in-law?", [o("отчим"), o("свёкор или тесть"), o("дедушка")], 1),
          rd("Family words", [
            "A: Who is that woman?", "B: That's my mother-in-law, my husband's mother.",
            "A: And the boy?", "B: He's my nephew. He is my sister's son.",
            "A: Is the girl your niece?", "B: No, she's my cousin. She is my aunt's daughter.",
          ], [
            rq("Who is the mother-in-law?", ["the husband's mother", "the sister's daughter", "the aunt"], 0, "Кто такая mother-in-law?"),
            rq("Who is the nephew?", ["the aunt's son", "the sister's son", "the husband's brother"], 1, "Кто такой nephew?"),
          ]),
          wr("Напиши «Моя тёща — врач»", "My mother-in-law is a doctor", ["father-in-law", "are"], [],
            "И свекровь, и тёща по-английски — mother-in-law"),
          sp("He is my nephew.", "Он мой племянник."),
          lb("She is my aunt's daughter", ["son", "uncle"]),
        ]),
    ],
  },
  {
    id: "u8", order: 4, level: "A1", emoji: "😊", color: "from-indigo-400 to-sky-500",
    title: "Feelings", titleRu: "Эмоции и чувства",
    lessons: [
      lesson("u8l1", "How do you feel?", "Как ты себя чувствуешь?",
        [v("happy", "счастливый, радостный", "😊"), v("sad", "грустный", "😢"), v("angry", "сердитый", "😠"), v("tired", "уставший", "😴"), v("scared", "испуганный", "😨")],
        [
          lc("happy", "Какое это чувство?", [o("грустный", "😢"), o("счастливый", "😊"), o("сердитый", "😠")], 1),
          lc("I am tired", "Что чувствует человек?", [o("уставший", "😴"), o("испуганный", "😨"), o("счастливый", "😊")], 0),
          lc("scared", "Какое это чувство?", [o("сердитый", "😠"), o("грустный", "😢"), o("испуганный", "😨")], 2),
          rd("After school", [
            "A: Hi, Tom! How are you?", "B: I'm tired.", "A: Why are you tired?",
            "B: I played football all day!", "A: Are you happy?", "B: Yes, very happy!",
          ], [
            rq("How does Tom feel?", ["sad", "tired", "scared"], 1, "Как себя чувствует Том?"),
            rq("What did Tom do?", ["played football", "watched TV", "read a book"], 0, "Что делал Том?"),
          ]),
          wr("Напиши «Я счастлив»", "I am happy", ["sad", "is"], ["I'm happy"]),
          sp("I am happy today.", "Сегодня я счастлив."),
          lb("How are you today", ["is", "happy"]),
        ]),
      lesson("u8l2", "Because…", "Потому что…",
        [v("surprised", "удивлённый", "😮"), v("bored", "скучающий (мне скучно)", "🥱"), v("excited", "в восторге, в предвкушении", "🤩"), v("worried", "обеспокоенный", "😟")],
        [
          lc("I'm bored", "Что чувствует человек?", [o("в восторге", "🤩"), o("ему скучно", "🥱"), o("удивлён", "😮")], 1),
          lc("She is worried", "Что она чувствует?", [o("беспокоится", "😟"), o("радуется", "😊"), o("сердится", "😠")], 0),
          rd("A birthday", [
            "It was my birthday yesterday.", "In the morning I was sad because my friends didn't call me.",
            "In the evening I came home and opened the door.", "All my friends were there! I was very surprised.",
            "Now I'm excited because we are going to the cinema.",
          ], [
            rq("Why was the writer sad in the morning?", ["it was raining", "the friends didn't call", "there was no cake"], 1, "Почему автору было грустно утром?"),
            rq("How does the writer feel now?", ["excited", "bored", "worried"], 0, "Что автор чувствует сейчас?"),
          ]),
          wr("Переведи: «Мне грустно, потому что идёт дождь»", "I am sad because it is raining", ["happy", "rain"],
            ["I'm sad because it's raining", "I am sad because it's raining", "I'm sad because it is raining"]),
          sp("I'm excited because it's Friday!", "Я в восторге, потому что пятница!"),
          lb("She is worried about the test", ["happy", "for"]),
        ]),
    ],
  },
  {
    id: "u4", order: 5, level: "A1", emoji: "🍎", color: "from-rose-400 to-red-500",
    title: "Food & Orders", titleRu: "Еда и заказы",
    lessons: [
      lesson("u4l1", "I like apples", "Я люблю яблоки",
        [v("apple", "яблоко", "🍎"), v("bread", "хлеб", "🍞"), v("milk", "молоко", "🥛"), v("water", "вода", "💧")],
        [
          lc("milk", "Что это?", [o("хлеб", "🍞"), o("молоко", "🥛"), o("вода", "💧")], 1),
          lc("bread", "Что это?", [o("хлеб", "🍞"), o("яблоко", "🍎"), o("молоко", "🥛")], 0),
          rd("Breakfast", ["I like apples.", "I don't like milk.", "For breakfast I eat bread and cheese.", "I drink water or juice."], [
            rq("What doesn't the person like?", ["apples", "milk", "bread"], 1, "Что человек не любит?"),
            rq("What do they drink?", ["tea", "coffee", "water or juice"], 2, "Что пьёт?"),
          ]),
          wr("Напиши «Я не люблю молоко»", "I don't like milk", ["likes", "water"], ["I do not like milk"]),
          sp("I like apples and bread.", "Я люблю яблоки и хлеб."),
          lb("I drink water every day", ["milk", "eat"]),
        ]),
      lesson("u4l2", "At the café", "В кафе",
        [v("coffee", "кофе", "☕"), v("tea", "чай", "🍵"), v("sandwich", "бутерброд", "🥪"), v("menu", "меню", "📋")],
        [
          lc("Can I have a tea, please?", "Что просит человек?", [o("кофе", "☕"), o("чай", "🍵"), o("сок", "🧃")], 1),
          rd("At the café", [
            "A: Hello! Can I help you?", "B: Yes. Can I have a sandwich, please?", "A: Anything to drink?",
            "B: A coffee, please.", "A: That's five pounds.", "B: Here you are. Thank you!",
          ], [
            rq("What does B want to eat?", ["a cake", "a sandwich", "soup"], 1, "Что B хочет поесть?"),
            rq("How much is it?", ["five pounds", "ten pounds", "two pounds"], 0, "Сколько стоит?"),
          ]),
          wr("Попроси: «Можно мне кофе, пожалуйста?»", "Can I have a coffee, please?", ["tea", "is"], ["Can I have a coffee please", "Can I have coffee, please?", "Could I have a coffee, please?"]),
          sp("Can I have a sandwich, please?", "Можно мне бутерброд, пожалуйста?"),
          lb("Anything to drink", ["eat", "menu"]),
        ]),
    ],
  },
  {
    id: "u5", order: 6, level: "A2", emoji: "⏰", color: "from-violet-400 to-purple-500",
    title: "My Day", titleRu: "Мой день",
    lessons: [
      lesson("u5l1", "Daily routine", "Распорядок дня",
        [v("wake up", "просыпаться", "⏰"), v("breakfast", "завтрак", "🍳"), v("usually", "обычно", "🔁"), v("homework", "домашнее задание", "📚")],
        [
          lc("I usually wake up at seven", "Во сколько человек просыпается?", [o("в 6", "🕕"), o("в 7", "🕖"), o("в 8", "🕗")], 1),
          rd("Sam's day", [
            "Sam usually wakes up at seven o'clock.", "He has breakfast with his family and goes to school by bus.",
            "After school he plays football with his friends.", "In the evening he does his homework and reads a book.",
          ], [
            rq("How does Sam go to school?", ["on foot", "by bus", "by car"], 1, "Как Сэм добирается до школы?"),
            rq("What does he do after school?", ["plays football", "watches TV", "sleeps"], 0, "Что он делает после школы?"),
          ]),
          wr("Переведи: «Она ходит в школу каждый день»", "She goes to school every day", ["go", "week"], ["She goes to school everyday"], "Помни про -s/-es в 3-м лице"),
          sp("I usually have breakfast at eight.", "Обычно я завтракаю в восемь."),
          lb("He does his homework in the evening", ["do", "morning"]),
        ]),
      lesson("u5l2", "How often?", "Как часто?",
        [v("always", "всегда", "♾️"), v("sometimes", "иногда", "🌗"), v("never", "никогда", "🚫"), v("weekend", "выходные", "🏖️")],
        [
          lc("I never drink coffee", "Как часто человек пьёт кофе?", [o("всегда", "♾️"), o("иногда", "🌗"), o("никогда", "🚫")], 2),
          rd("Weekends", [
            "On weekends I always sleep late.", "Sometimes I visit my grandparents.",
            "My brother never cleans his room, so my mum is often angry.", "We usually watch a film together on Sunday evening.",
          ], [
            rq("Who never cleans the room?", ["the writer", "the brother", "mum"], 1, "Кто никогда не убирает комнату?"),
            rq("When do they watch a film?", ["Saturday morning", "Sunday evening", "every day"], 1, "Когда смотрят фильм?"),
          ]),
          wr("Переведи: «Я иногда играю в теннис»", "I sometimes play tennis", ["plays", "never"], ["Sometimes I play tennis"]),
          sp("We always watch films on Sunday.", "Мы всегда смотрим фильмы в воскресенье."),
          lb("My brother never cleans his room", ["always", "clean"]),
        ]),
    ],
  },
  {
    id: "u6", order: 7, level: "A2", emoji: "✈️", color: "from-teal-400 to-cyan-500",
    title: "Travel & Past", titleRu: "Путешествия и прошлое",
    lessons: [
      lesson("u6l1", "Last summer", "Прошлым летом",
        [v("went", "ходил / ездил", "🚶"), v("saw", "видел", "👀"), v("beach", "пляж", "🏖️"), v("holiday", "отпуск, каникулы", "🧳")],
        [
          lc("Last summer we went to the sea", "Куда ездили летом?", [o("в горы", "🏔️"), o("на море", "🌊"), o("в город", "🏙️")], 1),
          rd("A holiday in Spain", [
            "Last summer I went to Spain with my parents.", "We stayed in a small hotel near the beach.",
            "Every day we swam in the sea and ate ice cream.", "One day we saw dolphins! It was amazing.",
          ], [
            rq("Where did they stay?", ["in a tent", "in a small hotel", "with friends"], 1, "Где они жили?"),
            rq("What did they see?", ["dolphins", "sharks", "whales"], 0, "Кого они видели?"),
          ]),
          wr("Переведи: «Вчера я видел друга»", "Yesterday I saw my friend", ["see", "tomorrow"], ["I saw my friend yesterday", "Yesterday I saw a friend", "I saw a friend yesterday"], "Прошедшее время от see — saw"),
          sp("Last summer I went to the beach.", "Прошлым летом я ездил на пляж."),
          lb("We stayed in a small hotel", ["stay", "big"]),
        ]),
      lesson("u6l2", "At the station", "На вокзале",
        [v("ticket", "билет", "🎫"), v("train", "поезд", "🚆"), v("platform", "платформа", "🛤️"), v("return", "туда и обратно", "🔄")],
        [
          lc("A return ticket to London, please", "Какой билет нужен?", [o("в одну сторону", "➡️"), o("туда и обратно", "🔄"), o("на автобус", "🚌")], 1),
          rd("Buying a ticket", [
            "A: Good morning. A return ticket to Oxford, please.", "B: That's twenty-four pounds.",
            "A: What time is the next train?", "B: At ten fifteen, from platform three.",
          ], [
            rq("Where is the person going?", ["London", "Oxford", "Cambridge"], 1, "Куда едет человек?"),
            rq("Which platform?", ["one", "two", "three"], 2, "С какой платформы?"),
          ]),
          wr("Спроси: «Во сколько следующий поезд?»", "What time is the next train?", ["when", "bus"], ["When is the next train?", "What time's the next train?"]),
          sp("What time is the next train?", "Во сколько следующий поезд?"),
          lb("The train leaves from platform three", ["two", "arrive"]),
        ]),
    ],
  },
  {
    id: "u7", order: 8, level: "B1", emoji: "💬", color: "from-fuchsia-400 to-pink-500",
    title: "Plans & Opinions", titleRu: "Планы и мнения",
    lessons: [
      lesson("u7l1", "Future plans", "Планы на будущее",
        [v("going to", "собираться", "🎯"), v("career", "карьера", "💼"), v("abroad", "за границей", "🌍"), v("improve", "улучшать", "📈")],
        [
          lc("I'm going to study abroad next year", "Что планирует человек?", [o("сменить работу", "💼"), o("учиться за границей", "🌍"), o("купить машину", "🚗")], 1),
          rd("After school", [
            "When I finish school, I'm going to take a gap year.", "I'd like to travel around Asia and work as a volunteer.",
            "My parents think it's a waste of time, but I believe it will help me grow up.",
            "After that, I'm planning to study engineering at university.",
          ], [
            rq("What do the parents think?", ["It's a great idea", "It's a waste of time", "It's too expensive"], 1, "Что думают родители?"),
            rq("What will the writer study?", ["medicine", "art", "engineering"], 2, "Что будет изучать автор?"),
          ]),
          wr("Переведи: «Я собираюсь улучшить свой английский»", "I am going to improve my English", [], ["I'm going to improve my English", "I'm gonna improve my English"]),
          sp("I'd like to work abroad one day.", "Я бы хотел однажды поработать за границей."),
          lb("I'm planning to study engineering", ["plan", "medicine"]),
        ]),
      lesson("u7l2", "In my opinion", "По моему мнению",
        [v("opinion", "мнение", "💭"), v("agree", "соглашаться", "🤝"), v("because", "потому что", "➡️"), v("however", "однако", "↔️")],
        [
          lc("I don't agree, because it's too expensive", "Почему человек не согласен?", [o("слишком далеко", "📍"), o("слишком дорого", "💸"), o("слишком скучно", "😴")], 1),
          rd("Phones at school", [
            "Some people think phones should be banned at school.", "In my opinion, phones can be useful for learning because we can look things up quickly.",
            "However, I agree that students shouldn't use them during lessons.", "A good rule would be to allow phones only in breaks.",
          ], [
            rq("What does the writer suggest?", ["ban phones completely", "allow phones only in breaks", "use phones in every lesson"], 1, "Что предлагает автор?"),
            rq("Why can phones be useful?", ["for games", "to look things up quickly", "to call parents"], 1, "Почему телефоны полезны?"),
          ]),
          wr("Переведи: «По-моему, это хорошая идея, потому что она экономит время»", "In my opinion, it is a good idea because it saves time", [], ["In my opinion it's a good idea because it saves time", "I think it is a good idea because it saves time", "I think it's a good idea because it saves time"]),
          sp("In my opinion, reading is more interesting than watching TV.", "По-моему, читать интереснее, чем смотреть телевизор."),
          lb("However I agree with you", ["but", "disagree"]),
        ]),
    ],
  },
];

export const ALL_LESSONS: { unit: Unit; lesson: Lesson; index: number }[] = COURSE.flatMap((unit) =>
  unit.lessons.map((lesson, index) => ({ unit, lesson, index })),
);

export function findLesson(id: string) {
  return ALL_LESSONS.find((x) => x.lesson.id === id);
}
