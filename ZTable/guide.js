/* Welcome flow, daily block plan, and local-only storage. Nothing here is uploaded. */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.ZGuide = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  const BLOCK_MAX = 60;
  const LB_PER_KG = 2.2046226218;
  const PUBLIC_URL = 'https://thexcoder.com/ZTable/';
  /* Grams of protein per pound of lean mass, from the original Zone activity scale. Blocks = protein grams / 7. */
  const ACTIVITY = [
    ['sedentary', 0.5],
    ['light', 0.6],
    ['moderate', 0.7],
    ['active', 0.8],
    ['very', 0.9],
    ['intense', 1],
  ];
  const FACTOR = {};
  ACTIVITY.forEach((item) => {
    FACTOR[item[0]] = item[1];
  });
  const NAME_KEYS = { breakfast: 1, snack: 1, lunch: 1, afternoon: 1, dinner: 1, meal: 1 };
  const MEAL_KEYS = {
    1: ['breakfast'],
    2: ['breakfast', 'dinner'],
    3: ['breakfast', 'lunch', 'dinner'],
    4: ['breakfast', 'snack', 'lunch', 'dinner'],
    5: ['breakfast', 'snack', 'lunch', 'afternoon', 'dinner'],
  };
  const MEAL_TIMES = {
    1: ['08:00'],
    2: ['08:00', '19:00'],
    3: ['08:00', '13:00', '19:00'],
    4: ['08:00', '11:00', '13:30', '19:30'],
    5: ['08:00', '11:00', '13:30', '16:30', '19:30'],
  };
  const RANK = { green: 1, orange: 2, red: 3 };
  const DEMO = [
    { id: 'chicken-breast', group: 'protein', color: 'green', quantity: 28, unit: 'g', nameBg: 'Пилешки гърди (без кожа)', nameEn: 'Chicken breast (skinless)' },
    { id: 'salmon', group: 'protein', color: 'green', quantity: 42, unit: 'g', nameBg: 'Сьомга', nameEn: 'Salmon' },
    { id: 'beef', group: 'protein', color: 'orange', quantity: 28, unit: 'g', nameBg: 'Телешко месо (крехко)', nameEn: 'Lean beef' },
    { id: 'bacon', group: 'protein', color: 'red', quantity: 50, unit: 'g', nameBg: 'Бекон (свински)', nameEn: 'Pork bacon' },
    { id: 'chickpeas-cooked', group: 'carbohydrate', color: 'green', quantity: 40, unit: 'g', nameBg: 'Нахут (варен)', nameEn: 'Chickpeas (cooked)' },
    { id: 'broccoli', group: 'carbohydrate', color: 'green', quantity: 230, unit: 'g', nameBg: 'Броколи', nameEn: 'Broccoli' },
    { id: 'potatoes', group: 'carbohydrate', color: 'orange', quantity: 60, unit: 'g', nameBg: 'Картофи', nameEn: 'Potatoes' },
    { id: 'white-bread', group: 'carbohydrate', color: 'red', quantity: 20, unit: 'g', nameBg: 'Бял хляб', nameEn: 'White bread' },
    { id: 'almonds', group: 'fat', color: 'green', quantity: 3, unit: 'pcs', nameBg: 'Бадеми', nameEn: 'Almonds' },
    { id: 'avocado', group: 'fat', color: 'green', quantity: 10, unit: 'g', nameBg: 'Авокадо', nameEn: 'Avocado' },
    { id: 'olive-oil', group: 'fat', color: 'green', quantity: 1.5, unit: 'g', nameBg: 'Зехтин', nameEn: 'Olive oil' },
    { id: 'walnuts', group: 'fat', color: 'orange', quantity: 3, unit: 'g', nameBg: 'Орехи', nameEn: 'Walnuts' },
    { id: 'coconut-flakes', group: 'fat', color: 'red', quantity: 3, unit: 'g', nameBg: 'Кокосови стърготини', nameEn: 'Coconut flakes' },
    { id: 'milk-1-5', group: 'combined', color: 'green', quantity: 200, unit: 'ml', nameBg: 'Прясно мляко (1,5% мазнини)', nameEn: 'Milk (1.5% fat)' },
    { id: 'yogurt-2', group: 'combined', color: 'orange', quantity: 210, unit: 'g', nameBg: 'Кисело мляко (2% мазнини)', nameEn: 'Plain yogurt (2% fat)' },
    { id: 'spinach', group: 'combined', color: 'green', quantity: null, unit: 'g', notCounted: true, nameBg: 'Спанак (не се брои)', nameEn: 'Spinach (not counted)' },
  ];
  const SWATCH_IDS = ['chicken-breast', 'broccoli', 'almonds', 'beef', 'potatoes', 'bacon'];
  const GROUPS = ['protein', 'carbohydrate', 'fat', 'combined'];

  const COPY = {
    bg: {
      skip: 'Пропусни',
      skipAll: 'Пропусни въведението',
      back: 'Назад',
      next: 'Продължи',
      close: 'Затвори',
      stepLabel: 'Стъпка',
      progress: 'Стъпки',
      title: [
        'Welcome to ZTable',
        'Твоето хранене. Твоите данни.',
        'Баланс, а не лишения',
        'Три елемента. Едно хранене.',
        'Нека определим твоя ориентировъчен дневен прием.',
        'Хранене, което се вписва в твоето ежедневие.',
        'Направи добрия избор лесен.',
        'Избери. Измери. Комбинирай.',
        'Как предпочиташ да използваш ZTable?',
        'Добре дошъл в ZTable.',
      ],
      langHello: 'Добре дошъл в ZTable',
      langHint: 'You can change this later in Settings. · После можеш да го смениш от настройките.',
      privacyLede: 'ZTable прави храненето чрез хранителни блокове по-лесно и достъпно.',
      privacyItems: [
        'Напълно безплатно.',
        'Без регистрация и акаунти.',
        'Без абонаменти и платени функции.',
        'Без проследяване.',
        'Без изпращане на хранителните ти данни към сървър.',
      ],
      privacyBody: 'Настройките, изчисленията и планът остават само на това устройство. Няма синхронизация и облачно копие.',
      privacyLoss: 'Ако изтриеш данните на браузъра, смениш устройството или преинсталираш, записът може да се загуби.',
      privacyStay: 'За добро или зло — данните остават при теб.',
      ideaLede: 'Храненето не е постоянно броене, глад или отказ от любими храни.',
      ideaBody: 'Идеята е във всяко хранене да комбинираш протеини, въглехидрати и мазнини.',
      ideaZone: 'ZTable е вдъхновено от „Зоната“ на д-р Бари Сиърс — връзката между храната, ситостта и енергията. Целта е навик, който държи, не временна диета.',
      goals: [
        'По-добър контрол на глада.',
        'По-равномерна енергия.',
        'По-осъзнат избор на храна.',
        'Поддържане на подходящо тегло.',
        'Устойчиви навици.',
      ],
      ideaFine: 'Резултатите са индивидуални. Методологията не гарантира хормонален баланс, отслабване или по-добро здраве. ZTable е независим справочник и не е официален продукт на д-р Бари Сиърс.',
      more: 'Искаш да научиш повече?',
      books: 'Препоръчителна литература: The Zone и Mastering the Zone от Barry Sears.',
      blockLede: 'Един пълен хранителен блок събира трите части.',
      proteinPill: '≈ 7 г протеин',
      carbPill: '≈ 9 г усвоими въглехидрати',
      fatPill: '≈ 3 г мазнини',
      fatLean: 'При нискомаслен животински протеин част от мазнините вече са в него. Добавената мазнина често е около 1,5 г.',
      fatOther: 'При обезмаслени или някои растителни протеини може да трябват около 3 г. При по-мазни продукти може да не трябва допълнителна мазнина.',
      rule: '1 блок протеин + 1 блок въглехидрати + 1 блок мазнини = 1 пълен блок',
      three: 'Хранене от 3 блока е 3 протеинови, 3 въглехидратни и 3 мазнинни. Не е хранене от 9 блока.',
      gramsNote: 'Грамовете на продукта не са грамовете на макронутриента. Например {amount} варен нахут са един въглехидратен блок, а не {amount} въглехидрати.',
      calcLede: 'Малък калкулатор по телесна маса без мазнини и активност. Резултатът е отправна точка, не норма.',
      age: 'Възраст',
      sex: 'Пол',
      female: 'Жена',
      male: 'Мъж',
      weight: 'Тегло, кг',
      height: 'Ръст, см',
      activity: 'Активност',
      activityPick: 'Избери ниво.',
      activityName: {
        sedentary: 'Предимно седящ начин на живот',
        light: 'Лека активност',
        moderate: 'Умерена активност',
        active: 'Активен начин на живот',
        very: 'Много активен начин на живот',
        intense: 'Интензивни спортни тренировки',
      },
      activityHint: {
        sedentary: 'Малко движение през деня.',
        light: 'Ходене и лека ежедневна работа.',
        moderate: 'Тренировка около три пъти седмично.',
        active: 'Движение през повечето дни.',
        very: 'По-тежко натоварване почти всеки ден.',
        intense: 'Интензивни спортни тренировки.',
      },
      bodyFat: 'Телесни мазнини, %',
      bodyFatHint: 'Ако го знаеш. Пол, възраст и ръст служат само за оценка на мазнините. Дневните блокове идват от масата без мазнини и активността.',
      measureToggle: 'Не знам процента — оцени чрез измервания',
      measureHelp: 'Врат: под ларинкса, лентата леко по-ниско отпред. Талия: при мъжете на пъпа, при жените в най-тясната част, след нормално издишване. Ханш (жени): в най-широката част, стъпала събрани.',
      neck: 'Врат, см',
      waist: 'Талия, см',
      hip: 'Ханш, см',
      roughHint: 'Ако оставиш процента и обиколките празни, оценката е по-груба и ползва възраст, пол, ръст и тегло.',
      saveBody: 'Запази въведените данни на това устройство',
      calculate: 'Изчисли',
      yourIntake: 'Твоят ориентировъчен дневен прием',
      blockOne: 'блок',
      blockMany: 'блока',
      rounded: 'Закръглено от {n}.',
      methodKnown: 'От {fat}% телесни мазнини и „{activity}“.',
      methodNavy: 'От обиколки (около {fat}% телесни мазнини) и „{activity}“.',
      methodRough: 'Груба оценка без сантиметър: около {fat}% телесни мазнини и „{activity}“. Процент или обиколки дават по-стабилно число.',
      floorNote: 'В оригиналните материали често се съветва да не се слиза под {n} блока {who} без лична консултация. Числото по-горе не е увеличено.',
      floorWomen: 'за жени',
      floorMen: 'за мъже',
      resultFine: 'Това е отправна точка, не норма, и не гарантира достатъчно енергия или хранителни вещества.',
      ownBlocks: 'Свой брой',
      useNumber: 'Използвай',
      noPlan: 'Продължи без план',
      needNumber: 'Първо изчисли или въведи свой брой.',
      blockRange: 'Въведи брой от 1 до 60.',
      formulaToggle: 'Как е сметнато',
      formula: 'Грамовете протеин са телесната маса без мазнини в либри, умножена по коефициент за активност: от 0,5 при седящ режим до 1,0 при интензивни тренировки. Блоковете са този белтък, разделен на 7. Референтен калкулатор:',
      medical: 'Калкулаторът е за пълнолетни. При бременност, кърмене, хранително разстройство, диабет, бъбречно заболяване или други състояния със специални хранителни изисквания е нужна лична професионална консултация.',
      error: {
        adult: 'Калкулаторът е за хора на 18 и повече години.',
        weight: 'Въведи тегло в килограми.',
        activity: 'Избери ниво на активност.',
        range: 'Провери числата — някое е извън правдоподобен диапазон.',
        sex: 'Избери пол, за да оценим мазнините от обиколките.',
        measure: 'Попълни всички обиколки или ги изчисти.',
        implausible: 'Тези данни не дават правдоподобна оценка. Провери ги.',
        body: 'Въведи процент мазнини или обиколки. Без тях за груба оценка трябват пол, възраст и ръст.',
      },
      mealsLede: 'Примерен ден: три основни хранения и две междинни. Можеш да промениш всичко.',
      goal: 'Дневна цел',
      distributed: 'Разпределени',
      left: 'Остават',
      over: '{n} над целта',
      goalStays: 'Дневната цел не се променя. Разликата стои тук, докато не я разпределиш.',
      mealsNote: 'При промяна на блоковете следващите отключени хранения се пренареждат. Ръчно зададените остават.',
      mealsTrack: 'Това е личен ориентир, не дневник на изяденото.',
      addMeal: 'Добави хранене',
      removeMeal: 'Премахни',
      auto: 'Авто',
      manual: 'Ръчно',
      autoHelp: 'Може да се пренарежда автоматично',
      manualHelp: 'Няма да се променя автоматично',
      less: 'По-малко блокове',
      moreBlocks: 'Повече блокове',
      mealName: {
        breakfast: 'Закуска',
        snack: 'Междинно хранене',
        lunch: 'Обяд',
        afternoon: 'Следобедно хранене',
        dinner: 'Вечеря',
        meal: 'Хранене',
      },
      emptyPlan: 'Нямаш дневен план. Изчисли ориентир или въведи брой. После можеш да ползваш ZTable и само като справочник.',
      openCalc: 'Отвори калкулатора',
      createPlan: 'Създай моя дневен план',
      savePlan: 'Запази моя план',
      colorsLede: 'Продуктите са в три цвята. Червеното не е забрана.',
      greenTitle: 'Зелени — предпочитан избор',
      greenBody: 'Добре е ежедневието да стъпва върху тях.',
      orangeTitle: 'Оранжеви — умерен избор',
      orangeBody: 'Могат да присъстват, по-умерено.',
      redTitle: 'Червени — по-рядък избор',
      redBody: 'По-рядко, не „забранени“.',
      colorAim: 'Нека по-голямата част от деня е от зелените продукти.',
      colorFine: 'Цветовете са класове в тази методология, не универсална оценка дали храната е здравословна.',
      filterTitle: 'Как работят филтрите?',
      filterGreen: 'Добри — само предпочитаните.',
      filterOrange: '+ Средни — предпочитаните и умерените.',
      filterRed: '+ Лоши — и по-редките, тоест всички продукти.',
      filterName: { green: 'Добри', orange: '+ Средни', red: '+ Лоши' },
      filterTry: 'Превключи филтъра.',
      colorName: { green: 'Зелена', orange: 'Оранжева', red: 'Червена' },
      letter: { green: 'З', orange: 'О', red: 'Ч' },
      tableLede: 'Четири групи. Количеството е за един блок от тази група.',
      groupHelp: {
        protein: 'Колко от продукта е един протеинов блок.',
        carbohydrate: 'Колко от продукта е един въглехидратен блок.',
        fat: 'Колко от продукта е стандартният блок добавени мазнини. При нужда се адаптира според мазнините, които вече са в храненето.',
        combined: 'Продукти, които сами доближават един пълен блок. Зеленолистните и подправките при обичайна малка порция са „не се брои“.',
      },
      groupName: { protein: 'Протеини', carbohydrate: 'Въглехидрати', fat: 'Мазнини', combined: 'Комбинирани' },
      searchDemo: 'Търси в примера',
      noMatch: 'Няма съвпадение в тази група.',
      exampleTitle: 'Пример за хранене',
      exampleNote: 'Умножи количеството от таблицата по блоковете на храненето. Можеш да смесваш продукти от една група, например 2 блока от един въглехидрат и 1 от друг.',
      fatAdjust: 'При нискомаслен животински протеин добавената мазнина често е около половин блок, защото част от нея вече е в протеина.',
      moreTools: 'Търсене, филтри и детайли',
      toolSearch: 'Търсачката намира продукт на български или английски.',
      toolFilters: 'Цветовите филтри са същите като в примера по-горе.',
      toolType: 'Размерът на текста е в настройките.',
      toolParen: 'Текстът в скоби уточнява състояние: сурово, варено, масленост.',
      toolPress: 'Натискането на продукт показва допълнителните стойности. На компютър същото се вижда и при задържане.',
      notCounted: 'не се брои',
      blocksWord: 'блока в храненето',
      installBrowser: 'В браузъра не инсталираш нищо. Отваряш ZTable като страница.',
      installApp: 'Като приложение го добавяш на телефона, таблета или компютъра без магазин. След първото зареждане основните функции работят и без интернет.',
      installOptional: 'Инсталирането не е задължително. Ако браузърът не го поддържа, ZTable остава обикновена страница.',
      installNames: 'Имената на командите се различават според версията и езика на браузъра.',
      installed: 'ZTable вече е добавено на това устройство.',
      device: 'Устройство',
      useBrowser: 'Продължи в браузъра',
      install: 'Инсталирай',
      almost: 'Почти сме готови',
      openApp: 'Отвори ZTable',
      doneLede: 'Справочникът е на разположение. Не е нужно всяко хранене да е съвършено. Ползвай таблицата като ориентир, избирай разнообразна храна и изграждай навици, които можеш да задържиш.',
      noPlanDone: 'Няма дневен план. Можеш да го създадеш после от „Моят план“.',
      summaryBlocks: 'Дневен брой',
      summaryMeals: 'Хранения',
      summaryLang: 'Език',
      summaryUse: 'Ползване',
      useBrowserShort: 'В браузъра',
      useInstallShort: 'Като приложение',
      languageName: 'Български',
      perDay: 'блока/ден',
      perDayOne: 'блок/ден',
      myPlan: 'Моят план',
      panel: {
        info: 'Информация',
        share: 'Споделяне',
        quick: 'Бързо начало',
        blocks: 'Основи на хранителните блокове',
        calc: 'Калкулатор',
        plan: 'Моят дневен план',
        colors: 'Цветови категории',
        table: 'Как се използва таблицата',
        install: 'Как се инсталира ZTable',
        privacy: 'Поверителност и локално съхранение',
        sources: 'Източници и допълнителна литература',
      },
      menu: {
        quick: 'Бързо начало',
        blocks: 'Основи на хранителните блокове',
        calc: 'Калкулатор',
        plan: 'Моят дневен план',
        colors: 'Цветови категории',
        table: 'Как се използва таблицата',
        install: 'Как се инсталира ZTable',
        privacy: 'Поверителност и локално съхранение',
        sources: 'Източници и допълнителна литература',
        replay: 'Повторно преминаване през въведението',
      },
      quickItems: [
        'Един пълен блок е протеин + въглехидрат + мазнина.',
        'Таблицата показва колко от продукта е един блок.',
        'Зеленото е предпочитаният избор. Червеното не е забрана.',
        'Дневният план е по желание.',
        'Данните остават на устройството.',
      ],
      erase: 'Изтрий личните данни',
      eraseConfirm: 'Това маха плана, изчисленията и въведението от това устройство. Настройките за изглед остават.',
      eraseYes: 'Изтрий и започни отначало',
      eraseNo: 'Отказ',
      shareLede: 'Споделя се само публичният адрес на ZTable. Без план, настройки или лични данни.',
      copyLink: 'Копирай връзката',
      copied: 'Копирано',
      share: 'Сподели',
      saveQr: 'Запази QR кода',
      qrLabel: 'QR код към ZTable',
      steps: {
        ios: [
          'Отвори ZTable в Safari.',
          'Натисни бутона Споделяне.',
          'Избери Добавяне към началния екран.',
          'Ако виждаш Open as Web App, остави го включено.',
          'Потвърди. Иконата се появява на началния екран.',
        ],
        android: [
          'Отвори ZTable в Google Chrome.',
          'Отвори менюто с трите точки.',
          'Избери Install app или Add to Home screen.',
          'Потвърди инсталирането.',
        ],
        mac: [
          'В Safari на macOS Sonoma или по-нова версия: File → Add to Dock, или менюто Share.',
          'В Chrome или Edge използвай инсталирането на уеб приложение.',
          'Потвърди добавянето.',
        ],
        windows: [
          'Отвори ZTable в Google Chrome или Microsoft Edge.',
          'Използвай иконата за инсталиране в адресната лента или менюто на браузъра.',
          'Потвърди инсталирането.',
        ],
        linux: [
          'Отвори ZTable в Google Chrome или друг браузър с инсталиране на уеб приложения.',
          'Използвай опцията в адресната лента или менюто, ако я има.',
          'Потвърди инсталирането.',
        ],
      },
      deviceName: { ios: 'iPhone / iPad', android: 'Android', mac: 'macOS', windows: 'Windows', linux: 'Linux' },
      links: [
        ['https://drsears.com/', 'drsears.com'],
        ['https://zoneliving.com/', 'zoneliving.com'],
        ['https://zoneliving.com/pages/resources', 'zoneliving.com — ресурси'],
        ['https://zoneliving.com/pages/zone-body-fat-calculator', 'zoneliving.com — калкулатор'],
      ],
    },
    en: {
      skip: 'Skip',
      skipAll: 'Skip the introduction',
      back: 'Back',
      next: 'Continue',
      close: 'Close',
      stepLabel: 'Step',
      progress: 'Steps',
      title: [
        'Welcome to ZTable',
        'Your food. Your data.',
        'Balance, not restriction',
        'Three parts. One meal.',
        'Let’s set a starting point for the day.',
        'Meals that fit your day.',
        'Make the better choice easy.',
        'Choose. Measure. Combine.',
        'How do you want to use ZTable?',
        'Welcome to ZTable.',
      ],
      langHello: 'Добре дошъл в ZTable',
      langHint: 'You can change this later in Settings. · После можеш да го смениш от настройките.',
      privacyLede: 'ZTable makes block-based eating easier to reach.',
      privacyItems: [
        'Completely free.',
        'No registration and no accounts.',
        'No subscriptions and no paid features.',
        'No tracking.',
        'Your food data is not sent to a server.',
      ],
      privacyBody: 'Settings, calculations, and the plan stay on this device. There is no sync and no cloud copy.',
      privacyLoss: 'If you clear the browser, change devices, or reinstall, the saved information can be lost.',
      privacyStay: 'For better or worse, your data stays with you.',
      ideaLede: 'Eating does not have to mean constant counting, hunger, or giving up foods you like.',
      ideaBody: 'The idea is to combine protein, carbohydrate, and fat at each meal.',
      ideaZone: 'ZTable is inspired by the Zone method of Dr. Barry Sears — the link between food, satiety, and energy. The aim is a habit you can keep, not a short-term diet.',
      goals: [
        'Steadier hunger.',
        'More even energy.',
        'More deliberate food choices.',
        'A weight that suits you.',
        'Habits that last.',
      ],
      ideaFine: 'Results vary. The method does not guarantee hormonal balance, weight loss, or better health. ZTable is an independent reference and is not an official product of Dr. Barry Sears.',
      more: 'Want to read more?',
      books: 'Suggested reading: The Zone and Mastering the Zone by Barry Sears.',
      blockLede: 'One full food block has three parts.',
      proteinPill: '≈ 7 g protein',
      carbPill: '≈ 9 g digestible carbohydrate',
      fatPill: '≈ 3 g fat',
      fatLean: 'With lean animal protein, some fat is already in the food. Added fat is often about 1.5 g.',
      fatOther: 'Fat-free or some plant proteins may need about 3 g added. Fattier foods may need none.',
      rule: '1 protein block + 1 carbohydrate block + 1 fat block = 1 full block',
      three: 'A 3-block meal is 3 protein, 3 carbohydrate, and 3 fat blocks. It is not a 9-block meal.',
      gramsNote: 'Grams of the food are not grams of the nutrient. For example, {amount} of cooked chickpeas is one carbohydrate block, not {amount} of carbohydrate.',
      calcLede: 'A small calculator from lean body mass and activity. The result is a starting point, not a rule.',
      age: 'Age',
      sex: 'Sex',
      female: 'Female',
      male: 'Male',
      weight: 'Weight, kg',
      height: 'Height, cm',
      activity: 'Activity',
      activityPick: 'Choose a level.',
      activityName: {
        sedentary: 'Mostly sedentary',
        light: 'Light activity',
        moderate: 'Moderate activity',
        active: 'Active lifestyle',
        very: 'Very active lifestyle',
        intense: 'Intense sports training',
      },
      activityHint: {
        sedentary: 'Little movement through the day.',
        light: 'Walking and light daily tasks.',
        moderate: 'Exercise about three times a week.',
        active: 'Moving on most days.',
        very: 'Harder training on most days.',
        intense: 'Intense sports training.',
      },
      bodyFat: 'Body fat, %',
      bodyFatHint: 'If you know it. Sex, age, and height are only used to estimate body fat. Daily blocks come from lean mass and activity.',
      measureToggle: 'I don’t know the percentage — estimate from measurements',
      measureHelp: 'Neck: just under the larynx, tape slightly lower in front. Waist: at the navel for men, at the narrowest point for women, after a normal exhale. Hip (women): at the widest point, feet together.',
      neck: 'Neck, cm',
      waist: 'Waist, cm',
      hip: 'Hip, cm',
      roughHint: 'If you leave the percentage and the tape blank, the estimate is rougher and uses age, sex, height, and weight.',
      saveBody: 'Save these entries on this device',
      calculate: 'Calculate',
      yourIntake: 'Your approximate daily intake',
      blockOne: 'block',
      blockMany: 'blocks',
      rounded: 'Rounded from {n}.',
      methodKnown: 'From {fat}% body fat and “{activity}”.',
      methodNavy: 'From tape measurements (about {fat}% body fat) and “{activity}”.',
      methodRough: 'A rough estimate without a tape: about {fat}% body fat and “{activity}”. A known percentage or measurements is steadier.',
      floorNote: 'The original materials often suggest not going below {n} blocks {who} without personal advice. The number above was not raised.',
      floorWomen: 'for women',
      floorMen: 'for men',
      resultFine: 'This is a starting point, not a target, and it does not guarantee enough energy or nutrients.',
      ownBlocks: 'Your own number',
      useNumber: 'Use this',
      noPlan: 'Continue without a plan',
      needNumber: 'Calculate first, or enter your own number.',
      blockRange: 'Enter a number from 1 to 60.',
      formulaToggle: 'How this is calculated',
      formula: 'Protein grams are lean body mass in pounds multiplied by an activity factor, from 0.5 when mostly sitting to 1.0 for intense training. Blocks are that protein divided by 7. Reference calculator:',
      medical: 'This calculator is for adults. Pregnancy, breastfeeding, an eating disorder, diabetes, kidney disease, or any condition with special food needs calls for personal professional advice.',
      error: {
        adult: 'The calculator is for people aged 18 and over.',
        weight: 'Enter your weight in kilograms.',
        activity: 'Choose an activity level.',
        range: 'Check the numbers — one of them is outside a plausible range.',
        sex: 'Choose sex so the tape estimate can run.',
        measure: 'Fill in every measurement, or clear them.',
        implausible: 'These entries do not give a plausible estimate. Check them.',
        body: 'Enter a body-fat percentage or measurements. Without them, a rough estimate needs sex, age, and height.',
      },
      mealsLede: 'A sample day: three meals and two snacks. You can change all of it.',
      goal: 'Daily goal',
      distributed: 'Placed',
      left: 'Left',
      over: '{n} over the goal',
      goalStays: 'The daily goal stays as it is. The difference stays visible until you place it.',
      mealsNote: 'When you change one meal, the later unlocked meals are rearranged. Manually set meals stay put.',
      mealsTrack: 'This is a personal guide, not a log of what you ate.',
      addMeal: 'Add a meal',
      removeMeal: 'Remove',
      auto: 'Auto',
      manual: 'Manual',
      autoHelp: 'Can be rearranged automatically',
      manualHelp: 'Will not change automatically',
      less: 'Fewer blocks',
      moreBlocks: 'More blocks',
      mealName: {
        breakfast: 'Breakfast',
        snack: 'Snack',
        lunch: 'Lunch',
        afternoon: 'Afternoon snack',
        dinner: 'Dinner',
        meal: 'Meal',
      },
      emptyPlan: 'You don’t have a daily plan. Calculate a starting point or enter a number. You can also use ZTable only as a reference.',
      openCalc: 'Open the calculator',
      createPlan: 'Create my daily plan',
      savePlan: 'Save my plan',
      colorsLede: 'Foods sit in three colors. Red is not a ban.',
      greenTitle: 'Green — preferred',
      greenBody: 'A good base for everyday meals.',
      orangeTitle: 'Orange — moderate',
      orangeBody: 'Fine to include, more sparingly.',
      redTitle: 'Red — less often',
      redBody: 'Less often, not “forbidden”.',
      colorAim: 'Let most of the day come from the green foods.',
      colorFine: 'The colors are classes inside this method, not a universal verdict on whether a food is healthy.',
      filterTitle: 'How do the filters work?',
      filterGreen: 'Good — preferred foods only.',
      filterOrange: '+ Fair — preferred and moderate.',
      filterRed: '+ Poor — the less frequent ones too, so every food.',
      filterName: { green: 'Good', orange: '+ Fair', red: '+ Poor' },
      filterTry: 'Switch the filter.',
      colorName: { green: 'Green', orange: 'Orange', red: 'Red' },
      letter: { green: 'G', orange: 'O', red: 'R' },
      tableLede: 'Four groups. The amount is for one block of that group.',
      groupHelp: {
        protein: 'How much of the food is one protein block.',
        carbohydrate: 'How much of the food is one carbohydrate block.',
        fat: 'How much of the food is the standard added-fat block. Adjust it when the meal already contains fat.',
        combined: 'Foods that come close to one full block on their own. Leafy greens and herbs, in a usual small portion, are marked “not counted”.',
      },
      groupName: { protein: 'Protein', carbohydrate: 'Carbohydrates', fat: 'Fats', combined: 'Combined' },
      searchDemo: 'Search the example',
      noMatch: 'Nothing in this group matches.',
      exampleTitle: 'A sample meal',
      exampleNote: 'Multiply the table amount by the blocks in the meal. You can mix foods in one group, for example 2 blocks of one carbohydrate and 1 of another.',
      fatAdjust: 'With lean animal protein, added fat is often about half a block, because some fat is already in the protein.',
      moreTools: 'Search, filters, and details',
      toolSearch: 'Search finds a food in Bulgarian or English.',
      toolFilters: 'The color filters work like the example on the previous step.',
      toolType: 'Text size is in Settings.',
      toolParen: 'Text in parentheses tells you the state: raw, cooked, fat level.',
      toolPress: 'Press a food to see the extra values. On a computer, hovering shows them too.',
      notCounted: 'not counted',
      blocksWord: 'blocks in the meal',
      installBrowser: 'In the browser you install nothing. You open ZTable as a page.',
      installApp: 'As an app, you add it to your phone, tablet, or computer without an app store. After the first load, the main features work offline.',
      installOptional: 'Installing is optional. If the browser cannot install it, ZTable stays a normal page.',
      installNames: 'The names of the commands differ by browser version and language.',
      installed: 'ZTable is already added on this device.',
      device: 'Device',
      useBrowser: 'Continue in the browser',
      install: 'Install',
      almost: 'Almost done',
      openApp: 'Open ZTable',
      doneLede: 'The reference is here when you want it. A meal does not have to be perfect. Use the table as a guide, choose a variety of foods, and build habits you can keep.',
      noPlanDone: 'There is no daily plan. You can make one later from “My Plan”.',
      summaryBlocks: 'Daily blocks',
      summaryMeals: 'Meals',
      summaryLang: 'Language',
      summaryUse: 'Use',
      useBrowserShort: 'In the browser',
      useInstallShort: 'As an app',
      languageName: 'English',
      perDay: 'blocks/day',
      perDayOne: 'block/day',
      myPlan: 'My Plan',
      panel: {
        info: 'Information',
        share: 'Share',
        quick: 'Quick start',
        blocks: 'Food block basics',
        calc: 'Calculator',
        plan: 'My daily plan',
        colors: 'Color categories',
        table: 'How to use the table',
        install: 'How to install ZTable',
        privacy: 'Privacy and local storage',
        sources: 'Sources and further reading',
      },
      menu: {
        quick: 'Quick start',
        blocks: 'Food block basics',
        calc: 'Calculator',
        plan: 'My daily plan',
        colors: 'Color categories',
        table: 'How to use the table',
        install: 'How to install ZTable',
        privacy: 'Privacy and local storage',
        sources: 'Sources and further reading',
        replay: 'Go through the introduction again',
      },
      quickItems: [
        'One full block is protein + carbohydrate + fat.',
        'The table shows how much of a food is one block.',
        'Green is the preferred choice. Red is not a ban.',
        'The daily plan is optional.',
        'The data stays on the device.',
      ],
      erase: 'Delete personal data',
      eraseConfirm: 'This removes the plan, the calculations, and the introduction from this device. Display settings stay.',
      eraseYes: 'Delete and start over',
      eraseNo: 'Cancel',
      shareLede: 'Only the public address of ZTable is shared. Not your plan, settings, or personal data.',
      copyLink: 'Copy link',
      copied: 'Copied',
      share: 'Share',
      saveQr: 'Save QR code',
      qrLabel: 'QR code for ZTable',
      steps: {
        ios: [
          'Open ZTable in Safari.',
          'Tap the Share button.',
          'Choose Add to Home Screen.',
          'If you see Open as Web App, leave it on.',
          'Confirm. The icon appears on the Home Screen.',
        ],
        android: [
          'Open ZTable in Google Chrome.',
          'Open the three-dot menu.',
          'Choose Install app or Add to Home screen.',
          'Confirm the install.',
        ],
        mac: [
          'In Safari on macOS Sonoma or later: File → Add to Dock, or the Share menu.',
          'In Chrome or Edge, use the install web app command.',
          'Confirm.',
        ],
        windows: [
          'Open ZTable in Google Chrome or Microsoft Edge.',
          'Use the install icon in the address bar, or the browser menu.',
          'Confirm the install.',
        ],
        linux: [
          'Open ZTable in Google Chrome or another browser that can install web apps.',
          'Use the install command in the address bar or the menu, if it is there.',
          'Confirm the install.',
        ],
      },
      deviceName: { ios: 'iPhone / iPad', android: 'Android', mac: 'macOS', windows: 'Windows', linux: 'Linux' },
      links: [
        ['https://drsears.com/', 'drsears.com'],
        ['https://zoneliving.com/', 'zoneliving.com'],
        ['https://zoneliving.com/pages/resources', 'zoneliving.com — resources'],
        ['https://zoneliving.com/pages/zone-body-fat-calculator', 'zoneliving.com — calculator'],
      ],
    },
  };

  function fail(code) {
    return { ok: false, error: code };
  }

  function num(value) {
    if (value == null) return null;
    const text = String(value).trim().replace(',', '.');
    if (!text) return null;
    const parsed = Number(text);
    return Number.isFinite(parsed) ? parsed : null;
  }

  function filled(value) {
    return String(value == null ? '' : value).trim() !== '';
  }

  function cleanText(value, max) {
    return String(value == null ? '' : value)
      .replace(/[\u0000-\u001f]/g, '')
      .slice(0, max);
  }

  function blocksFromLean(weightKg, fatPct, factor) {
    const leanLb = weightKg * (1 - fatPct / 100) * LB_PER_KG;
    const raw = (leanLb * factor) / 7;
    return { raw: raw, blocks: Math.round(raw) };
  }

  function navyBodyFat(sex, heightCm, neckCm, waistCm, hipCm) {
    if (!(heightCm > 0 && neckCm > 0 && waistCm > 0)) return null;
    let circ;
    if (sex === 'm') circ = waistCm - neckCm;
    else {
      if (!(hipCm > 0)) return null;
      circ = waistCm + hipCm - neckCm;
    }
    if (!(circ > 0)) return null;
    const logC = Math.log10(circ);
    const logH = Math.log10(heightCm);
    const fat = sex === 'm'
      ? 495 / (1.0324 - 0.19077 * logC + 0.15456 * logH) - 450
      : 495 / (1.29579 - 0.35004 * logC + 0.221 * logH) - 450;
    return Number.isFinite(fat) ? fat : null;
  }

  function deurenbergBodyFat(sex, age, weightKg, heightCm) {
    if (!(heightCm > 0 && weightKg > 0 && age > 0)) return null;
    const bmi = weightKg / ((heightCm / 100) * (heightCm / 100));
    const sexBit = sex === 'm' ? 1 : 0;
    const fat = 1.2 * bmi + 0.23 * age - 10.8 * sexBit - 5.4;
    return Number.isFinite(fat) ? fat : null;
  }

  function toInput(calc) {
    return {
      age: num(calc.age),
      sex: calc.sex === 'f' || calc.sex === 'm' ? calc.sex : '',
      weightKg: num(calc.weight),
      heightCm: num(calc.height),
      activity: calc.activity || '',
      bodyFat: num(calc.bodyFat),
      neckCm: num(calc.neck),
      waistCm: num(calc.waist),
      hipCm: num(calc.hip),
      neckFilled: filled(calc.neck),
      waistFilled: filled(calc.waist),
      hipFilled: filled(calc.hip),
    };
  }

  function assess(input) {
    if (input.age != null && input.age < 18) return fail('adult');
    if (input.age != null && input.age > 100) return fail('range');
    if (input.weightKg == null) return fail('weight');
    if (!(input.weightKg >= 35 && input.weightKg <= 250)) return fail('range');
    const factor = FACTOR[input.activity];
    if (!factor) return fail('activity');

    const measurementsStarted = input.neckFilled || input.waistFilled || input.hipFilled;
    let method = '';
    let bodyFat = null;

    if (input.bodyFat != null) {
      if (!(input.bodyFat >= 4 && input.bodyFat <= 60)) return fail('range');
      method = 'known';
      bodyFat = input.bodyFat;
    } else if (measurementsStarted) {
      if (input.sex !== 'f' && input.sex !== 'm') return fail('sex');
      if (input.heightCm == null || !(input.heightCm >= 130 && input.heightCm <= 230)) return fail('range');
      const hipNeeded = input.sex === 'f';
      if (input.neckCm == null || input.waistCm == null || (hipNeeded && input.hipCm == null)) return fail('measure');
      if (!(input.neckCm >= 20 && input.neckCm <= 60)) return fail('range');
      if (!(input.waistCm >= 40 && input.waistCm <= 200)) return fail('range');
      if (hipNeeded && !(input.hipCm >= 50 && input.hipCm <= 200)) return fail('range');
      const estimated = navyBodyFat(input.sex, input.heightCm, input.neckCm, input.waistCm, input.hipCm);
      if (estimated == null || estimated < 3 || estimated > 60) return fail('implausible');
      method = 'navy';
      bodyFat = estimated;
    } else {
      if (input.sex !== 'f' && input.sex !== 'm' || input.age == null || input.heightCm == null) return fail('body');
      if (!(input.heightCm >= 130 && input.heightCm <= 230)) return fail('range');
      const estimated = deurenbergBodyFat(input.sex, input.age, input.weightKg, input.heightCm);
      if (estimated == null || estimated < 3 || estimated > 60) return fail('implausible');
      method = 'rough';
      bodyFat = estimated;
    }

    const lean = blocksFromLean(input.weightKg, bodyFat, factor);
    if (!(lean.blocks >= 1 && lean.blocks <= BLOCK_MAX)) return fail('implausible');
    const floor = input.sex === 'f' ? 11 : input.sex === 'm' ? 14 : null;
    return {
      ok: true,
      blocks: lean.blocks,
      raw: lean.raw,
      bodyFat: bodyFat,
      method: method,
      activity: input.activity,
      belowFloor: floor != null && lean.blocks < floor,
      floor: floor,
    };
  }

  function five(total) {
    let snack = Math.max(1, Math.round(total / 8));
    let pool = total - 2 * snack;
    while (snack > 1 && pool < snack * 3) {
      snack -= 1;
      pool = total - 2 * snack;
    }
    const base = Math.floor(pool / 3);
    const extra = pool - base * 3;
    const mains = [base, base, base];
    const order = [1, 0, 2];
    for (let i = 0; i < extra; i++) mains[order[i % 3]] += 1;
    return [mains[0], snack, mains[1], snack, mains[2]];
  }

  function initialBlocks(total) {
    const n = Math.max(1, Math.min(BLOCK_MAX, Math.round(Number(total) || 0)));
    if (n >= 5) return five(n);
    if (n === 4) return [1, 1, 1, 1];
    if (n === 3) return [1, 1, 1];
    if (n === 2) return [1, 1];
    return [1];
  }

  let mealSeq = 0;
  function mealId() {
    mealSeq += 1;
    return 'm' + mealSeq.toString(36) + Math.random().toString(36).slice(2, 6);
  }

  function buildMeals(total) {
    const blocks = initialBlocks(total);
    const keys = MEAL_KEYS[blocks.length];
    const times = MEAL_TIMES[blocks.length];
    return blocks.map((count, index) => ({
      id: mealId(),
      time: times[index],
      nameKey: keys[index],
      customName: '',
      blocks: count,
      manual: false,
    }));
  }

  function distributeEven(total, count) {
    const safe = Math.max(0, Math.floor(Number(total) || 0));
    if (count <= 0) return [];
    const base = Math.floor(safe / count);
    const extra = safe - base * count;
    const out = [];
    for (let i = 0; i < count; i++) out.push(base + (i < extra ? 1 : 0));
    return out;
  }

  function reflowMeals(meals, daily, editedIndex) {
    const adjustable = [];
    let fixed = 0;
    meals.forEach((meal, index) => {
      const locked = meal.manual || (editedIndex >= 0 && index <= editedIndex);
      if (locked) fixed += meal.blocks;
      else adjustable.push(index);
    });
    if (!adjustable.length) {
      const distributed = meals.reduce((sum, meal) => sum + meal.blocks, 0);
      return { distributed: distributed, remaining: daily - distributed };
    }
    const shares = distributeEven(daily - fixed, adjustable.length);
    adjustable.forEach((index, i) => {
      meals[index].blocks = shares[i];
    });
    const distributed = meals.reduce((sum, meal) => sum + meal.blocks, 0);
    return { distributed: distributed, remaining: daily - distributed };
  }

  function shiftTime(value, minutes) {
    const match = /^(\d{2}):(\d{2})$/.exec(value || '');
    if (!match) return '12:00';
    const total = (Number(match[1]) * 60 + Number(match[2]) + minutes) % (24 * 60);
    const wrapped = total < 0 ? total + 24 * 60 : total;
    const h = Math.floor(wrapped / 60);
    const m = wrapped % 60;
    return String(h).padStart(2, '0') + ':' + String(m).padStart(2, '0');
  }

  function normalizePlan(raw) {
    if (!raw || typeof raw !== 'object') return null;
    const daily = Math.round(Number(raw.dailyBlocks));
    if (!(daily >= 1 && daily <= BLOCK_MAX)) return null;
    if (!Array.isArray(raw.meals) || !raw.meals.length) {
      return { dailyBlocks: daily, meals: buildMeals(daily), pristine: true };
    }
    const meals = raw.meals.slice(0, 8).map((meal) => {
      if (!meal || typeof meal !== 'object') return null;
      const blocks = Math.round(Number(meal.blocks));
      const time = /^([01]\d|2[0-3]):[0-5]\d$/.test(meal.time) ? meal.time : '12:00';
      return {
        id: cleanText(meal.id, 24) || mealId(),
        time: time,
        nameKey: NAME_KEYS[meal.nameKey] ? meal.nameKey : 'meal',
        customName: cleanText(meal.customName, 40),
        blocks: blocks >= 0 && blocks <= BLOCK_MAX ? blocks : 0,
        manual: Boolean(meal.manual),
      };
    }).filter(Boolean);
    if (!meals.length) return { dailyBlocks: daily, meals: buildMeals(daily), pristine: true };
    return { dailyBlocks: daily, meals: meals, pristine: Boolean(raw.pristine) };
  }

  function emptyCalc() {
    return {
      age: '',
      sex: '',
      weight: '',
      height: '',
      activity: '',
      bodyFat: '',
      neck: '',
      waist: '',
      hip: '',
      saveBody: false,
    };
  }

  function calcFromBody(body) {
    const calc = emptyCalc();
    if (!body || typeof body !== 'object') return calc;
    ['age', 'weight', 'height', 'bodyFat', 'neck', 'waist', 'hip'].forEach((key) => {
      if (body[key] != null && String(body[key]).trim() !== '') calc[key] = cleanText(body[key], 8);
    });
    if (body.sex === 'f' || body.sex === 'm') calc.sex = body.sex;
    if (FACTOR[body.activity]) calc.activity = body.activity;
    calc.saveBody = true;
    return calc;
  }

  function normalizeIntro(raw) {
    if (!raw || typeof raw !== 'object') return { status: '', step: 0, max: 0 };
    const status = raw.status === 'done' || raw.status === 'skipped' || raw.status === 'progress' ? raw.status : '';
    const step = Math.min(9, Math.max(0, Math.round(Number(raw.step) || 0)));
    const max = Math.min(9, Math.max(step, Math.round(Number(raw.max) || 0)));
    return { status: status, step: step, max: max };
  }

  const GF_EXP = new Array(512);
  const GF_LOG = new Array(256);
  (function initField() {
    let x = 1;
    for (let i = 0; i < 255; i++) {
      GF_EXP[i] = x;
      GF_LOG[x] = i;
      x <<= 1;
      if (x & 256) x ^= 0x11d;
    }
    for (let i = 255; i < 512; i++) GF_EXP[i] = GF_EXP[i - 255];
  })();

  function gfMul(a, b) {
    if (a === 0 || b === 0) return 0;
    return GF_EXP[GF_LOG[a] + GF_LOG[b]];
  }

  function rsGenerator(degree) {
    let poly = [1];
    for (let i = 0; i < degree; i++) {
      const next = new Array(poly.length + 1).fill(0);
      const root = GF_EXP[i];
      for (let j = 0; j < poly.length; j++) {
        next[j] ^= gfMul(poly[j], root);
        next[j + 1] ^= poly[j];
      }
      poly = next;
    }
    return poly.reverse();
  }

  function rsRemainder(data, degree) {
    const gen = rsGenerator(degree);
    const msg = data.slice();
    for (let i = 0; i < degree; i++) msg.push(0);
    for (let i = 0; i < data.length; i++) {
      const factor = msg[i];
      if (!factor) continue;
      for (let j = 0; j < gen.length; j++) msg[i + j] ^= gfMul(gen[j], factor);
    }
    return msg.slice(data.length);
  }

  const SPECS = {
    1: { size: 21, data: 16, ecc: 10, blocks: 1, align: [] },
    2: { size: 25, data: 28, ecc: 16, blocks: 1, align: [6, 18] },
    3: { size: 29, data: 44, ecc: 26, blocks: 1, align: [6, 22] },
    4: { size: 33, data: 64, ecc: 18, blocks: 2, align: [6, 26] },
    5: { size: 37, data: 86, ecc: 24, blocks: 2, align: [6, 30] },
    6: { size: 41, data: 108, ecc: 16, blocks: 4, align: [6, 34] },
  };

  function utf8Bytes(text) {
    if (typeof TextEncoder !== 'undefined') return Array.from(new TextEncoder().encode(text));
    const bytes = [];
    for (let i = 0; i < text.length; i++) bytes.push(text.charCodeAt(i) & 255);
    return bytes;
  }

  function pushBits(bits, value, length) {
    for (let i = length - 1; i >= 0; i--) bits.push((value >>> i) & 1);
  }

  function encodeBytes(bytes, capacity) {
    const bits = [];
    pushBits(bits, 0x4, 4);
    pushBits(bits, bytes.length, 8);
    bytes.forEach((byte) => pushBits(bits, byte, 8));
    const capacityBits = capacity * 8;
    if (bits.length + 4 > capacityBits) return null;
    pushBits(bits, 0, Math.min(4, capacityBits - bits.length));
    while (bits.length % 8 !== 0) bits.push(0);
    const pads = [0xec, 0x11];
    let pad = 0;
    while (bits.length < capacityBits) {
      pushBits(bits, pads[pad], 8);
      pad ^= 1;
    }
    const out = [];
    for (let i = 0; i < bits.length; i += 8) {
      let value = 0;
      for (let j = 0; j < 8; j++) value = (value << 1) | bits[i + j];
      out.push(value);
    }
    return out;
  }

  function pickVersion(length) {
    for (let version = 1; version <= 6; version++) {
      const bits = 4 + 8 + length * 8;
      if (bits + 4 <= SPECS[version].data * 8) return version;
    }
    return 0;
  }

  function formatBits(mask) {
    let bits = mask << 10;
    const gen = 0x537;
    for (let i = 14; i >= 10; i--) {
      if ((bits >>> i) & 1) bits ^= gen << (i - 10);
    }
    return ((mask << 10) | (bits & 0x3ff)) ^ 0x5412;
  }

  const MASKS = [
    (r, c) => (r + c) % 2 === 0,
    (r, c) => r % 2 === 0,
    (r, c) => c % 3 === 0,
    (r, c) => (r + c) % 3 === 0,
    (r, c) => (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0,
    (r, c) => ((r * c) % 2) + ((r * c) % 3) === 0,
    (r, c) => (((r * c) % 2) + ((r * c) % 3)) % 2 === 0,
    (r, c) => (((r + c) % 2) + ((r * c) % 3)) % 2 === 0,
  ];

  function blank(size) {
    const matrix = [];
    const reserved = [];
    for (let row = 0; row < size; row++) {
      matrix.push(new Array(size).fill(false));
      reserved.push(new Array(size).fill(false));
    }
    return { matrix: matrix, reserved: reserved };
  }

  function mark(mod, row, col, value) {
    const n = mod.matrix.length;
    if (row < 0 || col < 0 || row >= n || col >= n) return;
    mod.matrix[row][col] = Boolean(value);
    mod.reserved[row][col] = true;
  }

  function hold(mod, row, col) {
    const n = mod.matrix.length;
    if (row < 0 || col < 0 || row >= n || col >= n) return;
    mod.reserved[row][col] = true;
  }

  function placeFinder(mod, row, col) {
    for (let r = 0; r < 7; r++) {
      for (let c = 0; c < 7; c++) {
        const edge = r === 0 || r === 6 || c === 0 || c === 6;
        const core = r >= 2 && r <= 4 && c >= 2 && c <= 4;
        mark(mod, row + r, col + c, edge || core);
      }
    }
    for (let i = -1; i <= 7; i++) {
      mark(mod, row + i, col - 1, false);
      mark(mod, row + i, col + 7, false);
      mark(mod, row - 1, col + i, false);
      mark(mod, row + 7, col + i, false);
    }
  }

  function placeAlignment(mod, centers) {
    if (!centers.length) return;
    const first = centers[0];
    const last = centers[centers.length - 1];
    centers.forEach((row) => {
      centers.forEach((col) => {
        if ((row === first && col === first) || (row === first && col === last) || (row === last && col === first)) return;
        for (let i = -2; i <= 2; i++) {
          for (let j = -2; j <= 2; j++) {
            const edge = Math.max(Math.abs(i), Math.abs(j)) === 2;
            mark(mod, row + i, col + j, edge || (i === 0 && j === 0));
          }
        }
      });
    });
  }

  function placeFormat(mod, mask, write) {
    const bits = formatBits(mask);
    const n = mod.matrix.length;
    const put = (row, col, index) => {
      const value = ((bits >>> index) & 1) === 1;
      if (write) mark(mod, row, col, value);
      else hold(mod, row, col);
    };
    for (let i = 0; i <= 5; i++) put(i, 8, i);
    put(7, 8, 6);
    put(8, 8, 7);
    put(8, 7, 8);
    for (let i = 9; i < 15; i++) put(8, 14 - i, i);
    for (let i = 0; i < 8; i++) put(8, n - 1 - i, i);
    for (let i = 8; i < 15; i++) put(n - 15 + i, 8, i);
  }

  function drawCodewords(mod, codewords, mask) {
    const bits = [];
    codewords.forEach((word) => {
      for (let b = 7; b >= 0; b--) bits.push((word >>> b) & 1);
    });
    const n = mod.matrix.length;
    let index = 0;
    let upward = true;
    for (let right = n - 1; right >= 1; right -= 2) {
      if (right === 6) right = 5;
      for (let vert = 0; vert < n; vert++) {
        const row = upward ? n - 1 - vert : vert;
        for (let k = 0; k < 2; k++) {
          const col = right - k;
          if (mod.reserved[row][col]) continue;
          let dark = index < bits.length ? bits[index] === 1 : false;
          index += 1;
          if (MASKS[mask](row, col)) dark = !dark;
          mod.matrix[row][col] = dark;
        }
      }
      upward = !upward;
    }
  }

  function penalty(matrix) {
    const n = matrix.length;
    let score = 0;
    function runs(get) {
      for (let i = 0; i < n; i++) {
        let run = 1;
        for (let j = 1; j < n; j++) {
          if (get(i, j) === get(i, j - 1)) {
            run += 1;
            if (run === 5) score += 3;
            else if (run > 5) score += 1;
          } else run = 1;
        }
      }
    }
    runs((row, col) => matrix[row][col]);
    runs((col, row) => matrix[row][col]);
    for (let row = 0; row < n - 1; row++) {
      for (let col = 0; col < n - 1; col++) {
        const value = matrix[row][col];
        if (value === matrix[row][col + 1] && value === matrix[row + 1][col] && value === matrix[row + 1][col + 1]) score += 3;
      }
    }
    const finderA = [0, 0, 0, 0, 1, 0, 1, 1, 1, 0, 1];
    const finderB = [1, 0, 1, 1, 1, 0, 1, 0, 0, 0, 0];
    function lineScore(line) {
      for (let i = 0; i <= line.length - 11; i++) {
        let a = true;
        let b = true;
        for (let k = 0; k < 11; k++) {
          if (line[i + k] !== finderA[k]) a = false;
          if (line[i + k] !== finderB[k]) b = false;
        }
        if (a || b) score += 40;
      }
    }
    for (let row = 0; row < n; row++) lineScore(matrix[row].map((cell) => (cell ? 1 : 0)));
    for (let col = 0; col < n; col++) {
      const line = [];
      for (let row = 0; row < n; row++) line.push(matrix[row][col] ? 1 : 0);
      lineScore(line);
    }
    let dark = 0;
    for (let row = 0; row < n; row++) {
      for (let col = 0; col < n; col++) if (matrix[row][col]) dark += 1;
    }
    score += 10 * Math.floor(Math.abs((dark * 100) / (n * n) - 50) / 5);
    return score;
  }

  function renderMatrix(version, codewords, mask) {
    const spec = SPECS[version];
    const mod = blank(spec.size);
    const n = spec.size;
    placeFinder(mod, 0, 0);
    placeFinder(mod, 0, n - 7);
    placeFinder(mod, n - 7, 0);
    placeAlignment(mod, spec.align);
    for (let i = 0; i < n; i++) {
      if (!mod.reserved[6][i]) mark(mod, 6, i, i % 2 === 0);
      if (!mod.reserved[i][6]) mark(mod, i, 6, i % 2 === 0);
    }
    mark(mod, 4 * version + 9, 8, true);
    placeFormat(mod, mask, false);
    drawCodewords(mod, codewords, mask);
    placeFormat(mod, mask, true);
    return mod.matrix;
  }

  function qrMatrix(text) {
    const bytes = utf8Bytes(String(text || ''));
    if (!bytes.length || bytes.length > 80) return null;
    const version = pickVersion(bytes.length);
    if (!version) return null;
    const spec = SPECS[version];
    const data = encodeBytes(bytes, spec.data);
    if (!data) return null;
    const size = spec.data / spec.blocks;
    const parts = [];
    for (let i = 0; i < spec.blocks; i++) parts.push(data.slice(i * size, (i + 1) * size));
    const ecc = parts.map((part) => rsRemainder(part, spec.ecc));
    const stream = [];
    for (let i = 0; i < size; i++) parts.forEach((part) => stream.push(part[i]));
    for (let i = 0; i < spec.ecc; i++) ecc.forEach((part) => stream.push(part[i]));
    let best = null;
    let bestScore = Infinity;
    for (let mask = 0; mask < 8; mask++) {
      const matrix = renderMatrix(version, stream, mask);
      const score = penalty(matrix);
      if (score < bestScore) {
        bestScore = score;
        best = matrix;
      }
    }
    return best;
  }

  let host = null;
  let guide = null;
  let sheet = null;
  let guideBody = null;
  let guideNav = null;
  let skipBtn = null;
  let dots = null;
  let stepCount = null;
  let mealRoot = null;
  let mealStats = null;
  let mealAdd = null;
  let goalInput = null;
  let copyTimer = 0;
  const memory = {
    step: 0,
    maxStep: 0,
    wizard: false,
    panel: 'menu',
    stack: [],
    plan: null,
    calc: emptyCalc(),
    result: null,
    customBlocks: '',
    usage: '',
    swatch: 'green',
    tableTab: 'protein',
    tableQuery: '',
    exampleBlocks: 3,
    examplePick: { protein: 'chicken-breast', carbohydrate: 'chickpeas-cooked', fat: 'almonds' },
    device: '',
    eraseArmed: false,
    intro: { status: '', step: 0, max: 0 },
  };

  function lang() {
    const value = host && host.getLang ? host.getLang() : 'bg';
    return value === 'en' ? 'en' : 'bg';
  }

  function L() {
    return COPY[lang()];
  }

  function formatNum(value, digits) {
    return new Intl.NumberFormat(lang() === 'bg' ? 'bg-BG' : 'en-GB', {
      maximumFractionDigits: digits,
      minimumFractionDigits: digits,
    }).format(value);
  }

  function el(tag, attrs, children) {
    const node = document.createElement(tag);
    const props = attrs || {};
    Object.keys(props).forEach((key) => {
      const value = props[key];
      if (value == null || value === false) return;
      if (key === 'class') node.className = value;
      else if (key === 'text') node.textContent = String(value);
      else if (key === 'value') node.value = String(value);
      else if (key === 'disabled' || key === 'checked' || key === 'hidden') node[key] = true;
      else node.setAttribute(key, value === true ? '' : String(value));
    });
    (children || []).forEach((child) => {
      if (child == null || child === false) return;
      if (Array.isArray(child)) {
        child.forEach((item) => {
          if (item != null && item !== false) node.append(item.nodeType ? item : document.createTextNode(String(item)));
        });
        return;
      }
      node.append(child.nodeType ? child : document.createTextNode(String(child)));
    });
    return node;
  }

  function para(text, className) {
    return el('p', { class: className || null, text: text });
  }

  function bullets(items) {
    return el('ul', { class: 'bullets' }, items.map((item) => el('li', { text: item })));
  }

  function link(href, label) {
    return el('a', { href: href, target: '_blank', rel: 'noopener noreferrer', text: label });
  }

  function disclosure(summary, nodes) {
    const details = el('details', { class: 'more' });
    details.append(el('summary', { text: summary }));
    const box = el('div', { class: 'more-body' });
    nodes.forEach((node) => box.append(node));
    details.append(box);
    return details;
  }

  function writeStore(patch) {
    try {
      host.write(patch);
    } catch (error) {
      /* storage can be full or blocked; the screen still works for this visit */
    }
    paintChip();
  }

  function hasPlan() {
    return !!(memory.plan && memory.plan.dailyBlocks >= 1 && memory.plan.meals && memory.plan.meals.length);
  }

  function paintChip() {
    const chip = document.getElementById('open-plan');
    if (!chip) return;
    const pack = L();
    const plan = memory.plan;
    if (plan && plan.dailyBlocks) {
      const n = plan.dailyBlocks;
      chip.textContent = n === 1 ? '1 ' + pack.perDayOne : n + ' ' + pack.perDay;
    } else chip.textContent = pack.myPlan;
  }

  function publicUrl() {
    const name = String(location.hostname || '').replace(/^www\./, '');
    if (name === 'thexcoder.com' || name === 'raychev.github.io') {
      const url = new URL('./', location.href);
      url.hash = '';
      url.search = '';
      return url.href;
    }
    return PUBLIC_URL;
  }

  function foodById(id) {
    const list = host && host.getProducts ? host.getProducts() || [] : [];
    for (let i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
    for (let i = 0; i < DEMO.length; i++) if (DEMO[i].id === id) return DEMO[i];
    return null;
  }

  function foodName(product) {
    if (!product) return '';
    return lang() === 'bg' ? product.nameBg : product.nameEn;
  }

  function amountText(product) {
    if (!product) return '';
    if (product.notCounted) return L().notCounted;
    if (host && host.formatAmount) return host.formatAmount(product);
    return '';
  }

  function scaledAmount(product, blocks) {
    if (!product || product.notCounted || product.quantity == null) return amountText(product);
    return host.formatAmount(Object.assign({}, product, { quantity: product.quantity * blocks }));
  }

  function chickpeaAmount() {
    const food = foodById('chickpeas-cooked');
    const quantity = food && food.quantity != null ? food.quantity : 40;
    const shown = amountText(food || { quantity: quantity, unit: 'g' });
    return L().gramsNote.replace('{amount}', shown).replace('{amount}', shown);
  }

  function dot(color) {
    const pack = L();
    return el('span', {
      class: 'dot ' + (color || 'neutral'),
      text: color ? pack.letter[color] : '–',
      title: color ? pack.colorName[color] : '',
    });
  }

  function fillLang(container) {
    const pack = L();
    container.append(para(pack.langHello, 'lede'));
    const bg = el('button', { type: 'button', class: 'choice', lang: 'bg', text: 'Български' });
    const en = el('button', { type: 'button', class: 'choice', lang: 'en', text: 'English' });
    bg.addEventListener('click', () => chooseLang('bg'));
    en.addEventListener('click', () => chooseLang('en'));
    const skipAll = el('button', { type: 'button', class: 'skip-all', text: pack.skipAll });
    skipAll.addEventListener('click', skipIntro);
    container.append(bg, en, skipAll, para(pack.langHint, 'fine'));
  }

  function chooseLang(code) {
    host.setLang(code);
    go(1);
  }

  function fillPrivacy(container, erase) {
    const pack = L();
    container.append(para(pack.privacyLede, 'lede'), bullets(pack.privacyItems), para(pack.privacyBody), para(pack.privacyLoss), para(pack.privacyStay));
    if (!erase) return;
    const box = el('div', { class: 'erase-box' });
    if (!memory.eraseArmed) {
      const button = el('button', { type: 'button', class: 'soft', text: pack.erase });
      button.addEventListener('click', () => {
        memory.eraseArmed = true;
        paintSheet(false);
      });
      box.append(button);
    } else {
      box.append(para(pack.eraseConfirm, 'fine'));
      const yes = el('button', { type: 'button', class: 'primary', text: pack.eraseYes });
      const no = el('button', { type: 'button', class: 'soft', text: pack.eraseNo });
      yes.addEventListener('click', erasePersonal);
      no.addEventListener('click', () => {
        memory.eraseArmed = false;
        paintSheet(false);
      });
      box.append(yes, no);
    }
    container.append(box);
  }

  function fillIdea(container) {
    const pack = L();
    const links = el('div', { class: 'link-list' });
    pack.links.slice(0, 3).forEach((item) => links.append(link(item[0], item[1])));
    container.append(
      para(pack.ideaLede, 'lede'),
      para(pack.ideaBody),
      para(pack.ideaZone),
      bullets(pack.goals),
      para(pack.ideaFine, 'fine'),
      disclosure(pack.more, [links, para(pack.books, 'fine')])
    );
  }

  function fillBlocks(container) {
    const pack = L();
    const eq = el('div', { class: 'eq' });
    eq.append(el('span', { class: 'pill', text: pack.proteinPill }), el('i', { text: '+' }), el('span', { class: 'pill', text: pack.carbPill }), el('i', { text: '+' }), el('span', { class: 'pill', text: pack.fatPill }));
    container.append(para(pack.blockLede, 'lede'), eq, para(pack.fatLean), para(pack.fatOther), para(pack.rule, 'rule'), para(pack.three), para(chickpeaAmount()));
  }

  function methodSentence(result) {
    const pack = L();
    const fat = formatNum(result.bodyFat, result.method === 'known' ? 1 : 1);
    const activity = pack.activityName[result.activity];
    const template = result.method === 'known' ? pack.methodKnown : result.method === 'navy' ? pack.methodNavy : pack.methodRough;
    return template.replace('{fat}', fat).replace('{activity}', activity);
  }

  function paintResult(box) {
    if (!box) return;
    box.replaceChildren();
    const result = memory.result;
    if (!result) return;
    const pack = L();
    if (!result.ok) {
      box.append(el('p', { class: 'alert', role: 'alert', text: pack.error[result.error] || pack.error.range }));
      return;
    }
    const callout = el('p', { class: 'callout' });
    callout.append(el('strong', { text: String(result.blocks) }));
    callout.append(el('span', { text: result.blocks === 1 ? pack.blockOne : pack.blockMany }));
    box.append(callout, para(pack.yourIntake, 'center'), para(methodSentence(result), 'fine'));
    if (Math.abs(result.raw - result.blocks) >= 0.05) box.append(para(pack.rounded.replace('{n}', formatNum(result.raw, 1)), 'fine'));
    if (result.belowFloor) {
      const who = result.floor === 11 ? pack.floorWomen : pack.floorMen;
      box.append(para(pack.floorNote.replace('{n}', String(result.floor)).replace('{who}', who), 'fine'));
    }
    box.append(para(pack.resultFine, 'fine'));
  }

  function runCalc() {
    memory.result = assess(toInput(memory.calc));
    if (memory.calc.saveBody) persistBody();
  }

  function persistBody() {
    if (!memory.calc.saveBody) {
      writeStore({ body: null });
      return;
    }
    const calc = memory.calc;
    writeStore({
      body: {
        age: calc.age,
        sex: calc.sex,
        weight: calc.weight,
        height: calc.height,
        activity: calc.activity,
        bodyFat: calc.bodyFat,
        neck: calc.neck,
        waist: calc.waist,
        hip: calc.hip,
      },
    });
  }

  function setCalcError(message) {
    const boxes = document.querySelectorAll('[data-result]');
    boxes.forEach((box) => {
      box.replaceChildren(el('p', { class: 'alert', role: 'alert', text: message }));
    });
  }

  function fillCalc(container) {
    const pack = L();
    const calc = memory.calc;
    container.append(para(pack.calcLede, 'lede'));
    const age = el('input', { type: 'number', inputmode: 'numeric', min: '1', max: '100', step: '1', value: calc.age, autocomplete: 'off' });
    const weight = el('input', { type: 'number', inputmode: 'decimal', min: '35', max: '250', step: '0.1', value: calc.weight, autocomplete: 'off' });
    const height = el('input', { type: 'number', inputmode: 'numeric', min: '130', max: '230', step: '1', value: calc.height, autocomplete: 'off' });
    const fat = el('input', { type: 'number', inputmode: 'decimal', min: '4', max: '60', step: '0.1', value: calc.bodyFat, autocomplete: 'off' });
    const neck = el('input', { type: 'number', inputmode: 'decimal', min: '20', max: '60', step: '0.5', value: calc.neck, autocomplete: 'off' });
    const waist = el('input', { type: 'number', inputmode: 'decimal', min: '40', max: '200', step: '0.5', value: calc.waist, autocomplete: 'off' });
    const hip = el('input', { type: 'number', inputmode: 'decimal', min: '50', max: '200', step: '0.5', value: calc.hip, autocomplete: 'off' });
    const sexRow = el('div', { class: 'segment', role: 'group', 'aria-label': pack.sex });
    const female = el('button', { type: 'button', text: pack.female, 'aria-pressed': calc.sex === 'f' ? 'true' : 'false' });
    const male = el('button', { type: 'button', text: pack.male, 'aria-pressed': calc.sex === 'm' ? 'true' : 'false' });
    sexRow.append(female, male);
    const select = el('select');
    select.append(el('option', { value: '', text: pack.activityPick }));
    ACTIVITY.forEach((item) => {
      const option = el('option', { value: item[0], text: pack.activityName[item[0]] });
      if (calc.activity === item[0]) option.selected = true;
      select.append(option);
    });
    const hint = para(calc.activity ? pack.activityHint[calc.activity] : '', 'fine');
    const hipField = field(pack.hip, hip);
    hipField.hidden = calc.sex !== 'f';

    function watch(input, key) {
      input.addEventListener('input', () => {
        memory.calc[key] = input.value;
        memory.result = null;
        const box = container.querySelector('[data-result]');
        if (box) box.replaceChildren();
        if (memory.calc.saveBody) persistBody();
      });
    }
    watch(age, 'age');
    watch(weight, 'weight');
    watch(height, 'height');
    watch(fat, 'bodyFat');
    watch(neck, 'neck');
    watch(waist, 'waist');
    watch(hip, 'hip');

    function pickSex(value) {
      memory.calc.sex = value;
      memory.result = null;
      female.setAttribute('aria-pressed', value === 'f' ? 'true' : 'false');
      male.setAttribute('aria-pressed', value === 'm' ? 'true' : 'false');
      hipField.hidden = value !== 'f';
      const box = container.querySelector('[data-result]');
      if (box) box.replaceChildren();
      if (memory.calc.saveBody) persistBody();
    }
    female.addEventListener('click', () => pickSex('f'));
    male.addEventListener('click', () => pickSex('m'));
    select.addEventListener('change', () => {
      memory.calc.activity = select.value;
      hint.textContent = select.value ? pack.activityHint[select.value] : '';
      memory.result = null;
      const box = container.querySelector('[data-result]');
      if (box) box.replaceChildren();
      if (memory.calc.saveBody) persistBody();
    });

    const save = el('input', { type: 'checkbox' });
    save.checked = calc.saveBody;
    save.addEventListener('change', () => {
      memory.calc.saveBody = save.checked;
      persistBody();
    });
    const saveLabel = el('label', { class: 'check' }, [save, el('span', { text: pack.saveBody })]);
    const calcButton = el('button', { type: 'button', class: 'primary', text: pack.calculate });
    const result = el('div', { 'data-result': 'true', 'aria-live': 'polite' });
    calcButton.addEventListener('click', () => {
      runCalc();
      paintResult(result);
    });
    const custom = el('input', { type: 'number', inputmode: 'numeric', min: '1', max: String(BLOCK_MAX), step: '1', value: memory.customBlocks, autocomplete: 'off' });
    custom.addEventListener('input', () => {
      memory.customBlocks = custom.value;
    });
    const use = el('button', { type: 'button', class: 'soft', text: pack.useNumber });
    use.addEventListener('click', () => {
      const value = num(memory.customBlocks);
      if (value == null) {
        setCalcError(pack.needNumber);
        return;
      }
      acceptBlocks(value);
    });
    const skip = el('button', { type: 'button', class: 'text-btn', text: pack.noPlan });
    skip.addEventListener('click', () => {
      if (memory.wizard) go(6);
      else if (sheet && sheet.open) sheet.close();
    });
    const measure = el('details', { class: 'more' });
    if (calc.neck || calc.waist || calc.hip) measure.open = true;
    measure.append(el('summary', { text: pack.measureToggle }));
    measure.append(el('div', { class: 'more-body' }, [
      para(pack.measureHelp, 'fine'),
      field(pack.neck, neck),
      field(pack.waist, waist),
      hipField,
      para(pack.roughHint, 'fine'),
    ]));
    const formulaLinks = el('div', { class: 'link-list' });
    formulaLinks.append(link(pack.links[3][0], pack.links[3][1]));
    container.append(
      el('div', { class: 'pair' }, [field(pack.age, age), field(pack.sex, sexRow)]),
      el('div', { class: 'pair' }, [field(pack.weight, weight), field(pack.height, height)]),
      field(pack.activity, select),
      hint,
      field(pack.bodyFat, fat),
      para(pack.bodyFatHint, 'fine'),
      measure,
      saveLabel,
      calcButton,
      result,
      el('div', { class: 'custom-row' }, [field(pack.ownBlocks, custom), use]),
      skip,
      disclosure(pack.formulaToggle, [para(pack.formula, 'fine'), formulaLinks]),
      para(pack.medical, 'fine')
    );
    paintResult(result);
  }

  function field(label, control) {
    const wrap = el('div', { class: 'field' });
    wrap.append(el('span', { text: label }), control);
    return wrap;
  }

  function applyGoal(n) {
    const blocks = Math.round(n);
    if (!memory.plan) {
      memory.plan = { dailyBlocks: blocks, meals: buildMeals(blocks), pristine: true };
    } else if (memory.plan.pristine) {
      const next = buildMeals(blocks);
      if (next.length === memory.plan.meals.length) {
        memory.plan.meals.forEach((meal, index) => {
          meal.blocks = next[index].blocks;
          meal.manual = false;
        });
      } else memory.plan.meals = next;
      memory.plan.dailyBlocks = blocks;
      memory.plan.pristine = true;
    } else {
      memory.plan.dailyBlocks = blocks;
      reflowMeals(memory.plan.meals, blocks, -1);
    }
    writeStore({ plan: clonePlan(memory.plan) });
  }

  function clonePlan(plan) {
    return JSON.parse(JSON.stringify(plan));
  }

  function acceptBlocks(n) {
    const blocks = Math.round(n);
    if (!(blocks >= 1 && blocks <= BLOCK_MAX)) {
      setCalcError(L().blockRange);
      return;
    }
    persistBody();
    applyGoal(blocks);
    if (memory.wizard) {
      go(5);
      return;
    }
    if (memory.stack.length && memory.stack[memory.stack.length - 1] === 'plan') memory.stack.pop();
    memory.panel = 'plan';
    if (sheet && !sheet.open) sheet.showModal();
    paintSheet(true);
  }

  function commitMealFields() {
    if (!mealRoot || !mealRoot.isConnected || !memory.plan) return;
    const pack = L();
    mealRoot.querySelectorAll('[data-id]').forEach((row) => {
      const meal = memory.plan.meals.find((item) => item.id === row.getAttribute('data-id'));
      if (!meal) return;
      const time = row.querySelector('input[type="time"]');
      const name = row.querySelector('input[type="text"]');
      if (time && time.value) meal.time = time.value;
      if (name) {
        const fallback = pack.mealName[meal.nameKey] || pack.mealName.meal;
        meal.customName = name.value.trim() === fallback ? '' : cleanText(name.value, 40);
      }
    });
  }

  function mealTitle(meal) {
    const pack = L();
    return meal.customName || pack.mealName[meal.nameKey] || pack.mealName.meal;
  }

  function paintMealList() {
    if (!mealRoot || !memory.plan) return;
    const pack = L();
    const plan = memory.plan;
    const distributed = plan.meals.reduce((sum, meal) => sum + meal.blocks, 0);
    const remaining = plan.dailyBlocks - distributed;
    mealStats.replaceChildren();
    mealStats.append(stat(pack.goal, String(plan.dailyBlocks), ''));
    mealStats.append(stat(pack.distributed, String(distributed), ''));
    const leftValue = remaining < 0 ? '−' + Math.abs(remaining) : String(remaining);
    mealStats.append(stat(pack.left, leftValue, remaining === 0 ? 'is-ok' : 'is-bad'));
    if (goalInput && document.activeElement !== goalInput) goalInput.value = String(plan.dailyBlocks);
    mealRoot.replaceChildren();
    plan.meals.forEach((meal, index) => {
      const time = el('input', { type: 'time', value: meal.time });
      const name = el('input', { type: 'text', value: mealTitle(meal), maxlength: '40' });
      time.addEventListener('change', () => {
        meal.time = time.value || meal.time;
        writeStore({ plan: clonePlan(memory.plan) });
      });
      name.addEventListener('change', () => {
        const fallback = pack.mealName[meal.nameKey] || pack.mealName.meal;
        meal.customName = name.value.trim() === fallback ? '' : cleanText(name.value, 40);
        writeStore({ plan: clonePlan(memory.plan) });
      });
      const down = el('button', { type: 'button', class: 'stepper', text: '−', 'aria-label': pack.less });
      const up = el('button', { type: 'button', class: 'stepper', text: '+', 'aria-label': pack.moreBlocks });
      const blocks = el('input', { class: 'blocks-input', type: 'number', 'data-blocks': 'true', inputmode: 'numeric', min: '0', max: String(BLOCK_MAX), step: '1', value: String(meal.blocks) });
      down.addEventListener('click', () => setBlocks(index, meal.blocks - 1));
      up.addEventListener('click', () => setBlocks(index, meal.blocks + 1));
      blocks.addEventListener('change', () => {
        const value = num(blocks.value);
        if (value == null) {
          blocks.value = String(meal.blocks);
          return;
        }
        setBlocks(index, value);
      });
      const lock = el('button', {
        type: 'button',
        class: 'mini',
        text: meal.manual ? pack.manual : pack.auto,
        'aria-pressed': meal.manual ? 'true' : 'false',
        'aria-label': meal.manual ? pack.manualHelp : pack.autoHelp,
      });
      lock.addEventListener('click', () => toggleManual(index));
      const remove = el('button', { type: 'button', class: 'mini', text: pack.removeMeal });
      remove.disabled = plan.meals.length <= 1;
      remove.addEventListener('click', () => removeMeal(index));
      const row = el('div', { class: 'meal', 'data-id': meal.id });
      row.append(
        el('div', { class: 'meal-line' }, [time, name]),
        el('div', { class: 'meal-line2' }, [down, blocks, up, lock, remove])
      );
      mealRoot.append(row);
    });
    if (mealAdd) mealAdd.hidden = plan.meals.length >= 8;
    let note = mealStats.parentNode && mealStats.parentNode.querySelector('[data-gap]');
    if (!note && mealStats.parentNode) {
      note = para('', 'fine');
      note.setAttribute('data-gap', 'true');
      mealStats.insertAdjacentElement('afterend', note);
    }
    if (note) note.textContent = remaining === 0 ? '' : pack.goalStays;
  }

  function stat(label, value, extra) {
    const node = el('div', { class: 'stat ' + (extra || '') });
    node.append(el('span', { text: label }), el('strong', { text: value }));
    return node;
  }

  function setBlocks(index, value) {
    commitMealFields();
    const meal = memory.plan.meals[index];
    if (!meal) return;
    meal.blocks = Math.max(0, Math.min(BLOCK_MAX, Math.round(value)));
    meal.manual = true;
    memory.plan.pristine = false;
    reflowMeals(memory.plan.meals, memory.plan.dailyBlocks, index);
    writeStore({ plan: clonePlan(memory.plan) });
    paintMealList();
  }

  function toggleManual(index) {
    commitMealFields();
    const meal = memory.plan.meals[index];
    meal.manual = !meal.manual;
    memory.plan.pristine = false;
    if (!meal.manual) reflowMeals(memory.plan.meals, memory.plan.dailyBlocks, -1);
    writeStore({ plan: clonePlan(memory.plan) });
    paintMealList();
  }

  function addMeal() {
    if (!memory.plan || memory.plan.meals.length >= 8) return;
    commitMealFields();
    const last = memory.plan.meals[memory.plan.meals.length - 1];
    memory.plan.meals.push({
      id: mealId(),
      time: shiftTime(last ? last.time : '12:00', 90),
      nameKey: 'meal',
      customName: '',
      blocks: 0,
      manual: false,
    });
    memory.plan.pristine = false;
    reflowMeals(memory.plan.meals, memory.plan.dailyBlocks, -1);
    writeStore({ plan: clonePlan(memory.plan) });
    paintMealList();
  }

  function removeMeal(index) {
    if (!memory.plan || memory.plan.meals.length <= 1) return;
    commitMealFields();
    memory.plan.meals.splice(index, 1);
    memory.plan.pristine = false;
    reflowMeals(memory.plan.meals, memory.plan.dailyBlocks, -1);
    writeStore({ plan: clonePlan(memory.plan) });
    paintMealList();
  }

  function fillMeals(container) {
    const pack = L();
    container.append(para(pack.mealsLede, 'lede'));
    mealStats = el('div', { class: 'stats', 'aria-live': 'polite' });
    goalInput = el('input', { id: 'goal-blocks', type: 'number', inputmode: 'numeric', min: '1', max: String(BLOCK_MAX), step: '1', value: String(memory.plan.dailyBlocks) });
    goalInput.addEventListener('change', () => {
      const value = num(goalInput.value);
      if (value == null || value < 1 || value > BLOCK_MAX) {
        goalInput.value = String(memory.plan.dailyBlocks);
        return;
      }
      commitMealFields();
      memory.plan.pristine = memory.plan.pristine && memory.plan.meals.every((meal) => !meal.manual);
      applyGoal(value);
      paintMealList();
    });
    mealRoot = el('div', { class: 'meals' });
    mealAdd = el('button', { type: 'button', class: 'soft add-meal', text: pack.addMeal });
    mealAdd.addEventListener('click', addMeal);
    container.append(mealStats, field(pack.goal, goalInput), mealRoot, mealAdd, para(pack.mealsNote, 'fine'), para(pack.mealsTrack, 'fine'));
    paintMealList();
  }

  function fillPlanEmpty(container) {
    const pack = L();
    const open = el('button', { type: 'button', class: 'primary', text: pack.openCalc });
    open.addEventListener('click', () => {
      if (memory.wizard) {
        go(4);
        return;
      }
      memory.stack.push('plan');
      memory.panel = 'calc';
      paintSheet(true);
    });
    const input = el('input', { type: 'number', inputmode: 'numeric', min: '1', max: String(BLOCK_MAX), step: '1', value: memory.customBlocks, autocomplete: 'off' });
    input.addEventListener('input', () => {
      memory.customBlocks = input.value;
    });
    const use = el('button', { type: 'button', class: 'soft', text: pack.useNumber });
    use.addEventListener('click', () => {
      const value = num(memory.customBlocks);
      if (value == null) return;
      acceptBlocks(value);
    });
    container.append(para(pack.emptyPlan, 'lede'), open, el('div', { class: 'custom-row' }, [field(pack.ownBlocks, input), use]));
  }

  function fillPlan(container) {
    if (!hasPlan()) {
      fillPlanEmpty(container);
      return;
    }
    fillMeals(container);
  }

  function colorAllows(filter, color) {
    if (!color) return filter === 'red';
    return RANK[color] <= RANK[filter];
  }

  function fillColors(container) {
    const pack = L();
    const filters = el('div', { class: 'filters swatches', role: 'radiogroup', 'aria-label': pack.filterTry });
    ['green', 'orange', 'red'].forEach((color) => {
      const button = el('button', {
        type: 'button',
        role: 'radio',
        'data-swatch': color,
        'aria-checked': memory.swatch === color ? 'true' : 'false',
        text: pack.filterName[color],
      });
      button.addEventListener('click', () => {
        memory.swatch = color;
        filters.querySelectorAll('[data-swatch]').forEach((item) => {
          item.setAttribute('aria-checked', item.getAttribute('data-swatch') === color ? 'true' : 'false');
        });
        container.querySelectorAll('[data-row-color]').forEach((row) => {
          row.hidden = !colorAllows(color, row.getAttribute('data-row-color'));
        });
      });
      filters.append(button);
    });
    const table = el('table', { class: 'demo' });
    const body = el('tbody');
    SWATCH_IDS.forEach((id) => {
      const food = foodById(id);
      if (!food) return;
      const row = el('tr', { 'data-row-color': food.color || '' });
      row.hidden = !colorAllows(memory.swatch, food.color);
      const cat = el('td', { class: 'cat' });
      cat.append(dot(food.color));
      row.append(cat, el('td', { text: foodName(food) }), el('td', { class: 'grams', text: amountText(food) }));
      body.append(row);
    });
    table.append(body);
    container.append(
      para(pack.colorsLede, 'lede'),
      el('h3', { text: pack.greenTitle }),
      para(pack.greenBody),
      el('h3', { text: pack.orangeTitle }),
      para(pack.orangeBody),
      el('h3', { text: pack.redTitle }),
      para(pack.redBody),
      para(pack.colorAim),
      para(pack.colorFine, 'fine'),
      el('h3', { text: pack.filterTitle }),
      bullets([pack.filterGreen, pack.filterOrange, pack.filterRed]),
      para(pack.filterTry, 'fine'),
      filters,
      table
    );
  }

  function fillTable(container) {
    const pack = L();
    const tabs = el('div', { class: 'demo-tabs', role: 'group' });
    const search = el('input', { type: 'search', value: memory.tableQuery, placeholder: pack.searchDemo, 'aria-label': pack.searchDemo, autocomplete: 'off' });
    const table = el('table', { class: 'demo' });
    const body = el('tbody');
    table.append(body);
    const empty = para('', 'fine');
    function paintTabs() {
      tabs.replaceChildren();
      GROUPS.forEach((group) => {
        const button = el('button', {
          type: 'button',
          text: pack.groupName[group],
          'aria-pressed': memory.tableTab === group ? 'true' : 'false',
        });
        button.addEventListener('click', () => {
          memory.tableTab = group;
          paintTabs();
          paintRows();
        });
        tabs.append(button);
      });
    }
    function paintRows() {
      body.replaceChildren();
      const query = memory.tableQuery.trim().toLocaleLowerCase(lang() === 'bg' ? 'bg' : 'en');
      let shown = 0;
      DEMO.forEach((spec) => {
        if (spec.group !== memory.tableTab) return;
        const food = foodById(spec.id) || spec;
        const name = foodName(food);
        if (query && name.toLocaleLowerCase(lang() === 'bg' ? 'bg' : 'en').indexOf(query) === -1) return;
        shown += 1;
        const row = el('tr');
        const cat = el('td', { class: 'cat' });
        cat.append(dot(food.color));
        row.append(cat, el('td', { text: name }), el('td', { class: 'grams', text: amountText(food) }));
        body.append(row);
      });
      empty.textContent = shown ? '' : pack.noMatch;
    }
    search.addEventListener('input', () => {
      memory.tableQuery = search.value;
      paintRows();
    });
    paintTabs();
    paintRows();
    container.append(
      para(pack.tableLede, 'lede'),
      bullets(GROUPS.map((group) => pack.groupName[group] + ' — ' + pack.groupHelp[group])),
      tabs,
      search,
      table,
      empty,
      exampleBox(),
      disclosure(pack.moreTools, [
        bullets([pack.toolSearch, pack.toolFilters, pack.toolType, pack.toolParen, pack.toolPress]),
      ])
    );
  }

  function exampleBox() {
    const pack = L();
    const box = el('div', { class: 'example' });
    box.append(el('h3', { text: pack.exampleTitle }));
    const blocks = el('input', { type: 'number', inputmode: 'numeric', min: '1', max: '6', step: '1', value: String(memory.exampleBlocks) });
    const picks = {};
    ['protein', 'carbohydrate', 'fat'].forEach((group) => {
      const select = el('select');
      DEMO.filter((item) => item.group === group && !item.notCounted).forEach((item) => {
        const food = foodById(item.id) || item;
        const option = el('option', { value: item.id, text: foodName(food) });
        if (memory.examplePick[group] === item.id) option.selected = true;
        select.append(option);
      });
      select.addEventListener('change', () => {
        memory.examplePick[group] = select.value;
        paint();
      });
      picks[group] = select;
      box.append(field(pack.groupName[group], select));
    });
    blocks.addEventListener('input', () => {
      const value = num(blocks.value);
      if (value != null && value >= 1 && value <= 6) memory.exampleBlocks = Math.round(value);
      paint();
    });
    const out = el('div');
    function paint() {
      const count = memory.exampleBlocks;
      out.replaceChildren();
      ['protein', 'carbohydrate', 'fat'].forEach((group) => {
        const food = foodById(memory.examplePick[group]);
        if (!food) return;
        out.append(para(foodName(food) + ': ' + count + ' × ' + amountText(food) + ' = ' + scaledAmount(food, count)));
      });
    }
    paint();
    box.append(field(pack.blocksWord, blocks), out, para(pack.exampleNote, 'fine'), para(pack.fatAdjust, 'fine'));
    return box;
  }

  function ensureDevice() {
    if (memory.device) return;
    const info = host.installState ? host.installState() : { platform: 'android' };
    memory.device = info.platform || 'android';
  }

  function fillInstall(container, wizard) {
    const pack = L();
    const info = host.installState ? host.installState() : { canPrompt: false, standalone: false, platform: 'android' };
    ensureDevice();
    container.append(para(pack.installBrowser), para(pack.installApp));
    if (info.standalone) {
      container.append(para(pack.installed, 'rule'));
      container.append(para(pack.installOptional, 'fine'));
      return;
    }
    const select = el('select');
    ['ios', 'android', 'mac', 'windows', 'linux'].forEach((id) => {
      const option = el('option', { value: id, text: pack.deviceName[id] });
      if (memory.device === id) option.selected = true;
      select.append(option);
    });
    const steps = el('ol', { class: 'steps', id: 'install-steps' });
    function paintSteps() {
      steps.replaceChildren();
      (pack.steps[memory.device] || []).forEach((line) => steps.append(el('li', { text: line })));
    }
    select.addEventListener('change', () => {
      memory.device = select.value;
      paintSteps();
    });
    paintSteps();
    container.append(field(pack.device, select), steps, para(pack.installNames, 'fine'), para(pack.installOptional, 'fine'));
    if (!wizard && info.canPrompt) {
      const button = el('button', { type: 'button', class: 'primary', text: pack.install });
      button.addEventListener('click', onInstall);
      container.append(button);
    }
  }

  async function onInstall() {
    memory.usage = 'install';
    writeStore({ usage: 'install' });
    const info = host.installState ? host.installState() : { canPrompt: false };
    if (info.canPrompt && host.promptInstall) {
      const outcome = await host.promptInstall();
      if (outcome === 'accepted' && memory.wizard && memory.step === 8) go(9);
      return;
    }
    const steps = document.getElementById('install-steps');
    if (steps && steps.scrollIntoView) steps.scrollIntoView({ block: 'nearest' });
  }

  function fillDone(container) {
    const pack = L();
    container.append(para(pack.doneLede, 'lede'));
    const items = [];
    if (hasPlan()) {
      items.push(pack.summaryBlocks + ': ' + memory.plan.dailyBlocks);
      items.push(pack.summaryMeals + ': ' + memory.plan.meals.length);
    } else items.push(pack.noPlanDone);
    items.push(pack.summaryLang + ': ' + pack.languageName);
    if (memory.usage === 'browser') items.push(pack.summaryUse + ': ' + pack.useBrowserShort);
    if (memory.usage === 'install') items.push(pack.summaryUse + ': ' + pack.useInstallShort);
    container.append(bullets(items));
  }

  function fillQuick(container) {
    container.append(bullets(L().quickItems));
  }

  function fillSources(container) {
    const pack = L();
    const links = el('div', { class: 'link-list' });
    pack.links.forEach((item) => links.append(link(item[0], item[1])));
    container.append(para(pack.ideaFine, 'fine'), links, para(pack.books));
  }

  function fillShare(container) {
    const pack = L();
    const url = publicUrl();
    container.append(para(pack.shareLede, 'lede'));
    const canvas = el('canvas', { role: 'img', 'aria-label': pack.qrLabel });
    const card = el('div', { class: 'qr-card' });
    card.append(canvas);
    if (!drawQr(canvas, url)) card.append(para(url, 'fine'));
    const address = el('p', { class: 'qr-url', text: url });
    const copy = el('button', { type: 'button', class: 'soft', text: pack.copyLink });
    copy.addEventListener('click', () => copyLink(copy, url));
    const actions = el('div', { class: 'action-row' }, [copy]);
    if (navigator.share) {
      const share = el('button', { type: 'button', class: 'soft', text: pack.share });
      share.addEventListener('click', () => {
        navigator.share({ title: 'ZTable — Food Blocks', url: url }).catch(() => {});
      });
      actions.append(share);
    }
    const save = el('button', { type: 'button', class: 'primary', text: pack.saveQr });
    save.addEventListener('click', () => saveQr(canvas));
    actions.append(save);
    container.append(card, address, actions);
  }

  function drawQr(canvas, text) {
    const matrix = qrMatrix(text);
    if (!matrix || !canvas.getContext) return false;
    const quiet = 4;
    const n = matrix.length;
    const modules = n + quiet * 2;
    const scale = Math.max(4, Math.round(232 / modules));
    const size = modules * scale;
    const dpr = Math.min(window.devicePixelRatio || 1, 3);
    canvas.style.width = size + 'px';
    canvas.style.height = size + 'px';
    canvas.width = Math.round(size * dpr);
    canvas.height = Math.round(size * dpr);
    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, size, size);
    ctx.fillStyle = '#141510';
    for (let row = 0; row < n; row++) {
      for (let col = 0; col < n; col++) {
        if (!matrix[row][col]) continue;
        ctx.fillRect((col + quiet) * scale, (row + quiet) * scale, scale, scale);
      }
    }
    return true;
  }

  function copyLink(button, url) {
    const done = () => {
      button.textContent = L().copied;
      clearTimeout(copyTimer);
      copyTimer = setTimeout(() => {
        if (button.isConnected) button.textContent = L().copyLink;
      }, 1600);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(url).then(done).catch(() => fallbackCopy(url, done));
      return;
    }
    fallbackCopy(url, done);
  }

  function fallbackCopy(url, done) {
    const input = document.createElement('textarea');
    input.value = url;
    input.setAttribute('readonly', '');
    input.style.position = 'fixed';
    input.style.left = '-999px';
    document.body.append(input);
    input.select();
    try {
      document.execCommand('copy');
      done();
    } catch (error) {
      /* the address is still visible on the screen */
    }
    input.remove();
  }

  function saveQr(canvas) {
    if (!canvas.toBlob) return;
    canvas.toBlob((blob) => {
      if (!blob) return;
      const href = URL.createObjectURL(blob);
      const anchor = document.createElement('a');
      anchor.href = href;
      anchor.download = 'ztable.png';
      anchor.click();
      setTimeout(() => URL.revokeObjectURL(href), 1000);
    });
  }

  function fillMenu(container) {
    const pack = L();
    const list = el('div', { class: 'menu-list' });
    Object.keys(pack.menu).forEach((id) => {
      const button = el('button', { type: 'button', class: 'menu-item', text: pack.menu[id] });
      button.addEventListener('click', () => {
        if (id === 'replay') {
          replay();
          return;
        }
        memory.stack.push('menu');
        memory.panel = id;
        memory.eraseArmed = false;
        paintSheet(true);
      });
      list.append(button);
    });
    container.append(list);
  }

  function replay() {
    memory.step = 0;
    memory.maxStep = 0;
    if (sheet && sheet.open) sheet.close();
    openWizard(0);
  }

  function erasePersonal() {
    memory.plan = null;
    memory.calc = emptyCalc();
    memory.result = null;
    memory.usage = '';
    memory.customBlocks = '';
    memory.eraseArmed = false;
    memory.stack = [];
    memory.step = 0;
    memory.maxStep = 0;
    writeStore({ intro: null, plan: null, body: null, usage: null });
    if (sheet && sheet.open) sheet.close();
    openWizard(0);
  }

  function sheetTitle(pack) {
    if (memory.panel === 'menu') return pack.panel.info;
    if (memory.panel === 'share') return pack.panel.share;
    return pack.panel[memory.panel] || pack.panel.info;
  }

  function fillPanel(body) {
    const id = memory.panel;
    if (id === 'menu') fillMenu(body);
    else if (id === 'quick') fillQuick(body);
    else if (id === 'blocks') fillBlocks(body);
    else if (id === 'calc') fillCalc(body);
    else if (id === 'plan') fillPlan(body);
    else if (id === 'colors') fillColors(body);
    else if (id === 'table') fillTable(body);
    else if (id === 'install') fillInstall(body, false);
    else if (id === 'privacy') fillPrivacy(body, true);
    else if (id === 'sources') fillSources(body);
    else if (id === 'share') fillShare(body);
  }

  function paintSheet(moveFocus) {
    if (!sheet) return;
    commitMealFields();
    mealRoot = null;
    const pack = L();
    const showBack = memory.stack.length > 0;
    sheet.replaceChildren();
    const back = el('button', { type: 'button', class: 'icon-btn', text: '←', 'aria-label': pack.back });
    back.style.visibility = showBack ? 'visible' : 'hidden';
    if (!showBack) back.tabIndex = -1;
    back.addEventListener('click', () => {
      if (!memory.stack.length) return;
      memory.panel = memory.stack.pop();
      memory.eraseArmed = false;
      paintSheet(true);
    });
    const title = el('h2', { id: 'sheet-title', tabindex: '-1', text: sheetTitle(pack) });
    const close = el('button', { type: 'button', class: 'icon-btn', text: '×', 'aria-label': pack.close });
    close.addEventListener('click', () => sheet.close());
    const head = el('div', { class: 'dialog-head' }, [back, title, close]);
    const body = el('div', { class: 'dialog-body' });
    sheet.append(head, body);
    fillPanel(body);
    if (moveFocus) {
      const scroller = sheet.querySelector('.dialog-body');
      if (scroller) scroller.scrollTop = 0;
      title.focus();
    }
  }

  function openPanel(id) {
    if (memory.wizard && guide && guide.open) return;
    memory.stack = [];
    memory.panel = id;
    memory.eraseArmed = false;
    if (!sheet.open) sheet.showModal();
    paintSheet(true);
  }

  function typingInside(root) {
    const active = document.activeElement;
    return !!(active && root && root.contains(active) && /^(INPUT|TEXTAREA|SELECT)$/.test(active.tagName));
  }

  function paintWizard(moveFocus) {
    if (!guideBody) return;
    commitMealFields();
    mealRoot = null;
    const pack = L();
    const step = memory.step;
    skipBtn.textContent = pack.skip;
    skipBtn.setAttribute('aria-label', pack.skipAll);
    skipBtn.hidden = step === 9;
    stepCount.textContent = step + 1 + ' / 10';
    dots.setAttribute('aria-label', pack.progress);
    dots.replaceChildren();
    for (let i = 0; i < 10; i++) {
      const attrs = {
        type: 'button',
        class: 'guide-dot' + (i === step ? ' is-current' : ''),
        'aria-label': pack.stepLabel + ' ' + (i + 1),
      };
      if (i === step) attrs['aria-current'] = 'step';
      const button = el('button', attrs);
      button.addEventListener('click', () => go(i));
      dots.append(button);
    }
    guideBody.replaceChildren();
    const heading = el('h2', { id: 'guide-title', tabindex: '-1', text: step === 0 ? 'Welcome to ZTable' : pack.title[step] });
    guideBody.append(heading);
    if (step === 0) fillLang(guideBody);
    else if (step === 1) fillPrivacy(guideBody, false);
    else if (step === 2) fillIdea(guideBody);
    else if (step === 3) fillBlocks(guideBody);
    else if (step === 4) fillCalc(guideBody);
    else if (step === 5) fillPlan(guideBody);
    else if (step === 6) fillColors(guideBody);
    else if (step === 7) fillTable(guideBody);
    else if (step === 8) fillInstall(guideBody, true);
    else fillDone(guideBody);
    buildNav(pack);
    if (moveFocus) {
      guideBody.scrollTop = 0;
      heading.focus();
    }
  }

  function buildNav(pack) {
    guideNav.className = 'guide-nav';
    guideNav.replaceChildren();
    if (memory.step === 0) {
      guideNav.hidden = true;
      return;
    }
    guideNav.hidden = false;
    const info = host.installState ? host.installState() : { standalone: false };
    if (memory.step === 8 && !info.standalone) {
      guideNav.className = 'guide-nav is-stack';
      const browser = el('button', { type: 'button', class: 'soft', text: pack.useBrowser });
      browser.addEventListener('click', () => {
        memory.usage = 'browser';
        writeStore({ usage: 'browser' });
        go(9);
      });
      const install = el('button', { type: 'button', class: 'primary', text: pack.install });
      install.addEventListener('click', () => {
        onInstall();
      });
      guideNav.append(el('div', { class: 'nav-row' }, [backButton(pack)]), browser, install);
      return;
    }
    const primary = el('button', { type: 'button', class: 'primary', text: primaryText(pack) });
    primary.addEventListener('click', onPrimary);
    guideNav.append(backButton(pack), primary);
  }

  function primaryText(pack) {
    if (memory.step === 5 && hasPlan()) return pack.savePlan;
    if (memory.step === 7) return pack.almost;
    if (memory.step === 9) return pack.openApp;
    return pack.next;
  }

  function backButton(pack) {
    const button = el('button', { type: 'button', class: 'back-btn', text: pack.back });
    button.addEventListener('click', () => go(memory.step - 1));
    return button;
  }

  function onPrimary() {
    const step = memory.step;
    if (step === 4) {
      const custom = num(memory.customBlocks);
      if (memory.result && memory.result.ok) acceptBlocks(memory.result.blocks);
      else if (custom != null) acceptBlocks(custom);
      else go(5);
      return;
    }
    if (step === 5) {
      commitMealFields();
      if (hasPlan()) writeStore({ plan: clonePlan(memory.plan) });
      go(6);
      return;
    }
    if (step === 9) {
      finish();
      return;
    }
    go(step + 1);
  }

  function persistIntro(status) {
    memory.intro = { status: status, step: memory.step, max: memory.maxStep };
    writeStore({ intro: memory.intro });
  }

  function go(step) {
    let next = step;
    if (next < 0) next = 0;
    if (next > 9) next = 9;
    memory.step = next;
    memory.maxStep = Math.max(memory.maxStep, next);
    memory.wizard = true;
    persistIntro('progress');
    paintWizard(true);
  }

  function openWizard(step) {
    memory.wizard = true;
    if (guide && !guide.open) guide.showModal();
    go(step);
  }

  function finish() {
    memory.step = 9;
    memory.maxStep = 9;
    memory.wizard = false;
    persistIntro('done');
    if (guide && guide.open) guide.close();
    if (host.focusSearch) host.focusSearch();
  }

  function skipIntro() {
    memory.wizard = false;
    persistIntro('skipped');
    if (guide && guide.open) guide.close();
    if (host.focusSearch) host.focusSearch();
  }

  function loadMemory() {
    const store = host.read ? host.read() : {};
    memory.intro = normalizeIntro(store.intro);
    memory.plan = normalizePlan(store.plan);
    memory.calc = calcFromBody(store.body);
    memory.step = memory.intro.step;
    memory.maxStep = Math.max(memory.intro.max, memory.intro.step);
    memory.usage = store.usage === 'browser' || store.usage === 'install' ? store.usage : '';
    memory.result = null;
    if (memory.calc.saveBody) {
      const outcome = assess(toInput(memory.calc));
      if (outcome.ok) memory.result = outcome;
    }
  }

  function buildShell() {
    guide = el('dialog', { class: 'guide', id: 'z-guide', 'aria-modal': 'true', 'aria-labelledby': 'guide-title' });
    skipBtn = el('button', { type: 'button', class: 'guide-skip' });
    dots = el('div', { class: 'guide-dots', role: 'group' });
    stepCount = el('p', { class: 'guide-count' });
    const top = el('div', { class: 'guide-top' }, [skipBtn, dots, stepCount]);
    guideBody = el('div', { class: 'guide-body' });
    guideNav = el('div', { class: 'guide-nav' });
    guide.append(top, guideBody, guideNav);
    guide.addEventListener('cancel', (event) => event.preventDefault());
    skipBtn.addEventListener('click', skipIntro);
    sheet = el('dialog', { class: 'z-sheet', id: 'z-sheet', 'aria-modal': 'true', 'aria-labelledby': 'sheet-title' });
    sheet.addEventListener('close', () => {
      memory.eraseArmed = false;
    });
    document.body.append(guide, sheet);
  }

  function bindChrome() {
    const plan = document.getElementById('open-plan');
    const info = document.getElementById('open-info');
    const share = document.getElementById('open-share');
    if (plan) plan.addEventListener('click', () => openPanel('plan'));
    if (info) info.addEventListener('click', () => openPanel('menu'));
    if (share) share.addEventListener('click', () => openPanel('share'));
  }

  function refresh(reason) {
    paintChip();
    if (reason === 'lang') {
      if (memory.wizard && guide && guide.open) paintWizard(false);
      if (sheet && sheet.open) paintSheet(false);
      return;
    }
    if ((reason === 'install' || reason === 'data') && (typingInside(guide) || typingInside(sheet))) return;
    if (reason === 'install') {
      if (memory.wizard && memory.step === 8) paintWizard(false);
      if (sheet && sheet.open && memory.panel === 'install') paintSheet(false);
    }
    if (reason === 'data') {
      if (memory.wizard && (memory.step === 3 || memory.step === 6 || memory.step === 7)) paintWizard(false);
      if (sheet && sheet.open && (memory.panel === 'blocks' || memory.panel === 'colors' || memory.panel === 'table')) paintSheet(false);
    }
  }

  function start(nextHost) {
    host = nextHost;
    loadMemory();
    buildShell();
    bindChrome();
    paintChip();
    const status = memory.intro.status;
    if (status !== 'done' && status !== 'skipped') openWizard(memory.intro.step || 0);
  }

  const api = {
    start: start,
    refresh: function () {},
    paintChip: function () {},
    assess: assess,
    initialBlocks: initialBlocks,
    buildMeals: buildMeals,
    reflowMeals: reflowMeals,
    navyBodyFat: navyBodyFat,
    deurenbergBodyFat: deurenbergBodyFat,
    blocksFromLean: blocksFromLean,
    qrMatrix: qrMatrix,
    formatBits: formatBits,
  };

  const previousStart = start;
  api.start = function (nextHost) {
    api.refresh = refresh;
    api.paintChip = paintChip;
    previousStart(nextHost);
  };

  return api;
});
