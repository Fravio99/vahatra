import { api } from "./index";

export const loginUser = (username, password) =>
  api.post("token/", { username, password });

export const refreshTokenRequest = (refresh) =>
  api.post("token/refresh/", { refresh });

export const getCurrentUser = (token) =>
  api.get("me/", {
    headers: { Authorization: `Bearer ${token}` },
  });
