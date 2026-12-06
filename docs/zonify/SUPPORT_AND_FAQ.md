# Zonify — Support and FAQ (bilingual draft for the website)

Based on the actual behaviour of the app (project state 2026-12-04). Button names in **bold** are the English interface labels (the app also exists in Bulgarian; the Bulgarian labels below are taken from the app where known). No troubleshooting step is invented: where the project has no verified procedure the text says so.

**Notes for the website team**
- `[OWNER INPUT REQUIRED]` **Support e-mail address: not available. Do not publish a contact address until the owner confirms one.** No response-time promise exists.
- Do not publish answers about *official recipes* or *recipe updates* as available until an approved catalog and a live API exist (see `ZONIFY_WEBSITE_REFERENCE.md` §4.9).
- The "Where is it available" question is intentionally left out: the app is not published.
- Use the independence/disclaimer text verbatim from `INDEPENDENCE_AND_DISCLAIMER.md` where a disclaimer is needed.

---

## English

### Getting started
Zonify runs on iPhone and iPad (iOS/iPadOS 18 or later) and Apple Silicon Macs (macOS 15 or later). On iPhone use the tabs **Recipes**, **Random**, **My Recipes** and **Settings**; on iPad and Mac the same sections are in a sidebar. In **Settings → General** you can choose the language (Automatic, English or Български) and the default number of blocks. Zonify works offline.

### Browsing recipes
Open **Recipes**. Use the search field (**Search recipes and ingredients**) — it searches titles and ingredients in both languages. Use **Sort and filter recipes** to sort (including a manual order you can drag into place) and to filter. You can give a recipe a personal rating (1–5), **Pin** it, or hide an official recipe (**Hide**); hidden recipes go to **Hidden Recipes** (in My Recipes) and can be restored at any time.

### Changing portion sizes
Open a recipe and change **Blocks** (1–4). All ingredient quantities are recalculated; the saved recipe is not changed. Some ingredients are fixed or "to taste" and do not scale. Scaling only multiplies quantities: it is not a nutritional assessment, and Zonify does not tell you how many blocks to eat.

### Creating personal recipes
Open **My Recipes**, tap **Add Recipe** and choose **Structured Recipe**. Enter a title, category, ingredients with quantities and units, steps and optional notes, times, source and photo, then save. To change an official recipe, edit it: your version is kept as your personal modification, and **Restore Original** brings back the official text (after confirmation, replacing your changes). Deleting a personal recipe asks for confirmation and also deletes its rating and history; it cannot be undone.

### Creating Quick Recipes
**Add Recipe → Quick Recipe** gives one free-text field (line breaks are kept; **Paste** inserts text from the clipboard), plus category, notes and optional photo. Quick Recipes can be searched, rated, pinned and shared but are not scaled.

### Managing photos
Each recipe can have one photo: **Take Photo** (the camera is used only when you tap it; if access is off, allow it in the system Settings or choose an existing image), **Choose from Library**, **Choose from Files**, or drag an image onto the editor. You can crop and adjust it. Photos are reduced in size (longest side 1600 px) and location data is removed. **Settings → Photos** shows how many personal photos you have and how much space they use; **Clear Thumbnail Cache** never deletes your photos; **Review Personal Photos** lets you remove photos.

### Sharing recipes
Open a recipe and tap **Share**. Choose the block count, what to show (photo, notes, times, block count, preparation, source), the language, a background colour, a font, the format (Full Recipe, Portrait, Square or Story), JPEG or PNG and high resolution, then share the image or (on Mac) **Save Image**. The image is created on your device and always carries the Zonify footer and a QR code to theXcode.com/zonify. If a recipe is too long for a fixed format nothing is cut off; the app suggests **Use Full Recipe**.

### Random Recipe
Open **Random** and tap **Spin**. **Filters** limit the wheel by category, type, collection, minimum rating, opened or not, and pinned only; the repeat option avoids recent picks. Hidden recipes are never picked. Reduce Motion is respected.

### Catalog (recipe) updates
`[Publish only when the update service is live.]` **Settings → Recipe Updates** shows the catalog version and lets you **Check for Updates**; updates can also run automatically (about once a week while the app is active). An invalid or incomplete update is rejected and your current recipes stay unchanged; your personal recipes, photos and ratings are never touched. New and changed recipes are marked **New**, **Updated** or **Original updated** until you open them or choose **Mark as Read**. *At present online updates are not enabled in the app.*

### Enabling and disabling iCloud
**Settings → iCloud → Sync** (off by default; you need to be signed in to iCloud). When on, personal recipes, photos, ratings, pins, hidden recipes, history, order and some preferences are kept in your private iCloud storage and on your other devices signed in with the same Apple ID. Official recipes are not synced. **Sync Now** runs a sync immediately. Turning Sync off keeps everything on the device and does not delete the iCloud copy.

### Synchronization troubleshooting
The status line in Settings → iCloud explains the situation: **No iCloud account**, **iCloud is restricted on this device**, **iCloud temporarily unavailable**, **Offline**, **Changes waiting**, **iCloud is busy, will retry**, **iCloud storage is full**, **iCloud access denied**, **Some recipes are too large to sync**, **iCloud data was removed**, **Paused: account changed**, **Could not sync, will retry**. Sign in to iCloud, free iCloud storage or reconnect to the internet as the message says, then tap **Sync Now**. If the iCloud account changed, Zonify pauses and asks: **Merge this device's recipes into the new account** or **Stop syncing**; nothing is erased. If you edit the same recipe on two devices, both versions are kept (one as "… (conflict copy)"). `[No other verified troubleshooting steps exist; do not add any.]`

### Local data and deletion
Everything is stored in the app's own storage on your device. You can delete recipes (personal ones), remove photos, clear the thumbnail cache, and hide official recipes. Deleting the app removes the data on that device. The app has no command to erase the iCloud copy; `[OWNER INPUT REQUIRED: verified instructions for removing Zonify data from iCloud.]`

### Reporting problems
`[OWNER INPUT REQUIRED: support e-mail.]` Please include: Zonify version (**Settings → About → Version**), device model, iOS/iPadOS/macOS version, the language used, what you did and what happened, and — if it is about iCloud — the status line text. Do not send recipes you do not want others to see.

---

## Български (работен вариант — изисква езикова проверка)

### Първи стъпки
Zonify работи на iPhone и iPad (iOS/iPadOS 18 или по-нова) и на Mac с Apple Silicon (macOS 15 или по-нова). На iPhone ползвайте разделите **Рецепти**, **Случайна**, **Моите рецепти** и **Настройки**; на iPad и Mac същите раздели са в страничната лента. В **Настройки → Общи** избирате език (Автоматично, English или Български) и броя блокове по подразбиране. Zonify работи офлайн.

### Разглеждане на рецепти
Отворете **Рецепти**. Полето за търсене търси в заглавия и съставки на двата езика. Чрез бутона за сортиране и филтриране подреждате (включително ръчен ред, който можете да плъзгате) и филтрирате. Можете да оценявате рецепта (1–5), да я закачите или да скриете официална рецепта; скритите рецепти са в „Скрити рецепти“ (в Моите рецепти) и могат да се върнат по всяко време.

### Промяна на порциите
Отворете рецепта и променете **Блокове** (1–4). Всички количества се преизчисляват; запазената рецепта не се променя. Някои съставки са с фиксирано количество или „по вкус“ и не се променят. Адаптирането само умножава количествата: то не е оценка на хранителните стойности и Zonify не ви казва колко блока да приемате.

### Създаване на лични рецепти
Отворете **Моите рецепти**, натиснете „Добави рецепта“ и изберете структурирана рецепта. Въведете заглавие, категория, съставки с количества и мерни единици, стъпки и по желание бележки, времена, източник и снимка, след това запазете. За да промените официална рецепта, редактирайте я: вашата версия се пази като лична промяна, а „Върни оригинала“ връща официалния текст (след потвърждение и със замяна на промените ви). Изтриването на лична рецепта иска потвърждение, изтрива и оценката и историята ѝ и не може да се отмени.

### Бързи рецепти
„Добави рецепта → Бърза рецепта“ дава едно поле за свободен текст (редовете се запазват; „Постави“ вмъква текст от клипборда), плюс категория, бележки и по желание снимка. Бързите рецепти могат да се търсят, оценяват, закачат и споделят, но не се преизчисляват.

### Управление на снимки
Всяка рецепта може да има една снимка: „Направи снимка“ (камерата се ползва само когато докоснете; ако достъпът е изключен, разрешете го в системните настройки или изберете съществуващо изображение), „Избери от библиотеката“, избор от „Файлове“ или плъзгане на изображение върху редактора. Можете да изрязвате и коригирате снимката. Снимките се смаляват (най-дългата страна 1600 px) и данните за местоположение се премахват. **Настройки → Снимки** показва броя и заетото място; „Изчисти кеша на миниатюрите“ никога не изтрива снимките ви; „Прегледай личните снимки“ позволява да ги премахнете.

### Споделяне на рецепти
Отворете рецепта и натиснете „Споделяне“. Изберете брой блокове, какво да се показва (снимка, бележки, времена, блокове, приготвяне, източник), език, цвят на фона, шрифт, формат (Цяла рецепта, Портрет, Квадрат или Story), JPEG или PNG и висока резолюция, след което споделете изображението или (на Mac) го запазете. Изображението се създава на устройството ви и винаги съдържа колонтитула на Zonify и QR код към theXcode.com/zonify. Ако рецептата е твърде дълга за избран формат, нищо не се отрязва; приложението предлага „Използване на цяла рецепта“.

### Случайна рецепта
Отворете **Случайна** и натиснете „Завърти“. Филтрите ограничават колелото по категория, вид, колекция, минимална оценка, отваряна или не и само закачени; опцията за повторения избягва скорошни избори. Скритите рецепти никога не се избират. Намаленото движение се спазва.

### Актуализации на каталога
`[Да се публикува само когато услугата работи.]` **Настройки → Актуализации на рецептите** показва версията на каталога и позволява „Проверка за актуализации“; актуализациите могат да се изпълняват и автоматично (около веднъж седмично, докато приложението е активно). Невалидна или непълна актуализация се отхвърля и текущите рецепти остават непроменени; личните ви рецепти, снимки и оценки никога не се засягат. Новите и променените рецепти са означени с индикатори (включително „Оригиналът е актуализиран“), докато ги отворите или изберете „Маркирай като прочетено“. *Към момента онлайн актуализациите не са включени в приложението.*

### Включване и изключване на iCloud
**Настройки → iCloud → Синхронизация** (по подразбиране изключена; трябва да сте влезли в iCloud). Когато е включена, личните рецепти, снимки, оценки, закачени и скрити рецепти, историята, редът и част от предпочитанията се пазят в личното ви iCloud хранилище и на другите ви устройства със същия Apple ID. Официалните рецепти не се синхронизират. „Синхронизирай сега“ стартира веднага. Изключването на синхронизацията запазва всичко на устройството и не изтрива копието в iCloud.

### Проблеми със синхронизацията
Редът със състоянието в Настройки → iCloud обяснява ситуацията (например няма iCloud профил, iCloud е ограничен, няма връзка, чакащи промени, iCloud е зает, хранилището е пълно, нямате достъп, някои рецепти са твърде големи, iCloud данните са премахнати, промяна на профила). Влезте в iCloud, освободете място или възстановете връзката, както съобщението подсказва, след това натиснете „Синхронизирай сега“. Ако iCloud профилът е сменен, Zonify спира и пита: да обедини рецептите на това устройство в новия профил или да спре синхронизацията; нищо не се изтрива. Ако редактирате една рецепта на две устройства, пазят се и двете версии (едната като „… (копие при конфликт)“). `[Други проверени стъпки за отстраняване няма; не добавяйте.]`

### Локални данни и изтриване
Всичко се съхранява в собственото хранилище на приложението на вашето устройство. Можете да изтривате лични рецепти, да премахвате снимки, да изчиствате кеша на миниатюрите и да скривате официални рецепти. Изтриването на приложението премахва данните от това устройство. В приложението няма команда за изтриване на копието в iCloud; `[НУЖНА ИНФОРМАЦИЯ: проверени указания за премахване на данните на Zonify от iCloud.]`

### Докладване на проблеми
`[НУЖНА ИНФОРМАЦИЯ: имейл за поддръжка.]` Моля, посочете: версия на Zonify (**Настройки → За приложението → Версия**), модел устройство, версия на iOS/iPadOS/macOS, използван език, какво сте направили и какво се е случило и — при проблем с iCloud — текста на реда със състоянието. Не изпращайте рецепти, които не искате другите да виждат.
