import React from "react";

const PlantationInfo = ({ plantation }) => {
  return (
    <div className="bg-white shadow rounded-xl p-4 mb-4">
      <h2 className="text-2xl font-bold mb-2">🌱 Plantation : {plantation.id}</h2>
      <p>Espèce : {plantation.espece?.nom}</p>
      <p>Traitement : {plantation.traitement?.nom || "Aucun"}</p>
      <p>Nombre par pot : {plantation.nb_par_pot}</p>
      <p>Date de plantation : {plantation.date_de_plantation}</p>
    </div>
  );
};

export default PlantationInfo;
