// import React, { useContext, useEffect, useState, useMemo } from "react";
// import { useParams, useLocation, useNavigate } from "react-router-dom";
// import Layout from "../../layouts/Layout.jsx";
// import { AuthContext } from "../../contexts/AuthContext.jsx";
// import { getPlantations } from "../../api/plantations.jsx";

// function diffDays(date1, date2) {
//   if (!date1 || !date2) return null;
//   const d1 = new Date(date1);
//   const d2 = new Date(date2);
//   return Math.round((d2 - d1) / (1000 * 60 * 60 * 24));
// }

// function formatGermination(planted, pushed) {
//   if (!planted || !pushed) return null;
//   return ((pushed / planted) * 100).toFixed(1) + "%";
// }

// function renderDefauts(p) {
//   return p.defauts?.map((d) => d.nom).join(", ") || "—";
// }

// function renderCauses(p) {
//   return p.causes_mort?.map((c) => c.nom).join(", ") || "—";
// }

// export default function EspeceListTraitement() {
//   const { id } = useParams();
//   const location = useLocation();
//   const navigate = useNavigate();
//   const { user, authApi } = useContext(AuthContext);

//   const [plantations, setPlantations] = useState([]);
//   const [loading, setLoading] = useState(false);
//   const espece = location.state?.espece || null;
//   const speciesId = String(id);

//   useEffect(() => {
//     if (!authApi || !user) return;

//     const fetchPlantations = async () => {
//       setLoading(true);
//       try {
//         const res = await authApi.get("/plantations/", { params: { espece: speciesId } });
//         const data = Array.isArray(res.data)
//           ? res.data
//           : res.data.results || res.data;
//         setPlantations(data.filter((p) => String(p.espece?.id ?? p.espece) === speciesId));
//       } catch (err) {
//         console.error(err);
//         setPlantations([]);
//       } finally {
//         setLoading(false);
//       }
//     };
//     fetchPlantations();
//   }, [authApi, user, speciesId]);

//   const groupesTraitements = useMemo(() => {
//     const map = new Map();
//     for (const p of plantations) {
//       const tId = p.traitement?.id ?? "none";
//       const tName = p.traitement?.nom ?? "Sans traitement";
//       if (!map.has(tId)) map.set(tId, { id: tId, nom: tName, plantations: [] });
//       map.get(tId).plantations.push(p);
//     }
//     return Array.from(map.values());
//   }, [plantations]);

//   const metrics = [
//     { key: "plantation_info", label: "Date de plantation" },
//     { key: "first_levee", label: "Temps de 1ère levée" },
//     { key: "levee_majoritaire", label: "Temps de levée majoritaire" },
//     { key: "derniere_levee", label: "Temps de dernière levée" },
//     { key: "emergence", label: "Temps d’émergence" },
//     { key: "germination", label: "Taux de germination" },
//     { key: "defauts", label: "Défauts observés" },
//     { key: "causes", label: "Causes de mortalité" },
//   ];

//   const cellContentForMetric = (metricKey, p) => {
//     switch (metricKey) {
//       case "plantation_info":
//         return (
//           <div className="text-center text-sm">
//             <span className="block font-semibold text-[#4a2e1a]">{p.date_de_plantation || "—"}</span>
//           </div>
//         );
//       case "first_levee": {
//         const diff = diffDays(p.date_de_plantation, p.date_premiere_levee);
//         return (
//           <div className="p-2 rounded bg-green-50 border border-green-100">
//             <span className="font-bold text-green-700">{diff !== null ? `${diff} j` : "—"}</span>
//             <div className="text-xs text-gray-500">{p.date_premiere_levee || "N/C"}</div>
//           </div>
//         );
//       }
//       case "levee_majoritaire": {
//         const diff = diffDays(p.date_de_plantation, p.date_levee_majoritaire);
//         return (
//           <div className="p-2 rounded bg-blue-50 border border-blue-100">
//             <span className="font-bold text-blue-700">{diff !== null ? `${diff} j` : "—"}</span>
//             <div className="text-xs text-gray-500">{p.date_levee_majoritaire || "N/C"}</div>
//           </div>
//         );
//       }
//       case "derniere_levee": {
//         const diff = diffDays(p.date_de_plantation, p.date_derniere_levee);
//         return (
//           <div className="p-2 rounded bg-purple-50 border border-purple-100">
//             <span className="font-bold text-purple-700">{diff !== null ? `${diff} j` : "—"}</span>
//             <div className="text-xs text-gray-500">{p.date_derniere_levee || "N/C"}</div>
//           </div>
//         );
//       }
//       case "emergence": {
//         const first = diffDays(p.date_de_plantation, p.date_premiere_levee);
//         const last = diffDays(p.date_de_plantation, p.date_derniere_levee);
//         const emerg = first !== null && last !== null ? last - first : null;
//         return (
//           <div className="p-2 rounded bg-orange-50 border border-orange-100">
//             <span className="font-bold text-orange-700">{emerg !== null ? `${emerg} j` : "—"}</span>
//             <div className="text-xs text-gray-500">
//               {p.date_premiere_levee} → {p.date_derniere_levee}
//             </div>
//           </div>
//         );
//       }
//       case "germination":
//         return (
//           <div className="p-2 rounded bg-yellow-50 border border-yellow-100">
//             <span className="font-bold text-yellow-700">
//               {formatGermination(p.nb_graine_plantee, p.nb_plante_posse) || "—"}
//             </span>
//             <div className="text-xs text-gray-500">
//               {p.nb_plante_posse ?? "?"}/{p.nb_graine_plantee ?? "?"}
//             </div>
//           </div>
//         );
//       case "defauts":
//         return (
//           <div className="p-2 rounded bg-red-50 border border-red-100 text-sm text-red-700">
//             {renderDefauts(p)}
//           </div>
//         );
//       case "causes":
//         return (
//           <div className="p-2 rounded bg-rose-50 border border-rose-100 text-sm text-rose-700">
//             {renderCauses(p)}
//           </div>
//         );
//       default:
//         return "—";
//     }
//   };

//   return (
//     <Layout>
//       <div className="mb-4 flex items-center justify-between">
//         <div>
//           <h2 className="text-2xl font-semibold text-[#4a2e1a]">
//             Comparaison des traitements — {espece?.nom}
//           </h2>
//           <p className="text-sm text-gray-500">
//             {plantations.length} plantations analysées ({groupesTraitements.length} traitements)
//           </p>
//         </div>
//         <button
//           onClick={() => navigate(-1)}
//           className="px-4 py-2 rounded border-2 text-[#4a2e1a] border-[#4a2e1a] hover:bg-[#4a2e1a] hover:text-white"
//         >
//           Retour
//         </button>
//       </div>

//       {loading ? (
//         <p>Chargement...</p>
//       ) : (
//         <div className="overflow-x-auto">
//           <table className="min-w-full border border-gray-200 rounded-lg bg-white">
//             <thead className="bg-[#4a2e1a] text-white">
//               <tr>
//                 <th className="px-4 py-2 text-left">Indicateur</th>
//                 {groupesTraitements.map((g) => (
//                   <th key={g.id} className="px-4 py-2 text-center">
//                     {g.nom}
//                   </th>
//                 ))}
//               </tr>
//             </thead>
//             <tbody>
//               {metrics.map((metric) => (
//                 <tr key={metric.key} className="border-t">
//                   <td className="px-4 py-2 font-semibold text-[#4a2e1a] bg-gray-50">
//                     {metric.label}
//                   </td>
//                   {groupesTraitements.map((g) => (
//                     <td key={g.id} className="px-4 py-2 text-center align-top">
//                       {g.plantations.map((p, i) => (
//                         <div key={i} className="mb-2">
//                           {cellContentForMetric(metric.key, p)}
//                         </div>
//                       ))}
//                     </td>
//                   ))}
//                 </tr>
//               ))}
//             </tbody>
//           </table>
//         </div>
//       )}
//     </Layout>
//   );
// }



// // src/pages/plantations/EspeceListTraitement.jsx
// import React, { useContext, useEffect, useState } from "react";
// import { useParams, useLocation, useNavigate } from "react-router-dom";
// import Layout from "../../layouts/Layout.jsx";
// import { AuthContext } from "../../contexts/AuthContext.jsx";
// import { getPlantations } from "../../api/plantations.jsx";
// import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
// import { faEye, faFlask, faTable, faSeedling } from "@fortawesome/free-solid-svg-icons";

// /**
//  * Présentation : traitements EN COLONNES, métriques EN LIGNES.
//  * Chaque cellule liste les valeurs par plantation pour ce traitement.
//  */
// export default function EspeceListTraitement() {
//   const { id } = useParams();
//   const location = useLocation();
//   const navigate = useNavigate();
//   const { user, authApi } = useContext(AuthContext);

//   const [plantations, setPlantations] = useState([]);
//   const [loading, setLoading] = useState(false);
//   const [espece, setEspece] = useState(location.state?.espece || null);
//   const speciesId = String(id);

//   useEffect(() => {
//     if (!authApi || !user) return;

//     const fetchPlantationsForEspece = async () => {
//       setLoading(true);
//       try {
//         let res;
//         try {
//           res = await authApi.get("/plantations/", { params: { espece: speciesId } });
//           const data = Array.isArray(res.data) ? res.data : res.data.results || res.data;
//           const filtered = (data || []).filter((p) => String(p.espece?.id ?? p.espece) === speciesId);
//           setPlantations(filtered);
//         } catch (err) {
//           const all = await getPlantations(authApi);
//           const dataAll = Array.isArray(all.data) ? all.data : all.data?.results || all.data || [];
//           const filtered = dataAll.filter((p) => String(p.espece?.id ?? p.espece) === speciesId);
//           setPlantations(filtered);
//         }
//       } catch (err) {
//         console.error("Erreur fetch plantations for espece:", err);
//         setPlantations([]);
//       } finally {
//         setLoading(false);
//       }
//     };

//     fetchPlantationsForEspece();
//   }, [authApi, user, speciesId]);

//   // regrouper plantations par traitement
//   const groupesTraitements = React.useMemo(() => {
//     const map = new Map();
//     for (const p of plantations) {
//       if (String(p.espece?.id ?? p.espece) !== speciesId) continue;
//       const tId = p.traitement?.id ?? "none";
//       const tName = p.traitement?.nom ?? "Sans traitement";
//       if (!map.has(tId)) map.set(tId, { traitementId: tId, traitementName: tName, items: [] });
//       map.get(tId).items.push(p);
//     }
//     const arr = Array.from(map.values());
//     arr.sort((a, b) => {
//       if (a.traitementName === "Sans traitement" && b.traitementName !== "Sans traitement") return 1;
//       if (b.traitementName === "Sans traitement" && a.traitementName !== "Sans traitement") return -1;
//       return String(a.traitementName || "").localeCompare(String(b.traitementName || ""));
//     });
//     return arr;
//   }, [plantations, speciesId]);

//   // helpers date / calculs
//   const parseDate = (s) => {
//     if (!s && s !== 0) return null;
//     const d = new Date(s);
//     if (isNaN(d)) return null;
//     d.setHours(0, 0, 0, 0);
//     return d;
//   };

//   const diffDays = (startStr, endStr) => {
//     const a = parseDate(startStr);
//     const b = parseDate(endStr);
//     if (!a || !b) return null;
//     const ms = b - a;
//     const days = Math.round(ms / (1000 * 60 * 60 * 24));
//     return Number.isFinite(days) ? days : null;
//   };

//   const formatGermination = (planted, pushed) => {
//     const p = Number(planted);
//     const g = Number(pushed);
//     if (!p || isNaN(p) || isNaN(g)) return null;
//     const percent = Math.round((g / p) * 1000) / 10; // 1 decimal
//     return `${g}/${p} (${percent}%)`;
//   };

//   const renderDefauts = (p) => {
//     const arr = Array.isArray(p.defauts) ? p.defauts : (p.plantation_defaut_set || []);
//     if (!arr || arr.length === 0) return null;
//     return arr.map((d) => {
//       const name = d.defaut?.nom ?? d.defaut ?? "N/C";
//       const date = d.date_obs ? ` (${d.date_obs})` : "";
//       return `${name}${date}`;
//     }).join(" ; ");
//   };

//   const renderCauses = (p) => {
//     const arr = Array.isArray(p.causes_mort) ? p.causes_mort : (p.plantation_causemort_set || []);
//     if (!arr || arr.length === 0) return null;
//     return arr.map((c) => {
//       const name = c.cause?.nom ?? c.cause ?? "N/C";
//       const date = c.date_obs ? ` (${c.date_obs})` : "";
//       return `${name}${date}`;
//     }).join(" ; ");
//   };

//   const renderSuivis = (p) => {
//     // p.suivis attendu depuis le serializer (ou p.suiviplantation_set)
//     const arr = Array.isArray(p.suivis) ? p.suivis : (p.suiviplantation_set || []);
//     if (!arr || arr.length === 0) return null;
//     return arr.map((s) => {
//       const date = s.date_mesure || "N/C";
//       // tailles : could be array of objects or simple
//       let taillesStr = "";
//       if (Array.isArray(s.tailles)) {
//         taillesStr = s.tailles.map((t) => (t?.taille ?? t)).join(", ");
//       } else if (Array.isArray(s.suiviplantation_taille_set)) {
//         taillesStr = s.suiviplantation_taille_set.map((t) => (t?.taille ?? t)).join(", ");
//       } else if (s.tailles) {
//         taillesStr = String(s.tailles);
//       }
//       if (taillesStr) return `${date} : ${taillesStr}`;
//       return `${date}`;
//     }).join("  ;  ");
//   };

//   // Les métriques en lignes (nom affiché)
//   const metrics = [
//     { key: "plantation_info", label: "Date de plantation" },
//     { key: "first_levée", label: "Temps première levée (jours)" },
//     { key: "levée_majoritaire", label: "Temps levée majoritaire (jours)" },
//     { key: "derniere_levée", label: "Temps dernière levée (jours)" },
//     { key: "emergence", label: "Temps d'émergence (jours)" },
//     { key: "germination", label: "Taux de germination (nb / %)" },
//     { key: "defauts", label: "Défauts observés" },
//     { key: "causes", label: "Causes de mortalité" },
//     { key: "suivis", label: "Suivis (date : tailles)" },
//     { key: "actions", label: "Actions" },
//   ];

//   // Rendu d'une cellule (JSX) — valeur à gauche, date/info secondaire à droite
//   const renderMetricCell = (metricKey, plantationsForTreatment) => {
//     if (!plantationsForTreatment || plantationsForTreatment.length === 0) {
//       return <span className="text-gray-500">N/C</span>;
//     }

//     // actions => boutons centré
//     if (metricKey === "actions") {
//       return (
//         <div className="flex flex-col items-center gap-2">
//           {plantationsForTreatment.map((p) => (
//             <button
//               key={p.id}
//               onClick={() => navigate(`/plantation/${p.id}`)}
//               className="px-3 py-1 bg-[#4a2e1a] text-white rounded text-xs inline-flex items-center gap-2 justify-center"
//             >
//               <FontAwesomeIcon icon={faEye} /> Voir
//             </button>
//           ))}
//         </div>
//       );
//     }

//     // autres métriques => lister plantation par plantation
//     return (
//       <div className="flex flex-col gap-2">
//         {plantationsForTreatment.map((p) => {
//           // compute left / right based on metric
//           let left = "N/C";
//           let right = "";

//           switch (metricKey) {
//             case "plantation_info":
//               left = p.date_de_plantation || "N/C";
//               right = `Plantation #${p.id}`;
//               break;

//             case "first_levée": {
//               const v = diffDays(p.date_de_plantation, p.date_premiere_levee);
//               left = v !== null ? `${v} j` : "N/C";
//               right = p.date_premiere_levee || "N/C";
//               break;
//             }

//             case "levée_majoritaire": {
//               const v = diffDays(p.date_de_plantation, p.date_levee_majoritaire);
//               left = v !== null ? `${v} j` : "N/C";
//               right = p.date_levee_majoritaire || "N/C";
//               break;
//             }

//             case "derniere_levée": {
//               const v = diffDays(p.date_de_plantation, p.date_derniere_levee);
//               left = v !== null ? `${v} j` : "N/C";
//               right = p.date_derniere_levee || "N/C";
//               break;
//             }

//             case "emergence": {
//               const firstDays = diffDays(p.date_de_plantation, p.date_premiere_levee);
//               const lastDays = diffDays(p.date_de_plantation, p.date_derniere_levee);
//               const emerg = (firstDays !== null && lastDays !== null) ? (lastDays - firstDays) : null;
//               left = emerg !== null ? `${emerg} j` : "N/C";
//               right = `première: ${p.date_premiere_levee || "N/C"} / dernière: ${p.date_derniere_levee || "N/C"}`;
//               break;
//             }

//             case "germination": {
//               const v = formatGermination(p.nb_graine_plantee, p.nb_plante_posse);
//               left = v !== null ? v : "N/C";
//               right = `plantées: ${p.nb_graine_plantee ?? "N/C"} / poussées: ${p.nb_plante_posse ?? "N/C"}`;
//               break;
//             }

//             case "defauts": {
//               const v = renderDefauts(p);
//               left = v ?? "N/C";
//               right = ""; // info déjà incluse
//               break;
//             }

//             case "causes": {
//               const v = renderCauses(p);
//               left = v ?? "N/C";
//               right = "";
//               break;
//             }

//             case "suivis": {
//               const v = renderSuivis(p);
//               left = v ?? "N/C";
//               right = ""; // date(s) incluses dans la chaîne
//               break;
//             }

//             default:
//               left = "N/C";
//               right = "";
//           }

//           // rendu par plantation : left (valeur) à gauche, right (date / détails) à droite
//           return (
//             <div key={p.id} className="flex justify-between items-center gap-4 py-1 border-b last:border-b-0">
//               <div className="text-sm text-gray-800 break-words">{left}</div>
//               <div className="text-xs text-gray-500 text-right ml-4">{right}</div>
//             </div>
//           );
//         })}
//       </div>
//     );
//   };

//   return (
//     <Layout>
//       <div className="mb-4">
//         <div className="flex items-center justify-between">
//           <div>
//             <h2 className="text-2xl font-semibold text-[#4a2e1a] flex items-center gap-2">
//               <FontAwesomeIcon icon={faTable} /> Comparaison — espèce {espece?.nom || `#${speciesId}`}
//             </h2>
//             <p className="text-sm text-gray-500 mt-1">
//               {plantations.length} plantation(s) — {groupesTraitements.length} traitement(s)
//             </p>
//           </div>

//           <div>
//             <button
//               onClick={() => navigate(-1)}
//               className="px-4 py-2 rounded border-2 text-[#4a2e1a] border-[#4a2e1a] hover:bg-[#4a2e1a] hover:text-white transition-colors"
//             >
//               Retour
//             </button>
//           </div>
//         </div>
//       </div>

//       {loading ? (
//         <p>Chargement...</p>
//       ) : groupesTraitements.length === 0 ? (
//         <p className="text-gray-500">Aucun traitement trouvé pour cette espèce.</p>
//       ) : (
//         <div className="overflow-x-auto">
//           <table className="min-w-full border-collapse">
//             <thead>
//               <tr>
//                 <th className="sticky left-0 z-10 bg-white border px-4 py-2 text-left text-sm">Métriques</th>
//                 {groupesTraitements.map((g) => (
//                   <th key={g.traitementId} className="border px-4 py-2 text-left bg-[#4a2e1a] text-white text-sm">
//                     <div className="font-semibold">{g.traitementName}</div>
//                     <div className="text-xs text-gray-100">{g.items.length} plantation(s)</div>
//                   </th>
//                 ))}
//               </tr>
//             </thead>

//             <tbody>
//               {metrics.map((m) => (
//                 <tr key={m.key} className="align-top">
//                   <td className="border px-4 py-3 bg-gray-50 font-medium text-sm">{m.label}</td>

//                   {groupesTraitements.map((g) => (
//                     <td key={g.traitementId + "_" + m.key} className="border px-4 py-3 text-sm align-top">
//                       {renderMetricCell(m.key, g.items)}
//                     </td>
//                   ))}
//                 </tr>
//               ))}
//             </tbody>
//           </table>
//         </div>
//       )}
//     </Layout>
//   );
// }

// src/pages/plantations/EspeceListTraitement.jsx
import React, { useContext, useEffect, useState, useMemo } from "react";
import { useParams, useLocation, useNavigate } from "react-router-dom";
import Layout from "../../layouts/Layout.jsx";
import { AuthContext } from "../../contexts/AuthContext.jsx";
import { getPlantations } from "../../api/plantations.jsx";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faEye, faTable } from "@fortawesome/free-solid-svg-icons";

function diffDays(date1, date2) {
  if (!date1 || !date2) return null;
  const d1 = new Date(date1);
  const d2 = new Date(date2);
  if (isNaN(d1) || isNaN(d2)) return null;
  return Math.round((d2 - d1) / (1000 * 60 * 60 * 24));
}

function formatGermination(planted, pushed) {
  const p = Number(planted);
  const g = Number(pushed);
  if (!p || isNaN(p) || isNaN(g)) return null;
  const percent = Math.round((g / p) * 1000) / 10;
  return `${g}/${p} (${percent}%)`;
}

/* UTIL: support multi-shapes returned by API for defauts/causes */
function renderDefauts(p) {
  const arr = p.defauts ?? p.plantation_defaut_set ?? [];
  if (!Array.isArray(arr) || arr.length === 0) return "—";
  return arr
    .map((d) => {
      // d peut être { defaut: { nom }, date_obs } ou juste { nom, date_obs }
      const name = d.defaut?.nom ?? d.nom ?? d.defaut ?? "N/C";
      const date = d.date_obs ? ` (${d.date_obs})` : "";
      return `${name}${date}`;
    })
    .join(" ; ");
}

function renderCauses(p) {
  const arr = p.causes_mort ?? p.plantation_causemort_set ?? [];
  if (!Array.isArray(arr) || arr.length === 0) return "—";
  return arr
    .map((c) => {
      const name = c.cause?.nom ?? c.nom ?? c.cause ?? "N/C";
      const date = c.date_obs ? ` (${c.date_obs})` : "";
      return `${name}${date}`;
    })
    .join(" ; ");
}

/* RENDRE LES SUIVIS (date + tailles) */
function renderSuivis(p) {
  const arr = p.suivis ?? p.suiviplantation_set ?? [];
  if (!Array.isArray(arr) || arr.length === 0) return "—";
  return arr
    .map((s) => {
      // s peut contenir "tailles" (liste d'obj {taille}) ou "suiviplantation_taille_set"
      const taillesArr = s.tailles ?? s.suiviplantation_taille_set ?? [];
      const taillesStr =
        Array.isArray(taillesArr) && taillesArr.length > 0
          ? taillesArr.map((t) => t.taille ?? t).join(", ")
          : "N/C";
      const date = s.date_mesure ?? s.date ?? "N/C";
      return { date, taillesStr };
    });
}

export default function EspeceListTraitement() {
  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const { user, authApi } = useContext(AuthContext);

  const [plantations, setPlantations] = useState([]);
  const [loading, setLoading] = useState(false);
  const espece = location.state?.espece || null;
  const speciesId = String(id);

  useEffect(() => {
    if (!authApi || !user) return;

    const fetchPlantations = async () => {
      setLoading(true);
      try {
        const res = await authApi.get("/plantations/", { params: { espece: speciesId } });
        const data = Array.isArray(res.data) ? res.data : res.data.results || res.data;
        setPlantations((data || []).filter((p) => String(p.espece?.id ?? p.espece) === speciesId));
      } catch (err) {
        console.error("fetchPlantations error:", err);
        setPlantations([]);
      } finally {
        setLoading(false);
      }
    };

    fetchPlantations();
  }, [authApi, user, speciesId]);

  const groupesTraitements = useMemo(() => {
    const map = new Map();
    for (const p of plantations) {
      const tId = p.traitement?.id ?? "none";
      const tName = p.traitement?.nom ?? "Sans traitement";
      if (!map.has(tId)) map.set(tId, { id: tId, nom: tName, plantations: [] });
      map.get(tId).plantations.push(p);
    }
    return Array.from(map.values());
  }, [plantations]);

  const metrics = [
    { key: "plantation_info", label: "Date de plantation" },
    { key: "first_levee", label: "Temps de 1ère levée" },
    { key: "levee_majoritaire", label: "Temps de levée majoritaire" },
    { key: "derniere_levee", label: "Temps de dernière levée" },
    { key: "emergence", label: "Temps d’émergence" },
    { key: "germination", label: "Taux de germination" },
    { key: "suivis", label: "Suivis (date → tailles)" },
    { key: "defauts", label: "Défauts observés" },
    { key: "causes", label: "Causes de mortalité" },
    { key: "actions", label: "Actions" },
  ];

  const cellContentForMetric = (metricKey, p) => {
    const bigDateBlock = (days, date, colorClasses = { bg: "bg-gray-50", text: "text-[#4a2e1a]" }) => (
      <div className={`flex items-center justify-between p-2 rounded ${colorClasses.bg} border`}>
        <div className="text-lg font-bold">{days !== null ? `${days} j` : "—"}</div>
        <div className="text-xs text-gray-500 ml-4">{date || "N/C"}</div>
      </div>
    );

    switch (metricKey) {
      case "plantation_info":
        return (
          <div className="text-center text-sm">
            <span className="block font-semibold text-[#4a2e1a]">{p.date_de_plantation || "—"}</span>
          </div>
        );

      case "first_levee": {
        const diff = diffDays(p.date_de_plantation, p.date_premiere_levee);
        return bigDateBlock(diff, p.date_premiere_levee, { bg: "bg-green-50", text: "text-green-700" });
      }

      case "levee_majoritaire": {
        const diff = diffDays(p.date_de_plantation, p.date_levee_majoritaire);
        return bigDateBlock(diff, p.date_levee_majoritaire, { bg: "bg-blue-50", text: "text-blue-700" });
      }

      case "derniere_levee": {
        const diff = diffDays(p.date_de_plantation, p.date_derniere_levee);
        return bigDateBlock(diff, p.date_derniere_levee, { bg: "bg-purple-50", text: "text-purple-700" });
      }

      case "emergence": {
        const first = diffDays(p.date_de_plantation, p.date_premiere_levee);
        const last = diffDays(p.date_de_plantation, p.date_derniere_levee);
        const emerg = first !== null && last !== null ? last - first : null;
        return (
          <div className="p-2 rounded bg-orange-50 border">
            <div className="flex items-center justify-between">
              <div className="text-lg font-bold">{emerg !== null ? `${emerg} j` : "—"}</div>
              <div className="text-xs text-gray-500 ml-4">
                {p.date_premiere_levee || "N/C"} → {p.date_derniere_levee || "N/C"}
              </div>
            </div>
          </div>
        );
      }

      case "germination": {
        const str = formatGermination(p.nb_graine_plantee, p.nb_plante_posse);
        return (
          <div className="p-2 rounded bg-yellow-50 border">
            <div className="flex items-center justify-between">
              <div className="text-lg font-bold">{str ?? "—"}</div>
              <div className="text-xs text-gray-500 ml-4">{`${p.nb_plante_posse ?? "?"}/${p.nb_graine_plantee ?? "?"}`}</div>
            </div>
          </div>
        );
      }

      case "suivis": {
        const arr = renderSuivis(p);
        if (!Array.isArray(arr) || arr.length === 0) return <div className="text-gray-500">—</div>;
        return (
          <div className="flex flex-col items-stretch gap-2">
            {arr.map((s, idx) => (
              <div key={idx} className="p-2 rounded bg-slate-50 border flex justify-between items-center">
                <div className="text-sm font-medium text-[#4a2e1a]">{s.date}</div>
                <div className="text-sm text-gray-600">Taille: {s.taillesStr}</div>
              </div>
            ))}
          </div>
        );
      }

      case "defauts":
        return (
          <div className="p-2 rounded bg-red-50 border text-sm text-red-700">
            {renderDefauts(p)}
          </div>
        );

      case "causes":
        return (
          <div className="p-2 rounded bg-rose-50 border text-sm text-rose-700">
            {renderCauses(p)}
          </div>
        );

      case "actions":
        return (
          <div className="flex items-center justify-center">
            <button
              onClick={() => navigate(`/plantation/${p.id}`)}
              className="inline-flex items-center gap-2 px-3 py-2 bg-[#4a2e1a] hover:bg-[#3f2616] text-white rounded"
            >
              <FontAwesomeIcon icon={faEye} /> Voir
            </button>
          </div>
        );

      default:
        return "—";
    }
  };

  return (
    <Layout>
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-semibold text-[#4a2e1a] flex items-center gap-2">
            <FontAwesomeIcon icon={faTable} /> Comparaison des traitements — {espece?.nom ?? `#${speciesId}`}
          </h2>
          <p className="text-sm text-gray-500 mt-1">
            {plantations.length} plantations analysées ({groupesTraitements.length} traitements)
          </p>
        </div>

        <button
          onClick={() => navigate(-1)}
          className="px-4 py-2 rounded border-2 text-[#4a2e1a] border-[#4a2e1a] hover:bg-[#4a2e1a] hover:text-white transition-colors"
        >
          Retour
        </button>
      </div>

      {loading ? (
        <p>Chargement...</p>
      ) : groupesTraitements.length === 0 ? (
        <p className="text-gray-500">Aucun traitement trouvé pour cette espèce.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="min-w-full border border-gray-200 rounded-lg bg-white">
            <thead className="bg-[#4a2e1a] text-white">
              <tr>
                <th className="px-4 py-2 text-left">Indicateur</th>
                {groupesTraitements.map((g) => (
                  <th key={g.id} className="px-4 py-2 text-center">
                    <div className="font-semibold">{g.nom}</div>
                    <div className="text-xs text-gray-100">{g.plantations.length} plantation(s)</div>
                  </th>
                ))}
              </tr>
            </thead>

            <tbody>
              {metrics.map((metric) => (
                <tr key={metric.key} className="border-t">
                  <td className="px-4 py-2 font-semibold text-[#4a2e1a] bg-gray-50 w-48">{metric.label}</td>

                  {groupesTraitements.map((g) => (
                    <td key={g.id} className="px-4 py-2 align-top">
                      <div className="flex flex-col gap-2">
                        {g.plantations.map((p) => (
                          <div key={p.id} className="mb-1">
                            {cellContentForMetric(metric.key, p)}
                          </div>
                        ))}
                      </div>
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Layout>
  );
}
