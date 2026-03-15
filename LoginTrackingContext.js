import {
    onValue,
    ref,
    runTransaction,
    serverTimestamp,
    set,
    update,
} from "firebase/database";
import { createContext, useContext, useEffect, useState } from "react";
import { realtimeDb } from "../firebase";

const LoginTrackingContext = createContext();

export const useLoginTracking = () => {
  const context = useContext(LoginTrackingContext);
  if (!context) {
    throw new Error(
      "useLoginTracking must be used within a LoginTrackingProvider",
    );
  }
  return context;
};

export const LoginTrackingProvider = ({ children }) => {
  const [recentLogins, setRecentLogins] = useState([]);
  const [onlineUsers, setOnlineUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  // Track user login
  const trackLogin = async (userEmail, displayName) => {
    if (!userEmail) {
      console.log("LoginTracking: No email provided for tracking");
      return;
    }

    try {
      console.log("LoginTracking: Starting login tracking for", userEmail);
      const db = realtimeDb;
      const sanitizedEmail = userEmail.replace(/\./g, "_");

      // Record login activity
      const loginRef = ref(db, `loginTracking/${sanitizedEmail}`);

      // Increment login count first
      await runTransaction(
        ref(db, `loginTracking/${sanitizedEmail}/loginCount`),
        (count) => (count || 0) + 1,
      );

      await update(loginRef, {
        email: userEmail,
        displayName: displayName || "User",
        lastLogin: serverTimestamp(),
        isOnline: true,
      });

      // Add to recent logins
      const recentLoginRef = ref(
        db,
        `recentLogins/${Date.now()}_${sanitizedEmail}`,
      );
      await set(recentLoginRef, {
        email: userEmail,
        displayName: displayName || "User",
        timestamp: serverTimestamp(),
        action: "login",
      });

      console.log("LoginTracking: User login tracked successfully", userEmail);
    } catch (error) {
      console.error("Error tracking login:", error);
      console.error("Login tracking error details:", {
        email: userEmail,
        displayName,
        error: error.message,
        code: error.code,
      });
    }
  };

  // Track user logout
  const trackLogout = async (userEmail) => {
    if (!userEmail) return;

    try {
      const db = realtimeDb;
      const sanitizedEmail = userEmail.replace(/\./g, "_");

      // Update login tracking
      const loginRef = ref(db, `loginTracking/${sanitizedEmail}`);
      await runTransaction(loginRef, (current) => {
        if (current) {
          current.isOnline = false;
          current.lastLogout = serverTimestamp();
        }
        return current;
      });

      // Add to recent logins
      const recentLoginRef = ref(
        db,
        `recentLogins/${Date.now()}_${sanitizedEmail}`,
      );
      await set(recentLoginRef, {
        email: userEmail,
        timestamp: serverTimestamp(),
        action: "logout",
      });

      console.log("LoginTracking: User logout tracked", userEmail);
    } catch (error) {
      console.error("Error tracking logout:", error);
    }
  };

  // Listen to recent logins
  useEffect(() => {
    const db = realtimeDb;
    const recentLoginsRef = ref(db, "recentLogins");

    const unsubscribe = onValue(recentLoginsRef, (snapshot) => {
      const data = snapshot.val() || {};
      const logins = Object.entries(data)
        .map(([key, value]) => ({ id: key, ...value }))
        .sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0))
        .slice(0, 10); // Keep only last 10 logins

      setRecentLogins(logins);
      setLoading(false);
    });

    return unsubscribe;
  }, []);

  // Listen to online users
  useEffect(() => {
    const db = realtimeDb;
    const loginTrackingRef = ref(db, "loginTracking");

    const unsubscribe = onValue(loginTrackingRef, (snapshot) => {
      const data = snapshot.val() || {};
      const online = Object.entries(data)
        .filter(([key, value]) => value.isOnline)
        .map(([key, value]) => ({ id: key, ...value }));

      console.log("LoginTracking: Online users updated", online.length, online);
      setOnlineUsers(online);
    });

    return unsubscribe;
  }, []);

  const value = {
    recentLogins,
    onlineUsers,
    trackLogin,
    trackLogout,
    loading,
  };

  return (
    <LoginTrackingContext.Provider value={value}>
      {children}
    </LoginTrackingContext.Provider>
  );
};
