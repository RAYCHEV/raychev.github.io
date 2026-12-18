# PWA installation

kafe can be installed after it has been opened from its hosted address. The install button is in the header.

If the browser offers a native install prompt, the button opens that prompt. The prompt is not shown automatically. If the browser does not offer a prompt, the button opens instructions for the current kind of device.

When kafe is already running as an installed app, the header shows that it is installed.

## iPhone and iPad

In Safari, tap Share, then Add to Home Screen.

[Apple instructions](https://support.apple.com/en-gb/guide/iphone/iph42ab2f3a7/ios)

## Android

In Chrome, open the menu and choose Install app or Add to Home screen.

[Chrome instructions](https://support.google.com/chrome/answer/9658361?hl=en-GB)

## macOS

In Chrome or Edge, use the install icon in the address bar or the menu item that installs kafe. In recent Safari versions, use File, then Add to Dock.

## Windows

In Chrome or Edge, use the install icon in the address bar, or open the menu and choose the install command.

[Edge progressive web apps](https://learn.microsoft.com/en-us/microsoft-edge/progressive-web-apps-chromium/ux)

## Linux

In Chrome or Edge, open the menu and choose the install command, or use the install icon in the address bar.

[MDN installation guide](https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/Guides/Installing)

## Offline use

After one successful online load, the service worker caches the app shell, scripts, styles, fonts and icons under `/kafe/`. The simulator, saved recipes, language setting and recipe-card generation then work offline.

An update notification appears when a new version is ready. Refreshing applies the update. Saved recipes stay in IndexedDB and are not deleted by an update.

## Bulgarian

Инсталирай отваря системния диалог, когато браузърът го предлага. В противен случай показва указания за iPhone, iPad, Android, macOS, Windows и Linux на български.
