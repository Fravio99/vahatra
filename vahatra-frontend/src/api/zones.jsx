export const getZones = (authApi) => (authApi || null).get("zones/");

export const getZoneById = (authApi, id) => (authApi || null).get(`zones/${id}/`);

export const updateZone = (authApi, id, data) => (authApi || null).put(`zones/${id}/`, data);

export const deleteZone = (authApi, id) => (authApi || null).delete(`zones/${id}/`);