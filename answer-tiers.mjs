// Common everyday words for the opening rounds, followed by familiar words for the next stage.
export const answerTiers = {
  de: {
    starter: `
    ABEND AMPEL ANGEL ANKER APFEL BESEN BIENE BIRNE BLUME BOHNE BRIEF EIMER ENGEL ERNTE
    FARBE FEDER FRAGE GABEL GURKE HAFEN HONIG INSEL JACKE KABEL KANNE KARTE KATER KISTE
    KLEID KOHLE LAMPE LASER LEBEN LEDER LEISE LICHT LIEBE LINIE MAGEN MALEN MASKE MAUER
    METER MITTE MONAT MUSIK NACHT NADEL NEBEL ONKEL PALME PAUSE PERLE RADIO REGEN REISE
    RIESE RUNDE SAHNE SALAT SEIFE SEITE SONNE SPIEL STEIN STIFT STUHL TAFEL TANNE TASSE
    TIGER TISCH TONNE TORTE TULPE VATER VOGEL WAGEN WANNE WIESE WOCHE WOLKE WOLLE
  `.trim().split(/\s+/),
    standard: `
    ADLER ALBUM BASIS BEUTE BIRKE BLATT BLICK BLIND BRUCH BUSCH CREME DATUM DEICH DICHT
    DRAHT DURST EBENE EISEN ELEND ELITE FADEN FAHNE FALKE FALLE FAUST FEIGE FELGE FERNE
    FEUER FISCH FLACH FLUSS FOLGE FORST FRECH FROST GEIGE GEIST GRUND HAGEL HAKEN HALLE
    HARFE HAUBE HECKE HEIDE HERDE IDEAL IMKER JUBEL KANTE KERZE KETTE KLANG KLEIN KLIMA
    KOMET KRAFT KRANK KRAUT KREIS KRONE KUGEL KUNST KURVE LACHS LAGER LAUBE LAUCH LAUNE
    LIPPE LUNGE MESSE MILCH MOTOR NAGEL NEFFE NELKE OLIVE OPFER ORDEN ORGEL OTTER PANNE
    PFOTE POLAR PREIS PROBE PROFI PUMPE PUNKT PUPPE RAMPE RASEN RAUCH RAUPE RECHT REGAL
    REICH REIHE RINDE RINNE ROLLE ROMAN ROUTE RUDER SACHE SAMEN SANFT SEGEL SERIE SILBE
    SOCKE SOLAR SORGE STADT STAHL STALL STAMM STAND STARK STAUB STROM STURM SUMME SUPPE
    TAUBE TEICH TEMPO THEMA TINTE TITEL TRAUM TREUE TRICK TRUHE WACHE WAFFE WANGE WATTE
    WEIDE WELLE WENDE WESTE
    GLÜCK HÖHLE HÖREN HÜGEL JÄGER KÄFER KÄFIG KÖNIG KÜCHE KÜSTE LÜCKE MÜCKE MÜHLE
    MÜNZE SÄULE SÄURE SCHÖN SPÜLE WÄRME WÜSTE ZÜGEL
  `.trim().split(/\s+/),
  },
  ru: {
    starter: `
    ЛАПША ПОЕЗД СЕВЕР СПИНА ЧАШКА
    АДРЕС АКУЛА АРЕНА БАЛЕТ БАНАН БАНКА БЕЛКА БЕРЕГ БИЛЕТ БУЛКА БУКВА БУКЕТ ВАГОН ВАННА
    ВЕДРО ВЕСНА ВЕТЕР ВЕЧЕР ВИДЕО ВИЛКА ВОЛНА ВРЕМЯ ВЫХОД ГОЛОС ГОРОД ГРУША ДВЕРЬ ДИВАН
    ДОМИК ДОСКА ЖИРАФ ЗАБОР ЗАКОН ЗАМОК ЗЕМЛЯ ЗЕБРА КАРТА КНИГА КОШКА КУКЛА КУХНЯ ЛАМПА
    ЛЕНТА ЛИМОН ЛОДКА ЛОЖКА МАСЛО МАСКА МЕСТО МЕТРО МЕЧТА МИСКА МУЗЕЙ НОМЕР ОЗЕРО ОКЕАН
    ОТВЕТ ПАКЕТ ПАЛЕЦ ПАНДА ПАРТА ПАСТА ПАУЗА ПЕСНЯ ПЕСОК ПИРОГ ПЛЕЧО ПЛИТА ПОВАР ПОЛКА
    ПОЧТА ПТИЦА РАДИО РАМКА РЕЧКА РОБОТ РУЧКА РЫНОК САЛАТ САХАР СВЕЧА СЕМЬЯ СЕТКА СЛОВО
    СОСНА СПОРТ СТЕНА СУМКА ТАНЕЦ ТЕАТР ТЕКСТ ТЕПЛО ТЕСТО ТОЧКА ТРАВА ТРУБА УЛИЦА ФЕРМА
    ФИЛЬМ ФРУКТ ХАЛАТ ХОЛОД ЦЕНТР ЦИФРА ШАПКА ШКОЛА ШУТКА ЭКРАН ЯГОДА
  `.trim().split(/\s+/),
    standard: `
    ГАМАК МОРЯК ПАЛКА ПАЧКА ПЕНАЛ ПИЦЦА
    АВАНС АВТОР АГЕНТ АЛМАЗ АНГЕЛ АРБУЗ АРХИВ АТЛАС АФИША БАГАЖ БАРАН БАШНЯ БЕТОН БИСЕР
    БЛЕСК БЛЮДО БОКАЛ БОЧКА БРОВЬ БУТОН БУФЕТ ВАФЛЯ ВЕНОК ВЕРБА ВЕСЛО ВИРУС ВИХРЬ ВИШНЯ
    ВЛАГА ГАММА ГАРАЖ ГЕРОЙ ГЛИНА ГОРОХ ГОСТЬ ГРАНЬ ГРИВА ГРИЛЬ ГРОЗА ДИЕТА ДЛИНА ДОЖДЬ
    ДОХОД ДРАМА ДРЕЛЬ ДРОБЬ ДЫМКА ЖАЖДА ЖАКЕТ ЖЕНИХ ЖЕТОН ЖИВОТ ЖИЗНЬ ЖИЛЕТ ЗАВОД ЗАГАР
    ЗАКАЗ ЗАКАТ ЗАЛИВ ЗАПАС ЗАПАХ ЗАРЯД ЗВЕРЬ ЗЕРНО ЗЕФИР ИГРОК ИДЕАЛ ИКОНА ИСКРА КАБАН
    КАКАО КАНАЛ КАНАТ КАПЛЯ КАСКА КАТЕР КАТОК КЕПКА КЕФИР КИОСК КИСТЬ КЛАСС КОАЛА КОБРА
    КОМАР КОМОД КОНЕЦ КОПИЯ КОСТЬ КОФТА КРЫЛО КРЫСА КРЫША КУБОК КУЛАК КУПОЛ КУСОК ЛАВКА
    ЛАЗЕР ЛАПКА ЛАСКА ЛИДЕР ЛИНЗА ЛОКОН ЛОТОС ЛУНКА МАГИЯ МАЙКА МАКЕТ МАЛЫШ МАНГО МАРКА
    МЕТКА МЕТЛА МИНУС МОДЕМ МОЛОТ МОРОЗ МОТОР МУСОР МЫШКА НАБОР НАСОС НАУКА НИТКА НОРКА
    НОРМА ОБМАН ОБМЕН ОБРАЗ ОБУВЬ ОГОНЬ ОЛЕНЬ ОМЛЕТ ОПЕРА ОХОТА ПАРАД ПАРИК ПАРОМ ПАРУС
    ПЕВЕЦ ПЕПЕЛ ПЕРЕЦ ПЕТУХ ПИЛОТ ПИРАТ ПЛАТА ПОЖАР ПОЛЮС ПОРОГ ПОТОК ПУНКТ ПЧЕЛА ПЯТНО
    РАДАР РАЙОН РАНЕЦ РАЦИЯ РЕБРО РЕЙКА РЕПКА РОДНЯ РОЛИК РОМАН РУБИН РУБЛЬ РУКАВ РУЛЕТ
    РУЧЕЙ РЫБАК
  `.trim().split(/\s+/),
  },
  en: {
    starter: `
    ABOUT AFTER ALONE ANGER APPLE BEACH BREAD BREAK CHAIR CLEAN CLEAR CLOSE CLOUD DANCE
    DREAM DRINK EARTH FIELD FIRST FLOOR FRAME FRESH FRONT FRUIT GHOST GLASS GRAPE GRASS
    GREEN HAPPY HEART HORSE HOTEL HOUSE JUICE KNIFE LARGE LEARN LEMON LIGHT LUNCH MAPLE
    METAL MONEY MONTH MOUSE MUSIC NIGHT OCEAN OFFER OLIVE ONION PAINT PAPER PARTY PEACH
    PHONE PIANO PLACE PLANE PLANT PLATE POINT POWER PRICE RADIO RANGE RIGHT RIVER ROUND
    SALAD SCALE SCENE SHADE SHAPE SHARE SHEEP SHELF SHIRT SHORT SMILE SNAIL SNAKE SOLAR
    SOUND SPACE SPORT STAGE STAND STEAM STONE STORE STORM SUGAR TABLE TASTE TEACH THANK
    THEME TIGER TOAST TODAY TOOTH TOWEL TOWER TRAIN TRUCK UNDER VALUE VIDEO WATER WHALE
    WHEAT WHITE WHOLE WORLD WRITE
  `.trim().split(/\s+/),
    standard: `
    ADOPT ALERT ALBUM AMBER ARROW ATLAS AWAKE BACON BADGE BASIC BASIL BASIN BIRTH BLACK
    BLADE BLAME BLANK BLEND BLINK BLOCK BLOOM BOARD BOAST BONUS BOOST BRAIN BRAVE BRICK
    BRIDE BRING BROAD BROWN BRUSH CABLE CAMEL CANDY CARGO CARRY CARVE CATCH CHALK CHAMP
    CHANT CHARM CHASE CHEAP CHEEK CHESS CHEST CHIEF CHILD CHILL CHIME CLAIM CLASS CLERK
    CLICK CLIMB CLOCK CLOTH CLOWN COACH COAST COCOA COLOR COMET CORAL COUCH COUGH COUNT
    COURT COVER CRANE CRASH CREAM CREEK CRIME CROWN CURVE CYCLE DAILY DEBIT DECOR DELAY
    DELTA DENSE DEPOT DEPTH DEVIL DIARY DITCH DODGE DONOR DOUBT DRAFT DRAIN DRAMA DRESS
    DRIFT DRILL DRIVE EAGLE EARLY EASEL ELBOW ELECT EMPTY ENEMY ENTRY EQUAL ERROR ESSAY
    EVENT EVERY EXACT EXTRA FAINT FAITH FALSE FANCY FETCH FEVER FIBER FINAL FLAME FLASH
    FLEET FOCUS FLOOD FLOUR FLUID FORCE FORGE FORTH FORTY FORUM FRAUD FROWN FROST FULLY
    FUNNY GAMMA GAUGE GIANT GLOBE GLORY GLOVE GOOSE GRADE GRAIN GRANT GRAPH GRASP GRAVE
    GREAT GREED GREET GRIEF GRILL GRIND GROOM GROUP GUARD GUESS GUIDE HABIT HANDY HARSH
    HASTE HEAVY HEDGE HELLO HONEY HONOR HUMAN HUMOR IDEAL IMAGE INDEX INPUT IRONY IVORY
  `.trim().split(/\s+/),
  },
};
