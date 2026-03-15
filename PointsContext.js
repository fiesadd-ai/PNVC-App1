import { onValue, ref, runTransaction } from "firebase/database";
import { createContext, useContext, useState } from "react";
import { realtimeDb } from "../firebase";

const PointsContext = createContext();

export const PointsProvider = ({ children }) => {
  const [points, setPoints] = useState(0);
  const [loading, setLoading] = useState(true);

  // Function to add points and persist to Firebase
  const addPoints = async (amount, userEmail) => {
    if (!userEmail) {
      // Fallback to local state if no user email
      setPoints((prevPoints) => prevPoints + amount);
      return;
    }

    try {
      const db = realtimeDb;
      const sanitizedEmail = userEmail.replace(/\./g, "_");
      const pointsRef = ref(db, `users/${sanitizedEmail}/points`);

      // Update points in Firebase
      await runTransaction(pointsRef, (current) => (current || 0) + amount);

      // Update local state immediately for optimistic UI
      setPoints((prevPoints) => prevPoints + amount);
    } catch (error) {
      console.error("Error adding points:", error);
      // Fallback to local state
      setPoints((prevPoints) => prevPoints + amount);
    }
  };

  // Function to subtract points and persist to Firebase
  const subtractPoints = async (amount, userEmail) => {
    if (!userEmail) {
      // Fallback to local state if no user email
      setPoints((prevPoints) => Math.max(0, prevPoints - amount));
      return;
    }

    try {
      const db = realtimeDb;
      const sanitizedEmail = userEmail.replace(/\./g, "_");
      const pointsRef = ref(db, `users/${sanitizedEmail}/points`);

      // Update points in Firebase
      await runTransaction(pointsRef, (current) =>
        Math.max(0, (current || 0) - amount),
      );

      // Update local state immediately for optimistic UI
      setPoints((prevPoints) => Math.max(0, prevPoints - amount));
    } catch (error) {
      console.error("Error subtracting points:", error);
      console.error("Points error details:", {
        code: error.code,
        message: error.message,
        userEmail,
        amount,
      });

      if (error.code === "permission-denied") {
        console.error(
          "Permission denied subtracting points - check Firebase rules",
        );
      } else if (error.message && error.message.includes("permission-denied")) {
        console.error(
          "Permission denied subtracting points - check Firebase rules",
        );
      }

      // Fallback to local state
      setPoints((prevPoints) => Math.max(0, prevPoints - amount));
    }
  };

  // Function to refresh points from Firebase
  const refreshPoints = (userEmail) => {
    if (!userEmail) {
      setLoading(false);
      return () => {};
    }

    const db = realtimeDb;
    const sanitizedEmail = userEmail.replace(/\./g, "_");
    const pointsRef = ref(db, `users/${sanitizedEmail}/points`);

    const unsubscribe = onValue(pointsRef, (snapshot) => {
      const pointsData = snapshot.val() || 0;
      console.log("PointsContext: Updated points to", pointsData);
      setPoints(pointsData);
      setLoading(false);
    });

    return unsubscribe;
  };

  return (
    <PointsContext.Provider
      value={{ points, addPoints, subtractPoints, refreshPoints, loading }}
    >
      {children}
    </PointsContext.Provider>
  );
};

export const usePoints = () => {
  const context = useContext(PointsContext);
  if (!context) {
    throw new Error("usePoints must be used within a PointsProvider");
  }
  return context;
};
