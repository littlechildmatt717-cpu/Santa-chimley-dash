# Santa's Chimney Dash

A 3D Christmas game for Android. Works offline, no adverts, collects no data.

## Get the app from GitHub

1. Make a new GitHub repository and upload `santas-chimney-dash.zip` as it is (or the unpacked files). Then add `.github/workflows/build.yml`.
2. Open the **Actions** tab and wait for "Build Santas Chimney Dash" to finish.
3. Download **test-app-apk** and install it on your phone to try it.

## Get the file for Google Play

Add these in **Settings > Secrets and variables > Actions**, then run the build again:

| Secret | What it is |
|---|---|
| `KEYSTORE_BASE64` | your signing key file, turned into base64 text |
| `KEYSTORE_PASSWORD` | the key file's password |
| `KEY_ALIAS` | the key's name |
| `KEY_PASSWORD` | the key's own password (leave out if it is the same) |

Download **google-play-aab** and upload the `.aab` in Play Console. The version number goes up by itself on every build.

Before the first upload, check `appId` in `capacitor.config.json`. It can never change once the app is on Google Play.

## Change the game

The top of `www/game.js` has the main numbers: start time, seconds per present, big bonus time, presents per big bonus, and speeds.

- `www/index.html` screens and buttons
- `www/game.js` rules, controls, camera, sound
- `www/models.js` Santa, sleigh, houses, rooms
- `www/engine.js` 3D drawing
- `android-res/` app icon, `store/` Google Play pictures and text

The font is Montserrat (SIL Open Font License). The tune is the traditional "Jingle Bells" (1857), played by the game's own code.
