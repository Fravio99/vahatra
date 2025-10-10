// src/api/plantations.js
// authApi must be an axios instance (from AuthContext: authApi)
export const getPlantations = (authApi) => (authApi || null).get("plantations/");

export const getPlantationById = (authApi, id) => (authApi || null).get(`plantations/${id}/`);

export const updatePlantation = (authApi, id, data) => (authApi || null).put(`plantations/${id}/`, data);

export const deletePlantation = (authApi, id) => (authApi || null).delete(`plantations/${id}/`);
