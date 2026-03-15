import {
    onValue,
    ref,
    runTransaction,
    serverTimestamp,
    set,
} from "firebase/database";
import { createContext, useContext, useEffect, useState } from "react";
import { realtimeDb } from "../firebase";

const VoteContext = createContext();

export const useVoteContext = () => {
  const context = useContext(VoteContext);
  if (!context) {
    throw new Error("useVoteContext must be used within a VoteProvider");
  }
  return context;
};

export const VoteProvider = ({ children }) => {
  const [userVotesCount, setUserVotesCount] = useState(0);
  const [loading, setLoading] = useState(true);

  // Real-time listener for user vote count
  useEffect(() => {
    // This will be set up when user is available
    const unsubscribe = () => {};
    return unsubscribe;
  }, []);

  // Function to record a vote and update count
  const recordVote = async (
    voteId,
    choice,
    title,
    userEmail,
    addPointsCallback,
  ) => {
    if (!userEmail) return false;

    try {
      const db = realtimeDb;
      const sanitizedEmail = userEmail.replace(/\./g, "_");

      // Record individual vote
      const voteRef = ref(db, `userVotes/${sanitizedEmail}/${voteId}`);
      await set(voteRef, {
        voteId,
        choice,
        timestamp: serverTimestamp(),
        title,
      });

      // Update total count
      const totalRef = ref(db, `userVotes/${sanitizedEmail}/totalVotes`);
      await runTransaction(totalRef, (current) => (current || 0) + 1);

      // Also update local state immediately for optimistic UI
      setUserVotesCount((prev) => prev + 1);

      // Trigger points update (10 points per vote)
      if (addPointsCallback && typeof addPointsCallback === "function") {
        await addPointsCallback(10, userEmail);
      }

      return true;
    } catch (error) {
      console.error("Error recording vote:", error);
      console.error("Vote error details:", {
        code: error.code,
        message: error.message,
        voteId,
        userEmail,
        choice,
      });

      if (error.code === "permission-denied") {
        console.error(
          "Permission denied recording vote - check Firebase rules",
        );
      } else if (error.message && error.message.includes("permission-denied")) {
        console.error(
          "Permission denied recording vote - check Firebase rules",
        );
      }

      return false;
    }
  };

  // Function to get current vote count
  const refreshVoteCount = (userEmail) => {
    if (!userEmail) return () => {};

    const db = realtimeDb;
    const sanitizedEmail = userEmail.replace(/\./g, "_");

    // Listen to total votes
    const totalRef = ref(db, `userVotes/${sanitizedEmail}/totalVotes`);
    const unsubscribe = onValue(totalRef, (snapshot) => {
      const count = snapshot.val() || 0;
      console.log("VoteContext: Updated vote count to", count);
      setUserVotesCount(count);
      setLoading(false);
    });

    return unsubscribe;
  };

  const value = {
    userVotesCount,
    setUserVotesCount,
    recordVote,
    refreshVoteCount,
    loading,
  };

  return <VoteContext.Provider value={value}>{children}</VoteContext.Provider>;
};
