# Recipe App

This is a PWA recipe app built in JavaScript/HTML/CSS. It is hosted on Github pages at https://chrisbean19.github.io/recipe_app/.

## Installation

### Desktop

**Google Chrome & Microsoft Edge:** Go to the Github URL for the [recipe_app](https://chrisbean19.github.io/recipe_app/). Find the **Install** icon to the far right of the address bar: click it and select Install.

**Safari:** Go to the Github URL for the [recipe_app](https://chrisbean19.github.io/recipe_app/). Click File in the top menu bar -> Add to Dock..., confirm the name and click Add.

### Mobile

**IPhone & IPad:** Open the Github URL for the [recipe_app](https://chrisbean19.github.io/recipe_app/) in Safari. Tap the Share button in the toolbar. Scroll down and tap **Add to Home Screen**. Confirm the app name and tap Add in the top right.

**Android:** Open the Github URL for the [recipe_app](https://chrisbean19.github.io/recipe_app/) in Chrome or Edge. Wait a few seconds for an automatic **Add to Home Screen** banner at the bottom, or click the three dots menu in the top right. Tap **Add to Home Screen** -> Install (if prompted to select Create Shortcut or Install, choose Install so it opens in standalone mode).

## Updates

Once the app is installed, it will be updated automatically when new updates are pushed to `main`. Note that whenever updates are made, the `CACHE_NAME` in `service-worker.js` should be incremented to force a new cache in all installations.

## Validation

### Current validation setup

You can test the app locally by opening it in VSCode and installing the Live Server extension (Ritwick Dey). Open `index.html`, right-click and select "Open with Live Server" to launch the app in a browser window.

### Mobile validation

In the browser window, open developer tools (F12). Then, press Ctrl+Shift+M to toggle device emulation.
