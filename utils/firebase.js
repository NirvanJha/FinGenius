import { initializeApp } from "firebase/app";
import {
  getFirestore,
  doc,
  getDoc,
  setDoc,
} from "firebase/firestore";
import { getAuth, GoogleAuthProvider } from "firebase/auth";

// ✅ Firebase Config
const firebaseConfig = {
  apiKey: "AIzaSyDgwrj8SNRRJmXMC57xxtDYmw08ErXssFY",
  authDomain: "fingenius-f1e01.firebaseapp.com",
  projectId: "fingenius-f1e01",
  storageBucket: "fingenius-f1e01.appspot.com",
  messagingSenderId: "438534726700",
  appId: "438534726700:web:fda1f78212903c73e01d89",
};

// ✅ Initialize Firebase
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const auth = getAuth(app);
const provider = new GoogleAuthProvider();

// ✅ Helper: Get UID
const getUserId = () => {
  const user = auth.currentUser;
  if (!user) {
    console.warn("User not authenticated");
    return null;
  }
  return user.uid;
};

// ✅ Portfolio Methods

const getPortfolio = async () => {
  try {
    const uid = getUserId();
    if (!uid) return [];
    const ref = doc(db, "users", uid);
    const snap = await getDoc(ref);
    return snap.exists() ? snap.data().portfolio || [] : [];
  } catch (err) {
    console.error("❌ Error fetching portfolio:", err);
    return [];
  }
};

const addToPortfolio = async (symbol, buyPrice, quantity) => {
  try {
    const uid = getUserId();
    if (!uid) throw new Error("User not authenticated");
    const ref = doc(db, "users", uid);
    const snap = await getDoc(ref);
    const existing = snap.exists() ? snap.data().portfolio || [] : [];

    // Merge logic: if symbol exists, add to quantity
    const updated = [...existing];
    const index = updated.findIndex((s) => s.symbol === symbol);
    if (index !== -1) {
      updated[index].quantity += quantity;
    } else {
      updated.push({ symbol, buyPrice, quantity });
    }

    await setDoc(ref, { portfolio: updated }, { merge: true });
  } catch (err) {
    console.error("❌ Error adding to portfolio:", err);
  }
};

const updatePortfolio = async (newHoldings) => {
  try {
    const uid = getUserId();
    if (!uid) throw new Error("User not authenticated");
    const ref = doc(db, "users", uid);
    await setDoc(ref, { portfolio: newHoldings }, { merge: true });
  } catch (err) {
    console.error("❌ Error updating portfolio:", err);
  }
};

const deleteFromPortfolio = async (symbol) => {
  try {
    const current = await getPortfolio();
    const updated = current.filter((s) => s.symbol !== symbol);
    await updatePortfolio(updated);
  } catch (err) {
    console.error("❌ Error deleting from portfolio:", err);
  }
};

// ✅ Watchlist Methods

const getWatchlist = async () => {
  try {
    const uid = getUserId();
    if (!uid) return [];
    const ref = doc(db, "users", uid);
    const snap = await getDoc(ref);
    return snap.exists() ? snap.data().watchlist || [] : [];
  } catch (err) {
    console.error("❌ Error fetching watchlist:", err);
    return [];
  }
};

const addToWatchlist = async (symbol) => {
  try {
    const uid = getUserId();
    if (!uid) throw new Error("User not authenticated");
    const ref = doc(db, "users", uid);
    const snap = await getDoc(ref);
    const existing = snap.exists() ? snap.data().watchlist || [] : [];

    if (!existing.includes(symbol)) {
      await setDoc(ref, { watchlist: [...existing, symbol] }, { merge: true });
    }
  } catch (err) {
    console.error("❌ Error adding to watchlist:", err);
  }
};

const deleteFromWatchlist = async (symbol) => {
  try {
    const watchlist = await getWatchlist();
    const updated = watchlist.filter((s) => s !== symbol);
    const uid = getUserId();
    if (!uid) throw new Error("User not authenticated");
    const ref = doc(db, "users", uid);
    await setDoc(ref, { watchlist: updated }, { merge: true });
  } catch (err) {
    console.error("❌ Error deleting from watchlist:", err);
  }
};

// ✅ Exports
export {
  app,
  db,
  auth,
  provider,
  getPortfolio,
  addToPortfolio,
  updatePortfolio,
  deleteFromPortfolio,
  getWatchlist,
  addToWatchlist,
  deleteFromWatchlist,
};
