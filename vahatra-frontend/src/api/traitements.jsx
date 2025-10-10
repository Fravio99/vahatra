export const getTraitements = (authApi) => (authApi || null).get("traitements/");

export const getTraitementById = (authApi, id) => (authApi || null).get(`traitements/${id}/`);

export const updateTraitement = (authApi, id, data) => (authApi || null).put(`traitements/${id}/`, data);

export const deleteTraitement = (authApi, id) => (authApi || null).delete(`traitements/${id}/`);