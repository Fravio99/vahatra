export const getEspeces = (authApi) => (authApi || null).get("especes/");

export const getEspeceById = (authApi, id) => (authApi || null).get(`especes/${id}/`);

export const updateEspece = (authApi, id, data) => (authApi || null).put(`especes/${id}/`, data);

export const deleteEspece = (authApi, id) => (authApi || null).delete(`especes/${id}/`);