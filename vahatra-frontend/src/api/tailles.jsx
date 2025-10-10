// src/api/tailles.js
import { api } from "./index";

/**
 * Récupère les tailles.
 * params: objet optionnel pour query params (ex: { suivi: 1 })
 */
export const getTailles = (authApi, params = {}) => {
  const client = authApi || api;
  return client.get("tailles/", { params });
};

export const getTaillesBySuivi = (authApi, suiviId) =>
  getTailles(authApi, { suivi: suiviId });

export const getTailleById = (authApi, id) => {
  const client = authApi || api;
  return client.get(`tailles/${id}/`);
};

export const createTaille = (authApi, data) => {
  const client = authApi || api;
  return client.post("tailles/", data);
};

export const updateTaille = (authApi, id, data) => {
  const client = authApi || api;
  return client.put(`tailles/${id}/`, data);
};

export const deleteTaille = (authApi, id) => {
  const client = authApi || api;
  return client.delete(`tailles/${id}/`);
};
