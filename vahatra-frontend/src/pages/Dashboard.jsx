import React, { useContext, useEffect, useState } from "react";
import Layout from "../layouts/Layout";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faSeedling,
  faLeaf,
  faPersonDigging,
  faSpa,
} from "@fortawesome/free-solid-svg-icons";
import { getPlantations } from "../api/plantations.jsx";
import { AuthContext } from "../contexts/AuthContext.jsx";
import { useNavigate, Link } from "react-router-dom";

export default function Dashboard() {
  const { user, authApi } = useContext(AuthContext);
  const [plantations, setPlantations] = useState([]);
  const navigate = useNavigate();

  const isActive = (path) => location.pathname === path;

  useEffect(() => {
    if (!authApi || !user) return;

    const fetchPlantations = async () => {
      try {
        const response = await getPlantations(authApi);
        setPlantations(response.data);
      } catch (error) {
        console.error("Erreur lors du chargement des plantations", error);
      }
    };

    fetchPlantations();
  }, [authApi, user]);


  return (
    <Layout>
      <h1 className="text-2xl font-semibold text-[#4a2e1a] mb-4">
        Tableau de bord
      </h1>

      {/* --- Grille 2x2 --- */}
      <div className="grid sm:grid-cols-2 md:grid-cols-2 gap-y-6 px-2 sm:px-4 justify-start">
        <div className="max-w-sm rounded overflow-hidden shadow-lg bg-white">
          <Link
            to="/plantations"
            className={` ${isActive("/planations") ? "bg-[#4a2e1a] text-white" : "hover:bg-[#4a2e1a] hover:text-white"
              }`}
          >
            {/* --- Icône centrée --- */}
            <div className="px-6 py-6 flex justify-center">
              <div className="bg-gray-200 text-blue-400 font-bold rounded-full w-30 h-30 flex items-center justify-center">
                <FontAwesomeIcon icon={faSeedling} className="text-6xl" />
              </div>
            </div>

            {/* --- Ligne titre + compteur --- */}
            <div className="px-6 pt-2 pb-4 flex justify-between items-center">
              <div className="font-bold text-[#4a2e1a] text-xl">
                Section pépinière
              </div>
              <div className="font-bold italic text-blue-800 text-md">
                Échantillon ({plantations.length})
              </div>
            </div>
          </Link>
        </div>

        <div className="max-w-sm rounded overflow-hidden shadow-lg bg-white">
          <div className="px-6 py-6 flex justify-center">
            <div className="bg-gray-200 text-blue-400 font-bold rounded-full w-30 h-30 flex items-center justify-center">
              <FontAwesomeIcon icon={faLeaf} className="text-6xl" />
            </div>
          </div>
          <div className="px-6 pt-2 pb-2 text-start">
            <div className="font-bold text-[#4a2e1a] text-xl mb-2">Partie écologique</div>
          </div>
        </div>

        <div className="max-w-sm rounded overflow-hidden shadow-lg bg-white">
          <div className="px-6 py-6 flex justify-center">
            <div className="bg-gray-200 text-blue-400 font-bold rounded-full w-30 h-30 flex items-center justify-center">
              <FontAwesomeIcon icon={faPersonDigging} className="text-6xl" />
            </div>
          </div>
          <div className="px-6 pt-2 pb-2 text-start">
            <div className="font-bold text-[#4a2e1a] text-xl mb-2">Partie humaine</div>
          </div>
        </div>

        <div className="max-w-sm rounded overflow-hidden shadow-lg bg-white">
          <div className="px-6 py-6 flex justify-center">
            <div className="bg-gray-200 text-blue-400 font-bold rounded-full w-30 h-30 flex items-center justify-center">
              <FontAwesomeIcon icon={faSpa} className="text-6xl" />
            </div>
          </div>
          <div className="px-6 pt-2 pb-2 text-start">
            <div className="font-bold text-[#4a2e1a] text-xl mb-2">Partie botanique</div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
