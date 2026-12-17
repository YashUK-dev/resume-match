import { useContext } from "react";
import { AuthContext } from "../auth.context.jsx";
import { login, register, logout } from "../services/auth.api.js";

const useAuth = () => {
  const context = useContext(AuthContext);
  const { user, setuser, loading, setloading } = context;

  const handleLogin = async ({ email, password }) => {
    try {
      setloading(true);
      const data = await login({ email, password });
      setuser(data.user);
      return { ok: true };
    } catch (err) {
      const message =
        err?.response?.data?.message ||
        "Unable to sign in. Please check your credentials and try again.";
      return { ok: false, message };
    } finally {
      setloading(false);
    }
  };

  const handleRegister = async ({ email, username, password }) => {
    try {
      setloading(true);
      const data = await register({ email, username, password });
      setuser(data.user);
      return { ok: true };
    } catch (err) {
      const message =
        err?.response?.data?.message ||
        "Unable to create account. Please try again.";
      return { ok: false, message };
    } finally {
      setloading(false);
    }
  };

  const handleLogout = async () => {
    try {
      setloading(true);
      await logout();
      setuser(null);
    } catch (err) {
      console.log(err);
    } finally {
      setloading(false);
    }
  };

  return { user, loading, handleLogin, handleLogout, handleRegister };
};

export default useAuth;
