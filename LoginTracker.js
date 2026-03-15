import { useEffect } from "react";
import { useLoginTracking } from "../context/LoginTrackingContext";
import { useUserAuth } from "../context/UserAuthContext";

const LoginTracker = ({ children }) => {
  const { user } = useUserAuth();
  const { trackLogin, trackLogout } = useLoginTracking();

  useEffect(() => {
    if (user?.email) {
      trackLogin(user.email, user.displayName);
    }
  }, [user?.email]);

  useEffect(() => {
    return () => {
      if (user?.email) {
        trackLogout(user.email);
      }
    };
  }, [user?.email]);

  return children;
};

export default LoginTracker;
