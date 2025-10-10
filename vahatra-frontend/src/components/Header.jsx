import React, { useEffect, useState, useContext } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faBars, faHouse, faFilter, faUser } from "@fortawesome/free-solid-svg-icons";
import { AuthContext } from "../contexts/AuthContext.jsx";
import { SearchContext } from "../contexts/SearchContext.jsx";
import { Link } from "react-router-dom";

const Header = () => {
  const { authApi } = useContext(AuthContext);
  const { searchTerm, setSearchTerm } = useContext(SearchContext);
  const [user, setUser] = useState(null);

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const res = await authApi.get("/me/");
        setUser(res.data);
      } catch (err) {
        console.error("Erreur chargement utilisateur :", err);
      }
    };
    if (authApi) fetchUser();
  }, [authApi]);

  const initial = user?.username?.[0]?.toUpperCase() || "?";

  return (
    <header className="fixed top-0 left-0 right-0 lg:left-64 z-40 flex justify-between items-center px-4 sm:px-6 py-4 bg-white border-b border-gray-200 shadow-sm">
      {/* --- Menu + breadcrumb --- */}
      <div className="flex items-center gap-3">
        <button className="lg:hidden text-xl" aria-label="Ouvrir le menu">
          <FontAwesomeIcon icon={faBars} />
        </button>
        <div className="text-sm text-gray-700 flex items-center gap-1">
          <FontAwesomeIcon icon={faHouse} className="text-gray-500" />
          <span>Accueil /</span>
        </div>
      </div>

      {/* --- Barre de recherche --- */}
      <Link
        to="/especes"
        className="flex items-center gap-3 w-[60%] max-w-lg"
      >
        <FontAwesomeIcon icon={faFilter} className="text-gray-500" />
        <input
          type="text"
          placeholder="Rechercher une espèce..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#4a2e1a]"
        />
      </Link>

      {/* --- User info --- */}
      {user && (
        <div className="flex items-center gap-3">
          <FontAwesomeIcon icon={faUser} className="text-lg text-gray-600" />
          <div className="hidden sm:block text-right">
            <p className="font-bold text-gray-800">{user.username.toUpperCase()}</p>
            <p className="text-sm text-gray-500">{user.email}</p>
          </div>
          <div className="bg-[#4a2e1a] text-white font-bold rounded-full w-9 h-9 flex items-center justify-center">
            {initial}
          </div>
        </div>
      )}
    </header>
  );
};

export default Header;
