/* Parikshawala — Firebase & Updater Configuration (LIVE)
 * Connected to Firebase project: parikshawala-6caef (Parikshawala Web)
 */
window.PW_CONFIG = {
  // Update URLs (GitHub raw primary + optional Google Drive fallback)
  updater: {
    githubManifestUrl:
      "https://raw.githubusercontent.com/SinghAnup0/App-quiz-hybrid-/main/manifest.json",
    driveManifestUrl: "",
    driveFolderId: "1KeAxFkej1x2BGQL9nyKLN9GFEdMks9V7"
  },

  // Live question bank API (swappable via web-app/data-api.js)
  dataApi: {
    baseUrl: "https://git-hub-public-mc-qwithsecure.vercel.app/api/get-data",
    englishRoot: "data/English",
    hindiRoot: "data/Hindi",
    setSize: 50
  },

  // Admin contact links shown on Login (Pending / Wrong Device) and Profile & Help
  admin: {
    whatsappNumber: "", // Optional: e.g. "919876543210"
    telegramHandle: "parikshawala_admin",
    supportEmail: "premlatajee26@gmail.com"
  },

  // Real Firebase Web App Config (public client identifiers — secured by firestore.rules)
  firebase: {
    enabled: true,
    requireDeviceApproval: true, // Enforce authorized_users/{uid} + deviceId match
    sdkVersion: "10.14.1",
    config: {
      apiKey: "AIzaSyDDEn9CbhhrhanUrxooq_sxDb3JYFChWy4",
      authDomain: "parikshawala-6caef.firebaseapp.com",
      projectId: "parikshawala-6caef",
      storageBucket: "parikshawala-6caef.firebasestorage.app",
      messagingSenderId: "545421283015",
      appId: "1:545421283015:web:bc5fe8727ce7e37b5f78e2",
      measurementId: "G-GN5HK0SHM5"
    }
  }
};
