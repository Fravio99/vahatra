// src/pages/plantations/PlantationDetail.jsx
import { useContext, useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { AuthContext } from "../../contexts/AuthContext.jsx";
import { getPlantationById } from "../../api/plantations.jsx";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faSeedling,
  faCalendarAlt,
  faLeaf,
  faSkull,
  faTriangleExclamation,
  faSpinner,
  faInfoCircle,
  faPen,
  faTrash,
  faCheck,
  faTimes,
} from "@fortawesome/free-solid-svg-icons";
import Layout from "../../layouts/Layout.jsx";

const PlantationDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { authApi, user } = useContext(AuthContext);

  const [plantation, setPlantation] = useState(null);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  // editing state
  const [editingGeneral, setEditingGeneral] = useState(false);
  const [generalDraft, setGeneralDraft] = useState({});
  const [editingSuivis, setEditingSuivis] = useState({});
  const [suiviDrafts, setSuiviDrafts] = useState({});
  const [editingDefauts, setEditingDefauts] = useState({});
  const [defautDrafts, setDefautDrafts] = useState({});
  const [editingCauses, setEditingCauses] = useState({});
  const [causeDrafts, setCauseDrafts] = useState({});

  const isSuper = !!user?.is_superuser;

  // fetch plantation
  const fetchPlantation = async () => {
    if (!authApi || !id) return;
    setLoading(true);
    try {
      const res = await getPlantationById(authApi, id);
      setPlantation(res.data);
      // reset drafts / editing state
      setGeneralDraft({});
      setEditingGeneral(false);
      setEditingSuivis({});
      setSuiviDrafts({});
      setEditingDefauts({});
      setDefautDrafts({});
      setEditingCauses({});
      setCauseDrafts({});
    } catch (err) {
      console.error(err);
      setMessage("Erreur lors du chargement de la plantation.");
    } finally {
      setLoading(false);
      // clear message after short delay
      setTimeout(() => setMessage(""), 3500);
    }
  };

  useEffect(() => {
    fetchPlantation();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [authApi, id]);

  // helper: flash message
  const flash = (txt) => {
    setMessage(txt);
    setTimeout(() => setMessage(""), 3500);
  };

  // --- General handlers ---
  const handleStartEditGeneral = () => {
    if (!plantation) return;
    setGeneralDraft({
      nb_graine_plantee: plantation.nb_graine_plantee ?? null,
      date_de_plantation: plantation.date_de_plantation ?? null,
      nb_plante_posse: plantation.nb_plante_posse ?? null,
      type_racine: plantation.type_racine ?? null,
      date_sortie: plantation.date_sortie ?? null,
      date_premiere_levee: plantation.date_premiere_levee ?? null,
      date_levee_majoritaire: plantation.date_levee_majoritaire ?? null,
      date_derniere_levee: plantation.date_derniere_levee ?? null,
    });
    setEditingGeneral(true);
  };


  const handleCancelEditGeneral = () => {
    setEditingGeneral(false);
    setGeneralDraft({});
  };

  const handleSaveGeneral = async () => {
    if (!authApi) return flash("Erreur : pas d'API dispo");
    try {
      await authApi.patch(`/plantations/${plantation.id}/`, generalDraft);
      flash("Informations mises à jour");
      await fetchPlantation();
    } catch (err) {
      console.error("Erreur patch plantation:", err);
      flash("Erreur lors de la sauvegarde");
      if (err.response) {
        console.log("Détails erreur backend:", error.response.data);
      }
    }
  };

  // --- Suivi handlers ---
  const startEditSuivi = (s) => {
    setEditingSuivis((prev) => ({ ...prev, [s.id]: true }));
    setSuiviDrafts((prev) => ({
      ...prev,
      [s.id]: {
        date_mesure: s.date_mesure ?? "",
        tailles: Array.isArray(s.tailles) ? s.tailles.map((t) => t.taille).join(", ") : (s.tailles || ""),
        periode: s.periode?.id ?? "",
      },
    }));
  };

  const cancelEditSuivi = (idS) => {
    setEditingSuivis((prev) => ({ ...prev, [idS]: false }));
    setSuiviDrafts((prev) => {
      const copy = { ...prev };
      delete copy[idS];
      return copy;
    });
  };

  const saveSuivi = async (idS) => {
    const payload = { ...suiviDrafts[idS] };
    // convert tailles string -> array if needed by backend, keep as array for safety
    if (typeof payload.tailles === "string") {
      payload.tailles = payload.tailles.split(",").map((t) => t.trim()).filter(Boolean);
    }
    try {
      await authApi.patch(`/suivis/${idS}/`, payload);
      flash("Suivi mis à jour");
      await fetchPlantation();
    } catch (err) {
      console.error("Erreur patch suivi:", err);
      flash("Impossible de sauvegarder le suivi");
    }
  };

  const deleteSuivi = async (idS) => {
    if (!window.confirm("Confirmer suppression du suivi ? Cette action est irréversible.")) return;
    try {
      await authApi.delete(`/suivis/${idS}/`);
      flash("Suivi supprimé");
      await fetchPlantation();
    } catch (err) {
      console.error("Erreur suppression suivi:", err);
      flash("Erreur lors de la suppression");
    }
  };

  // --- Defaut handlers ---
  const startEditDefaut = (d) => {
    setEditingDefauts((prev) => ({ ...prev, [d.id]: true }));
    setDefautDrafts((prev) => ({ ...prev, [d.id]: { date_obs: d.date_obs ?? "", defaut_nom: d.defaut?.nom ?? "" } }));
  };

  const cancelEditDefaut = (idD) => {
    setEditingDefauts((prev) => ({ ...prev, [idD]: false }));
    setDefautDrafts((prev) => {
      const copy = { ...prev };
      delete copy[idD];
      return copy;
    });
  };

  const saveDefaut = async (idD) => {
    const payload = { date_obs: defautDrafts[idD].date_obs };
    try {
      await authApi.patch(`/plantation-defaut/${idD}/`, payload);
      flash("Défaut mis à jour");
      await fetchPlantation();
    } catch (err) {
      console.error("Erreur patch defaut:", err);
      flash("Impossible de sauvegarder le défaut");
    }
  };

  const deleteDefaut = async (idD) => {
    if (!window.confirm("Confirmer suppression du défaut ? Cette action est irréversible.")) return;
    try {
      await authApi.delete(`/plantation-defaut/${idD}/`);
      flash("Défaut supprimé");
      await fetchPlantation();
    } catch (err) {
      console.error("Erreur suppression defaut:", err);
      flash("Erreur lors de la suppression");
    }
  };

  // --- Cause handlers ---
  const startEditCause = (c) => {
    setEditingCauses((prev) => ({ ...prev, [c.id]: true }));
    setCauseDrafts((prev) => ({ ...prev, [c.id]: { date_obs: c.date_obs ?? "", cause_nom: c.cause?.nom ?? "" } }));
  };

  const cancelEditCause = (idC) => {
    setEditingCauses((prev) => ({ ...prev, [idC]: false }));
    setCauseDrafts((prev) => {
      const copy = { ...prev };
      delete copy[idC];
      return copy;
    });
  };

  const saveCause = async (idC) => {
    const payload = { date_obs: causeDrafts[idC].date_obs };
    try {
      await authApi.patch(`/plantation-causes-mort/${idC}/`, payload);
      flash("Cause de mortalité mise à jour");
      await fetchPlantation();
    } catch (err) {
      console.error("Erreur patch cause:", err);
      flash("Impossible de sauvegarder la cause");
    }
  };

  const deleteCause = async (idC) => {
    if (!window.confirm("Confirmer suppression de la cause ? Cette action est irréversible.")) return;
    try {
      await authApi.delete(`/plantation-causes-mort/${idC}/`);
      flash("Cause supprimée");
      await fetchPlantation();
    } catch (err) {
      console.error("Erreur suppression cause:", err);
      flash("Erreur lors de la suppression");
    }
  };

  // --- Delete plantation ---
  const deletePlantation = async () => {
    if (!isSuper) return flash("Accès refusé");
    if (!window.confirm("Confirmer suppression de cette plantation ? Cette action est irréversible.")) return;
    try {
      await authApi.delete(`/plantations/${plantation.id}/`);
      flash("Plantation supprimée");
      navigate(-1);
    } catch (err) {
      console.error("Erreur suppression plantation:", err);
      flash("Erreur lors de la suppression de la plantation");
    }
  };

  // --- Helpers pour update de champs locaux ---
  const setGeneralField = (field, value) => setGeneralDraft((prev) => ({ ...prev, [field]: value }));
  const setSuiviField = (idS, field, value) => setSuiviDrafts((prev) => ({ ...prev, [idS]: { ...(prev[idS] || {}), [field]: value } }));
  const setDefautField = (idD, field, value) => setDefautDrafts((prev) => ({ ...prev, [idD]: { ...(prev[idD] || {}), [field]: value } }));
  const setCauseField = (idC, field, value) => setCauseDrafts((prev) => ({ ...prev, [idC]: { ...(prev[idC] || {}), [field]: value } }));

  // --- Render / UI ---
  if (loading) {
    return (
      <section className="flex-1 bg-gray-50 flex items-center justify-center h-screen">
        <div className="flex items-center gap-2 text-[#4a2e1a]">
          <FontAwesomeIcon icon={faSpinner} spin />
          <p>Chargement des données...</p>
        </div>
      </section>
    );
  }

  if (!plantation) {
    return (
      <section className="flex-1 bg-gray-50 flex flex-col items-center justify-center h-screen p-4">
        <p className="text-gray-600 mb-2">Aucune plantation trouvée.</p>
        {message && <div className="text-red-500">{message}</div>}
      </section>
    );
  }

  // Helper to safely read nested zone fields (supports older shape)
  const zoneCol = plantation.zone?.colonne ?? plantation.zone_colonne ?? "-";
  const zoneLig = plantation.zone?.ligne ?? plantation.zone_ligne ?? "-";
  const zonePot = plantation.zone?.poteau ?? plantation.zone_poteau ?? "-";
  const zoneRan = plantation.zone?.rangee ?? plantation.zone_rangee ?? "-";

  return (
    <Layout>
      <section className="flex-1 bg-gray-50 min-h-screen p-4 sm:p-6 text-sm sm:text-base space-y-6 relative">
        {message && <div className="p-2 bg-[#eee1cc] text-[#4a2e1a] rounded-md">{message}</div>}

        {/* Titre principal card (relative) */}
        <div className="bg-white rounded-2xl shadow-sm p-6 border border-gray-100 relative">
          <h2 className="text-2xl font-extrabold text-[#4a2e1a] text-center mb-2 flex items-center justify-center gap-2">
            <FontAwesomeIcon icon={faSeedling} />
            {plantation.espece?.nom ?? "—"} — Zone : {`${zoneCol} - ${zoneLig} - ${zonePot} - ${zoneRan}`}
          </h2>

          {/* Bouton poubelle en haut à droite (icone seule) */}
          {isSuper && (
            <button
              onClick={deletePlantation}
              title="Supprimer cette plantation"
              className="absolute top-4 right-4 text-red-600 hover:text-red-700 transition-colors"
            >
              <FontAwesomeIcon icon={faTrash} size="lg" />
            </button>
          )}
        </div>

        {/* Informations générales */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-bold text-[#4a2e1a] flex items-center gap-2">
              <FontAwesomeIcon icon={faInfoCircle} /> Informations générales
            </h3>

            {isSuper && (
              <div className="flex gap-2">
                {!editingGeneral ? (
                  <button onClick={handleStartEditGeneral} className="text-sm text-[#4a2e1a] px-2 py-1 border rounded hover:bg-[#eee1cc]">
                    <FontAwesomeIcon icon={faPen} /> Modifier
                  </button>
                ) : (
                  <>
                    <button onClick={handleSaveGeneral} className="text-sm bg-[#4a2e1a] text-white px-3 py-1 rounded">
                      <FontAwesomeIcon icon={faCheck} /> Enregistrer
                    </button>
                    <button onClick={handleCancelEditGeneral} className="text-sm text-gray-600 px-3 py-1 rounded border">
                      <FontAwesomeIcon icon={faTimes} /> Annuler
                    </button>
                  </>
                )}
              </div>
            )}
          </div>

          {!editingGeneral ? (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-gray-700">
              <p><strong>Traitement :</strong> {plantation.traitement ? `${plantation.traitement.numero} - ${plantation.traitement.nom}` : "—"}</p>
              <p><strong>Date de première levée :</strong> {plantation.date_premiere_levee || "N/C"}</p>
              <p><strong>Nombre de plante poussée :</strong> {plantation.nb_plante_posse || "N/C"}</p>

              <p><strong>Nombre de graines plantées :</strong> {plantation.nb_graine_plantee ?? "N/C"}</p>
              <p><strong>Date de levée majoritaire :</strong> {plantation.date_levee_majoritaire || "N/C"}</p>
              <p><strong>Type racine :</strong> {plantation.type_racine ?? "N/C"}</p>

              <p><strong>Date de plantation :</strong> {plantation.date_de_plantation || "N/C"}</p>
              <p><strong>Date de dernière levée :</strong> {plantation.date_derniere_levee || "N/C"}</p>
              <p><strong>Date de sortie :</strong> {plantation.date_sortie ?? "N/C"}</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="block">
                <div className="text-xs text-gray-600">Nombre de graines plantées</div>
                <input value={generalDraft.nb_graine_plantee} onChange={(e) => setGeneralField("nb_graine_plantee", e.target.value)} className="mt-1 w-full border rounded px-2 py-1" />
              </label>

              <label className="block">
                <div className="text-xs text-gray-600">Date de plantation</div>
                <input value={generalDraft.date_de_plantation} onChange={(e) => setGeneralField("date_de_plantation", e.target.value)} placeholder="YYYY-MM-DD" className="mt-1 w-full border rounded px-2 py-1" />
              </label>

              <label className="block">
                <div className="text-xs text-gray-600">Type de racine</div>
                <input value={generalDraft.type_racine} onChange={(e) => setGeneralField("type_racine", e.target.value)} className="mt-1 w-full border rounded px-2 py-1" />
              </label>

              <label className="block">
                <div className="text-xs text-gray-600">Nombre de plantes poussées</div>
                <input value={generalDraft.nb_plante_posse} onChange={(e) => setGeneralField("nb_plante_posse", e.target.value)} className="mt-1 w-full border rounded px-2 py-1" />
              </label>

              <label className="block">
                <div className="text-xs text-gray-600">Date sortie</div>
                <input value={generalDraft.date_sortie} onChange={(e) => setGeneralField("date_sortie", e.target.value)} className="mt-1 w-full border rounded px-2 py-1" />
              </label>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 mt-1">
                <div>
                  <label className="block text-xs text-gray-600 mb-1">Première</label>
                  <input
                    type="date"
                    value={generalDraft.date_premiere_levee}
                    onChange={(e) => setGeneralField("date_premiere_levee", e.target.value)}
                    className="w-full border rounded px-2 py-1"
                  />
                </div>
                <div>
                  <label className="block text-xs text-gray-600 mb-1">Majoritaire</label>
                  <input
                    type="date"
                    value={generalDraft.date_levee_majoritaire}
                    onChange={(e) => setGeneralField("date_levee_majoritaire", e.target.value)}
                    className="w-full border rounded px-2 py-1"
                  />
                </div>
                <div>
                  <label className="block text-xs text-gray-600 mb-1">Dernière</label>
                  <input
                    type="date"
                    value={generalDraft.date_derniere_levee}
                    onChange={(e) => setGeneralField("date_derniere_levee", e.target.value)}
                    className="w-full border rounded px-2 py-1"
                  />
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Suivis */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-bold text-[#4a2e1a] flex items-center gap-2">
              <FontAwesomeIcon icon={faLeaf} className="text-[#4a2e1a]" /> Suivis existants
            </h3>
            {isSuper && <div className="text-sm text-gray-600">Actions : <span className="ml-2 text-xs text-gray-500">Modifier / Supprimer</span></div>}
          </div>

          {Array.isArray(plantation.suivis) && plantation.suivis.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {plantation.suivis.map((s) => (
                <div key={s.id} className="bg-gray-50 p-4 rounded-xl border border-gray-100 relative">
                  {/* modifier en haut droite */}
                  {isSuper && (
                    <div className="absolute right-3 top-3">
                      {!editingSuivis[s.id] ? (
                        <button title="Modifier" onClick={() => startEditSuivi(s)} className="text-[#4a2e1a]">
                          <FontAwesomeIcon icon={faPen} />
                        </button>
                      ) : (
                        <div className="flex gap-2">
                          <button title="Enregistrer" onClick={() => saveSuivi(s.id)} className="text-[#4a2e1a]"><FontAwesomeIcon icon={faCheck} /></button>
                          <button title="Annuler" onClick={() => cancelEditSuivi(s.id)} className="text-gray-600"><FontAwesomeIcon icon={faTimes} /></button>
                        </div>
                      )}
                    </div>
                  )}

                  {/* supprimer en bas droite */}
                  {isSuper && !editingSuivis[s.id] && (
                    <div className="absolute right-3 bottom-3">
                      <button title="Supprimer" onClick={() => deleteSuivi(s.id)} className="text-red-600">
                        <FontAwesomeIcon icon={faTrash} />
                      </button>
                    </div>
                  )}

                  {!editingSuivis[s.id] ? (
                    <>
                      <p><strong>Période :</strong> {s.periode?.nom || "—"}</p>
                      <p><strong>Date mesure :</strong> {s.date_mesure || "—"}</p>
                      <p><strong>Tailles :</strong> {Array.isArray(s.tailles) && s.tailles.length > 0 ? s.tailles.map((t) => t.taille).join(", ") : (s.tailles || "Aucune taille")}</p>
                    </>
                  ) : (
                    <>
                      <label className="block">
                        <div className="text-xs text-gray-600">Date mesure</div>
                        <input value={suiviDrafts[s.id]?.date_mesure || ""} onChange={(e) => setSuiviField(s.id, "date_mesure", e.target.value)} className="mt-1 w-full border rounded px-2 py-1" />
                      </label>
                      <label className="block">
                        <div className="text-xs text-gray-600">Tailles (séparées par , )</div>
                        <input value={suiviDrafts[s.id]?.tailles || ""} onChange={(e) => setSuiviField(s.id, "tailles", e.target.value)} className="mt-1 w-full border rounded px-2 py-1" />
                      </label>
                    </>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-600 italic">Aucun suivi enregistré.</p>
          )}
        </div>

        {/* Défauts */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-bold text-[#4a2e1a] flex items-center gap-2">
              <FontAwesomeIcon icon={faTriangleExclamation} className="text-yellow-500" /> Défauts observés
            </h3>
          </div>

          {Array.isArray(plantation.defauts) && plantation.defauts.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {plantation.defauts.map((d) => (
                <div key={d.id} className="bg-gray-50 p-4 rounded-xl border border-gray-100 relative">
                  {isSuper && (
                    <div className="absolute right-3 top-3">
                      {!editingDefauts[d.id] ? (
                        <button title="Modifier" onClick={() => startEditDefaut(d)} className="text-[#4a2e1a]"><FontAwesomeIcon icon={faPen} /></button>
                      ) : (
                        <div className="flex gap-2">
                          <button title="Enregistrer" onClick={() => saveDefaut(d.id)} className="text-[#4a2e1a]"><FontAwesomeIcon icon={faCheck} /></button>
                          <button title="Annuler" onClick={() => cancelEditDefaut(d.id)} className="text-gray-600"><FontAwesomeIcon icon={faTimes} /></button>
                        </div>
                      )}
                    </div>
                  )}

                  {isSuper && !editingDefauts[d.id] && (
                    <div className="absolute right-3 bottom-3">
                      <button title="Supprimer" onClick={() => deleteDefaut(d.id)} className="text-red-600"><FontAwesomeIcon icon={faTrash} /></button>
                    </div>
                  )}

                  {!editingDefauts[d.id] ? (
                    <>
                      <p className="font-semibold">{d.defaut?.nom || "-"}</p>
                      <p className="text-gray-600 text-sm">{d.date_obs ? `Observé le ${d.date_obs}` : "Date non précisée"}</p>
                    </>
                  ) : (
                    <>
                      <label className="block">
                        <div className="text-xs text-gray-600">Date d'observation</div>
                        <input value={defautDrafts[d.id]?.date_obs || ""} onChange={(e) => setDefautField(d.id, "date_obs", e.target.value)} className="mt-1 w-full border rounded px-2 py-1" />
                      </label>
                    </>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-600 italic">Aucun défaut observé.</p>
          )}
        </div>

        {/* Causes de mortalité */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-bold text-[#4a2e1a] flex items-center gap-2">
              <FontAwesomeIcon icon={faSkull} className="text-red-500" /> Causes de mortalité
            </h3>
          </div>

          {Array.isArray(plantation.causes_mort) && plantation.causes_mort.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {plantation.causes_mort.map((c) => (
                <div key={c.id} className="bg-gray-50 p-4 rounded-xl border border-gray-100 relative">
                  {isSuper && (
                    <div className="absolute right-3 top-3">
                      {!editingCauses[c.id] ? (
                        <button title="Modifier" onClick={() => startEditCause(c)} className="text-[#4a2e1a]"><FontAwesomeIcon icon={faPen} /></button>
                      ) : (
                        <div className="flex gap-2">
                          <button title="Enregistrer" onClick={() => saveCause(c.id)} className="text-[#4a2e1a]"><FontAwesomeIcon icon={faCheck} /></button>
                          <button title="Annuler" onClick={() => cancelEditCause(c.id)} className="text-gray-600"><FontAwesomeIcon icon={faTimes} /></button>
                        </div>
                      )}
                    </div>
                  )}

                  {isSuper && !editingCauses[c.id] && (
                    <div className="absolute right-3 bottom-3">
                      <button title="Supprimer" onClick={() => deleteCause(c.id)} className="text-red-600"><FontAwesomeIcon icon={faTrash} /></button>
                    </div>
                  )}

                  {!editingCauses[c.id] ? (
                    <>
                      <p className="font-semibold">{c.cause?.nom || "-"}</p>
                      <p className="text-gray-600 text-sm">{c.date_obs ? `Observé le ${c.date_obs}` : "Date non précisée"}</p>
                    </>
                  ) : (
                    <>
                      <label className="block">
                        <div className="text-xs text-gray-600">Date d'observation</div>
                        <input value={causeDrafts[c.id]?.date_obs || ""} onChange={(e) => setCauseField(c.id, "date_obs", e.target.value)} className="mt-1 w-full border rounded px-2 py-1" />
                      </label>
                    </>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-600 italic">Aucune cause de mortalité observée.</p>
          )}
        </div>
      </section>
    </Layout>
  );
};

export default PlantationDetail;
