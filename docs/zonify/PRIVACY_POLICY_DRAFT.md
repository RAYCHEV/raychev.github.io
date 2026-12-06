# Zonify — Privacy policy DRAFT (not legally approved)

> **STATUS: DRAFT. Not reviewed by a lawyer. Do not publish as final.** Part A lists the technical facts found in the application (project state 2026-12-04, Phase 009.3.2). Part B/C are English and Bulgarian draft texts built only from those facts. Every `[OWNER INPUT REQUIRED]` marker is information that does not exist in the project and must not be invented. The Bulgarian text is a working draft and needs native/legal review.

## Part A — Verified technical facts (source: application implementation, entitlements, Info.plist, `PRIVACY.md`, `STORAGE_AND_SYNC.md`)

| # | Topic | Fact | Basis |
| --- | --- | --- | --- |
| 1 | Accounts, ads, tracking | The app has no user accounts, no advertising, no analytics, no third-party SDKs and no tracking code. It does not request App Tracking Transparency permission. | code search, `PRIVACY.md`, no third-party packages |
| 2 | Local storage | Personal recipes (incl. Quick Recipes and personal modifications of official recipes), ratings, pins, hidden state, opening history, manual order, update indicators and photos are stored in the app's own storage on the device (Application Support/Zonify; JSON files and image files). Official recipes are bundled in the app. Regenerable thumbnails are kept in the cache folder. Preferences (language, default blocks, sorting/filter choices, Share settings, Random filter, update preferences) are stored in the app's standard preferences. | implementation, `STORAGE_AND_SYNC.md` |
| 3 | Share images | Share images are generated on the device into a temporary folder and removed after use (folders older than about one hour are cleaned up). The app itself does not upload them; they leave the device only when the user sends or saves them. The QR code on the image encodes only `https://theXcode.com/zonify`. | implementation |
| 4 | Camera | Camera access is requested only when the user chooses *Take Photo*. The permission text (EN): "Zonify uses the camera only when you choose to take a photo of a recipe. The photo is stored with your recipes, and in your private iCloud only if you turn on sync." A Bulgarian text exists. | `NSCameraUsageDescription` |
| 5 | Photo import | Photos can be chosen from the system photo picker (PhotosPicker) or Files, or dropped onto the editor. The app declares **no** photo-library permission (no `NSPhotoLibraryUsageDescription`), i.e. it only receives the pictures the user selects. | Info.plist build settings |
| 6 | Photo processing | Photos are re-encoded to JPEG (longest side ≤ 1600 px), metadata including GPS is removed, one photo per recipe. | implementation |
| 7 | iCloud sync (optional) | Off by default; the user turns it on in Settings. When on, personal recipes, photos, ratings, pins, hidden state, history, order, update indicators and a fixed list of preferences are stored in the user's **private CloudKit database** (container `iCloud.com.theXcoder.Zonify`, zone `ZonifyPersonal`) under the user's own Apple ID. No public or shared database is used. Official recipes, catalogs, thumbnails and Share images are never synchronized. The developer cannot read the content of a user's private database. | code, CLOUDKIT_SETUP.md, Phase 008.4 review |
| 8 | Push notifications | The app registers for CloudKit silent push (background mode `remote-notification`) only to learn that iCloud data changed. It shows no notifications and sends no push tokens to the developer. | entitlements, Info.plist |
| 9 | Catalog updates | The app can download official recipe catalog files (JSON) over HTTPS from `https://theXcode.com/zonify/api/v1/`. **This is currently disabled in the app and the endpoint does not exist yet.** When enabled, requests carry no personal data, identifiers, cookies or custom headers; they use a plain HTTPS GET with a 20-second timeout. The web server necessarily sees what any HTTPS server sees (IP address, time, requested file); how the server logs this is **unknown**. | `API_SPECIFICATION.md`, implementation |
| 10 | External links | About shows a link to theXcode.com/zonify; educational articles may contain source links. They open in the system browser; the app does not track clicks. | implementation |
| 11 | Deletion — local | Deleting a personal recipe removes it with its rating/history (tombstone when sync is on); *Remove Photo* / *Remove all personal photos* delete photo files; clearing the thumbnail cache deletes only regenerable thumbnails; uninstalling the app removes all local app data. Official recipes can be hidden or restored, never deleted. | UI strings, implementation |
| 12 | Deletion — iCloud | Turning sync off keeps all local data and does **not** delete the copy in iCloud. Deleting a recipe while sync is on propagates to iCloud as a deletion marker (kept indefinitely, no retention policy approved). The app has **no** in-app command that erases all Zonify data from iCloud. Whether/how users can remove the Zonify iCloud data through Apple's iCloud storage settings has **not been verified** by the project. | `STORAGE_AND_SYNC.md`; code search (no zone-deletion command) |
| 13 | Diagnostics, crash reporting | The app contains no crash reporting or diagnostics code and writes no analytics. Apple may provide the developer aggregated, opt-in crash/analytics data for TestFlight/App Store builds depending on each user's device settings — **not examined by the project**. | code search |
| 14 | macOS | The Mac app runs in the App Sandbox with network client access and user-selected file access (used for Save Image / drag-and-drop). | build settings, entitlements |
| 15 | Privacy manifest | **No `PrivacyInfo.xcprivacy` file exists in the project yet.** The app uses UserDefaults and file-timestamp APIs, which Apple lists as "required reason" APIs; a privacy manifest will probably be needed before App Store submission. This is a pending technical task for the owner/next phase, not yet done. | file search |
| 16 | Children | No age gating or child-specific design exists. Not examined. | — |

### Missing information (must come from the owner / lawyer)
`[OWNER INPUT REQUIRED]` legal entity or person acting as controller; postal address; privacy contact e-mail; supervisory authority and jurisdiction (the owner may be subject to GDPR — legal question); legal bases; data-retention periods (none are defined; tombstones are kept indefinitely); hosting provider and server-log policy for theXcode.com; whether any website analytics/cookies will be used; Apple-diagnostics statement; effective date; statement on children; App Store privacy "nutrition label" answers; whether iCloud-data removal instructions can be given.

---

## Part B — English draft text

**Privacy Policy for Zonify** — Effective date: `[OWNER INPUT REQUIRED]`

**Who we are.** Zonify is provided by `[OWNER INPUT REQUIRED: name, address]`. Contact: `[OWNER INPUT REQUIRED: e-mail]`.

**Summary.** Zonify has no accounts, no advertising, no analytics and no tracking. Your recipes, photos and settings stay on your device. If you choose to turn on iCloud sync, they are also stored in your own private iCloud storage, which only you can access.

**Data on your device.** Zonify stores the recipes you create or change, your ratings, favourites, hidden recipes, history, photos and preferences on your device. Official recipes are included in the app. This data is not sent to us.

**Photos and camera.** If you tap *Take Photo*, Zonify asks for permission to use the camera. Pictures you take or choose are shrunk, stripped of location and other metadata, and stored with the recipe. Zonify only receives the pictures you select; it does not browse your photo library.

**Optional iCloud sync.** Sync is off until you turn it on in Settings. When on, your recipes, photos, ratings, favourites, hidden recipes, history, order and some preferences are stored in your private iCloud database (Apple CloudKit) under your Apple ID. We do not have access to this content. Official recipes and generated images are not synchronized. Apple's terms and privacy policy apply to iCloud. Turning sync off keeps your data on the device and does not erase the copy in iCloud. `[OWNER INPUT REQUIRED: instructions for removing the iCloud copy, once verified.]`

**Recipe updates over the internet.** When this feature is switched on, Zonify may download official recipe files from theXcode.com. These requests contain no personal data, identifiers or recipes; like any website, the server can see your IP address and the time of the request. `[OWNER INPUT REQUIRED: server logging and retention.]` This feature is not active in the current version.

**Sharing.** The images you create with *Share Recipe* are made on your device. They are only sent where you choose to send them. Each image contains a link and QR code to theXcode.com/zonify.

**External links.** Links open in your browser; their privacy practices are not ours.

**Analytics, advertising, tracking, diagnostics.** Zonify does not use them. Apple may give us aggregated crash or usage reports only if you have allowed this in your device settings. `[OWNER INPUT REQUIRED: confirm.]`

**Deleting your data.** You can delete recipes and photos in the app; deleting the app removes the data on that device. `[OWNER INPUT REQUIRED: iCloud deletion instructions.]`

**Children.** `[OWNER INPUT REQUIRED]`

**Changes.** `[OWNER INPUT REQUIRED: how changes will be announced.]`

**Your rights and contact.** `[OWNER INPUT REQUIRED: rights under applicable law, contact, authority.]`

---

## Part C — Bulgarian draft text (работен вариант, изисква езикова и правна проверка)

**Политика за поверителност на Zonify** — В сила от: `[НУЖНА ИНФОРМАЦИЯ ОТ СОБСТВЕНИКА]`

**Кой предоставя приложението.** Zonify се предоставя от `[НУЖНА ИНФОРМАЦИЯ: име, адрес]`. Контакт: `[НУЖНА ИНФОРМАЦИЯ: имейл]`.

**Накратко.** Zonify няма потребителски профили, реклами, анализ на използването и проследяване. Вашите рецепти, снимки и настройки остават на вашето устройство. Ако изберете да включите синхронизация през iCloud, те се съхраняват и в личното ви iCloud хранилище, до което имате достъп само вие.

**Данни на вашето устройство.** Zonify съхранява на устройството рецептите, които създавате или променяте, оценките, любимите и скритите рецепти, историята, снимките и предпочитанията ви. Официалните рецепти са включени в приложението. Тези данни не се изпращат към нас.

**Снимки и камера.** Ако докоснете „Направи снимка“, Zonify иска разрешение да използва камерата. Снимките, които правите или избирате, се намаляват, от тях се премахват местоположението и другите метаданни и се съхраняват към рецептата. Zonify получава само снимките, които изберете; не преглежда фотобиблиотеката ви.

**Незадължителна синхронизация през iCloud.** Синхронизацията е изключена, докато не я включите в Настройки. Когато е включена, рецептите, снимките, оценките, любимите и скритите рецепти, историята, редът и част от предпочитанията ви се съхраняват в личната ви iCloud база данни (Apple CloudKit) с вашия Apple ID. Ние нямаме достъп до това съдържание. Официалните рецепти и генерираните изображения не се синхронизират. За iCloud важат условията и политиката за поверителност на Apple. Изключването на синхронизацията запазва данните на устройството и не изтрива копието в iCloud. `[НУЖНА ИНФОРМАЦИЯ: указания за премахване на копието в iCloud, след проверка.]`

**Актуализации на рецептите през интернет.** Когато тази функция е включена, Zonify може да изтегля официални файлове с рецепти от theXcode.com. Заявките не съдържат лични данни, идентификатори или рецепти; както при всеки уебсайт, сървърът вижда IP адреса ви и часа на заявката. `[НУЖНА ИНФОРМАЦИЯ: записване и съхранение на логове.]` В настоящата версия функцията не е активна.

**Споделяне.** Изображенията от „Споделяне“ се създават на вашето устройство и се изпращат само където изберете. Всяко изображение съдържа връзка и QR код към theXcode.com/zonify.

**Външни връзки.** Връзките се отварят в браузъра ви; за поверителността им отговарят техните собственици.

**Анализ, реклами, проследяване, диагностика.** Zonify не ги използва. Apple може да ни предоставя обобщени отчети за сривове или използване само ако сте го разрешили в настройките на устройството. `[НУЖНА ИНФОРМАЦИЯ: потвърждение.]`

**Изтриване на данни.** Можете да изтривате рецепти и снимки в приложението; изтриването на приложението премахва данните от това устройство. `[НУЖНА ИНФОРМАЦИЯ: указания за изтриване в iCloud.]`

**Деца.** `[НУЖНА ИНФОРМАЦИЯ]`

**Промени.** `[НУЖНА ИНФОРМАЦИЯ: как ще се съобщават промените.]`

**Вашите права и контакт.** `[НУЖНА ИНФОРМАЦИЯ: права според приложимото право, контакт, надзорен орган.]`
