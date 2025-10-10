// src/contexts/AuthContext.js
import { createContext, useState, useEffect, useRef } from "react";
import { loginUser, refreshTokenRequest, getCurrentUser } from "../api/auth.jsx";
import { api } from "../api/index.jsx"; // instance axios centrale

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem("token") || "");
  const [refreshToken, setRefreshToken] = useState(localStorage.getItem("refresh_token") || "");
  const interceptorRef = useRef(null);

  // Persist tokens
  useEffect(() => {
    if (token) localStorage.setItem("token", token);
    else localStorage.removeItem("token");

    if (refreshToken) localStorage.setItem("refresh_token", refreshToken);
    else localStorage.removeItem("refresh_token");
  }, [token, refreshToken]);

  // Synchronously set header so it exists on first render if token present
  // (prevents a small timing window where a request could be fired before useEffect runs)
  if (token) {
    api.defaults.headers.common.Authorization = `Bearer ${token}`;
  } else {
    delete api.defaults.headers.common.Authorization;
  }

  // Also keep it in an effect (keeps behavior predictable)
  useEffect(() => {
    if (token) api.defaults.headers.common.Authorization = `Bearer ${token}`;
    else delete api.defaults.headers.common.Authorization;
  }, [token]);

  // Install a single response interceptor for refresh-on-401
  useEffect(() => {
    if (interceptorRef.current !== null) {
      api.interceptors.response.eject(interceptorRef.current);
      interceptorRef.current = null;
    }

    interceptorRef.current = api.interceptors.response.use(
      (res) => res,
      async (error) => {
        const originalRequest = error.config;
        // if 401 and we have a refresh token and request not already retried
        if (error.response?.status === 401 && refreshToken && !originalRequest?._retry) {
          originalRequest._retry = true;
          try {
            const res = await refreshTokenRequest(refreshToken);
            setToken(res.data.access);
            api.defaults.headers.common.Authorization = `Bearer ${res.data.access}`;
            originalRequest.headers.Authorization = `Bearer ${res.data.access}`;
            return api(originalRequest);
          } catch (err) {
            // refresh failed -> logout
            logout();
            return Promise.reject(err);
          }
        }
        return Promise.reject(error);
      }
    );

    return () => {
      if (interceptorRef.current !== null) {
        api.interceptors.response.eject(interceptorRef.current);
        interceptorRef.current = null;
      }
    };
  }, [refreshToken]); // recreate if refreshToken changes

  // Load current user when token changes
  useEffect(() => {
    const fetchUser = async () => {
      if (!token) return setUser(null);
      try {
        const res = await getCurrentUser(token);
        setUser(res.data);
      } catch {
        setUser(null);
      }
    };
    fetchUser();
  }, [token]);

  // Login
  const login = async (username, password) => {
    try {
      const res = await loginUser(username, password);
      setToken(res.data.access);
      setRefreshToken(res.data.refresh);
      api.defaults.headers.common.Authorization = `Bearer ${res.data.access}`;

      const me = await getCurrentUser(res.data.access);
      setUser(me.data);
      return true;
    } catch (err) {
      console.error("Login failed", err);
      return false;
    }
  };

  // Logout
  const logout = () => {
    setToken("");
    setRefreshToken("");
    setUser(null);
    localStorage.removeItem("token");
    localStorage.removeItem("refresh_token");
    delete api.defaults.headers.common.Authorization;
  };

  return (
    <AuthContext.Provider value={{ user, token, refreshToken, login, logout, authApi: api }}>
      {children}
    </AuthContext.Provider>
  );
};
