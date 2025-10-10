// src/pages/plantations/EspeceListTraitement.jsx
import React, { useContext, useEffect, useState } from "react";
import { useParams, useLocation, useNavigate } from "react-router-dom";
import Layout from "../../layouts/Layout.jsx";
import { AuthContext } from "../../contexts/AuthContext.jsx";
import { getPlantations } from "../../api/plantations.jsx";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faEye, faSeedling } from "@fortawesome/free-solid-svg-icons";

export default function TraitementList() {
  const { id } = useParams(); // espece id
  const location = useLocation();
  const navigate = useNavigate();
  const { user, authApi } = useContext(AuthContext);

  const [plantations, setPlantations] = useState([]);
  const [loading, setLoading] = useState(false);
  const [espece, setEspece] = useState(location.state?.espece || null);

  useEffect(() => {
    if (!authApi || !user) return;

    const fetch = async () => {
      setLoading(true);
      try {
        // try server-side filter if API supports ?espece=id
        let res;
        try {
          res = await authApi.get("/plantations/", { params: { espece: id } });
          // if server returns full list or filtered one
          if (!Array.isArray(res.data)) {
            // some APIs respond with {results: [...]} (DRF paginated)
            res.data = res.data.results || res.data;
          }
        } catch (err) {
          // fallback: fetch all and filter client-side
          const all = await getPlantations(authApi);
          res = { data: (all.data || []).filter(p => String(p.espece?.id) === String(id)) };
        }
        setPlantations(res.data || []);
      } catch (e) {
        console.error("Erreur fetch plantations for espece:", e);
        setPlantations([]);
      } finally {
        setLoading(false);
      }
    };

    fetch();
  }, [authApi, user, id]);

  // Group by traitement (use traitement.id or 'none' if missing)
  const grouped = React.useMemo(() => {
    const map = {};
    for (const p of plantations) {
      const tId = p.traitement?.id ?? "none";
      const tName = p.traitement?.nom ?? "Sans traitement";
      if (!map[tId]) map[tId] = { traitementId: tId, traitementName: tName, items: [] };
      map[tId].items.push(p);
    }
    // convert to array and sort by traitementName
    return Object.values(map).sort((a, b) => String(a.traitementName).localeCompare(String(b.traitementName)));
  }, [plantations]);

  return (
    <Layout>
      <div className="mb-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-semibold text-[#4a2e1a]">
              Traitements déjà appliqués
            </h2>
            <p className="text-sm text-gray-500">{plantations.length} plantation(s) trouvée(s)</p>
          </div>

          <div>
            <button onClick={() => navigate(-1)} className="px-3 py-2 bg-gray-200 rounded">Retour</button>
          </div>
        </div>
      </div>

      {loading ? (
        <p>Chargement...</p>
      ) : (
        <>
          {grouped.length === 0 ? (
            <p className="text-gray-500">Aucune plantation pour cette espèce.</p>
          ) : (
            grouped.map(group => (
              <section key={group.traitementId} className="mb-6">
                <h3 className="text-lg font-bold text-[#4a2e1a] mb-3">{group.traitementName} <span className="text-sm text-gray-500">({group.items.length})</span></h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                  {group.items.map(p => (
                    <div key={p.id} className="bg-white rounded-lg shadow p-4">
                      <div className="flex items-center gap-3 mb-3">
                        <div className="bg-gray-100 rounded-full w-12 h-12 flex items-center justify-center">
                          <FontAwesomeIcon icon={faSeedling} className="text-green-600 text-xl" />
                        </div>
                        <div className="flex-1">
                          <div className="font-semibold text-[#4a2e1a]">{p.espece?.nom || "—"}</div>
                          <div className="text-sm text-gray-500">
                            Zone: {p.zone?.colonne ?? p.zone_colonne} - {p.zone?.ligne ?? p.zone_ligne} - {p.zone?.poteau ?? p.zone_poteau}
                          </div>
                        </div>
                      </div>

                      <div className="text-sm text-gray-700 mb-2">
                        Nb graines: {p.nb_graine_plantee ?? "-"}
                      </div>

                      <div className="text-sm text-gray-600 mb-3">
                        Date plantation: {p.date_de_plantation ?? "-"}
                      </div>

                      <div className="flex justify-between items-center">
                        <button onClick={() => navigate(`/plantation/${p.id}`)} className="px-3 py-1 bg-[#4a2e1a] text-white rounded">
                          Voir <FontAwesomeIcon icon={faEye} className="ml-2" />
                        </button>
                        <div className="text-sm text-gray-500">{p.traitement?.nom ?? "Sans traitement"}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            ))
          )}
        </>
      )}
    </Layout>
  );
}
