// src/pages/plantations/ListPlantation.jsx
import React, { useContext, useEffect, useState } from "react";
import { AuthContext } from "../../contexts/AuthContext.jsx";
import { useNavigate, Link } from "react-router-dom";
import { getPlantations } from "../../api/plantations.jsx";
import { getEspeces } from "../../api/especes.jsx";
import { getZones } from "../../api/zones.jsx";
import { getTraitements } from "../../api/traitements.jsx";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faFileImport,
  faChevronLeft,
  faChevronRight,
  faEye,
  faSeedling,
  faFlask,
  faMapLocation,
} from "@fortawesome/free-solid-svg-icons";
import Layout from "../../layouts/Layout.jsx";

const PAGE_SIZE = 4;

const ListPlantation = () => {
  const { user, authApi } = useContext(AuthContext);
  const [plantations, setPlantations] = useState([]);
  const [especes, setEspeces] = useState([]);
  const [zones, setZones] = useState([]);
  const [traitements, setTraitements] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const navigate = useNavigate();

  // si tu utilises token Bearer, faire une requête fetch et créer un blob
  const handleExport = async () => {
    const res = await fetch('http://localhost:8000/api/export/', {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${localStorage.getItem('token')}`, // ou depuis ton contexte
      }
    });
    if (!res.ok) {
      console.error('Export failed', await res.text());
      return;
    }
    const blob = await res.blob();
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'plantations_export.xlsx';
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.URL.revokeObjectURL(url);
  };


  // --- Chargement des données ---
  useEffect(() => {
    if (!authApi || !user) return;

    const fetchPlantations = async () => {
      try {
        const response = await getPlantations(authApi);
        const plantationsData = Array.isArray(response.data) ? response.data : [];
        plantationsData.sort((a, b) => {
          // Essaye de trier par date_de_plantation si elle existe
          const dateA = new Date(a.date_de_plantation);
          const dateB = new Date(b.date_de_plantation);

          if (!isNaN(dateA) && !isNaN(dateB)) {
            return dateB - dateA; // plus récents d’abord
          }

          // sinon, fallback sur l'id (le plus grand d’abord)
          return b.id - a.id;
        });

        setPlantations(plantationsData);
      } catch (error) {
        console.error("Erreur lors du chargement des plantations", error);
        setPlantations([]);
      }
    };

    const fetchEspeces = async () => {
      try {
        const response = await getEspeces(authApi);
        setEspeces(Array.isArray(response.data) ? response.data : []);
      } catch (error) {
        console.error("Erreur lors du chargement des espèces", error);
        setEspeces([]);
      }
    };

    const fetchZones = async () => {
      try {
        const response = await getZones(authApi);
        setZones(Array.isArray(response.data) ? response.data : []);
      } catch (error) {
        console.error("Erreur lors du chargement des zones", error);
        setZones([]);
      }
    };

    const fetchTraitements = async () => {
      try {
        const response = await getTraitements(authApi);
        setTraitements(Array.isArray(response.data) ? response.data : []);
      } catch (error) {
        console.error("Erreur lors du chargement des traitements", error);
        setTraitements([]);
      }
    };

    // lancer en parallèle
    fetchPlantations();
    fetchEspeces();
    fetchZones();
    fetchTraitements();
  }, [authApi, user]);

  // --- Pagination calculations (pour plantations) ---
  const totalItems = plantations.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / PAGE_SIZE));

  // corriger currentPage si nécessaire (après rechargement des données)
  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [currentPage, totalPages]);

  const startIndex = (currentPage - 1) * PAGE_SIZE;
  const endIndex = Math.min(startIndex + PAGE_SIZE, totalItems);
  const pageItems = plantations.slice(startIndex, endIndex);

  // cards stats (espèces, traitements, zones) + liens
  const stats = [
    {
      id: "species",
      title: "Espèces uniques",
      value: especes.length,
      icon: faSeedling,
      iconColor: "text-green-600",
      linkTo: "/especes",
    },
    {
      id: "treatments",
      title: "Types de traitements",
      value: traitements.length,
      icon: faFlask,
      iconColor: "text-yellow-600",
      linkTo: "/traitements/especes",
    },
    {
      id: "seeds",
      title: "Zones de semis",
      value: zones.length,
      icon: faMapLocation,
      iconColor: "text-blue-600",
      linkTo: null, // garder statique pour l'instant
    },
  ];

  // Fenêtre de pages (même logique que dans ListEspece.jsx)
  const getPageNumbers = () => {
    const pages = [];
    if (totalPages <= 7) {
      for (let i = 1; i <= totalPages; i++) pages.push(i);
      return pages;
    }
    let start = Math.max(2, currentPage - 2);
    let end = Math.min(totalPages - 1, currentPage + 2);

    if (currentPage <= 3) {
      start = 2;
      end = 5;
    } else if (currentPage >= totalPages - 2) {
      start = totalPages - 4;
      end = totalPages - 1;
    }

    pages.push(1);
    if (start > 2) pages.push("prev-ellipsis");
    for (let i = start; i <= end; i++) pages.push(i);
    if (end < totalPages - 1) pages.push("next-ellipsis");
    pages.push(totalPages);

    return pages;
  };

  const handleChangePage = (page) => {
    if (page === "prev-ellipsis" || page === "next-ellipsis") return;
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <Layout>
      {/* --- Titre --- */}
      <div className="flex flex-col items-start mb-4">
        <h2 className="text-xl sm:text-2xl text-[#4a2e1a] font-semibold flex items-center gap-2">
          Liste des échantillons
          <span className="bg-[#eee1cc] text-[#4a2e1a] text-xs px-3 py-1 rounded-full">
            {plantations.length} échantillon(s)
          </span>
        </h2>

        {/* --- Cards de stats (juste sous le titre) --- */}
        <div className="w-full mt-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 justify-start">
            {stats.map((s) => {
              const cardContent = (
                <div
                  key={s.id}
                  className={`flex items-center gap-4 bg-white rounded-lg shadow p-4 transition-all ${s.linkTo ? "cursor-pointer hover:bg-gray-100" : ""
                    }`}
                >
                  <div className="bg-gray-100 rounded-full w-14 h-14 flex items-center justify-center">
                    <FontAwesomeIcon icon={s.icon} className={`${s.iconColor} text-2xl`} />
                  </div>

                  <div className="flex-1">
                    <div className="text-sm text-gray-500">{s.title}</div>
                    <div className="text-xl font-bold text-[#4a2e1a]">{s.value}</div>
                  </div>
                </div>
              );

              return s.linkTo ? (
                <Link key={s.id} to={s.linkTo}>
                  {cardContent}
                </Link>
              ) : (
                <div key={s.id}>{cardContent}</div>
              );
            })}
          </div>
        </div>
      </div>

      {/* --- Actions --- */}
      <div className="flex flex-col sm:flex-row justify-end gap-3 mb-6">
        <button
          onClick={handleExport}
          className="px-4 py-2 bg-green-600 hover:bg-green-800 text-white rounded-md flex items-center gap-2"
        >
          <FontAwesomeIcon icon={faFileImport} /> Exporter en Excel
        </button>
      </div>

      {/* --- Table paginée --- */}
      {plantations.length === 0 ? (
        <p className="text-gray-500 text-center">Aucune plantation enregistrée.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full border-collapse mb-6 table-auto text-sm sm:text-base">
            <thead>
              <tr className="bg-gray-300 text-[#4a2e1a]">
                <th className="p-3 text-left font-bold">Espèce</th>
                <th className="p-3 text-left font-bold">Traitement</th>
                <th className="p-3 text-left font-bold">Nb graines</th>
                <th className="p-3 text-left font-bold">Date plantation</th>
                <th className="p-3 text-left font-bold">Options</th>
              </tr>
            </thead>
            <tbody>
              {pageItems.map((p) => (
                <tr key={p.id} className="odd:bg-white even:bg-gray-50">
                  <td className="p-3 text-left">{p.espece?.nom || "-"}</td>
                  <td className="p-3 text-left">{p.traitement?.nom || "-"}</td>
                  <td className="p-3 text-left">{p.nb_graine_plantee}</td>
                  <td className="p-3 text-left">{p.date_de_plantation}</td>
                  <td className="p-3">
                    <button
                      onClick={() => navigate(`/plantation/${p.id}`)}
                      className="px-3 py-1 text-sm bg-blue-400 text-white rounded-md"
                    >
                      Voir <FontAwesomeIcon icon={faEye} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* --- Pagination dynamique (même style que ListEspece) --- */}
      <div className="flex flex-col sm:flex-row justify-between items-center gap-3">
        <p className="text-sm text-gray-600">
          {totalItems === 0 ? "0 sur 0" : `${startIndex + 1} - ${endIndex} sur ${totalItems}`}
        </p>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
            disabled={currentPage === 1}
            className={`px-3 py-1 rounded ${currentPage === 1 ? "bg-gray-100 text-gray-400" : "bg-gray-200"}`}
          >
            <FontAwesomeIcon icon={faChevronLeft} />
          </button>

          {getPageNumbers().map((pn, idx) =>
            typeof pn === "number" ? (
              <button
                key={idx}
                onClick={() => handleChangePage(pn)}
                className={`px-3 py-1 rounded ${pn === currentPage ? "bg-[#4a2e1a] text-white" : "bg-gray-200"}`}
              >
                {pn}
              </button>
            ) : (
              <span key={idx} className="px-2 text-gray-500 select-none">...</span>
            )
          )}

          <button
            onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
            disabled={currentPage === totalPages}
            className={`px-3 py-1 rounded ${currentPage === totalPages ? "bg-gray-100 text-gray-400" : "bg-gray-200"}`}
          >
            <FontAwesomeIcon icon={faChevronRight} />
          </button>
        </div>
      </div>
    </Layout>
  );
};

export default ListPlantation;
