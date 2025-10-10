import { useContext, useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import { AuthContext } from "../../contexts/AuthContext";
import PlantationAddSuivi from "./PlantationAddSuivi";
import PlantationInfo from "./PlantationInfo";
import PlantationSuivis from "./PlantationSuivis";

const PlantationDetail = () => {
  const { id } = useParams();
  const { authAxios } = useContext(AuthContext);

  const [plantation, setPlantation] = useState(null);
  const [suivis, setSuivis] = useState([]);
  const [options, setOptions] = useState({ periodes: [], defauts: [], causesMort: [] });
  const [message, setMessage] = useState("");
  const [showForm, setShowForm] = useState(false);

  // état pour nb_plante_posse
  const [showNbPlanteForm, setShowNbPlanteForm] = useState(false);
  const [nbPlanteValue, setNbPlanteValue] = useState("");

  const today = new Date().toISOString().split("T")[0]; // format YYYY-MM-DD

  // Charger plantation et suivis
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [resPlantation, resSuivis] = await Promise.all([
          authAxios.get(`plantations/${id}/`),
          authAxios.get(`suivis/?plantation=${id}`),
        ]);
        setPlantation(resPlantation.data);
        setSuivis(resSuivis.data);
      } catch (err) {
        console.error("Erreur chargement plantation/suivis:", err.response?.data || err.message);
      }
    };
    fetchData();
  }, [authAxios, id]);

  // Charger options
  useEffect(() => {
    const fetchOptions = async () => {
      try {
        const [resPeriodes, resDefauts, resCauses] = await Promise.all([
          authAxios.get("periodes/"),
          authAxios.get("defauts/"),
          authAxios.get("causes-mort/"),
        ]);
        setOptions({ periodes: resPeriodes.data, defauts: resDefauts.data, causesMort: resCauses.data });
      } catch (err) {
        console.error("Erreur chargement options:", err.response?.data || err.message);
      }
    };
    fetchOptions();
  }, [authAxios]);

  // PATCH générique (par défaut -> today)
  const updateField = async (fieldName, value = today) => {
    try {
      const res = await authAxios.patch(`plantations/${id}/`, { [fieldName]: value });
      setPlantation(res.data);
      setMessage("✅ Mise à jour réussie !");
      setShowNbPlanteForm(false);
      setNbPlanteValue("");
    } catch (err) {
      console.error("Erreur mise à jour :", err);
      setMessage("❌ Erreur mise à jour");
    }
  };

  // gestion submit nb_plante_posse
  const handleNbPlanteSubmit = (e) => {
    e.preventDefault();
    if (!nbPlanteValue || isNaN(nbPlanteValue)) {
      setMessage("⚠️ Entrez un nombre valide.");
      return;
    }
    updateField("nb_plante_posse", parseInt(nbPlanteValue, 10));
  };

  return (
    <div className="p-4">
      {plantation ? (
        <>
          {/* Infos de base */}
          <PlantationInfo plantation={plantation} />

          {/* Affichage des champs existants */}
          <ul className="space-y-2">
            {plantation.date_premiere_levee && (
              <li><strong>Date première levée :</strong> {plantation.date_premiere_levee}</li>
            )}
            {plantation.date_levee_majoritaire && (
              <li><strong>Date levée majoritaire :</strong> {plantation.date_levee_majoritaire}</li>
            )}
            {plantation.date_derniere_levee && (
              <li><strong>Date dernière levée :</strong> {plantation.date_derniere_levee}</li>
            )}
            {plantation.nb_plante_posse !== null && (
              <li><strong>Nombre plantes poussées :</strong> {plantation.nb_plante_posse}</li>
            )}
            {plantation.date_sortie && (
              <li><strong>Date sortie :</strong> {plantation.date_sortie}</li>
            )}
          </ul>

          {/* Séquence des boutons */}
          <div className="mt-4 space-y-2">
            {!plantation.date_premiere_levee && (
              <button
                onClick={() => updateField("date_premiere_levee")}
                className="bg-green-600 text-white px-4 py-2 rounded"
              >
                ➕ Ajouter date de première levée (Aujourd'hui)
              </button>
            )}

            {plantation.date_premiere_levee && !plantation.date_levee_majoritaire && (
              <button
                onClick={() => updateField("date_levee_majoritaire")}
                className="bg-green-600 text-white px-4 py-2 rounded"
              >
                ➕ Ajouter date levée majoritaire (Aujourd'hui)
              </button>
            )}

            {plantation.date_levee_majoritaire && !plantation.date_derniere_levee && (
              <button
                onClick={() => updateField("date_derniere_levee")}
                className="bg-green-600 text-white px-4 py-2 rounded"
              >
                ➕ Ajouter date dernière levée (Aujourd'hui)
              </button>
            )}

            {plantation.date_derniere_levee && plantation.nb_plante_posse == null && (
              <>
                {!showNbPlanteForm ? (
                  <button
                    onClick={() => setShowNbPlanteForm(true)}
                    className="bg-blue-600 text-white px-4 py-2 rounded"
                  >
                    ➕ Ajouter le nombre de plantes poussées
                  </button>
                ) : (
                  <form onSubmit={handleNbPlanteSubmit} className="flex items-center gap-2">
                    <input
                      type="number"
                      min="0"
                      value={nbPlanteValue}
                      onChange={(e) => setNbPlanteValue(e.target.value)}
                      className="border p-2 rounded w-40"
                      placeholder="ex: 12"
                    />
                    <button type="submit" className="bg-green-600 text-white px-3 py-1 rounded">
                      Enregistrer
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowNbPlanteForm(false)}
                      className="px-3 py-1 rounded border"
                    >
                      Annuler
                    </button>
                  </form>
                )}
              </>
            )}

            {plantation.nb_plante_posse != null && !plantation.date_sortie && (
              <button
                onClick={() => updateField("date_sortie")}
                className="bg-green-600 text-white px-4 py-2 rounded"
              >
                ➕ Ajouter date sortie (Aujourd'hui)
              </button>
            )}
          </div>

          {/* Message */}
          {message && <div className="mt-2 text-sm text-red-600">{message}</div>}

          {/* Suivis */}
          <h3 className="text-xl font-semibold mb-2">📋 Suivis existants</h3>
          <PlantationSuivis suivis={suivis} />

          {/* Formulaire d'ajout de suivi */}
          <button
            onClick={() => setShowForm(!showForm)}
            className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 my-4"
          >
            {showForm ? "❌ Annuler" : "➕ Nouveau suivi"}
          </button>
          {showForm && (
            <>
              <h3 className="text-xl font-semibold mb-2">➕ Ajouter un suivi</h3>
              <PlantationAddSuivi
                plantationId={id}
                options={options}
                onSuiviAdded={setSuivis}
                setMessage={setMessage}
              />
            </>
          )}
        </>
      ) : (
        <p>Chargement...</p>
      )}
    </div>
  );
};

export default PlantationDetail;
