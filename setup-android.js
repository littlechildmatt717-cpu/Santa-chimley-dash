// Puts the icon, splash picture, version number and portrait lock into the Android project.
const fs = require("fs"), path = require("path"), res = "android/app/src/main/res";
for (const d of fs.readdirSync(res)) if (d.startsWith("drawable")) fs.rmSync(path.join(res, d, "splash.png"), { force: true });
fs.cpSync("android-res", res, { recursive: true });
const edit = (f, pairs) => { let s = fs.readFileSync(f, "utf8"); for (const [a, b] of pairs) { if (!a.test(s)) throw new Error("Could not find " + a + " in " + f); s = s.replace(a, b); } fs.writeFileSync(f, s); };
edit("android/app/src/main/AndroidManifest.xml", [[/<activity\b/, '<activity\n            android:screenOrientation="portrait"']]);
// App icon under its own name, so nothing from the starter project can replace it
for (const d of ["drawable-nodpi", "mipmap-xxxhdpi", "mipmap-anydpi-v26"]) fs.mkdirSync(path.join(res, d), { recursive: true });
fs.copyFileSync("store/icon-512.png", res + "/drawable-nodpi/game_icon_picture.png");
fs.copyFileSync("store/icon-512.png", res + "/mipmap-xxxhdpi/game_icon.png");
fs.writeFileSync(res + "/mipmap-anydpi-v26/game_icon.xml", '<?xml version="1.0" encoding="utf-8"?>\n<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android"><background android:drawable="@android:color/black"/><foreground><inset android:drawable="@drawable/game_icon_picture" android:inset="16.6%"/></foreground></adaptive-icon>\n');
edit("android/app/src/main/AndroidManifest.xml", [[/<application\b[^>]*>/, t => t.replace(/\s+android:(icon|roundIcon)="[^"]*"/g, "").replace("<application", '<application\n        android:icon="@mipmap/game_icon"\n        android:roundIcon="@mipmap/game_icon"')]]);
edit("android/app/build.gradle", [[/versionCode \d+/, "versionCode " + (process.env.VERSION_CODE || 1)], [/versionName "[^"]*"/, `versionName "${require("./package.json").version}"`]]);
// Google Play needs Android 16 (API 36) or higher
const v = "android/variables.gradle"; let s = fs.readFileSync(v, "utf8");
for (const k of ["compileSdkVersion", "targetSdkVersion"]) s = s.replace(new RegExp(k + " = (\\d+)"), (m, n) => k + " = " + Math.max(36, +n));
fs.writeFileSync(v, s); console.log("Android project ready");
