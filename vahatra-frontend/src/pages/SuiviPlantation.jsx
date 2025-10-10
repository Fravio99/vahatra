import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

const SuiviPlantation = () => {
  const [plantations, setPlantations] = useState([]);
  const [periodes, setPeriodes] = useState([]);
  const [formData, setFormData] = useState({
    plantation: "",
    periode: "",
    nb_par_pot: "",
    date_de_plantation: "",
  });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const navigate = useNavigate();
  

  // ✅ Récupération du token et de l'user depuis localStorage
  const token = localStorage.getItem("token");
//   const user = JSON.parse(localStorage.getItem("user")); // stocké au login

  // Charger espèces + traitements
  useEffect(() => {
    if (!token) return;

    const fetchData = async () => {
      try {
        const [resPlantations, resPeriodes] = await Promise.all([
          axios.get("http://localhost:8000/api/plantations/", {
            headers: { Authorization: `Bearer ${token}` },
          }),
          axios.get("http://localhost:8000/api/periodes/", {
            headers: { Authorization: `Bearer ${token}` },
          }),
        ]);
        setPlantations(resPlantations.data);
        setPeriodes(resPeriodes.data);
      } catch (error) {
        console.error("❌ Erreur chargement données :", error.response?.data || error.message);
      }
    };

    fetchData();
  }, [token]);

  // Gestion des changements de champs
  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  // Soumission
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.plantation || !formData.periode || !formData.taille) {
      setMessage("⚠️ Veuillez remplir tous les champs obligatoires");
      return;
    }

    try {
      setLoading(true);
      await axios.post(
        "http://localhost:8000/api/suivis/",
        {
          plantation_id: formData.plantation,
          periode_id: formData.periode || null,
          taille: formData.taille,
          valid_defaut: formData.valid_defaut,
        },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      setMessage("✅ Plantation ajoutée avec succès !");
      setFormData({ plantation: "", periode: "", taille: "", valid_defaut: "" });
      navigate("/dashboard"); // redirection
    } catch (error) {
      console.error("❌ Erreur ajout suivi :", error.response?.data || error.message);
      setMessage("❌ Erreur lors de l’ajout");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-4 bg-white shadow rounded-xl max-w-lg mx-auto">
      <h2 className="text-xl font-bold mb-3">Ajouter une suivie</h2>
      {message && <div className="mb-2 text-sm text-red-600">{message}</div>}

      <form onSubmit={handleSubmit} className="space-y-3">
        {/* Espèce */}
        <div>
          <label className="block font-medium">Plantation *</label>
          <select
            name="plantation"
            value={formData.plantation}
            onChange={handleChange}
            className="border p-2 rounded w-full"
            required
          >
            <option value="">-- Sélectionnez la plantation --</option>
            {especes.map((e) => (
              <option key={e.id} value={e.id}>
                {e.espece.nom}
              </option>
            ))}
          </select>
        </div>

        {/* Traitement */}
        <div>
          <label className="block font-medium">Periode</label>
          <select
            name="periode"
            value={formData.periode}
            onChange={handleChange}
            className="border p-2 rounded w-full"
          >
            <option value="">-- Aucun --</option>
            {periodes.map((t) => (
              <option key={t.id} value={t.id}>
                {t.nom}
              </option>
            ))}
          </select>
        </div>

        {/* Nombre par pot */}
        <div>
          <label className="block font-medium">Taille *</label>
          <input
            type="number"
            name="taille"
            value={formData.taille}
            onChange={handleChange}
            className="border p-2 rounded w-full"
            min="1"
            required
          />
        </div>

        {/* Date */}
        <div>
          <label className="block font-medium">valid_defaut</label>
          <input
            type="text"
            name="valid_defaut"
            value={formData.valid_defaut}
            onChange={handleChange}
            className="border p-2 rounded w-full"
            required
          />
        </div>

        {/* Bouton */}
        <button
          type="submit"
          disabled={loading}
          className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700 disabled:bg-gray-400"
        >
          {loading ? "Ajout en cours..." : "Ajouter"}
        </button>
      </form>
    </div>
  );
};

export default SuiviPlantation;