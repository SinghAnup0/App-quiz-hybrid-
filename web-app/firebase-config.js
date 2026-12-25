/* Parikshawala — Firebase & Updater Configuration
 *
 * HOW TO ENABLE LIVE FIREBASE AUTH + FIRESTORE:
 * 1. Go to https://console.firebase.google.com/ -> Create/Open Project -> Web App (</>)
 * 2. Copy your firebaseConfig values below.
 * 3. Change `enabled: false` to `enabled: true`.
 * 4. Enable Email/Password (and optionally Google) in Authentication -> Sign-in method.
 * 5. Create Firestore Database and paste `firestore.rules` into Firestore -> Rules.
 * 6. Commit & push — GitHub Actions automatically rebuilds ui.zip!
 *
 * While `enabled` is false (or placeholders remain), the app runs safely in offline Demo Mode.
 */
window.PW_CONFIG = {
  // Update URLs (GitHub raw primary + Google Drive fallback)
  updater: {
    githubManifestUrl:
      "https://raw.githubusercontent.com/SinghAnup0/App-quiz-hybrid-/main/manifest.json",
    driveManifestUrl: "", // Optional: direct Drive link https://drive.google.com/uc?export=download&id=FILE_ID
    driveFolderId: "1KeAxFkej1x2BGQL9nyKLN9GFEdMks9V7"
  },

  // Admin contact links shown on Login (Pending / Wrong Device) and Profile & Help
  admin: {
    whatsappNumber: "", // e.g. "919876543210" (country code + number, no +)
    telegramHandle: "parikshawala_admin",
    supportEmail: "support@parikshawala.in"
  },

  // Firebase Web App Config (safe public client identifiers — security is enforced by firestore.rules)
  firebase: {
    enabled: false,
    requireDeviceApproval: true, // Enforce authorized_users/{uid} + deviceId match
    sdkVersion: "10.14.1",
    config: {
      apiKey: "YOUR_FIREBASE_API_KEY",
      authDomain: "YOUR_PROJECT_ID.firebaseapp.com",
      projectId: "YOUR_PROJECT_ID",
      storageBucket: "YOUR_PROJECT_ID.firebasestorage.app",
      messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
      appId: "YOUR_APP_ID"
    }
  }
};
