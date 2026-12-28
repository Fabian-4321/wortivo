// Common everyday words for the opening rounds, followed by familiar words for the next stage.
export const answerTiers = {
  de: {
    starter: `
    AMPEL ANGEL ANKER APFEL BESEN BIENE BIRNE BLUME BOHNE BRIEF EIMER ENGEL
    FEDER GABEL GURKE HONIG INSEL JACKE KABEL KANNE KARTE KATER KISTE
    KLEID LAMPE LASER LICHT MAGEN MASKE MAUER MONAT MUSIK NACHT NADEL NEBEL
    PALME PERLE RADIO REGEN SAHNE SALAT SEIFE SONNE STEIN STIFT STUHL
    TAFEL TANNE TASSE TIGER TISCH TONNE TORTE TULPE VOGEL WAGEN WANNE WIESE
    WOCHE WOLKE WOLLE
  `.trim().split(/\s+/),
    standard: `
    KATZE PIZZA ZEBRA ADLER BLATT BUSCH FAHNE FALLE FAUST FEIGE FEUER FISCH FLUSS FUCHS
    GEIGE GEIST HAKEN HARFE IMKER JACHT KAKAO KERZE KETTE KOMET KREIS KRONE
    BÄRIN DÜRRE FÜRST GLÜCK HÖHLE HÖREN HÜGEL JÄGER KÜCHE KÜSTE SÄBEL SÄULE SPÜLE WÄRME ZÜGEL
    KÄFER KÄFIG KÖNIG LIPPE LUNGE MILCH MÜCKE MÜHLE MÜNZE OLIVE OTTER PFERD
    PFOTE PIANO PUPPE RASEN RAUPE REGAL SCHAF SCHUH SOCKE STADT STERN STURM
    SUPPE TAUBE TEDDY WELLE WESTE WURST WÜSTE ZIEGE ZUNGE
  `.trim().split(/\s+/),
  },
  ru: {
    starter: `
    АКУЛА АРЕНА БАЛЕТ БАНАН БАНКА БЕЛКА БЕРЕГ БИЛЕТ БУКЕТ ВАГОН ВАННА ВЕДРО
    ВИДЕО ВИЛКА ВОЛНА ГОРОД ГРУША ДВЕРЬ ДИВАН ДОМИК ЖИРАФ ЗАМОК ЗЕБРА ЗЕМЛЯ
    КАРТА КНИГА КОШКА КУКЛА ЛАМПА ЛАПША ЛЕНТА ЛИМОН ЛОДКА ЛОЖКА МАСКА МАСЛО
    МЕСЯЦ МЕТРО МИСКА МУЗЕЙ ОКЕАН ПАКЕТ ПАЛЕЦ ПАНДА ПАРТА ПАСТА ПИРОГ ПОВАР
    ПОЕЗД ПОЛКА ПТИЦА РАДИО РАМКА РЕЧКА РОБОТ РУЧКА САЛАТ САХАР СВЕЧА СЕМЬЯ
    СТЕНА СУМКА ТОЧКА ТРАВА ТРУБА ФИЛЬМ ЧАШКА ШКОЛА ЭКРАН ЯГОДА
  `.trim().split(/\s+/),
    standard: `
    ГАЙКА ДРЕЛЬ ЖАКЕТ ИГРОК КАТЕР КИСТЬ КОЗЕЛ КОСТЬ КРЫЛО МОРОЗ ОМЛЕТ АЛМАЗ АНГЕЛ АРБУЗ БАГАЖ БАРАН БАШНЯ БОКАЛ ВАФЛЯ ВИШНЯ ВЫДРА ДОЖДЬ ЖИЛЕТ
    ЗЕЛЬЕ ИНДЮК КАБАН КАПЛЯ КАСКА КЕПКА КЛОУН КОАЛА КОБРА КОМАР КРЫСА КУБОК
    КУЛАК МАНГО МЕТЛА МОЛОТ МЫШКА ОГОНЬ ОЛЕНЬ ПЕТУХ ПИАНО ПИЛОТ ПИРАТ ПИЦЦА
    ПЧЕЛА РОЯЛЬ РЫБАК САПОГ ТАКСИ ТОПОР ТЫКВА ФАКЕЛ ХОМЯК ЩЕНОК ЩЕТКА ЯКОРЬ
  `.trim().split(/\s+/),
  },
  en: {
    starter: `
    APPLE BEACH BREAD CAMEL CANDY CHAIR CLOUD CROWN EARTH FRAME GLASS GLOVE
    GOOSE GRAPE GRASS HEART HONEY HORSE HOTEL HOUSE JUICE KNIFE LEMON LIGHT
    MAPLE MONEY MONTH MOUSE MUSIC NIGHT OCEAN OLIVE ONION PAINT PAPER PEACH
    PHONE PIANO PIZZA PLANE PLANT PLATE RADIO RIVER SALAD SCALE SHEEP SHELF
    SHIRT SNAIL SNAKE SUGAR TABLE TIGER TOAST TOOTH TOWEL TOWER TRAIN TRUCK
    WATER WHALE WHEAT WORLD ZEBRA
  `.trim().split(/\s+/),
    standard: `
    ALARM ARROW BACON BANJO BEARD BISON BRAIN BRICK BRIDE BROOM BRUSH BUNNY
    CABLE CANOE CHESS CHICK CHILD CLOCK CLOWN COMET CORAL COUCH CRANE CREAM
    DEVIL DRESS EAGLE FLAME FLUTE GHOST GIANT GLOBE KOALA LUNCH MANGO MELON
    MOOSE OTTER PUPPY QUEEN ROBOT SHARK SKULL SPOON SQUID STONE SUSHI SWORD
    TEDDY TULIP WAGON WHEEL YACHT
  `.trim().split(/\s+/),
  },
};
