// src/pages/plantations/ListEspece.jsx
import React, { useContext, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { AuthContext } from "../../contexts/AuthContext.jsx";
import { getPlantations } from "../../api/plantations.jsx";
import { getEspeces } from "../../api/especes.jsx";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
    faChevronLeft,
    faChevronRight,
    faSeedling,
} from "@fortawesome/free-solid-svg-icons";
import Layout from "../../layouts/Layout.jsx";
import { SearchContext } from "../../contexts/SearchContext.jsx";

const PAGE_SIZE = 12;

const ListEspece = () => {
    const { user, authApi } = useContext(AuthContext);
    const [plantations, setPlantations] = useState([]);
    const [especes, setEspeces] = useState([]);
    const [currentPage, setCurrentPage] = useState(1);
    const { searchTerm } = useContext(SearchContext);

    // --- Chargement des données ---
    useEffect(() => {
        if (!authApi || !user) return;

        const fetchPlantations = async () => {
            try {
                const response = await getPlantations(authApi);
                setPlantations(response.data || []);
            } catch (error) {
                console.error("Erreur lors du chargement des plantations", error);
            }
        };

        const fetchEspeces = async () => {
            try {
                const response = await getEspeces(authApi);
                setEspeces(response.data || []);
            } catch (error) {
                console.error("Erreur lors du chargement des espèces", error);
            }
        };

        fetchPlantations();
        fetchEspeces();
    }, [authApi, user]);

    const filteredEspeces = especes.filter((e) =>
        e.nom.toLowerCase().includes(searchTerm.toLowerCase())
    );

    // const totalItems = especes.length;
    const totalItems = filteredEspeces.length;
    const totalPages = Math.max(1, Math.ceil(totalItems / PAGE_SIZE));

    // si la page courante dépasse totalPages (après un rechargement), on la corrige
    useEffect(() => {
        if (currentPage > totalPages) {
            setCurrentPage(totalPages);
        }
    }, [currentPage, totalPages]);


    const startIndex = (currentPage - 1) * PAGE_SIZE;
    const endIndex = Math.min(startIndex + PAGE_SIZE, totalItems);
    // const pageItems = especes.slice(startIndex, endIndex);
    const pageItems = filteredEspeces.slice(startIndex, endIndex)

    // --- Comptage plantations par espèce ---
    const plantationCountBySpecies = React.useMemo(() => {
        const map = {};
        plantations.forEach((p) => {
            const sid = p.espece?.id ?? null;
            if (!sid) return;
            map[sid] = (map[sid] || 0) + 1;
        });
        return map;
    }, [plantations]);

    // --- Pagination ---
    const getPageNumbers = () => {
        const pages = [];
        if (totalPages <= 7) {
            for (let i = 1; i <= totalPages; i++) pages.push(i);
            return pages;
        }
        // fenêtre centrée sur currentPage (max 5 numéros visibles + 1er + dernier)
        let start = Math.max(2, currentPage - 2);
        let end = Math.min(totalPages - 1, currentPage + 2);

        // ajuster si on est proche des bords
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



    // --- Rendu ---
    return (
        <Layout>
            {/* --- Titre --- */}
            <div className="flex flex-col items-start mb-4">
                <h2 className="text-xl sm:text-2xl text-[#4a2e1a] font-semibold flex items-center gap-2">
                    Liste des échantillons
                    <span className="bg-[#eee1cc] text-[#4a2e1a] text-xs px-3 py-1 rounded-full">
                        {especes.length} espèces
                    </span>
                </h2>

                {/* --- Liste des espèces --- */}
                <div className="w-full mt-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 justify-start">
                        {pageItems.map((e) => {
                            const count = plantationCountBySpecies[e.id] || 0;
                            const card = (
                                <div
                                    className={`flex items-center gap-4 bg-white rounded-lg shadow p-4 ${count > 0
                                        ? "hover:shadow-lg hover:scale-[1.01] transition-transform cursor-pointer"
                                        : "opacity-80"
                                        }`}
                                >
                                    <div className="bg-gray-100 rounded-full w-14 h-14 flex items-center justify-center">
                                        <FontAwesomeIcon
                                            icon={faSeedling}
                                            className="text-green-600 text-2xl"
                                        />
                                    </div>

                                    <div className="flex-1">
                                        <div className="text-xl font-bold text-[#4a2e1a]">
                                            {e.nom}
                                        </div>
                                        <div className="text-sm text-gray-500">
                                            ({count}) plantation(s)
                                        </div>
                                    </div>
                                </div>
                            );

                            // si l'espèce a au moins une plantation → lien cliquable
                            return count > 0 ? (
                                <Link
                                    key={e.id}
                                    to={`/especes/${e.id}/traitements`}
                                    state={{ espece: e }}
                                >
                                    {card}
                                </Link>
                            ) : (
                                <div key={e.id}>{card}</div>
                            );
                        })}
                    </div>
                </div>
            </div>

            {/* --- Pagination --- */}
            <div className="flex flex-col sm:flex-row justify-between items-center gap-3 mt-6">
                <p className="text-sm text-gray-600">
                    {totalItems === 0
                        ? "0 sur 0"
                        : `${startIndex + 1} - ${endIndex} sur ${totalItems}`}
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
                            <span key={idx} className="px-2 text-gray-500 select-none">
                                ...
                            </span>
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

export default ListEspece;
