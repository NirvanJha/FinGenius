// src/firebaseConfig.js

// 🚀 Firebase configuration using environment variables
export const firebaseConfig = {
  apiKey:               import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain:           import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId:            import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket:        import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId:    import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId:                import.meta.env.VITE_FIREBASE_APP_ID,
};

// 🛡️ Optional: Validate config at runtime (dev only)
if (import.meta.env.DEV) {
  for (const [key, value] of Object.entries(firebaseConfig)) {
    if (!value) {
      console.warn(
        `%c[Firebase Config Warning] %c${key} is missing in your environment variables!`,
        "color: #fbbf24; font-weight: bold;",
        "color: #f87171; font-weight: bold;"
      );
    }
  }
}
