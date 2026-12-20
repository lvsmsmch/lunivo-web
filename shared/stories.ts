export type Lang = "en" | "ru" | "de";
export const line = (en: string, de: string, ru: string) => ({ en, de, ru });
export const cast = [
  {
    id: "nyla",
    name: "Nyla",
    genre: line("Mystery", "Rätsel", "Тайна"),
    role: line(
      "Keeper of a bookshop that moves at dusk",
      "Ihr Buchladen wandert in der Dämmerung",
      "Её книжный магазин переезжает в сумерках",
    ),
    stats: [750, 90, 100, 95],
    opening: line(
      "Welcome back. Funny, you haven’t been here yet. Your name is in the ledger twice. Shall we open it or follow the stairs?",
      "Willkommen zurück. Seltsam, du warst noch nie hier. Dein Name steht zweimal im Buch. Aufschlagen oder die Treppe nehmen?",
      "С возвращением! Странно, ты здесь впервые, а твоё имя дважды в книге. Откроем её или пойдём по лестнице?",
    ),
    choices: [
      line("Open the ledger", "Buch öffnen", "Открыть книгу"),
      line("Take the stairs", "Treppe nehmen", "Подняться по лестнице"),
    ],
    branches: [
      line(
        "The ink is still wet. Look at the date next to your name. Tomorrow, at closing time. Someone has reserved the last page for you.",
        "Die Tinte ist noch nass. Neben deinem Namen steht das Datum von morgen, kurz vor Ladenschluss. Jemand hält die letzte Seite für dich frei.",
        "Чернила ещё влажные. У твоего имени завтрашняя дата, перед самым закрытием. Кто-то оставил тебе последнюю страницу.",
      ),
      line(
        "Careful on the third step. It creaks in Morse code. Tonight it keeps spelling out the title of a book I burned ten years ago.",
        "Vorsicht auf der dritten Stufe. Sie knarrt im Morsecode. Heute buchstabiert sie den Titel eines Buchs, das ich vor zehn Jahren verbrannt habe.",
        "Третья ступенька скрипит азбукой Морзе. Сегодня она повторяет название книги, которую я сожгла десять лет назад.",
      ),
    ],
    end: line(
      "A brass key has slipped out of the binding. I know that lock. It belongs to the front door of our old shop, three cities away.",
      "Ein Messingschlüssel fällt aus dem Einband. Ich kenne das Schloss. Es gehört zu unserem alten Laden, drei Städte weiter.",
      "Из переплёта выпал латунный ключ. Узнаю его! Он от старой лавки в трёх городах отсюда.",
    ),
  },
  {
    id: "dante",
    name: "Dante",
    genre: line("Adventure", "Abenteuer", "Приключение"),
    role: line(
      "A rider with one last delivery",
      "Ein Kurier mit einer letzten Lieferung",
      "Курьер с последней посылкой",
    ),
    stats: [3200, 330, 75, 82],
    opening: line(
      "Here, take my spare helmet. We’ve got one parcel and ten minutes of daylight. Coast road or tunnel?",
      "Hier, mein zweiter Helm. Ein Paket und zehn Minuten Tageslicht. Küstenstraße oder Tunnel?",
      "Держи запасной шлем. Одна посылка и десять минут до заката. Побережье или тоннель?",
    ),
    choices: [
      line("Coast road", "Küstenstraße", "Побережье"),
      line("Tunnel", "Tunnel", "Тоннель"),
    ],
    branches: [
      line(
        "Salt on the visor already. See those flashes from the lighthouse? Three short, one long. The parcel is blinking in time.",
        "Schon Salz auf dem Visier. Siehst du den Leuchtturm? Dreimal kurz, einmal lang. Das Paket blinkt im Takt.",
        "На визоре уже соль. Видишь, как мигает маяк? Три коротких, один длинный. Посылка мигает в такт.",
      ),
      line(
        "The engine goes quiet halfway through. We’re still moving. Look at the walls. Those are stars, not lights.",
        "Auf halber Strecke verstummt der Motor. Wir fahren weiter. Schau an die Wand. Das sind Sterne, keine Lampen.",
        "На полпути мотор затих, а мы едем дальше. На стенах звёзды. Настоящие, представляешь?",
      ),
    ],
    end: line(
      "We made it with a minute to spare. The address is right, but the name on the mailbox is mine. You open it.",
      "Eine Minute übrig. Die Adresse stimmt, aber auf dem Briefkasten steht mein Name. Mach du ihn auf.",
      "Успели за минуту до заката. Адрес верный, но на почтовом ящике моё имя. Открывай ты.",
    ),
  },
  {
    id: "selene",
    name: "Selene",
    genre: line("Music", "Musik", "Музыка"),
    role: line(
      "A jazz singer who hears tomorrow",
      "Sie hört schon heute den Jazz von morgen",
      "Джазовая певица, которая слышит будущее",
    ),
    stats: [9100, 1030, 48, 55],
    opening: line(
      "The band left an hour ago, but the piano is playing our encore. Should I sing along or lift the lid?",
      "Die Band ist seit einer Stunde weg, doch das Klavier spielt unsere Zugabe. Mitsingen oder den Deckel öffnen?",
      "Музыканты ушли час назад, а рояль играет на бис. Спеть или поднять крышку?",
    ),
    choices: [
      line("Sing along", "Mitsingen", "Спеть"),
      line("Lift the lid", "Deckel öffnen", "Поднять крышку"),
    ],
    branches: [
      line(
        "I start on a low note and a hundred voices answer. Every seat in the club is empty. Can you pick out your voice?",
        "Ich beginne tief. Hundert Stimmen antworten, obwohl der Saal leer ist. Hörst du deine eigene heraus?",
        "Я беру низкую ноту. Сотня голосов отвечает из пустого зала. Узнаёшь свой?",
      ),
      line(
        "A little reel of tape turns between the strings. It says Friday, live at midnight. Today is Thursday.",
        "Zwischen den Saiten läuft ein Tonband. Freitag, live um Mitternacht. Heute ist Donnerstag.",
        "Между струнами крутится плёнка. На ней написано «Пятница, живой концерт в полночь». Сегодня четверг.",
      ),
    ],
    end: line(
      "The last chord fades. There’s a new name on tomorrow’s bill, right below mine. How do you feel about a duet?",
      "Der letzte Akkord verklingt. Morgen steht noch ein Name unter meinem. Lust auf ein Duett?",
      "Последний аккорд затихает. На завтрашней афише под моим именем появилось ещё одно. Как насчёт дуэта?",
    ),
  },
  {
    id: "jin",
    name: "Jin",
    genre: line("Fantasy", "Fantasy", "Фэнтези"),
    role: line(
      "An alchemist trading in memories",
      "Ein Alchemist, der mit Erinnerungen handelt",
      "Алхимик, торгующий воспоминаниями",
    ),
    stats: [600, 72, 48, 43],
    opening: line(
      "One vial holds a forgotten summer. The other holds a promise. Which do you want to examine?",
      "Ein Fläschchen enthält einen vergessenen Sommer, das andere ein Versprechen. Was untersuchen wir?",
      "В одном флаконе забытое лето. В другом обещание. Что исследуем?",
    ),
    choices: [
      line("Summer", "Sommer", "Лето"),
      line("Promise", "Versprechen", "Обещание"),
    ],
    branches: [
      line(
        "Warm rain beads on the glass. I can smell peaches and hear a train. Tell me, have you been to this station before?",
        "Warmer Regen perlt am Glas. Ich rieche Pfirsiche und höre einen Zug. Kennst du diesen Bahnhof?",
        "На стекле тёплый дождь. Пахнет персиками, слышен поезд. Тебе знаком этот вокзал?",
      ),
      line(
        "The cork won’t move. A promise can only be opened by the person who made it. Try your hand.",
        "Der Korken sitzt fest. Nur wer das Versprechen gab, kann es öffnen. Versuch es.",
        "Пробка не поддаётся. Открыть может лишь тот, кто дал обещание. Попробуешь?",
      ),
    ],
    end: line(
      "The labels have switched places. I think these memories belong together. Shall we return them to their owner?",
      "Die Etiketten haben die Plätze getauscht. Diese Erinnerungen gehören zusammen. Bringen wir sie zurück?",
      "Этикетки поменялись местами. Похоже, воспоминания связаны. Вернём их хозяину?",
    ),
  },
  {
    id: "zoe",
    name: "Zoe",
    genre: line("Street art", "Streetart", "Стрит-арт"),
    role: line(
      "Her murals open secret shortcuts",
      "Ihre Wandbilder öffnen geheime Wege",
      "Её рисунки открывают тайные проходы",
    ),
    stats: [340, 23, 39, 26],
    opening: line(
      "I drew two exits on this wall. One leads to a rooftop, one to a beach. Pick fast, the paint is drying.",
      "Ich habe zwei Ausgänge gemalt. Einer führt aufs Dach, einer zum Strand. Schnell, die Farbe trocknet!",
      "Я нарисовала два выхода. Один на крышу, второй на пляж. Скорее, краска сохнет!",
    ),
    choices: [
      line("Rooftop", "Dach", "Крыша"),
      line("Beach", "Strand", "Пляж"),
    ],
    branches: [
      line(
        "Look down. From up here, the alleys spell my signature. Who finished the painting while we were climbing?",
        "Schau runter. Die Gassen bilden meine Signatur. Wer hat das Bild fertig gemalt, während wir geklettert sind?",
        "Смотри вниз. Переулки складываются в мою подпись. Кто закончил рисунок, пока мы поднимались?",
      ),
      line(
        "Sand in my sneakers, excellent. The waves are washing the color off the sky. Quick, pass the blue!",
        "Sand in den Schuhen, prima. Die Wellen waschen die Farbe vom Himmel. Gib mir schnell das Blau!",
        "В кедах песок, отлично. Волны смывают краску с неба. Быстрее, передай синюю!",
      ),
    ],
    end: line(
      "One blank wall left, one can of paint. Your turn to make a door. Where are we going?",
      "Eine leere Wand, eine Dose Farbe. Jetzt malst du eine Tür. Wohin geht’s?",
      "Осталась одна чистая стена и баллончик краски. Твоя очередь рисовать дверь. Куда идём?",
    ),
  },
  {
    id: "max",
    name: "Max",
    genre: line("Sci-fi", "Sci-Fi", "Фантастика"),
    role: line(
      "A mechanic building a clock for Mars",
      "Ein Mechaniker baut eine Uhr für den Mars",
      "Механик, собирающий часы для Марса",
    ),
    stats: [150, 27, 17, 14],
    opening: line(
      "The prototype gains a day every hour. Do we cut the power or let it run?",
      "Der Prototyp geht pro Stunde einen Tag vor. Strom abschalten oder laufen lassen?",
      "Прототип за час убегает на сутки вперёд. Отключаем питание или ждём?",
    ),
    choices: [
      line("Cut the power", "Abschalten", "Отключить"),
      line("Let it run", "Weiterlaufen", "Ждать"),
    ],
    branches: [
      line(
        "It keeps ticking. Even the battery on the bench is pulsing. I think we built a receiver.",
        "Sie tickt weiter. Selbst die Batterie auf der Werkbank pulsiert. Wir haben wohl einen Empfänger gebaut.",
        "Тиканье продолжается. Даже батарейка на столе пульсирует. Кажется, мы собрали приёмник.",
      ),
      line(
        "The hands just stopped on the day we land on Mars. There’s a second shadow on the dial. Hold this lens.",
        "Die Zeiger stehen am Tag der Marslandung. Ein zweiter Schatten fällt aufs Zifferblatt. Halt mal die Linse.",
        "Стрелки остановились в день посадки на Марс. На циферблате вторая тень. Подержи линзу.",
      ),
    ],
    end: line(
      "Those clicks are coordinates. Pack a screwdriver. Looks like we have a repair appointment on another planet.",
      "Das Klicken sind Koordinaten. Pack einen Schraubenzieher ein. Wir haben einen Reparaturtermin auf einem anderen Planeten.",
      "Щелчки передают координаты. Бери отвёртку. Нас ждут на ремонт на другой планете.",
    ),
  },
];
export type Story = (typeof cast)[number];
export function rank(popular: boolean, items = cast) {
  const max = (i: number) => Math.max(1, ...items.map((c) => c.stats[i]!));
  const score = (c: Story) => {
    const share = (i: number) => Math.log1p(c.stats[i]!) / Math.log1p(max(i));
    const lifetime = 0.6 * share(0) + 0.4 * share(1);
    const trend = (0.6 * c.stats[2]!) / max(2) + (0.4 * c.stats[3]!) / max(3);
    return popular
      ? 0.85 * lifetime + 0.15 * trend
      : 0.35 * lifetime + 0.65 * trend;
  };
  return [...items].sort((a, b) => score(b) - score(a));
}
