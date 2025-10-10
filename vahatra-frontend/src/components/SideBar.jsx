// import React from "react";
// import logo from "../assets/logo/vahatra.jpg";
// import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
// import {
//   faHouse,
//   faChartBar,
//   faFlask,
//   faFolder,
//   faChartLine,
//   faUsers,
//   faGear,
//   faRightFromBracket,
// } from "@fortawesome/free-solid-svg-icons";
// import { Link, useNavigate, useLocation } from "react-router-dom";
// import { useContext } from "react";
// import { AuthContext } from "../contexts/AuthContext.jsx";;

// function Sidebar = () => {

//   const navigate = useNavigate();
//   const location = useLocation();
//   const { user } = useContext(AuthContext);

//   const handleLogout = () => {
//     // Ex : suppression du token localStorage
//     localStorage.removeItem("userToken");
//     navigate("/login");
//   };

//   const ServerIP = () => {
//     const [ip, setIp] = useState("");

//     useEffect(() => {
//       axios.get("http://localhost:8000/api/server-ip/")
//         .then(res => setIp(res.data.ip))
//         .catch(err => console.error(err));
//     }, []);

//     const isActive = (path) => location.pathname === path;

//     return (
//       <aside className="fixed top-0 left-0 h-full w-64 bg-white flex flex-col justify-between p-4 shadow-lg z-50">
//         {/* --- Logo + Menu --- */}
//         <div>
//           <div className="flex justify-between items-center mb-6">
//             <img src={logo} alt="ecovahatra-logo" className="w-12" />
//           </div>

//           <ul className="space-y-1">
//             <li>
//               <Link
//                 to="/"
//                 className={`flex items-center gap-2 px-4 py-2 rounded-md ${isActive("/") ? "bg-[#4a2e1a] text-white" : "hover:bg-[#4a2e1a] hover:text-white"
//                   }`}
//               >
//                 <FontAwesomeIcon icon={faHouse} /> Dashboard
//               </Link>
//             </li>
//             <li>
//               <Link
//                 to="/plantations"
//                 className={`flex items-center gap-2 px-4 py-2 rounded-md ${isActive("/plantations") ? "bg-[#4a2e1a] text-white" : "hover:bg-[#4a2e1a] hover:text-white"
//                   }`}
//               >
//                 <FontAwesomeIcon icon={faChartBar} /> Plantations
//               </Link>
//             </li>
//             <li>
//               <Link
//                 to="/traitements/especes"
//                 className={`flex items-center gap-2 px-4 py-2 rounded-md ${isActive("/traitements/especes") ? "bg-[#4a2e1a] text-white" : "hover:bg-[#4a2e1a] hover:text-white"
//                   }`}
//               >
//                 <FontAwesomeIcon icon={faFlask} /> Traitements
//               </Link>
//             </li>
//             {user?.is_superuser && (
//               <li>
//                 <Link
//                   to="/users"
//                   className="flex items-center gap-2 px-4 py-2 rounded-md hover:bg-[#4a2e1a] hover:text-white"
//                 >
//                   <FontAwesomeIcon icon={faUsers} /> Utilisateurs
//                 </Link>
//               </li>
//             )}
//           </ul>
//         </div>

//         {/* --- Bas du sidebar --- */}
//         <div className="mt-6 space-y-1">
//           <li className="flex items-center gap-2 px-4 py-2 rounded-md hover:bg-[#4a2e1a] hover:text-white cursor-pointer">
//             <FontAwesomeIcon icon={faGear} /> {ip || "chargement..."}
//           </li>
//           <li
//             onClick={handleLogout}
//             className="flex items-center gap-2 px-4 py-2 rounded-md hover:bg-red-600 hover:text-white cursor-pointer"
//           >
//             <FontAwesomeIcon icon={faRightFromBracket} /> Se déconnecter
//           </li>
//         </div>
//       </aside>
//     );
//   };

//   export default Sidebar;


import React, { useContext, useState, useEffect } from "react";
import logo from "../assets/logo/vahatra.jpg";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faHouse,
  faChartBar,
  faFlask,
  faUsers,
  faGear,
  faRightFromBracket,
  faServer, // icône pour IP
} from "@fortawesome/free-solid-svg-icons";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { AuthContext } from "../contexts/AuthContext.jsx";
import axios from "axios";

const Sidebar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useContext(AuthContext);

  const handleLogout = () => {
    localStorage.removeItem("userToken");
    navigate("/login");
  };

  const [ip, setIp] = useState("");

  useEffect(() => {
    axios.get("http://localhost:8000/api/server-ip/")
      .then(res => setIp(res.data.ip))
      .catch(err => console.error(err));
  }, []);

  const isActive = (path) => location.pathname === path;

  return (
    <aside className="fixed top-0 left-0 h-full w-64 bg-white flex flex-col justify-between p-4 shadow-lg z-50">
      {/* --- Logo + Menu --- */}
      <div>
        <div className="flex justify-between items-center mb-6">
          <img src={logo} alt="ecovahatra-logo" className="w-12" />
        </div>

        <ul className="space-y-1">
          <li>
            <Link
              to="/"
              className={`flex items-center gap-2 px-4 py-2 rounded-md ${isActive("/") ? "bg-[#4a2e1a] text-white" : "hover:bg-[#4a2e1a] hover:text-white"}`}
            >
              <FontAwesomeIcon icon={faHouse} /> Dashboard
            </Link>
          </li>
          <li>
            <Link
              to="/plantations"
              className={`flex items-center gap-2 px-4 py-2 rounded-md ${isActive("/plantations") ? "bg-[#4a2e1a] text-white" : "hover:bg-[#4a2e1a] hover:text-white"}`}
            >
              <FontAwesomeIcon icon={faChartBar} /> Plantations
            </Link>
          </li>
          <li>
            <Link
              to="/traitements/especes"
              className={`flex items-center gap-2 px-4 py-2 rounded-md ${isActive("/traitements/especes") ? "bg-[#4a2e1a] text-white" : "hover:bg-[#4a2e1a] hover:text-white"}`}
            >
              <FontAwesomeIcon icon={faFlask} /> Traitements
            </Link>
          </li>
          {user?.is_superuser && (
            <li>
              <Link
                to="/users"
                className="flex items-center gap-2 px-4 py-2 rounded-md hover:bg-[#4a2e1a] hover:text-white"
              >
                <FontAwesomeIcon icon={faUsers} /> Utilisateurs
              </Link>
            </li>
          )}
        </ul>
      </div>

      {/* --- Bas du sidebar --- */}
      <div className="mt-6 space-y-1">
        <li className="flex items-center gap-2 px-4 py-2 rounded-md hover:bg-[#4a2e1a] hover:text-white cursor-pointer">
          <FontAwesomeIcon icon={faServer} /> {ip || "chargement..."}
        </li>
        <li
          onClick={handleLogout}
          className="flex items-center gap-2 px-4 py-2 rounded-md hover:bg-red-600 hover:text-white cursor-pointer"
        >
          <FontAwesomeIcon icon={faRightFromBracket} /> Se déconnecter
        </li>
      </div>
    </aside>
  );
};

export default Sidebar;
