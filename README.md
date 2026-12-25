# Parikshawala — Hybrid Offline Quiz App

Zero-server hybrid quiz app linking all 7 screens (Login + Device Lock, Settings & Sources + Excel/CSV Import, Folder Browser, Practice/Exam Quiz, Results Audit, Extras Pack, and Friendly Quiz with Live Rooms & Offline Challenge Codes).

## Project Structure

- `web-app/` — Offline-ready web app bundle (HTML, Vanilla CSS, JS, zero CDN dependencies)
- `ui.zip` & `manifest.json` — Auto-packed release bundle fetched by the Android APK
- `scripts/pack_ui.py` — Deterministic packager (builds `ui.zip`, computes SHA-256, bumps patch version, mirrors fallback into `android/app/src/main/assets/ui.zip`)
- `.github/workflows/pack-ui.yml` — **Auto-packer**: whenever you edit `web-app/` or `questions.csv` on GitHub, rebuilds `ui.zip` & `manifest.json` automatically
- `.github/workflows/build-apk.yml` — **Cloud APK builder**: builds a downloadable Debug APK artifact right inside GitHub Actions (no Android Studio needed!)
- `android/` — Lightweight Kotlin WebView APK shell with **GitHub primary + Google Drive fallback** auto-updater, SHA-256 check, Zip-Slip protection, atomic swap, native `ANDROID_ID` Device ID, native Excel/CSV file picker, and native Share sheet
- `firestore.rules` — Security rules for Firebase Auth + Firestore Spark free plan

---

## 1. Updating Questions or UI (No New APK Needed!)

Just edit any file in `web-app/` or `questions.csv` on GitHub and push to `main`:
1. `.github/workflows/pack-ui.yml` runs automatically.
2. It runs `python3 scripts/pack_ui.py --bump`, which packs `ui.zip`, calculates `sha256`, bumps `version` in `manifest.json`, and copies the fallback `ui.zip` into `android/app/src/main/assets/ui.zip`.
3. Installed APKs check `https://raw.githubusercontent.com/SinghAnup0/App-quiz-hybrid-/main/manifest.json` on launch (or via **Profile → Check Update**) and download the new bundle automatically.

*(For manual local packing: `python3 scripts/pack_ui.py --bump`)*

---

## 2. Enabling Real Firebase Auth & Firestore

1. Open [Firebase Console](https://console.firebase.google.com/) → create/open your project → add a **Web App** (`</>`).
2. Enable **Authentication → Sign-in method → Email/Password** (and optionally **Google**).
3. Create a **Firestore Database** (free Spark plan) and paste `firestore.rules` into **Firestore → Rules → Publish**.
4. Open `web-app/firebase-config.js`, paste your `firebaseConfig` values, and set `enabled: true`.
5. Push to GitHub — the auto-packer rebuilds `ui.zip` with live Firebase enabled!

### Approving a Student / Device
When a new student signs in for the first time, the app creates `authorized_users/{uid}` with `approved: false` and their `deviceId` (e.g. `PW-8F4A-29C1-7D0E`). In Firebase Console → Firestore:
- Flip `approved` to `true` to grant access.
- To move a user to a new phone, update or clear `deviceId`.
- To pause access, set `disabled: true`.

---

## 3. Building the Android APK

### Option A — GitHub Actions (No Laptop Setup)
1. Push this repo to GitHub.
2. Open the **Actions** tab → select **Build Android APK** → click **Run workflow**.
3. Download the `parikshawala-debug-apk` artifact and install on Android.

### Option B — Android Studio
Open the `android/` folder in Android Studio, sync Gradle, and run **Build → Build Bundle(s) / APK(s) → Build APK(s)**.

### Adding Google Drive as Updater Fallback (Optional)
1. Share `manifest.json` and `ui.zip` in Drive as **Anyone with the link (Viewer)**.
2. Set `DRIVE_MANIFEST_URL` in `android/app/build.gradle.kts` to:
   `https://drive.google.com/uc?export=download&id=YOUR_MANIFEST_FILE_ID`
3. If GitHub is unreachable, `UiUpdater.kt` automatically falls back to Drive!

---

## Offline Friendly Quiz (Zero Server)
Even without Firebase enabled, Screen 7 generates deterministic `PW1|...` Challenge Codes (shareable via WhatsApp) so friends load the **exact same questions offline** in their chosen language (EN/HI), plus `PWR1|...` result codes to compare scores on the Podium.
