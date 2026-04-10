import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { useDispatch } from "react-redux";
import { api } from "../api/client";
import { backendMode, dataSource } from "../api/dataSource";
import { resetProjects } from "../features/projects/projectsSlice";
import { resetTasks } from "../features/tasks/tasksSlice";
import { resetUsers } from "../features/users/usersSlice";
import { resetNotifications } from "../features/notifications/notificationsSlice";
import { storage } from "../utils/storage";

const AuthContext = createContext(null);

const USER_KEY = "workflow-pro-user";
const TOKEN_KEY = "workflow-pro-token";

export const AuthProvider = ({ children }) => {
  const dispatch = useDispatch();
  const [currentUser, setCurrentUser] = useState(() => (backendMode === "supabase" ? null : storage.get(USER_KEY, null)));
  const [token, setToken] = useState(() => (backendMode === "supabase" ? null : storage.get(TOKEN_KEY, null)));
  const [loading, setLoading] = useState(backendMode === "supabase");
  const [error, setError] = useState("");
  const [authNotice, setAuthNotice] = useState("");

  useEffect(() => {
    document.body.dataset.role = currentUser?.role ?? "Guest";
  }, [currentUser]);

  useEffect(() => {
    let isMounted = true;

    const restore = async () => {
      if (backendMode !== "supabase") {
        setLoading(false);
        return;
      }

      try {
        const restored = await dataSource.restoreSession();
        if (!isMounted || !restored) return;
        persistAuth(restored);
      } catch (requestError) {
        if (isMounted) {
          setError(requestError.message);
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    restore();
    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    if (token) {
      sessionStorage.setItem(TOKEN_KEY, token);
      localStorage.setItem(TOKEN_KEY, JSON.stringify(token));
    } else {
      sessionStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem(TOKEN_KEY);
    }
  }, [token]);

  const persistAuth = (payload) => {
    setCurrentUser(payload.user);
    setToken(payload.token);
    storage.set(USER_KEY, payload.user);
  };

  const clearAppState = () => {
    dispatch(resetProjects());
    dispatch(resetTasks());
    dispatch(resetUsers());
    dispatch(resetNotifications());
  };

  const login = async (credentials) => {
    setLoading(true);
    setError("");
    setAuthNotice("");
    try {
      const response = await api.post("/auth/login", credentials);
      persistAuth(response.data);
      return response.data.user;
    } catch (requestError) {
      setError(requestError.message);
      throw requestError;
    } finally {
      setLoading(false);
    }
  };

  const register = async (payload) => {
    setLoading(true);
    setError("");
    setAuthNotice("");
    try {
      const response = await api.post("/auth/register", payload);
      if (response.data.pendingConfirmation) {
        setAuthNotice(response.data.message);
        return null;
      }
      persistAuth(response.data);
      return response.data.user;
    } catch (requestError) {
      setError(requestError.message);
      throw requestError;
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    setCurrentUser(null);
    setToken(null);
    storage.remove(USER_KEY);
    clearAppState();
    setAuthNotice("");
    if (backendMode === "supabase") {
      dataSource.logout().catch(() => {});
    }
  };

  const updateCurrentUser = (changes) => {
    setCurrentUser((previous) => {
      const nextValue = previous ? { ...previous, ...changes } : previous;
      if (nextValue) storage.set(USER_KEY, nextValue);
      return nextValue;
    });
  };

  const value = useMemo(
    () => ({
      currentUser,
      token,
      loading,
      error,
      authNotice,
      isAuthenticated: Boolean(currentUser && token),
      login,
      register,
      logout,
      updateCurrentUser
    }),
    [currentUser, token, loading, error, authNotice]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }
  return context;
};
