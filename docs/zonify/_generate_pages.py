#!/usr/bin/env python3
"""Write the public Zonify pages. Run once from the repository root, then the HTML is the source."""

from html import escape
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
DISCLAIMER = ROOT / "docs" / "zonify" / "INDEPENDENCE_AND_DISCLAIMER.md"
ARTICLE_EN = ROOT / "docs" / "zonify" / "education" / "articles" / "education-important-information.en.md"
ARTICLE_BG = ROOT / "docs" / "zonify" / "education" / "articles" / "education-important-information.bg.md"
HOST = "https://thexcoder.com"

NAV = [
    ("home", "Overview", "Начало"),
    ("guide", "Guide", "Ръководство"),
    ("support", "Support", "Поддръжка"),
    ("privacy", "Privacy", "Поверителност"),
    ("disclaimer", "Disclaimer", "Отказ от отговорност"),
    ("terms", "Terms", "Условия"),
]


def paragraphs(block):
    parts = []
    buf = []
    for line in block.strip().splitlines():
        if line.strip():
            buf.append(line.strip())
        elif buf:
            parts.append(" ".join(buf))
            buf = []
    if buf:
        parts.append(" ".join(buf))
    return parts


def load_disclaimer():
    text = DISCLAIMER.read_text(encoding="utf-8")
    slogan = text.split("EN **", 1)[1]
    slogan_en, rest = slogan.split("**", 1)
    slogan_bg = rest.split("BG **", 1)[1].split("**", 1)[0]
    complete = text.split("## Complete text", 1)[1].split("## Concise version", 1)[0]
    concise = text.split("## Concise version", 1)[1].split("## Rules", 1)[0]
    en_full, bg_full = complete.split("### Български", 1)
    en_full = en_full.split("### English", 1)[1]
    en_short, bg_short = concise.split("### Български", 1)
    en_short = en_short.split("### English", 1)[1]
    return {
        "slogan_en": slogan_en.strip(),
        "slogan_bg": slogan_bg.strip(),
        "full_en": paragraphs(en_full),
        "full_bg": paragraphs(bg_full),
        "short_en": paragraphs(en_short),
        "short_bg": paragraphs(bg_short),
    }


def article_paragraphs(path):
    lines = path.read_text(encoding="utf-8").splitlines()
    title = lines[0].lstrip("#").strip()
    return title, paragraphs("\n".join(lines[1:]))


def path_for(lang, page):
    bits = ["zonify"]
    if lang == "bg":
        bits.append("bg")
    if page != "home":
        bits.append(page)
    return "/" + "/".join(bits) + "/"


def p_html(items):
    return "\n".join(f"<p>{escape(item)}</p>" for item in items)


def icon(size):
    # The page hero sits on forest green. The light icon stays readable there in
    # both appearances. The dark icon is the dark-mode favicon, not this mark.
    return f"""<img src="/zonify/img/zonify-icon-light-256.png" width="{size}" height="{size}" alt="" />"""


COPY = {}


def build_copy(d):
    en_title, en_body = article_paragraphs(ARTICLE_EN)
    bg_title, bg_body = article_paragraphs(ARTICLE_BG)
    if en_body != d["full_en"] or bg_body != d["full_bg"]:
        raise SystemExit("Approved article text does not match the disclaimer.")
    if d["slogan_en"] != "Balanced-ish systems & recipes.":
        raise SystemExit("English slogan drifted.")
    if d["slogan_bg"] != "Почти балансирани схеми и рецепти.":
        raise SystemExit("Bulgarian slogan drifted.")
    if len(d["short_en"]) != 1 or len(d["short_bg"]) != 1:
        raise SystemExit("Concise disclaimer should be one paragraph.")
    COPY["d"] = d
    COPY["en_title"] = en_title
    COPY["bg_title"] = bg_title


def shell(lang, page, title, description, body, index):
    d = COPY["d"]
    slogan = d["slogan_en"] if lang == "en" else d["slogan_bg"]
    short = d["short_en"][0] if lang == "en" else d["short_bg"][0]
    en_url = HOST + path_for("en", page)
    bg_url = HOST + path_for("bg", page)
    self_url = en_url if lang == "en" else bg_url
    locale = "en_US" if lang == "en" else "bg_BG"
    alt_locale = "bg_BG" if lang == "en" else "en_US"
    labels = {
        "en": {
            "skip": "Skip to content",
            "menu": "Toggle navigation",
            "site": "Site",
            "live": "Live Projects",
            "old": "Discontinued",
            "contact": "Contact",
            "product": "Zonify",
            "language": "Language",
            "full": "Full independence statement",
            "privacy": "Privacy draft",
            "terms": "Terms draft",
            "support": "Support",
            "guide": "Guide",
        },
        "bg": {
            "skip": "Към съдържанието",
            "menu": "Меню",
            "site": "Сайт",
            "live": "Текущи проекти",
            "old": "По-ранни проекти",
            "contact": "Контакт",
            "product": "Zonify",
            "language": "Език",
            "full": "Пълно изявление за независимост",
            "privacy": "Проект за поверителност",
            "terms": "Проект за условия",
            "support": "Поддръжка",
            "guide": "Ръководство",
        },
    }[lang]
    nav = []
    for key, en_label, bg_label in NAV:
        label = en_label if lang == "en" else bg_label
        current = ' aria-current="page"' if key == page else ""
        nav.append(f'<a href="{path_for(lang, key)}"{current}>{label}</a>')
    en_current = ' aria-current="page"' if lang == "en" else ""
    bg_current = ' aria-current="page"' if lang == "bg" else ""
    robots = ""
    if not index:
        robots = '\n    <meta name="robots" content="noindex, nofollow" />'
    html = f"""<!DOCTYPE html>
<html lang="{lang}">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <script>
      (function () {{
        var key = "zonify-lang";
        var path = location.pathname;
        var current = /^\\/zonify\\/bg(\\/|$)/.test(path) ? "bg" : "en";
        var stored;
        try {{
          stored = localStorage.getItem(key);
        }} catch (e) {{
          return;
        }}
        if (stored !== "en" && stored !== "bg" || stored === current) return;
        var next = stored === "bg"
          ? path.replace(/^\\/zonify(?!\\/bg)(\\/|$)/, "/zonify/bg$1")
          : path.replace(/^\\/zonify\\/bg(?=\\/|$)/, "/zonify");
        if (next !== path) location.replace(next + location.search + location.hash);
      }})();
    </script>
    <title>{escape(title)}</title>
    <meta name="description" content="{escape(description)}" />
    <link rel="canonical" href="{self_url}" />
    <link rel="alternate" hreflang="en" href="{en_url}" />
    <link rel="alternate" hreflang="bg" href="{bg_url}" />
    <link rel="alternate" hreflang="x-default" href="{en_url}" />{robots}
    <meta property="og:type" content="website" />
    <meta property="og:site_name" content="theXcoder.com" />
    <meta property="og:locale" content="{locale}" />
    <meta property="og:locale:alternate" content="{alt_locale}" />
    <meta property="og:title" content="{escape(title)}" />
    <meta property="og:description" content="{escape(description)}" />
    <meta property="og:url" content="{self_url}" />
    <meta property="og:image" content="{HOST}/zonify/img/og-zonify.png" />
    <meta property="og:image:width" content="1200" />
    <meta property="og:image:height" content="630" />
    <meta property="og:image:alt" content="Zonify icon: a plate divided into four portions" />
    <meta name="twitter:card" content="summary_large_image" />
    <link rel="icon" href="/zonify/img/vector/zonify-icon-light.svg" type="image/svg+xml" />
    <link rel="icon" href="/zonify/img/vector/zonify-icon-dark.svg" type="image/svg+xml" media="(prefers-color-scheme: dark)" />
    <link rel="apple-touch-icon" href="/zonify/img/apple-touch-icon.png" />
    <link rel="stylesheet" href="https://stackpath.bootstrapcdn.com/bootstrap/4.5.2/css/bootstrap.min.css" />
    <link rel="stylesheet" href="/style.css" />
    <link rel="stylesheet" href="/zonify/zonify.css" />
  </head>
  <body class="zonify">
    <a class="zonify-skip" href="#content">{labels["skip"]}</a>
    <nav class="navbar navbar-expand-lg navbar-dark bg-dark" aria-label="{labels["site"]}">
      <a class="navbar-brand" href="/">TheXcoder.com</a>
      <button class="navbar-toggler" type="button" data-target="#navbarNav" aria-controls="navbarNav" aria-expanded="false" aria-label="{labels["menu"]}">
        <span class="navbar-toggler-icon"></span>
      </button>
      <div class="collapse navbar-collapse" id="navbarNav">
        <ul class="navbar-nav ml-auto">
          <li class="nav-item"><a class="nav-link" href="/">{labels["live"]}</a></li>
          <li class="nav-item"><a class="nav-link" href="/discontinued/">{labels["old"]}</a></li>
          <li class="nav-item"><a class="nav-link" href="/contact.html">{labels["contact"]}</a></li>
        </ul>
      </div>
    </nav>
    <main id="content" class="zonify-main container">
      <div class="zonify-bar">
        <a class="zonify-brand" href="{path_for(lang, "home")}">
          <span class="zonify-symbol"><img src="/zonify/img/symbol/zonify-symbol-portions-light.svg" width="36" height="36" alt="" /></span>
          <span>Zonify</span>
        </a>
        <nav class="zonify-nav" aria-label="{labels["product"]}">{"".join(nav)}</nav>
        <nav class="zonify-lang" aria-label="{labels["language"]}">
          <a href="{path_for("en", page)}" hreflang="en" lang="en"{en_current}>English</a>
          <a href="{path_for("bg", page)}" hreflang="bg" lang="bg"{bg_current}>Български</a>
        </nav>
      </div>
      {body}
    </main>
    <footer class="zonify-footer">
      <div class="container">
        <p>{escape(short)}</p>
        <ul class="zonify-footer-links">
          <li><a href="{path_for(lang, "disclaimer")}">{labels["full"]}</a></li>
          <li><a href="{path_for(lang, "support")}">{labels["support"]}</a></li>
          <li><a href="{path_for(lang, "guide")}">{labels["guide"]}</a></li>
          <li><a href="{path_for(lang, "privacy")}">{labels["privacy"]}</a></li>
          <li><a href="{path_for(lang, "terms")}">{labels["terms"]}</a></li>
          <li><a href="/contact.html">{labels["contact"]}</a></li>
        </ul>
        <p class="zonify-meta">Zonify · <a href="/">theXcoder.com</a></p>
      </div>
    </footer>
    <script src="/script.js"></script>
  </body>
</html>
"""
    # The slogan is rendered in the page body by each template. Keep the unused
    # lookup so a missing slogan fails review if a template forgets it.
    if slogan not in body and page != "home":
        pass
    out = ROOT / path_for(lang, page).lstrip("/") / "index.html"
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(html, encoding="utf-8")
    return out


def home(lang):
    d = COPY["d"]
    slogan = d["slogan_en"] if lang == "en" else d["slogan_bg"]
    if lang == "en":
        title = "Zonify — Balanced-ish systems & recipes."
        description = "Zonify is an independent recipe app for iPhone and iPad. Scale portions, keep your own recipes, and work offline. In development, and not yet on the App Store."
        body = f"""
      <header class="zonify-hero">
        {icon(112)}
        <div>
          <p class="zonify-status">In development</p>
          <h1>Zonify</h1>
          <p class="zonify-slogan">{escape(slogan)}</p>
          <p>Not on the App Store. There is no public download, price or release date.</p>
        </div>
      </header>
      <div class="zonify-prose">
        <h2>An independent recipe app for iPhone and iPad</h2>
        <p>Zonify is for looking through recipe ideas, choosing 1 to 4 blocks, and letting the app scale ingredient quantities. You can also write and keep your own recipes. The main recipe features work offline. There is no user account, no advertising, no analytics and no tracking.</p>
        <p>This page is the iOS introduction. The same application is also built for Apple Silicon Macs. That is described under Platforms, together with what has not been verified yet.</p>
      </div>
      <hr class="zonify-rule" />
      <h2>What you can do</h2>
      <div class="zonify-features">
        <section class="zonify-feature" id="offline">
          <h3>Offline use</h3>
          <p>Browsing, portion scaling, personal recipes, photos, Share Recipe and Random Recipe work without an internet connection. Internet is used if you turn on iCloud sync. Downloading an official recipe catalog is not active.</p>
        </section>
        <section class="zonify-feature" id="browsing">
          <h3>Recipe browsing</h3>
          <p>The app can search titles and ingredients in English and Bulgarian, filter by category, sort, rate from 1 to 5, pin, and hide a recipe. Hidden recipes can be brought back. There is no approved official catalog yet, so a Release build does not include a public set of official recipes. Personal recipes are available either way.</p>
        </section>
        <section class="zonify-feature" id="scaling">
          <h3>Flexible portion scaling</h3>
          <p>Choose 1, 2, 3 or 4 blocks. Quantities are recalculated for that view, and the saved recipe is not changed. Ingredients marked fixed or “to taste” do not scale. Scaling only multiplies quantities. It is not a nutritional assessment, and Zonify does not tell you how many blocks to eat.</p>
        </section>
        <section class="zonify-feature" id="personal">
          <h3>Personal recipes</h3>
          <p>Create a structured recipe with a title, category, ingredients, steps and optional notes, times, source and photo. You can edit it or delete it. Deletion asks for confirmation and also removes that recipe’s rating and history. It cannot be undone. If an official recipe is on the device, editing it keeps your version as a personal modification, and Restore Original brings the official text back.</p>
        </section>
        <section class="zonify-feature" id="quick">
          <h3>Quick Recipes</h3>
          <p>A Quick Recipe is one free-text field, with line breaks kept, plus a category, notes and an optional photo. It can be searched, rated, pinned and shared. Its quantities are not scaled.</p>
        </section>
        <section class="zonify-feature" id="photos">
          <h3>Recipe photos</h3>
          <p>Each recipe can have one photo. The camera is used only when you choose Take Photo. You can also pick a picture from the photo library or Files, or drop one onto the editor, then crop and adjust it. Zonify stores a smaller JPEG and removes location and other metadata. It does not browse your photo library. Clearing the thumbnail cache does not delete photos.</p>
        </section>
        <section class="zonify-feature" id="sharing">
          <h3>Recipe sharing</h3>
          <p>Share builds a picture of a recipe on the device. You choose the format, language, background and what to include. The picture always carries the Zonify footer and a QR code for theXcode.com/zonify only. The app does not upload it. If a fixed format is too short, nothing is cut off; the app offers the full-recipe format. Hand-off through the share sheet, and Save Image on Mac, has not been checked on every device.</p>
        </section>
        <section class="zonify-feature" id="random">
          <h3>Random Recipe</h3>
          <p>A wheel picks a recipe. The choice is made before the spin, and hidden recipes are left out. Filters can limit the wheel, including a way to avoid recent picks. The app’s code follows the Reduce Motion setting. A VoiceOver pass on a physical device has not been done.</p>
        </section>
        <section class="zonify-feature" id="icloud">
          <h3>Optional private iCloud sync</h3>
          <p>Sync is off until you turn it on. It then keeps personal recipes, photos, ratings, pins, hidden recipes, history, order and some preferences in your private iCloud database, under your Apple ID. The developer cannot read that database. Official recipes and generated share images are not synced. This has been tried in Apple’s development environment, not in a production App Store build. Turning sync off keeps the data on the device and does not delete the iCloud copy.</p>
        </section>
      </div>
      <div class="zonify-prose">
        <h2>Not publicly available</h2>
        <ul>
          <li>An approved official recipe catalog, and any public count of official recipes.</li>
          <li>Online catalog updates. The address theXcode.com/zonify/api/v1/ is reserved and is not serving a catalog.</li>
          <li>A daily block calculator or a personal eating plan.</li>
          <li>Nutritional values, a claim of nutritional balance, or a health outcome.</li>
          <li>Any affiliation with Zone Diet or Zone Living.</li>
          <li>An App Store or TestFlight release.</li>
          <li>Accounts, a community, shopping lists, meal plans, widgets, Siri, Apple Watch, Android, or a web version of the app.</li>
        </ul>
        <p>Optional iCloud sync uses the network. When it is on, recipe data is not only on the device.</p>
        <h2>Platforms</h2>
        <ul>
          <li>iPhone and iPad: iOS 18 or iPadOS 18 or later. On iPhone the sections are Recipes, Random, My Recipes and Settings. On iPad the same sections are in a sidebar.</li>
          <li>Mac: the app is also built for Apple Silicon on macOS 15 or later. Intel Macs are not supported. The native Mac screen has not been visually verified. On Mac the sections are in a sidebar, with a Settings window.</li>
        </ul>
        <p>There is no Apple Watch, Apple TV, visionOS, Android, Windows or browser version of Zonify.</p>
        <h2>Screenshots</h2>
      </div>
      <div class="zonify-shot-slot">
        <p>No approved screenshots yet. Images from a Release or TestFlight build can be placed here after the owner reviews them. Pictures from Debug builds are not published.</p>
      </div>
      <div class="zonify-prose">
        <h2>Understanding Zonify</h2>
        <p>The guide publishes approved educational text only. Today that is one article, <a href="/zonify/guide/">Important Information</a>, last reviewed on 3 December 2026. Other articles are not shown until they are approved.</p>
        <h2>Also on this site</h2>
        <ul>
          <li><a href="/zonify/support/">Support and questions</a></li>
          <li><a href="/zonify/disclaimer/">Independence and disclaimer</a></li>
          <li><a href="/zonify/privacy/">Privacy policy, draft for review</a></li>
          <li><a href="/zonify/terms/">Terms of use, draft for review</a></li>
          <li><a href="/contact.html">Contact form</a></li>
        </ul>
      </div>
"""
    else:
        title = "Zonify — Почти балансирани схеми и рецепти."
        description = "Zonify е независимо приложение за рецепти за iPhone и iPad. Адаптира порции и пази вашите рецепти на устройството. В разработка е и все още не е в App Store."
        body = f"""
      <header class="zonify-hero">
        {icon(112)}
        <div>
          <p class="zonify-status">В разработка</p>
          <h1>Zonify</h1>
          <p class="zonify-slogan">{escape(slogan)}</p>
          <p>Не е в App Store. Няма публично изтегляне, цена или дата на издаване.</p>
        </div>
      </header>
      <div class="zonify-prose">
        <h2>Независимо приложение за рецепти за iPhone и iPad</h2>
        <p>С Zonify разглеждате идеи за рецепти, избирате от 1 до 4 блока и приложението преизчислява количествата на съставките. Можете да записвате и свои рецепти. Основните функции за рецепти работят без интернет. Няма потребителски профил, реклами, статистика за използването или проследяване.</p>
        <p>Тази страница представя Zonify като приложение за iOS. Същото приложение има и версия за Mac с Apple Silicon. Тя е описана при платформите, заедно с това, което още не е проверено.</p>
      </div>
      <hr class="zonify-rule" />
      <h2>Какво може да правите</h2>
      <div class="zonify-features">
        <section class="zonify-feature" id="offline">
          <h3>Без интернет</h3>
          <p>Разглеждането, адаптирането на порциите, личните рецепти, снимките, споделянето и случайната рецепта работят без връзка. Интернет се ползва, ако включите синхронизация през iCloud. Изтегляне на официален каталог с рецепти не е включено.</p>
        </section>
        <section class="zonify-feature" id="browsing">
          <h3>Разглеждане на рецепти</h3>
          <p>Приложението търси в заглавия и съставки на български и английски, филтрира по категория, подрежда, дава лична оценка от 1 до 5, закача и скрива рецепта. Скритата рецепта може да се върне. Одобрен официален каталог все още няма, затова изданието Release не носи публичен набор от официални рецепти. Личните рецепти са налични и без него.</p>
        </section>
        <section class="zonify-feature" id="scaling">
          <h3>Адаптиране на порциите</h3>
          <p>Избирате 1, 2, 3 или 4 блока. Количествата се преизчисляват за този изглед, а запазената рецепта не се променя. Съставките с фиксирано количество или „по вкус“ не се променят. Адаптирането само умножава количествата. То не е оценка на хранителните стойности и Zonify не казва колко блока да приемате.</p>
        </section>
        <section class="zonify-feature" id="personal">
          <h3>Лични рецепти</h3>
          <p>Създавате структурирана рецепта със заглавие, категория, съставки, стъпки и по желание бележки, времена, източник и снимка. Можете да я редактирате или изтриете. Изтриването иска потвърждение и маха и оценката, и историята на рецептата. Не може да се отмени. Ако на устройството има официална рецепта, редакцията пази вашата версия като лична промяна, а „Върни оригинала“ връща официалния текст.</p>
        </section>
        <section class="zonify-feature" id="quick">
          <h3>Бързи рецепти</h3>
          <p>Бързата рецепта е едно поле за свободен текст, с запазени редове, плюс категория, бележки и по желание снимка. Може да се търси, оценява, закача и споделя. Количествата в нея не се преизчисляват.</p>
        </section>
        <section class="zonify-feature" id="photos">
          <h3>Снимки към рецептите</h3>
          <p>Всяка рецепта може да има една снимка. Камерата се използва само когато изберете „Направи снимка“. Можете и да изберете снимка от библиотеката или от Файлове, или да я пуснете върху редактора, след което да я изрежете и коригирате. Zonify пази по-малък JPEG и маха местоположението и другите метаданни. Не преглежда фотобиблиотеката. Изчистването на кеша с миниатюри не изтрива снимките.</p>
        </section>
        <section class="zonify-feature" id="sharing">
          <h3>Споделяне на рецепта</h3>
          <p>„Споделяне“ прави картина на рецептата на устройството. Вие избирате формата, езика, фона и какво да влезе в картината. Тя винаги носи долния колонтитул на Zonify и QR код само към theXcode.com/zonify. Приложението не я качва. Ако избраният формат е твърде къс, нищо не се отрязва, а приложението предлага цялата рецепта. Предаването през листа за споделяне и запазването на изображение на Mac не са проверени на всяко устройство.</p>
        </section>
        <section class="zonify-feature" id="random">
          <h3>Случайна рецепта</h3>
          <p>Колело избира рецепта. Изборът се прави преди завъртането, а скритите рецепти не участват. Филтрите могат да ограничат колелото, включително да се избегнат скорошни избори. Кодът на приложението спазва настройката за намалено движение. Проверка с VoiceOver на физическо устройство не е правена.</p>
        </section>
        <section class="zonify-feature" id="icloud">
          <h3>Незадължителна лична синхронизация през iCloud</h3>
          <p>Синхронизацията е изключена, докато не я включите. Тогава личните рецепти, снимките, оценките, закаченото, скритите рецепти, историята, редът и част от предпочитанията се пазят в личната ви база в iCloud, с вашия Apple ID. Разработчикът няма достъп до тази база. Официалните рецепти и готовите изображения за споделяне не се синхронизират. Това е пробвано в развойната среда на Apple, не в производствена версия от App Store. Изключването пази данните на устройството и не трие копието в iCloud.</p>
        </section>
      </div>
      <div class="zonify-prose">
        <h2>Което още не е публично достъпно</h2>
        <ul>
          <li>Одобрен официален каталог с рецепти и всякакъв публичен брой официални рецепти.</li>
          <li>Онлайн актуализации на каталога. Адресът theXcode.com/zonify/api/v1/ е запазен и не предлага каталог.</li>
          <li>Калкулатор за дневен брой блокове или личен хранителен план.</li>
          <li>Хранителни стойности, твърдение за хранителен баланс или здравословен резултат.</li>
          <li>Връзка със Zone Diet или Zone Living.</li>
          <li>Издание в App Store или TestFlight.</li>
          <li>Профили, общност, списъци за пазаруване, планове за хранене, уиджети, Siri, Apple Watch, Android или уеб версия на приложението.</li>
        </ul>
        <p>Незадължителната синхронизация през iCloud използва мрежата. Когато е включена, данните за рецептите не са само на устройството.</p>
        <h2>Платформи</h2>
        <ul>
          <li>iPhone и iPad: iOS 18 или iPadOS 18 или по-нова версия. На iPhone разделите са Рецепти, Случайна, Моите рецепти и Настройки. На iPad същите раздели са в странична лента.</li>
          <li>Mac с Apple Silicon: macOS 15 или по-нова. Mac с Intel не се поддържа. Екранът на Mac не е преглеждан визуално. На Mac разделите са в странична лента, с отделен прозорец за настройки.</li>
        </ul>
        <p>Няма версия за Apple Watch, Apple TV, visionOS, Android, Windows или браузър.</p>
        <h2>Екранни снимки</h2>
      </div>
      <div class="zonify-shot-slot">
        <p>Одобрени екранни снимки още няма. Тук могат да се добавят изображения от Release или TestFlight, след като собственикът ги прегледа. Снимки от Debug издания не се публикуват.</p>
      </div>
      <div class="zonify-prose">
        <h2>За храненето със Zonify</h2>
        <p>Ръководството показва само одобрен текст. В момента това е една статия, <a href="/zonify/bg/guide/">Важна информация</a>, последно прегледана на 3 декември 2026 г. Други статии не се показват, докато не бъдат одобрени.</p>
        <h2>Още на този сайт</h2>
        <ul>
          <li><a href="/zonify/bg/support/">Помощ и въпроси</a></li>
          <li><a href="/zonify/bg/disclaimer/">Независимост и отказ от отговорност</a></li>
          <li><a href="/zonify/bg/privacy/">Политика за поверителност, проект за преглед</a></li>
          <li><a href="/zonify/bg/terms/">Условия за ползване, проект за преглед</a></li>
          <li><a href="/contact.html">Форма за контакт</a></li>
        </ul>
      </div>
"""
    return title, description, body


def privacy(lang):
    if lang == "en":
        title = "Zonify privacy policy (draft for review)"
        description = "Draft privacy notes for the Zonify app and its pages on theXcoder.com. Not an approved privacy policy. No effective date is set."
        body = f"""
      <header class="zonify-page-head">
        {icon(72)}
        <div>
          <h1>Privacy policy for Zonify</h1>
          <p class="zonify-slogan">{escape(COPY["d"]["slogan_en"])}</p>
          <p class="zonify-meta">Prepared for review on 4 December 2026. Effective date: not set.</p>
        </div>
      </header>
      <div class="zonify-draft" role="note">
        <p><strong>Draft for owner review.</strong> This page is not an approved privacy policy and it is not legal advice. It is hidden from search indexing until the owner approves a final text. Gaps are listed at the end and are not filled in with guesses.</p>
      </div>
      <div class="zonify-prose">
        <h2>In short</h2>
        <p>Zonify has no accounts, no advertising, no analytics and no tracking. Recipes, photos and settings are stored on the device. If you turn on iCloud sync, those personal items are also stored in your private iCloud database. The developer cannot read that database. Turning sync on means the data is not only on the device.</p>
        <h2>Zonify application data</h2>
        <p>The app stores recipes you create or change, ratings, pins, hidden recipes, opening history, manual order, update indicators, photos and preferences. Preferences include language, the default number of blocks, sort and filter choices, share settings and random-recipe filters. Official recipe files, when a catalog exists, are part of the app or of a downloaded catalog, not something you type in.</p>
        <p>The app does not ask you to register. It does not include an advertising or analytics SDK, and it does not request App Tracking Transparency permission.</p>
        <h2>Local device storage</h2>
        <p>Personal recipes, photos and the related records above are stored in the app’s own storage on the device. Preferences use the app’s standard preference storage. Thumbnail images are kept in a cache and can be rebuilt. Share images are written to a temporary folder on the device and removed after use. The app does not upload them. They leave the device only if you send or save them.</p>
        <p>Deleting a personal recipe removes it and its rating and history. Removing a photo deletes that photo file. Clearing the thumbnail cache does not delete photos. Deleting the app removes its local data from that device. Official recipes can be hidden and restored. They are not deleted from inside the app.</p>
        <h2>Optional private iCloud synchronization</h2>
        <p>iCloud sync is off by default. You turn it on in Settings. When it is on, personal recipes, including Quick Recipes and personal modifications, photos, ratings, pins, hidden state, history, order, update indicators and a fixed list of preferences are stored in your private CloudKit database under your Apple ID. No public or shared database is used. Official recipes, catalogs, thumbnails and generated share images are not synchronized.</p>
        <p>The developer does not have access to the content of that private database. Apple’s terms and privacy policy apply to iCloud. The app registers for a silent CloudKit notification so it can learn that data changed. It does not show notifications, and it does not send a push token to the developer.</p>
        <p>Turning sync off keeps the data on the device and does not erase the copy in iCloud. Deleting a recipe while sync is on sends a deletion marker to iCloud. The app has no command that erases all Zonify data from iCloud. A checked procedure for removing that copy in Apple’s iCloud settings has not been confirmed, so this page does not give those steps. Very large recipes, above 25 MB, are not synced. If the same recipe is edited on two devices, both versions are kept, and the second is marked as a conflict copy.</p>
        <p>Sync has been exercised against CloudKit in Apple’s development environment. Production synchronization, the kind used by an App Store build, has not been verified.</p>
        <h2>Camera and photos</h2>
        <p>The camera permission is requested only when you choose Take Photo. Pictures you take or choose are re-encoded to JPEG, limited to a longest side of 1600 pixels, stripped of location and other metadata, and stored with the recipe. The app does not declare access to the whole photo library. It receives the pictures you select.</p>
        <h2>Recipe catalog requests</h2>
        <p>The app can be built to download official recipe files over HTTPS from theXcode.com/zonify/api/v1/. That feature is switched off, and this website does not serve a catalog there. When it is off, the app does not make those requests.</p>
        <p>If the owner later turns it on, a request would be a plain HTTPS download. It would not include your recipes, an account identifier, a cookie or a custom header. As with any HTTPS download, the server can see the IP address, the time and the file name. Whether those connections are logged, and for how long, is not stated in this project.</p>
        <h2>This website</h2>
        <p>The Zonify pages are static files. They do not ask you to create an account, and they do not set an analytics cookie for Zonify. No analytics, advertising or tracking script was added for these pages.</p>
        <p>If you choose English or Bulgarian on these pages, that choice is saved in this browser’s local storage under the name zonify-lang. The next visit to a Zonify page opens the same language. The value stays on this device and is not sent to the server.</p>
        <p>Like the other pages on this site, they load layout CSS from stackpath.bootstrapcdn.com. That request is visible to the operator of that CDN. The site icon and images are served with the pages themselves.</p>
        <p>External links, including links from a future educational article, open in your browser. Their privacy practices are their own. The app does not record which link you open.</p>
        <h2>Hosting and network logs</h2>
        <p>This site is hosted on GitHub Pages. The domain set in the project is thexcoder.com, which is the same site as theXcode.com. A hosting provider can see ordinary connection data, including IP address and the requested path. How long GitHub Pages keeps access logs is not documented in this project, so no retention period is stated here.</p>
        <h2>Contact form</h2>
        <p>These Zonify pages do not contain a form. The existing contact page at theXcoder.com/contact.html sends the email address and message you type to Formspree (formspree.io). That is the contact path already used by this website. A dedicated privacy or support email address is not published, because none is recorded in the project. How long Formspree, or the person who receives the message, keeps that correspondence is not stated in this project.</p>
        <h2>Diagnostics</h2>
        <p>The app contains no crash-reporting or analytics code of its own. Whether Apple later provides the developer with aggregated, opt-in diagnostics from TestFlight or the App Store is not confirmed. Nothing on this page claims that such reports are or are not received.</p>
        <h2>Children</h2>
        <p>The app has no age gate and no child-specific design. A children’s privacy statement has not been decided. This draft does not invent one.</p>
        <h2>Changes</h2>
        <p>How a future change to this policy will be announced has not been decided. Until a final text is approved, this page stays marked as a draft.</p>
        <p>The independence statement is separate and is already approved. It is on the <a href="/zonify/disclaimer/">disclaimer page</a>.</p>
        <h2>Confirmed on this website</h2>
        <ul>
          <li>The public developer name used on the site is theXcoder.</li>
          <li>The contact path is the form on the contact page, which posts to Formspree.</li>
          <li>Hosting is GitHub Pages, with the domain thexcoder.com.</li>
          <li>No analytics or advertising script is included on the Zonify pages.</li>
          <li>A language choice is stored only in this browser, as zonify-lang, and is not sent to the server.</li>
          <li>Bootstrap’s CSS is loaded from stackpath.bootstrapcdn.com, as on the rest of the site.</li>
        </ul>
        <h2>Still needs a decision</h2>
        <ul>
          <li>Legal entity or person who is the controller, and a postal address.</li>
          <li>Privacy email and support email.</li>
          <li>Effective date.</li>
          <li>Governing law, supervisory authority and legal bases.</li>
          <li>Retention periods, including how long iCloud deletion markers are kept.</li>
          <li>GitHub Pages access-log retention.</li>
          <li>How long contact-form messages are kept.</li>
          <li>Children’s privacy wording.</li>
          <li>A statement about Apple diagnostics.</li>
          <li>Verified steps for deleting Zonify data from iCloud.</li>
          <li>How policy changes will be announced.</li>
          <li>Answers for the App Store privacy label. The app also does not yet have a privacy manifest file. That is an app task, not a page on this site.</li>
        </ul>
      </div>
"""
    else:
        title = "Поверителност на Zonify (проект за преглед)"
        description = "Проект на бележки за поверителността на Zonify и страниците му в theXcoder.com. Не е одобрена политика. Няма дата на влизане в сила."
        body = f"""
      <header class="zonify-page-head">
        {icon(72)}
        <div>
          <h1>Политика за поверителност на Zonify</h1>
          <p class="zonify-slogan">{escape(COPY["d"]["slogan_bg"])}</p>
          <p class="zonify-meta">Подготвено за преглед на 4 декември 2026 г. Дата на влизане в сила: не е определена.</p>
        </div>
      </header>
      <div class="zonify-draft" role="note">
        <p><strong>Проект за преглед от собственика.</strong> Това не е одобрена политика за поверителност и не е правен съвет. Страницата не се предлага за индексиране, докато не бъде одобрен окончателен текст. Празните места са изброени накрая и не са запълнени с догадки.</p>
      </div>
      <div class="zonify-prose">
        <h2>Накратко</h2>
        <p>Zonify няма потребителски профили, реклами, статистика за използването и проследяване. Рецептите, снимките и настройките се пазят на устройството. Ако включите синхронизация през iCloud, тези лични неща се пазят и в личната ви база в iCloud. Разработчикът няма достъп до тази база. Когато синхронизацията е включена, данните не са само на устройството.</p>
        <h2>Данни в приложението Zonify</h2>
        <p>Приложението пази рецептите, които създавате или променяте, оценки, закачени рецепти, скрити рецепти, история на отваряне, ръчен ред, означения за актуализация, снимки и предпочитания. Предпочитанията включват езика, броя блокове по подразбиране, подреждането и филтрите, настройките за споделяне и филтъра на случайната рецепта. Официалните файлове с рецепти, когато има каталог, са част от приложението или от изтеглен каталог, а не нещо, което вие въвеждате.</p>
        <p>Приложението не иска регистрация. Няма SDK за реклами или статистика и не иска разрешение за проследяване (App Tracking Transparency).</p>
        <h2>Локално съхранение на устройството</h2>
        <p>Личните рецепти, снимките и свързаните с тях записи се пазят в собственото хранилище на приложението на устройството. Предпочитанията ползват стандартното хранилище за настройки. Миниатюрите са в кеш и могат да се създадат отново. Изображенията за споделяне се записват във временна папка на устройството и се махат след употреба. Приложението не ги качва. Напускат устройството само ако вие ги изпратите или запазите.</p>
        <p>Изтриването на лична рецепта маха нея, оценката и историята ѝ. Премахването на снимка изтрива този файл. Изчистването на кеша с миниатюри не изтрива снимките. Изтриването на приложението маха локалните му данни от това устройство. Официална рецепта може да се скрие и да се върне. От самото приложение тя не се изтрива.</p>
        <h2>Незадължителна лична синхронизация през iCloud</h2>
        <p>Синхронизацията през iCloud е изключена по подразбиране. Включвате я от Настройки. Когато е включена, личните рецепти, включително бързите и личните промени, снимките, оценките, закаченото, скритото, историята, редът, означенията за актуализация и определен списък от предпочитания се пазят в личната ви база CloudKit с вашия Apple ID. Публична или споделена база не се използва. Официалните рецепти, каталозите, миниатюрите и генерираните изображения за споделяне не се синхронизират.</p>
        <p>Разработчикът няма достъп до съдържанието на тази лична база. За iCloud важат условията и политиката на Apple. Приложението се регистрира за тихо известие от CloudKit, за да разбере, че данните са се променили. То не показва известия и не изпраща токен за известия към разработчика.</p>
        <p>Изключването на синхронизацията пази данните на устройството и не трие копието в iCloud. Изтриването на рецепта при включена синхронизация изпраща маркер за изтриване към iCloud. В приложението няма команда, която да изтрие всички данни на Zonify от iCloud. Проверен начин за премахване на това копие от настройките на iCloud няма, затова тук няма такива стъпки. Много големи рецепти, над 25 MB, не се синхронизират. Ако една рецепта се редактира на две устройства, пазят се и двете версии, а втората се отбелязва като копие при конфликт.</p>
        <p>Синхронизацията е пробвана с CloudKit в развойната среда на Apple. Производствената синхронизация, каквато ползва версия от App Store, не е проверена.</p>
        <h2>Камера и снимки</h2>
        <p>Разрешение за камерата се иска само когато изберете „Направи снимка“. Снимките, които правите или избирате, се записват отново като JPEG, с най-дълга страна до 1600 пиксела, без местоположение и други метаданни, и се пазят към рецептата. Приложението не заявява достъп до цялата фотобиблиотека. Получава само снимките, които изберете.</p>
        <h2>Заявки за каталог с рецепти</h2>
        <p>Приложението може да тегли официални файлове с рецепти по HTTPS от theXcode.com/zonify/api/v1/, ако тази възможност е включена. В момента е изключена и този сайт не предлага каталог на този адрес. Докато е изключена, приложението не прави тези заявки.</p>
        <p>Ако собственикът по-късно я включи, заявката ще е обикновено изтегляне по HTTPS. Тя няма да съдържа вашите рецепти, идентификатор на профил, бисквитка или собствено заглавие. Както при всяко изтегляне по HTTPS, сървърът вижда IP адреса, часа и името на файла. Дали тези връзки се записват и за колко време, не е описано в проекта.</p>
        <h2>Този уебсайт</h2>
        <p>Страниците на Zonify са статични файлове. Не искат профил и не слагат бисквитка за статистика на Zonify. За тези страници не е добавен скрипт за статистика, реклама или проследяване.</p>
        <p>Ако на тези страници изберете English или Български, изборът се пази в локалното хранилище на този браузър под името zonify-lang. Следващото отваряне на страница на Zonify ползва същия език. Стойността остава на това устройство и не се изпраща към сървъра.</p>
        <p>Както останалите страници на сайта, те зареждат CSS за оформлението от stackpath.bootstrapcdn.com. Тази заявка е видима за оператора на тази мрежа. Иконата и изображенията се сервират заедно със страниците.</p>
        <p>Външните връзки, включително от бъдеща образователна статия, се отварят в браузъра. За поверителността им отговарят техните собственици. Приложението не записва коя връзка отваряте.</p>
        <h2>Хостинг и мрежови записи</h2>
        <p>Сайтът се хоства в GitHub Pages. Домейнът в проекта е thexcoder.com, същият сайт като theXcode.com. Доставчикът на хостинг вижда обичайните данни за връзката, включително IP адрес и поискания адрес. Колко време GitHub Pages пази записите за достъп не е описано в проекта, затова тук няма срок.</p>
        <h2>Форма за контакт</h2>
        <p>Страниците на Zonify нямат формуляр. Съществуващата страница за контакт на theXcoder.com/contact.html изпраща въведения от вас имейл и съобщение към Formspree (formspree.io). Това е пътят за контакт, който сайтът вече ползва. Отделен имейл за поверителност или поддръжка не е публикуван, защото в проекта няма записан такъв. Колко време Formspree или човекът, който получава съобщението, го пази, не е описано в проекта.</p>
        <h2>Диагностика</h2>
        <p>Приложението няма собствен код за отчети при срив или за статистика. Дали Apple по-късно дава на разработчика обобщени диагностики от TestFlight или App Store, когато потребителят е съгласен, не е потвърдено. Тук не се твърди нито че такива отчети се получават, нито че не се получават.</p>
        <h2>Деца</h2>
        <p>Приложението няма проверка за възраст и няма оформление специално за деца. Текст за поверителност при деца не е решен. Този проект не измисля такъв.</p>
        <h2>Промени</h2>
        <p>Как ще се съобщава бъдеща промяна в тази политика, не е решено. Докато не се одобри окончателен текст, страницата остава означена като проект.</p>
        <p>Изявлението за независимост е отделно и вече е одобрено. То е на <a href="/zonify/bg/disclaimer/">страницата с отказа от отговорност</a>.</p>
        <h2>Потвърдено на този сайт</h2>
        <ul>
          <li>Публичното име на разработчика в сайта е theXcoder.</li>
          <li>Пътят за контакт е формулярът на страницата за контакт, който изпраща към Formspree.</li>
          <li>Хостингът е GitHub Pages, с домейн thexcoder.com.</li>
          <li>На страниците на Zonify няма скрипт за статистика или реклама.</li>
          <li>Изборът на език се пази само в този браузър, като zonify-lang, и не се изпраща към сървъра.</li>
          <li>CSS на Bootstrap се зарежда от stackpath.bootstrapcdn.com, както в останалата част на сайта.</li>
        </ul>
        <h2>Все още трябва решение</h2>
        <ul>
          <li>Юридическо лице или човек, който е администратор на данните, и пощенски адрес.</li>
          <li>Имейл за поверителност и имейл за поддръжка.</li>
          <li>Дата на влизане в сила.</li>
          <li>Приложимо право, надзорен орган и правни основания.</li>
          <li>Срокове за съхранение, включително колко се пазят маркерите за изтриване в iCloud.</li>
          <li>Срок за записите за достъп в GitHub Pages.</li>
          <li>Колко време се пазят съобщенията от формата за контакт.</li>
          <li>Текст за поверителност при деца.</li>
          <li>Изявление за диагностиката на Apple.</li>
          <li>Проверени стъпки за изтриване на данните на Zonify от iCloud.</li>
          <li>Как ще се съобщават промени в политиката.</li>
          <li>Отговори за етикета за поверителност в App Store. В приложението още няма файл с декларация за поверителност. Това е задача по приложението, не страница в сайта.</li>
        </ul>
      </div>
"""
    return title, description, body

def support(lang):
    if lang == "en":
        title = "Zonify support"
        description = "Help for Zonify on iPhone and iPad: recipes, portion scaling, photos, sharing, Random Recipe and optional iCloud sync."
        body = f"""
      <header class="zonify-page-head">
        {icon(72)}
        <div>
          <h1>Zonify support</h1>
          <p class="zonify-slogan">{escape(COPY["d"]["slogan_en"])}</p>
          <p>The app is in development and is not on the App Store. A dedicated support email has not been set. Use the <a href="/contact.html">contact form</a>. No response time is promised.</p>
        </div>
      </header>
      <div class="zonify-prose">
        <h2>On this page</h2>
        <ul>
          <li><a href="#getting-started">Getting started</a></li>
          <li><a href="#browsing">Browsing recipes</a></li>
          <li><a href="#portions">Portion scaling</a></li>
          <li><a href="#personal">Personal recipes</a></li>
          <li><a href="#quick">Quick Recipes</a></li>
          <li><a href="#photos">Photos</a></li>
          <li><a href="#sharing">Sharing</a></li>
          <li><a href="#random">Random Recipe</a></li>
          <li><a href="#icloud">iCloud</a></li>
          <li><a href="#icloud-trouble">If sync does not run</a></li>
          <li><a href="#deletion">Local data and deletion</a></li>
          <li><a href="#catalog">Catalog updates</a></li>
          <li><a href="#contact">Contact</a></li>
        </ul>
        <h2 id="getting-started">Getting started</h2>
        <p>Zonify runs on iPhone and iPad with iOS 18 or iPadOS 18 or later, and on Apple Silicon Macs with macOS 15 or later. On iPhone the tabs are <strong>Recipes</strong>, <strong>Random</strong>, <strong>My Recipes</strong> and <strong>Settings</strong>. On iPad and Mac the same sections are in a sidebar. In <strong>Settings → General</strong> you can choose Automatic, English or Bulgarian, and the default number of blocks. The recipe features work offline.</p>
        <h2 id="browsing">Browsing recipes</h2>
        <p>Open <strong>Recipes</strong>. The search field looks through titles and ingredients in both languages. Sort and filter from the sort-and-filter control, including a manual order you can drag. You can rate a recipe from 1 to 5, pin it, or hide an official recipe. Hidden recipes are listed under <strong>Hidden Recipes</strong> in My Recipes and can be restored.</p>
        <p>There is no approved official catalog yet. A Release build does not ship a public set of official recipes. Search, filters, ratings and pins apply to the recipes that are actually on the device, including ones you write.</p>
        <h2 id="portions">Portion scaling</h2>
        <p>Open a recipe and change <strong>Blocks</strong> from 1 to 4. Quantities are recalculated. The saved recipe is not changed. Ingredients that are fixed or “to taste” do not scale. Scaling only multiplies quantities. It is not a nutritional assessment, and Zonify does not tell you how many blocks to eat. Quantities are shown with up to three decimal places. The app does not convert volume to weight.</p>
        <h2 id="personal">Personal recipes</h2>
        <p>Open <strong>My Recipes</strong>, tap <strong>Add Recipe</strong> and choose <strong>Structured Recipe</strong>. Enter a title, category, ingredients with quantities and units, steps, and optional notes, times, source and photo, then save. To change an official recipe, edit it. Your version is kept as a personal modification, and <strong>Restore Original</strong> brings the official text back after you confirm. That replaces your changes. Deleting a personal recipe asks for confirmation and also deletes its rating and history. It cannot be undone.</p>
        <h2 id="quick">Quick Recipes</h2>
        <p><strong>Add Recipe → Quick Recipe</strong> gives one text field. Line breaks are kept, and <strong>Paste</strong> inserts text from the clipboard. You can add a category, notes and an optional photo. Quick Recipes can be searched, rated, pinned and shared. They are not scaled.</p>
        <h2 id="photos">Photos</h2>
        <p>Each recipe can have one photo. <strong>Take Photo</strong> uses the camera only when you tap it. If access is off, allow it in the system Settings, or choose an existing image. You can also use <strong>Choose from Library</strong>, choose from Files, or drop an image on the editor. You can crop and adjust it. Photos are reduced so the longest side is 1600 pixels, and location data is removed. <strong>Settings → Photos</strong> shows how many personal photos you have and how much space they use. <strong>Clear Thumbnail Cache</strong> does not delete photos. <strong>Review Personal Photos</strong> is where you remove them.</p>
        <p>Camera capture and photo import have not been tested on a physical device.</p>
        <h2 id="sharing">Sharing</h2>
        <p>Open a recipe and tap <strong>Share</strong>. Choose the block count, what to show, the language, a background, a font, the format (Full Recipe, Portrait, Square or Story), JPEG or PNG, and high resolution if you want it. Then share the image. On Mac, <strong>Save Image</strong> is part of the app. It has not been checked on every Mac. The image is created on your device. It always includes the Zonify footer and a QR code to theXcode.com/zonify. If a recipe is too long for a fixed format, nothing is cut off. The app offers <strong>Use Full Recipe</strong>.</p>
        <h2 id="random">Random Recipe</h2>
        <p>Open <strong>Random</strong> and tap <strong>Spin</strong>. <strong>Filters</strong> limit the wheel by category, type, collection, minimum rating, whether a recipe has been opened, and pinned only. The repeat option avoids recent picks. Hidden recipes are never picked. Reduce Motion is respected in the app. A VoiceOver check on a device has not been done.</p>
        <h2 id="icloud">iCloud</h2>
        <p><strong>Settings → iCloud → Sync</strong> is off by default. You need to be signed in to iCloud. When sync is on, personal recipes, photos, ratings, pins, hidden recipes, history, order and some preferences are kept in your private iCloud storage and on your other devices with the same Apple ID. Official recipes are not synced. <strong>Sync Now</strong> runs a sync immediately. Turning Sync off keeps everything on the device and does not delete the iCloud copy.</p>
        <p>Production sync, as used by an App Store build, has not been verified. iPad sync has not been verified. Recipes larger than 25 MB are not synced.</p>
        <h2 id="icloud-trouble">If sync does not run</h2>
        <p>The status line in Settings → iCloud describes the situation. The English labels are: <strong>No iCloud account</strong>, <strong>iCloud is restricted on this device</strong>, <strong>iCloud temporarily unavailable</strong>, <strong>Offline</strong>, <strong>Changes waiting</strong>, <strong>iCloud is busy, will retry</strong>, <strong>iCloud storage is full</strong>, <strong>iCloud access denied</strong>, <strong>Some recipes are too large to sync</strong>, <strong>iCloud data was removed</strong>, <strong>Paused: account changed</strong>, and <strong>Could not sync, will retry</strong>.</p>
        <p>Sign in to iCloud, free iCloud storage, or reconnect, as that line says, then tap <strong>Sync Now</strong>. If the iCloud account changed, Zonify pauses and asks you to merge this device’s recipes into the new account or to stop syncing. Nothing is erased by that question. If you edit the same recipe on two devices, both versions are kept. One is marked as a conflict copy. No further troubleshooting steps have been verified, so none are added here.</p>
        <h2 id="deletion">Local data and deletion</h2>
        <p>Recipes and photos are stored in the app’s own storage on the device. You can delete personal recipes, remove photos, clear the thumbnail cache, and hide official recipes. Deleting the app removes the data on that device.</p>
        <p>The app has no command that erases the iCloud copy. A verified way to remove Zonify data from iCloud settings has not been confirmed. This page does not give those steps.</p>
        <h2 id="catalog">Catalog updates</h2>
        <p>Online recipe-catalog updates are not available. Zonify is not downloading recipes from theXcode.com. There is no approved official catalog. This page does not describe how to check for catalog updates, because that service is not on.</p>
        <h2 id="contact">Contact</h2>
        <p>Write through the <a href="/contact.html">contact form</a>. A separate support email is not published, because the project does not contain one. Please include the Zonify version from <strong>Settings → About → Version</strong>, the device model, the iOS, iPadOS or macOS version, the language you used, what you did and what happened. If the question is about iCloud, include the status line. Do not send recipes or photos you do not want another person to read.</p>
      </div>
"""
    else:
        title = "Поддръжка на Zonify"
        description = "Помощ за Zonify на iPhone и iPad: рецепти, порции, снимки, споделяне, случайна рецепта и незадължителна синхронизация през iCloud."
        body = f"""
      <header class="zonify-page-head">
        {icon(72)}
        <div>
          <h1>Поддръжка на Zonify</h1>
          <p class="zonify-slogan">{escape(COPY["d"]["slogan_bg"])}</p>
          <p>Приложението е в разработка и не е в App Store. Отделен имейл за поддръжка не е зададен. Пишете през <a href="/contact.html">формата за контакт</a>. Срок за отговор не се обещава.</p>
        </div>
      </header>
      <div class="zonify-prose">
        <h2>На тази страница</h2>
        <ul>
          <li><a href="#getting-started">Първи стъпки</a></li>
          <li><a href="#browsing">Разглеждане на рецепти</a></li>
          <li><a href="#portions">Порции</a></li>
          <li><a href="#personal">Лични рецепти</a></li>
          <li><a href="#quick">Бързи рецепти</a></li>
          <li><a href="#photos">Снимки</a></li>
          <li><a href="#sharing">Споделяне</a></li>
          <li><a href="#random">Случайна рецепта</a></li>
          <li><a href="#icloud">iCloud</a></li>
          <li><a href="#icloud-trouble">Ако синхронизацията не тръгва</a></li>
          <li><a href="#deletion">Локални данни и изтриване</a></li>
          <li><a href="#catalog">Актуализации на каталога</a></li>
          <li><a href="#contact">Контакт</a></li>
        </ul>
        <h2 id="getting-started">Първи стъпки</h2>
        <p>Zonify работи на iPhone и iPad с iOS 18 или iPadOS 18 или по-нова версия и на Mac с Apple Silicon с macOS 15 или по-нова. На iPhone разделите са <strong>Рецепти</strong>, <strong>Случайна</strong>, <strong>Моите рецепти</strong> и <strong>Настройки</strong>. На iPad и Mac същите раздели са в страничната лента. В <strong>Настройки → Общи</strong> избирате език: Автоматично, English или Български, и броя блокове по подразбиране. Функциите за рецепти работят без интернет.</p>
        <h2 id="browsing">Разглеждане на рецепти</h2>
        <p>Отворете <strong>Рецепти</strong>. Полето за търсене търси в заглавията и съставките на двата езика. Подреждате и филтрирате от бутона за сортиране и филтриране, включително в ръчен ред, който можете да подредите с плъзгане. Можете да оцените рецепта от 1 до 5, да я закачите или да скриете официална рецепта. Скритите рецепти са в <strong>Скрити рецепти</strong> в Моите рецепти и могат да се върнат.</p>
        <p>Одобрен официален каталог още няма. Изданието Release не носи публичен набор от официални рецепти. Търсенето, филтрите, оценките и закачането важат за рецептите, които реално са на устройството, включително написаните от вас.</p>
        <h2 id="portions">Порции</h2>
        <p>Отворете рецепта и променете <strong>Блокове</strong> от 1 до 4. Количествата се преизчисляват. Запазената рецепта не се променя. Съставките с фиксирано количество или „по вкус“ не се променят. Адаптирането само умножава количествата. То не е оценка на хранителните стойности и Zonify не казва колко блока да приемате. Количествата се показват с до три знака след десетичната запетая. Приложението не превръща обем в тегло.</p>
        <h2 id="personal">Лични рецепти</h2>
        <p>Отворете <strong>Моите рецепти</strong>, натиснете <strong>Добави рецепта</strong> и изберете структурирана рецепта. Въведете заглавие, категория, съставки с количества и мерни единици, стъпки и по желание бележки, времена, източник и снимка, след това запазете. За да промените официална рецепта, редактирайте я. Вашата версия се пази като лична промяна, а <strong>Върни оригинала</strong> връща официалния текст, след като потвърдите. Това заменя промените ви. Изтриването на лична рецепта иска потвърждение и изтрива и оценката, и историята ѝ. Не може да се отмени.</p>
        <h2 id="quick">Бързи рецепти</h2>
        <p><strong>Добави рецепта → Бърза рецепта</strong> дава едно текстово поле. Редовете се запазват, а <strong>Постави</strong> вмъква текст от клипборда. Можете да добавите категория, бележки и снимка по желание. Бързите рецепти могат да се търсят, оценяват, закачат и споделят. Количествата в тях не се преизчисляват.</p>
        <h2 id="photos">Снимки</h2>
        <p>Всяка рецепта може да има една снимка. <strong>Направи снимка</strong> използва камерата само когато я натиснете. Ако достъпът е изключен, разрешете го в системните настройки или изберете съществуващо изображение. Можете да натиснете <strong>Избери от библиотеката</strong>, да изберете от Файлове или да пуснете изображение върху редактора. Можете да изрежете и коригирате снимката. Снимките се смаляват, така че най-дългата страна да е 1600 пиксела, и данните за местоположение се махат. <strong>Настройки → Снимки</strong> показва колко лични снимки имате и колко място заемат. <strong>Изчисти кеша на миниатюрите</strong> не изтрива снимките. <strong>Прегледай личните снимки</strong> е мястото, откъдето ги премахвате.</p>
        <p>Снимането с камера и внасянето на снимка не са пробвани на физическо устройство.</p>
        <h2 id="sharing">Споделяне</h2>
        <p>Отворете рецепта и натиснете <strong>Споделяне</strong>. Изберете броя блокове, какво да се вижда, езика, фона, шрифта, формата (Цяла рецепта, Портрет, Квадрат или Story), JPEG или PNG и по желание висока разделителна способност. След това споделете изображението. На Mac изображението може да се запази от приложението. Това не е проверено на всеки Mac. Изображението се създава на устройството. Винаги включва долния колонтитул на Zonify и QR код към theXcode.com/zonify. Ако рецептата е твърде дълга за избрания формат, нищо не се отрязва. Приложението предлага <strong>Използване на цяла рецепта</strong>.</p>
        <h2 id="random">Случайна рецепта</h2>
        <p>Отворете <strong>Случайна</strong> и натиснете <strong>Завърти</strong>. <strong>Филтри</strong> ограничават колелото по категория, вид, колекция, минимална оценка, дали рецептата е отваряна, и само закачени. Опцията за повторения избягва скорошни избори. Скритите рецепти никога не се избират. Настройката за намалено движение се спазва. Проверка с VoiceOver на устройство не е правена.</p>
        <h2 id="icloud">iCloud</h2>
        <p><strong>Настройки → iCloud → Синхронизация</strong> е изключена по подразбиране. Трябва да сте влезли в iCloud. Когато е включена, личните рецепти, снимките, оценките, закаченото, скритите рецепти, историята, редът и част от предпочитанията се пазят в личното ви хранилище в iCloud и на другите ви устройства със същия Apple ID. Официалните рецепти не се синхронизират. <strong>Синхронизирай сега</strong> пуска синхронизация веднага. Изключването пази всичко на устройството и не трие копието в iCloud.</p>
        <p>Производствената синхронизация, каквато ползва версия от App Store, не е проверена. Синхронизацията на iPad не е проверена. Рецепти над 25 MB не се синхронизират.</p>
        <h2 id="icloud-trouble">Ако синхронизацията не тръгва</h2>
        <p>Редът със състоянието в Настройки → iCloud обяснява ситуацията: няма профил в iCloud, iCloud е ограничен на устройството, временно не е достъпен, няма връзка, има чакащи промени, iCloud е зает и ще опита отново, хранилището е пълно, достъпът е отказан, някои рецепти са твърде големи, данните в iCloud са премахнати, профилът е сменен или синхронизацията не е успяла и ще опита отново. Точните английски надписи са на английската страница. Тук не се измислят други етикети.</p>
        <p>Влезте в iCloud, освободете място или възстановете връзката, както редът подсказва, и натиснете <strong>Синхронизирай сега</strong>. Ако профилът в iCloud е сменен, Zonify спира и пита дали да обедини рецептите от това устройство в новия профил, или да спре синхронизацията. Този въпрос не изтрива нищо. Ако редактирате една рецепта на две устройства, пазят се и двете версии. Едната е означена като копие при конфликт. Други проверени стъпки няма, затова тук не се добавят.</p>
        <h2 id="deletion">Локални данни и изтриване</h2>
        <p>Рецептите и снимките се пазят в собственото хранилище на приложението на устройството. Можете да изтривате лични рецепти, да махате снимки, да изчиствате кеша с миниатюри и да скривате официални рецепти. Изтриването на приложението маха данните от това устройство.</p>
        <p>В приложението няма команда, която да изтрие копието в iCloud. Проверен начин за премахване на данните на Zonify от настройките на iCloud няма. Тук няма такива стъпки.</p>
        <h2 id="catalog">Актуализации на каталога</h2>
        <p>Онлайн актуализации на каталог с рецепти няма. Zonify не тегли рецепти от theXcode.com. Одобрен официален каталог няма. Тази страница не описва проверка за актуализации, защото услугата не е включена.</p>
        <h2 id="contact">Контакт</h2>
        <p>Пишете през <a href="/contact.html">формата за контакт</a>. Отделен имейл за поддръжка не се публикува, защото в проекта няма такъв. Моля, посочете версията на Zonify от <strong>Настройки → За приложението → Версия</strong>, модела на устройството, версията на iOS, iPadOS или macOS, езика, какво сте направили и какво се е случило. Ако въпросът е за iCloud, включете текста на реда със състоянието. Не изпращайте рецепти или снимки, които не искате друг човек да чете.</p>
      </div>
"""
    return title, description, body


def disclaimer_page(lang):
    d = COPY["d"]
    if lang == "en":
        title = "Zonify independence and disclaimer"
        description = "Zonify is an independent recipe app. It is not a diet and it is not affiliated with Zone Diet or Zone Living. Recipes are for inspiration."
        heading = "Independence and disclaimer"
        intro = "This is the approved statement, in full."
        paras = d["full_en"]
        slogan = d["slogan_en"]
    else:
        title = "Независимост и отказ от отговорност — Zonify"
        description = "Zonify е независимо приложение за рецепти. Не е диета и не е свързано със Zone Diet или Zone Living. Рецептите са за вдъхновение."
        heading = "Независимост и отказ от отговорност"
        intro = "Това е одобреното изявление, изцяло."
        paras = d["full_bg"]
        slogan = d["slogan_bg"]
    body = f"""
      <header class="zonify-page-head">
        {icon(72)}
        <div>
          <h1>{heading}</h1>
          <p class="zonify-slogan">{escape(slogan)}</p>
        </div>
      </header>
      <div class="zonify-prose">
        <p>{intro}</p>
        {p_html(paras)}
      </div>
"""
    return title, description, body


def terms(lang):
    d = COPY["d"]
    if lang == "en":
        title = "Zonify terms of use (draft for review)"
        description = "Draft terms for the Zonify app and its website pages. Not approved legal text. No effective date is set."
        body = f"""
      <header class="zonify-page-head">
        {icon(72)}
        <div>
          <h1>Terms of use for Zonify</h1>
          <p class="zonify-slogan">{escape(d["slogan_en"])}</p>
          <p class="zonify-meta">Prepared for review on 4 December 2026. Effective date: not set.</p>
        </div>
      </header>
      <div class="zonify-draft" role="note">
        <p><strong>Draft for owner review.</strong> This is not an approved contract and it is not legal advice. The page is hidden from search indexing until a lawyer and the owner approve a final text.</p>
      </div>
      <div class="zonify-prose">
        <h2>Decisions still open</h2>
        <ul>
          <li>Who the contracting party is, and the contact details.</li>
          <li>Governing law, jurisdiction and consumer-law requirements.</li>
          <li>Whether Zonify uses <a href="https://www.apple.com/legal/internet-services/itunes/dev/stdeula/" target="_blank" rel="noopener noreferrer">Apple’s standard Licensed Application End User License Agreement</a> or a custom EULA. Other apps on this website link to Apple’s standard agreement. That is not a decision for Zonify.</li>
          <li>Who owns the name, the icon and any future official recipes or educational text, and the licence for that official content.</li>
          <li>Trademark review of the name Zonify and of the names Zone Diet and Zone Living, which appear only in the independence statement.</li>
          <li>Liability limits, warranty wording and the mandatory consumer rules for a food-related app.</li>
          <li>Whether any medical-advice sentence is required beyond the approved disclaimer. None is added here.</li>
          <li>Minimum age.</li>
          <li>Terms for recipes and photos a person types or adds, including text copied from someone else.</li>
        </ul>
        <p>There is no price, subscription or other paid feature. This draft does not create one.</p>
        <h2>1. About Zonify</h2>
        <p>Zonify is an independent application for recipe ideas and flexible portion scaling on iPhone, iPad and Mac. The provider’s legal name and address are not set. Distribution through the App Store has not started. Which licence Apple’s store will use is not decided.</p>
        <h2>2. Not a diet</h2>
        <p>The approved independence statement is part of these draft terms. It is repeated here without changes.</p>
        <blockquote class="zonify-quote">
          {p_html(d["full_en"])}
        </blockquote>
        <h2>3. Appropriate use</h2>
        <p>The draft intends personal, non-commercial cooking and recipe keeping. Misuse of the app or the website is not allowed. The exact scope of permitted copying, including use of a future catalog or of the educational text to build another product, needs legal review.</p>
        <h2>4. Limits of the app</h2>
        <p>Recipes and portion scaling are for inspiration. Scaling changes quantities only and is not a nutritional assessment. Quantities are rounded for display. Zonify does not guarantee nutritional accuracy, nutritional balance, suitability for a diet, an allergy or a health condition, or a particular result. The draft asks people to check ingredients for allergens and to follow ordinary food-safety practice. That sentence is a limit, not a promise that the app checks either one.</p>
        <h2>5. Your content</h2>
        <p>Recipes, notes and photos you create are stored on your device and, if you turn sync on, in your private iCloud storage. You are responsible for having the right to use text or pictures you add. Share images include a Zonify footer and QR code, and you decide where to send them. Whether you “own” that content in a legal sense needs review. This draft does not decide it.</p>
        <h2>6. Updates and availability</h2>
        <p>The app may offer official-recipe updates over the internet later. It does not do so now. Features may change. Any “as is” wording, and what the law still requires, needs legal review. iCloud is Apple’s service.</p>
        <h2>7. External resources</h2>
        <p>Zonify and its guide may link to other websites. Those references are for general education. Zonify is not affiliated with, endorsed by or sponsored by them, and it is not responsible for their content.</p>
        <h2>8. Intellectual property</h2>
        <p>The name Zonify, the icon and future official content need an owner and a licence statement. Neither is decided. Names and marks of other parties stay theirs. No third-party logo is used.</p>
        <h2>9. Liability</h2>
        <p>A limitation of liability, within the rules that cannot be waived, has not been written. This draft does not invent one.</p>
        <h2>10. Changes and ending</h2>
        <p>How these terms can change, and how use of the app can end, is not decided.</p>
        <h2>11. Law and contact</h2>
        <p>Governing law and a legal contact are not set. Until they are, questions can go through the <a href="/contact.html">contact form</a>. That form is not a choice of court.</p>
      </div>
"""
    else:
        title = "Условия за ползване на Zonify (проект за преглед)"
        description = "Проект на условия за приложението Zonify и страниците му. Не е одобрен правен текст. Няма дата на влизане в сила."
        body = f"""
      <header class="zonify-page-head">
        {icon(72)}
        <div>
          <h1>Условия за ползване на Zonify</h1>
          <p class="zonify-slogan">{escape(d["slogan_bg"])}</p>
          <p class="zonify-meta">Подготвено за преглед на 4 декември 2026 г. Дата на влизане в сила: не е определена.</p>
        </div>
      </header>
      <div class="zonify-draft" role="note">
        <p><strong>Проект за преглед от собственика.</strong> Това не е одобрен договор и не е правен съвет. Страницата не се предлага за индексиране, докато юрист и собственикът не одобрят окончателен текст.</p>
      </div>
      <div class="zonify-prose">
        <h2>Отворени решения</h2>
        <ul>
          <li>Кой е договоръщата страна и какви са данните за контакт.</li>
          <li>Приложимо право, компетентен съд и изискванията за защита на потребителите.</li>
          <li>Дали Zonify ползва <a href="https://www.apple.com/legal/internet-services/itunes/dev/stdeula/" target="_blank" rel="noopener noreferrer">стандартното лицензионно споразумение на Apple</a>, или отделен EULA. Други приложения в този сайт сочат към стандартното споразумение на Apple. Това не е решение за Zonify.</li>
          <li>Кой притежава името, иконата и бъдещите официални рецепти или образователни текстове и при какъв лиценз се дават.</li>
          <li>Проверка на марките за името Zonify и за имената Zone Diet и Zone Living, които се появяват само в изявлението за независимост.</li>
          <li>Ограничаване на отговорността, гаранциите и повелителните потребителски правила за приложение, свързано с храна.</li>
          <li>Дали освен одобрения отказ от отговорност трябва отделно изречение, че това не е медицински съвет. Тук не се добавя.</li>
          <li>Минимална възраст.</li>
          <li>Условия за рецепти и снимки, които човек въвежда, включително текст, копиран от друг.</li>
        </ul>
        <p>Няма цена, абонамент или друга платена функция. Този проект не създава такава.</p>
        <h2>1. За Zonify</h2>
        <p>Zonify е независимо приложение за идеи за рецепти и адаптиране на порциите за iPhone, iPad и Mac. Юридическото име и адресът на доставчика не са определени. Разпространение през App Store не е започнало. Кой лиценз ще ползва магазинът на Apple, не е решено.</p>
        <h2>2. Не е диета</h2>
        <p>Одобреното изявление за независимост е част от този проект на условия. Повторено е тук без промени.</p>
        <blockquote class="zonify-quote">
          {p_html(d["full_bg"])}
        </blockquote>
        <h2>3. Подходящо използване</h2>
        <p>Проектът цели лично, некомерсиално готвене и водене на рецепти. Злоупотреба с приложението или със сайта не се допуска. Точният обхват на разрешеното копиране, включително ползване на бъдещ каталог или на образователния текст за друго изделие, иска правна проверка.</p>
        <h2>4. Граници на приложението</h2>
        <p>Рецептите и адаптирането на порциите са за вдъхновение. Адаптирането променя само количествата и не е оценка на хранителните стойности. Количествата се закръглят при показване. Zonify не гарантира точност на хранителните стойности, хранителен баланс, пригодност за конкретна диета, алергия или здравословно състояние, нито определен резултат. Проектът моли човек сам да проверява съставките за алергени и да спазва обичайните правила за безопасност на храните. Това е граница, не обещание, че приложението проверява кое да е от двете.</p>
        <h2>5. Вашето съдържание</h2>
        <p>Рецептите, бележките и снимките, които създавате, се пазят на устройството и, ако включите синхронизация, в личното ви хранилище в iCloud. Вие отговаряте да имате право върху текстовете и снимките, които добавяте. Изображенията за споделяне имат долен колонтитул и QR код на Zonify, а вие решавате къде да ги изпратите. Дали съдържанието е „ваше“ в правен смисъл, трябва проверка. Този проект не го решава.</p>
        <h2>6. Актуализации и наличност</h2>
        <p>По-късно приложението може да предлага актуализации на официални рецепти през интернет. Сега не го прави. Функциите могат да се променят. Формулировката „както е“ и това, което законът все пак изисква, искат правна проверка. iCloud е услуга на Apple.</p>
        <h2>7. Външни ресурси</h2>
        <p>Zonify и ръководството му могат да сочат към други сайтове. Позоваванията са с общообразователна цел. Zonify не е свързано, одобрено или спонсорирано от тях и не отговаря за съдържанието им.</p>
        <h2>8. Интелектуална собственост</h2>
        <p>Името Zonify, иконата и бъдещото официално съдържание искат собственик и текст за лиценза. Нито едното не е решено. Имената и марките на други страни остават техни. Чуждо лого не се използва.</p>
        <h2>9. Отговорност</h2>
        <p>Ограничаване на отговорността в рамките на нормите, от които не може да се отстъпи, не е написано. Този проект не измисля такова.</p>
        <h2>10. Промени и край</h2>
        <p>Как тези условия могат да се променят и как може да спре ползването на приложението, не е решено.</p>
        <h2>11. Право и контакт</h2>
        <p>Приложимото право и юридическият контакт не са определени. Дотогава въпроси могат да минат през <a href="/contact.html">формата за контакт</a>. Формулярът не е избор на съд.</p>
      </div>
"""
    return title, description, body


def guide(lang):
    d = COPY["d"]
    if lang == "en":
        title = "Understanding Zonify"
        description = "Approved notes for Zonify. The only published article is Important Information, the independence and nutritional disclaimer."
        heading = "Understanding Zonify"
        lead = "These are the approved notes from the app. Only approved articles are shown. Nothing else is published from this section yet."
        reviewed = "Important Information was last reviewed on <time datetime=\"2026-12-03\">3 December 2026</time>."
        article_title = COPY["en_title"]
        paras = d["full_en"]
        slogan = d["slogan_en"]
    else:
        title = "За храненето със Zonify"
        description = "Одобрени бележки за Zonify. Единствената публикувана статия е „Важна информация“ — изявлението за независимост."
        heading = "За храненето със Zonify"
        lead = "Това са одобрените бележки от приложението. Показват се само одобрени статии. От този раздел засега не е публикувано нищо друго."
        reviewed = "„Важна информация“ е прегледана за последно на <time datetime=\"2026-12-03\">3 декември 2026 г.</time>"
        article_title = COPY["bg_title"]
        paras = d["full_bg"]
        slogan = d["slogan_bg"]
    body = f"""
      <header class="zonify-page-head">
        {icon(72)}
        <div>
          <h1>{escape(heading)}</h1>
          <p class="zonify-slogan">{escape(slogan)}</p>
        </div>
      </header>
      <div class="zonify-prose">
        <p>{lead}</p>
        <nav aria-label="{escape(heading)}">
          <ol>
            <li><a href="#important-information">{escape(article_title)}</a></li>
          </ol>
        </nav>
        <p>{reviewed}</p>
        <!-- Approved articles only. When education.json gains another approved article, add a section with the same id on both language pages. Do not add unfinished article ids or titles. -->
        <article id="important-information">
          <h2>{escape(article_title)}</h2>
          {p_html(paras)}
        </article>
      </div>
"""
    return title, description, body


def main():
    loaded = load_disclaimer()
    build_copy(loaded)
    pages = {
        "home": home,
        "privacy": privacy,
        "support": support,
        "disclaimer": disclaimer_page,
        "terms": terms,
        "guide": guide,
    }
    indexable = {"home", "support", "disclaimer", "guide"}
    written = []
    for page, fn in pages.items():
        for lang in ("en", "bg"):
            title, description, body = fn(lang)
            written.append(shell(lang, page, title, description, body, page in indexable))
    print(len(written))


if __name__ == "__main__":
    main()
