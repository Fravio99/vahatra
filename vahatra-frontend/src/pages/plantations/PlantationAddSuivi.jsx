import { useContext, useState, useEffect } from "react";
import { AuthContext } from "../../contexts/AuthContext.jsx";

const PlantationAddSuivi = ({ plantationId, onSuiviAdded, setMessage }) => {
  const { authAxios } = useContext(AuthContext);
  const [options, setOptions] = useState({ periodes: [], defauts: [], causesMort: [] });
  const [formData, setFormData] = useState({
    periode: "",
    taille: "",
    valid_defaut: "Non",
    defaut: [],
    nb_mort: "",
    mort_raison: [],
    date_mesure: "",
  });

  useEffect(() => {
    if (!plantationId) return;
    const fetchOptions = async () => {
      try {
        const [resPeriodes, resDefauts, resCauses] = await Promise.all([
          authAxios.get(`periodes-disponibles/${plantationId}/`),
          authAxios.get("defauts/"),
          authAxios.get("causes-mort/"),
        ]);
        setOptions({ periodes: resPeriodes.data, defauts: resDefauts.data, causesMort: resCauses.data });
      } catch (err) {
        console.error("Erreur chargement options:", err.response?.data || err.message);
      }
    };
    fetchOptions();
  }, [authAxios, plantationId]);

  const handleChange = (e) => {
    const { name, value, type, selectedOptions } = e.target;
    if (type === "select-multiple") {
      setFormData({ ...formData, [name]: Array.from(selectedOptions, (opt) => opt.value) });
    } else setFormData({ ...formData, [name]: value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.periode) return setMessage("⚠️ La période est obligatoire");

    try {
      await authAxios.post("suivis/", { plantation_id: plantationId, periode_id: formData.periode, defaut_id: formData.defaut, mort_raison_id: formData.mort_raison, ...formData });
      setMessage("✅ Suivi ajouté avec succès !");
      const res = await authAxios.get(`periodes-disponibles/${plantationId}/`);
      setOptions((prev) => ({ ...prev, periodes: res.data }));
      onSuiviAdded();
      setFormData({ periode: "", taille: "", valid_defaut: "Non", defaut: [], nb_mort: "", mort_raison: [], date_mesure: "" });
    } catch (err) {
      console.error("Erreur ajout suivi :", err.response?.data || err.message);
      setMessage("❌ Erreur lors de l’ajout du suivi");
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-3 max-w-md">
      <div>
        <label>Période *</label>
        <select
          name="periode"
          value={formData.periode}
          onChange={handleChange}
          className="border p-2 rounded w-full"
          required
        >
          <option value="">-- Sélectionnez une période --</option>
          {options.periodes.map((p) => (
            <option key={p.id} value={p.id}>
              {p.nom}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label>Taille (cm)</label>
        <input
          type="number"
          name="taille"
          value={formData.taille}
          onChange={handleChange}
          className="border p-2 rounded w-full"
          min="0"
        />
      </div>

      <div>
        <label>Validité défaut</label>
        <select
          name="valid_defaut"
          value={formData.valid_defaut}
          onChange={handleChange}
          className="border p-2 rounded w-full"
        >
          <option value="Oui">Oui</option>
          <option value="Non">Non</option>
        </select>
      </div>

      <div>
        <label>Défauts</label>
        <select
          multiple
          name="defaut"
          value={formData.defaut}
          onChange={handleChange}
          className="border p-2 rounded w-full"
        >
          {options.defauts.map((d) => (
            <option key={d.id} value={d.id}>
              {d.nom}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label>Nombre de morts</label>
        <input
          type="number"
          name="nb_mort"
          value={formData.nb_mort}
          onChange={handleChange}
          className="border p-2 rounded w-full"
          min="0"
        />
      </div>

      <div>
        <label>Causes de mort</label>
        <select
          multiple
          name="mort_raison"
          value={formData.mort_raison}
          onChange={handleChange}
          className="border p-2 rounded w-full"
        >
          {options.causesMort.map((c) => (
            <option key={c.id} value={c.id}>
              {c.nom}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label>Date de mesure</label>
        <input
          type="date"
          name="date_mesure"
          value={formData.date_mesure}
          onChange={handleChange}
          className="border p-2 rounded w-full"
        />
      </div>

      <button
        type="submit"
        className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700"
      >
        Ajouter le suivi
      </button>
    </form>
  );
};

export default PlantationAddSuivi;
