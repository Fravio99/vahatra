import React from "react";

const PlantationSuivis = ({ suivis }) => {
  if (suivis.length === 0) return <p>Aucun suivi enregistré.</p>;

  return (
    <ul className="mb-4 list-disc list-inside">
        {suivis.map((s) => (
            <li key={s.id}>
            <strong>Période :</strong> {s.periode?.nom || "-"} |{" "}
            <strong>Taille :</strong> {s.taille || "-"} |{" "}
            <strong>Défauts :</strong>{" "}
            {s.defaut && s.defaut.length > 0
                ? s.defaut.map((d) => d.nom).join(", ")
                : "Aucun"} |{" "}
            <strong>Causes de mort :</strong>{" "}
            {s.mort_raison && s.mort_raison.length > 0
                ? s.mort_raison.map((m) => m.nom).join(", ")
                : "Aucune"}
            </li>
        ))}
    </ul>

  );
};

export default PlantationSuivis;
