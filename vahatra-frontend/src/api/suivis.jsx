// src/api/suivis.js
import { api } from "./index";

/**
 * Récupère les suivis.
 * params: objet optionnel pour query params (ex: { plantation: 1 })
 */
export const getSuivis = (authApi, params = {}) => {
  const client = authApi || api;
  return client.get("suivis/", { params });
};

export const getSuivisByPlantation = (authApi, plantationId) =>
  getSuivis(authApi, { plantation: plantationId });

export const getSuiviById = (authApi, id) => {
  const client = authApi || api;
  return client.get(`suivis/${id}/`);
};

export const createSuivi = (authApi, data) => {
  const client = authApi || api;
  return client.post("suivis/", data);
};

export const updateSuivi = (authApi, id, data) => {
  const client = authApi || api;
  return client.put(`suivis/${id}/`, data);
};

export const deleteSuivi = (authApi, id) => {
  const client = authApi || api;
  return client.delete(`suivis/${id}/`);
};
