import {
  createUserWithEmailAndPassword,
  getAuth,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
  updateProfile as updateFirebaseProfile,
} from "firebase/auth";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { ref, uploadBytes, uploadString, getDownloadURL } from "firebase/storage";
import { createContext, useContext, useEffect, useState } from "react";
import app, { db, storage } from "../firebase";

const UserAuthContext = createContext();

// Hardcoded admin credentials
const ADMIN_CREDENTIALS = {
  email: "admin@gmail.com",
  password: "Admin12345",
  userData: {
    uid: "admin-hardcoded",
    email: "admin@gmail.com",
    username: "Administrator",
    role: "admin",
    displayName: "System Administrator",
    photoURL: null,
  },
};

export const useUserAuth = () => useContext(UserAuthContext);

export const UserAuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const auth = getAuth(app);
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        // Get user data from Firestore
        try {
          const userDoc = await getDoc(doc(db, "users", firebaseUser.uid));
          if (userDoc.exists()) {
            const userData = userDoc.data();
            setUser({
              uid: firebaseUser.uid,
              email: firebaseUser.email,
              username: userData.username,
              role: userData.role || "user",
              displayName: userData.displayName || firebaseUser.displayName,
              photoURL: firebaseUser.photoURL,
            });
          } else {
            // Create user document if it doesn't exist (using merge to avoid overwriting)
            const newUser = {
              username: firebaseUser.email.split("@")[0],
              email: firebaseUser.email,
              role: "user",
              displayName: firebaseUser.displayName || "",
              createdAt: new Date().toISOString(),
            };
            await setDoc(doc(db, "users", firebaseUser.uid), newUser, {
              merge: true,
            });

            setUser({
              uid: firebaseUser.uid,
              email: firebaseUser.email,
              username: newUser.username,
              role: "user",
              displayName: newUser.displayName,
              photoURL: firebaseUser.photoURL,
            });
          }
        } catch (error) {
          console.error("Error fetching user data:", error);
          console.error("Error details:", {
            code: error.code,
            message: error.message,
            uid: firebaseUser.uid,
            email: firebaseUser.email,
          });

          if (error.code === "permission-denied") {
            setError(
              "Permission denied. Please check Firebase security rules.",
            );
          } else if (
            error.message &&
            error.message.includes("permission-denied")
          ) {
            setError(
              "Permission denied. Please check Firebase security rules.",
            );
          } else {
            setError("Failed to load user data");
          }
        }
      } else {
        // Only clear user if it's not the hardcoded admin
        // This is a simple way to handle hardcoded admin without AsyncStorage for now
        setUser((prev) =>
          prev && prev.uid === "admin-hardcoded" ? prev : null,
        );
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const signUp = async (username, email, password, role = "user") => {
    try {
      setLoading(true);
      setError("");

      // Prevent registration with admin email
      if (email === ADMIN_CREDENTIALS.email) {
        const errorMessage = "This email address is reserved for admin use";
        setError(errorMessage);
        setLoading(false);
        return { success: false, error: errorMessage };
      }

      // Create Firebase Auth user (Firebase will handle duplicate email errors)
      const auth = getAuth(app);
      const userCredential = await createUserWithEmailAndPassword(
        auth,
        email,
        password,
      );

      // Store user data in Firestore
      await setDoc(
        doc(db, "users", userCredential.user.uid),
        {
          username,
          email,
          role,
          displayName: username,
          createdAt: new Date().toISOString(),
        },
        { merge: true },
      );

      const userInfo = {
        uid: userCredential.user.uid,
        email: userCredential.user.email,
        username,
        role,
        displayName: username,
        photoURL: null,
      };
      setUser(userInfo);
      setLoading(false);

      return { success: true, user: userInfo };
    } catch (error) {
      setLoading(false);
      console.error("Registration error:", error);
      console.error("Error code:", error.code);
      console.error("Error message:", error.message);

      let errorMessage = "Registration failed";

      if (error.code === "auth/email-already-in-use") {
        errorMessage = "Email already in use";
      } else if (error.code === "auth/weak-password") {
        errorMessage = "Password is too weak";
      } else if (error.code === "auth/invalid-email") {
        errorMessage = "Invalid email address";
      } else if (error.code === "auth/network-request-failed") {
        errorMessage = "Network error. Please check your connection.";
      } else if (error.code === "permission-denied") {
        errorMessage =
          "Permission denied. Please check Firebase security rules.";
      } else if (error.message && error.message.includes("permission-denied")) {
        errorMessage =
          "Permission denied. Please check Firebase security rules.";
      }

      setError(errorMessage);
      return { success: false, error: errorMessage };
    }
  };

  const login = async (email, password) => {
    try {
      setLoading(true);
      setError("");

      // Check for hardcoded admin credentials first
      if (
        email === ADMIN_CREDENTIALS.email &&
        password === ADMIN_CREDENTIALS.password
      ) {
        setUser(ADMIN_CREDENTIALS.userData);
        return { success: true, user: ADMIN_CREDENTIALS.userData };
      }

      // Proceed with normal Firebase authentication
      const auth = getAuth(app);
      const userCredential = await signInWithEmailAndPassword(
        auth,
        email,
        password,
      );

      // Get user data from Firestore
      const userDoc = await getDoc(doc(db, "users", userCredential.user.uid));

      if (userDoc.exists()) {
        const userData = userDoc.data();
        const userInfo = {
          uid: userCredential.user.uid,
          email: userCredential.user.email,
          username: userData.username,
          role: userData.role || "user",
          displayName: userData.displayName || userCredential.user.displayName,
          photoURL: userCredential.user.photoURL,
        };
        setUser(userInfo);
        setLoading(false);
        return { success: true, user: userInfo };
      } else {
        // Create user document if it doesn't exist (for existing Firebase users)
        const newUser = {
          username: userCredential.user.email.split("@")[0],
          email: userCredential.user.email,
          role: "user",
          displayName: userCredential.user.displayName || "",
          createdAt: new Date().toISOString(),
        };
        await setDoc(doc(db, "users", userCredential.user.uid), newUser, {
          merge: true,
        });

        const userInfo = {
          uid: userCredential.user.uid,
          email: userCredential.user.email,
          username: newUser.username,
          role: "user",
          displayName: newUser.displayName,
          photoURL: userCredential.user.photoURL,
        };
        setUser(userInfo);
        setLoading(false);
        return { success: true, user: userInfo };
      }
    } catch (error) {
      setLoading(false);
      console.error("Login error:", error);
      console.error("Error code:", error.code);
      console.error("Error message:", error.message);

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
      } else if (error.code === "permission-denied") {
        errorMessage =
          "Permission denied. Please check Firebase security rules.";
      } else if (error.message && error.message.includes("permission-denied")) {
        errorMessage =
          "Permission denied. Please check Firebase security rules.";
      }

      setError(errorMessage);
      return { success: false, error: errorMessage };
    }
  };

  const logOut = async () => {
    try {
      // For admin user, just clear the state
      if (user && user.uid === "admin-hardcoded") {
        setUser(null);
        setError("");
        return;
      }

      // For normal users, sign out from Firebase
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

      const userRef = doc(db, "users", user.uid);
      await setDoc(
        userRef,
        { ...data, updatedAt: new Date().toISOString() },
        { merge: true },
      );

      setUser((prev) => ({ ...prev, ...data }));
    } catch (error) {
      console.error("Profile update error:", error);
      setError("Failed to update profile");
    }
  };

  const updateProfileImage = async (imageUri, base64Data) => {
    try {
      if (!user || !user.uid) return null;

      const auth = getAuth(app);
      const currentUser = auth.currentUser;

      if (!currentUser) {
        setError("User not authenticated");
        return null;
      }

      const storageRef = ref(storage, `profile_images/${user.uid}`);
      
      // Create ArrayBuffer from base64 (which React Native Firebase can upload safely)
      const base64ToUint8Array = (base64) => {
        const binaryString = atob(base64);
        const len = binaryString.length;
        const bytes = new Uint8Array(len);
        for (let i = 0; i < len; i++) {
          bytes[i] = binaryString.charCodeAt(i);
        }
        return bytes;
      };

      const bytesArray = base64ToUint8Array(base64Data);
      
      // Pass metadata explicitly for Firebase Storage to recognise the image
      await uploadBytes(storageRef, bytesArray, { contentType: 'image/jpeg' });

      const downloadURL = await getDownloadURL(storageRef);

      await updateFirebaseProfile(auth.currentUser, {
        photoURL: downloadURL,
      });

      const userRef = doc(db, "users", user.uid);
      await setDoc(
        userRef,
        { photoURL: downloadURL, updatedAt: new Date().toISOString() },
        { merge: true },
      );

      setUser((prev) => ({ ...prev, photoURL: downloadURL }));

      return downloadURL;
    } catch (error) {
      console.error("Profile image update error:", error);
      setError("Failed to update profile image");
      return null;
    }
  };

  const isAdmin = () => {
    const legacyAdminEmails = [
      "admin@pnvc.ac.th",
      "teacher@pnvc.ac.th",
      "staff@pnvc.ac.th",
      "admin@gmail.com",
    ];
    return (
      user && (user.role === "admin" || legacyAdminEmails.includes(user.email))
    );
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
        updateProfileImage,
        isAdmin,
        clearError,
      }}
    >
      {children}
    </UserAuthContext.Provider>
  );
};
