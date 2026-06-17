import { createContext, useState, useEffect } from "react";
import { getMe } from "./services/auth.api.js";

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setuser] = useState(null);
  const [loading, setloading] = useState(true);

  useEffect(() => {
    const getAndSetUser = async () => {
      try {
        const data = await getMe();
        setuser(data.user);
      } catch (err) {
        if (err?.response?.status === 401) {
          setuser(null); // not logged in — totally fine on first visit
        } else {
          console.error("Unexpected auth error:", err);
        }
      } finally {
        setloading(false); // ✅ always stop loading regardless of outcome
      }
    };

    getAndSetUser();
  }, []);

  return (
    <AuthContext.Provider value={{ user, setuser, loading, setloading }}>
      {children}
    </AuthContext.Provider>
  );
};
