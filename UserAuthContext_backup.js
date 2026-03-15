import { createContext, useContext, useState, useEffect } from "react";
import { 
    getAuth, 
    createUserWithEmailAndPassword, 
    signInWithEmailAndPassword, 
    signOut, 
    onAuthStateChanged 
} from "firebase/auth";
import { doc, setDoc, getDoc, collection, query, where, getDocs, addDoc } from "firebase/firestore";
import app from "../firebase";

const UserAuthContext = createContext();

export const useUserAuth = () => useContext(UserAuthContext);

export const UserAuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const auth = getAuth(app);
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      setLoading(false);
      
      if (firebaseUser) {
        // Get user data from Firestore
        try {
          const userDoc = await getDoc(doc(collection(getFirestore(app), "users"), firebaseUser.uid));
          if (userDoc.exists()) {
            const userData = userDoc.data();
            setUser({
              uid: firebaseUser.uid,
              email: firebaseUser.email,
              username: userData.username,
              role: userData.role || "user",
              displayName: userData.displayName || firebaseUser.displayName,
              photoURL: firebaseUser.photoURL
            });
          } else {
            // Create user document if it doesn't exist
            await setDoc(doc(collection(getFirestore(app), "users"), firebaseUser.uid, {
              username: firebaseUser.email.split("@")[0],
              email: firebaseUser.email,
              role: "user",
              displayName: firebaseUser.displayName || "",
              createdAt: new Date().toISOString()
            });
            
            setUser({
              uid: firebaseUser.uid,
              email: firebaseUser.email,
              username: firebaseUser.email.split("@")[0],
              role: "user",
              displayName: firebaseUser.displayName || "",
              photoURL: firebaseUser.photoURL
            });
          }
        } catch (error) {
          console.error("Error fetching user data:", error);
          setError("Failed to load user data");
        }
      } else {
        setUser(null);
      }
    });

    return () => unsubscribe();
  }, []);

  const signUp = async (username, email, password, role = "user") => {
    try {
      setLoading(true);
      setError("");
      
      // Check if email already exists
      const usersRef = collection(getFirestore(app), "users");
      const q = query(usersRef, where("email", "==", email));
      const querySnapshot = await getDocs(q);
      
      if (!querySnapshot.empty) {
        // Create Firebase Auth user
        const auth = getAuth(app);
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        
        // Store user data in Firestore
        await setDoc(doc(usersRef, userCredential.user.uid), {
          username,
          email,
          role,
          displayName: username,
          createdAt: new Date().toISOString()
        });
        
        setUser({
          uid: userCredential.user.uid,
          email: userCredential.user.email,
          username,
          role,
          displayName: username,
          photoURL: null
        });
        
        return { success: true };
      } else {
        setError("Email already exists");
        return { success: false, error: "Email already exists" };
      }
    } catch (error) {
      setLoading(false);
      let errorMessage = "Registration failed";
      
      if (error.code === "auth/email-already-in-use") {
        errorMessage = "Email already in use";
      } else if (error.code === "auth/weak-password") {
        errorMessage = "Password is too weak";
      } else if (error.code === "auth/invalid-email") {
        errorMessage = "Invalid email address";
      }
      
      setError(errorMessage);
      return { success: false, error: errorMessage };
    }
  };

  const login = async (email, password) => {
    try {
      setLoading(true);
      setError("");
      
      const auth = getAuth(app);
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      
      // Get user data from Firestore
      const userDoc = await getDoc(doc(collection(getFirestore(app), "users"), userCredential.user.uid));
      
      if (userDoc.exists()) {
        const userData = userDoc.data();
        setUser({
          uid: userCredential.user.uid,
          email: userCredential.user.email,
          username: userData.username,
          role: userData.role || "user",
          displayName: userData.displayName || userCredential.user.displayName,
          photoURL: userCredential.user.photoURL
        });
      } else {
        setError("User account not found");
        return { success: false, error: "User account not found" };
      }
      
      return { success: true };
    } catch (error) {
      setLoading(false);
      let errorMessage = "Login failed";
      
      if (error.code === "auth/user-not-found") {
        errorMessage = "User not found";
      } else if (error.code === "auth/wrong-password") {
        errorMessage = "Incorrect password";
      } else if (error.code === "auth/invalid-email") {
        errorMessage = "Invalid email address";
      } else if (error.code === "auth/user-disabled") {
        errorMessage = "Account disabled";
      } else if (error.code === "auth/too-many-requests") {
        errorMessage = "Too many failed attempts. Try again later.";
      }
      
      setError(errorMessage);
      return { success: false, error: errorMessage };
    }
  };

  const logOut = async () => {
    try {
      const auth = getAuth(app);
      await signOut(auth);
      setUser(null);
      setError("");
    } catch (error) {
      console.error("Logout error:", error);
    }
  };

  const updateProfile = async (data) => {
    try {
      if (!user || !user.uid) return;
      
      const userRef = doc(collection(getFirestore(app), "users"), user.uid);
      await setDoc(userRef, { ...data, updatedAt: new Date().toISOString() });
      
      setUser((prev) => ({ ...prev, ...data }));
    } catch (error) {
      console.error("Profile update error:", error);
      setError("Failed to update profile");
    }
  };

  const isAdmin = () => {
    return user && user.role === "admin";
  };

  const clearError = () => {
    setError("");
  };

  return (
    <UserAuthContext.Provider
      value={{
        user,
        loading,
        error,
        signUp,
        login,
        logOut,
        updateProfile,
        isAdmin,
        clearError
      }}
    >
      {children}
    </UserAuthContext.Provider>
  );
};

// Helper function to get Firestore instance
const getFirestore = (app) => {
  const { getFirestore } = require("firebase/firestore");
  return getFirestore(app);
};
