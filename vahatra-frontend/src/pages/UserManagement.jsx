// src/pages/comptes/UserManagement.jsx
import { useContext, useEffect, useState } from "react";
import { AuthContext } from "../../contexts/AuthContext.jsx";
import { useNavigate } from "react-router-dom";
import Layout from "../../layouts/Layout.jsx";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faArrowLeft, faSearch, faUserShield, faUserMinus } from "@fortawesome/free-solid-svg-icons";

const UserManagement = () => {
  const { authAxios, user } = useContext(AuthContext);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [q, setQ] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    const fetchUsers = async () => {
      setLoading(true);
      try {
        const response = await authAxios.get("/users/"); // adapter selon ton backend
        if (Array.isArray(response.data)) {
          setUsers(response.data);
        } else if (response.data.results) {
          setUsers(response.data.results);
        } else {
          setUsers([]);
        }
      } catch (err) {
        console.error(err);
        setError("Erreur lors du chargement des utilisateurs");
      } finally {
        setLoading(false);
      }
    };
    fetchUsers();
  }, [authAxios]);

  const toggleStaff = async (id, isStaff) => {
    try {
      // appel patch
      await authAxios.patch(`/users/${id}/`, { is_staff: !isStaff });
      // mise à jour locale
      setUsers((prev) =>
        prev.map((u) => (u.id === id ? { ...u, is_staff: !isStaff } : u))
      );
    } catch (err) {
      console.error("Erreur lors de la modification :", err);
      // optionnel : message d'erreur
      setError("Impossible de modifier le statut. Réessayez.");
      setTimeout(() => setError(null), 3500);
    }
  };

  // filtre local simple (username / email / first_name / last_name)
  const filtered = users.filter((u) => {
    if (!q) return true;
    const s = q.toLowerCase();
    return (
      (u.username || "").toLowerCase().includes(s) ||
      (u.email || "").toLowerCase().includes(s) ||
      (u.first_name || "").toLowerCase().includes(s) ||
      (u.last_name || "").toLowerCase().includes(s)
    );
  });

  if (!user?.is_superuser) {
    return (
      <Layout>
        <div className="p-6">
          <p className="text-red-600 font-semibold">Accès refusé</p>
          <p className="text-sm text-gray-600 mt-2">Vous devez être superuser pour accéder à cette page.</p>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="p-6">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-[#4a2e1a]">Gestion des utilisateurs</h1>
            <p className="text-sm text-gray-500 mt-1">Afficher et gérer les comptes utilisateurs</p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate(-1)}
              className="flex items-center gap-2 px-3 py-2 border rounded text-[#4a2e1a] hover:bg-[#eee1cc] transition"
            >
              <FontAwesomeIcon icon={faArrowLeft} />
              <span className="text-sm">Retour</span>
            </button>
          </div>
        </div>

        {/* Search + error */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-4">
          <div className="relative w-full sm:w-1/3">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
              <FontAwesomeIcon icon={faSearch} />
            </span>
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Rechercher par nom, email..."
              className="pl-10 pr-3 py-2 w-full border rounded-md focus:outline-none focus:ring-2 focus:ring-[#4a2e1a]"
            />
          </div>

          {error && <div className="text-red-600 text-sm">{error}</div>}
        </div>

        {/* Loading */}
        {loading ? (
          <div className="p-6 bg-white rounded shadow text-gray-600">Chargement des utilisateurs...</div>
        ) : (
          <>
            {/* Table pour desktop */}
            <div className="hidden md:block bg-white rounded-lg shadow overflow-x-auto">
              <table className="min-w-full divide-y">
                <thead>
                  <tr className="bg-[#f5f2ee] text-[#4a2e1a]">
                    <th className="px-4 py-3 text-left text-sm font-medium">Utilisateur</th>
                    <th className="px-4 py-3 text-left text-sm font-medium">Nom complet</th>
                    <th className="px-4 py-3 text-left text-sm font-medium">Email</th>
                    <th className="px-4 py-3 text-left text-sm font-medium">Rôle</th>
                    <th className="px-4 py-3 text-right text-sm font-medium">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {filtered.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="px-4 py-6 text-center text-gray-500">
                        Aucun utilisateur correspondant.
                      </td>
                    </tr>
                  ) : (
                    filtered.map((u) => (
                      <tr key={u.id} className="hover:bg-gray-50">
                        <td className="px-4 py-3">
                          <div className="font-semibold text-sm text-[#4a2e1a]">{u.username}</div>
                          <div className="text-xs text-gray-500">ID: {u.id}</div>
                        </td>
                        <td className="px-4 py-3">
                          {(u.first_name || u.last_name) ? `${u.first_name || ""} ${u.last_name || ""}` : "—"}
                        </td>
                        <td className="px-4 py-3">{u.email || "—"}</td>
                        <td className="px-4 py-3">
                          {u.is_superuser ? (
                            <span className="inline-block px-2 py-1 text-xs font-semibold bg-[#4a2e1a] text-white rounded">Superuser</span>
                          ) : u.is_staff ? (
                            <span className="inline-block px-2 py-1 text-xs font-semibold bg-[#eee1cc] text-[#4a2e1a] rounded">Staff</span>
                          ) : (
                            <span className="inline-block px-2 py-1 text-xs font-medium text-gray-600 rounded">Utilisateur</span>
                          )}
                        </td>
                        <td className="px-4 py-3 text-right">
                          {/* Ne pas permettre modifier le superuser (sécurité) */}
                          {u.is_superuser ? (
                            <button className="px-3 py-1 text-sm bg-gray-200 text-gray-600 rounded" disabled>
                              Protégé
                            </button>
                          ) : (
                            <button
                              onClick={() => toggleStaff(u.id, !!u.is_staff)}
                              className={`inline-flex items-center gap-2 px-3 py-1 text-sm rounded ${u.is_staff ? "bg-red-600 text-white hover:bg-red-700" : "bg-[#4a2e1a] text-white hover:bg-[#3b2416]"}`}
                            >
                              <FontAwesomeIcon icon={u.is_staff ? faUserMinus : faUserShield} />
                              {u.is_staff ? "Retirer staff" : "Rendre staff"}
                            </button>
                          )}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            {/* Cards pour mobile */}
            <div className="md:hidden space-y-3">
              {filtered.length === 0 ? (
                <div className="p-4 bg-white rounded shadow text-center text-gray-500">Aucun utilisateur.</div>
              ) : (
                filtered.map((u) => (
                  <div key={u.id} className="bg-white shadow rounded p-4">
                    <div className="flex items-start justify-between">
                      <div>
                        <div className="font-semibold text-[#4a2e1a]">{u.username}</div>
                        <div className="text-sm text-gray-600">{u.email || "—"}</div>
                        <div className="text-xs text-gray-500 mt-1">
                          {(u.first_name || u.last_name) ? `${u.first_name || ""} ${u.last_name || ""}` : "—"}
                        </div>
                      </div>

                      <div className="flex flex-col items-end gap-2">
                        {u.is_superuser ? (
                          <span className="px-2 py-1 text-xs font-semibold bg-[#4a2e1a] text-white rounded">Superuser</span>
                        ) : u.is_staff ? (
                          <span className="px-2 py-1 text-xs font-semibold bg-[#eee1cc] text-[#4a2e1a] rounded">Staff</span>
                        ) : (
                          <span className="px-2 py-1 text-xs text-gray-600 rounded">Utilisateur</span>
                        )}

                        <button
                          onClick={() => toggleStaff(u.id, !!u.is_staff)}
                          className={`mt-2 inline-flex items-center gap-2 px-3 py-1 text-sm rounded ${u.is_staff ? "bg-red-600 text-white" : "bg-[#4a2e1a] text-white"}`}
                        >
                          <FontAwesomeIcon icon={u.is_staff ? faUserMinus : faUserShield} />
                          {u.is_staff ? "Retirer" : "Rendre"}
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </>
        )}
      </div>
    </Layout>
  );
};

export default UserManagement;
