// src/pages/Login.jsx
import { useState, useContext } from "react";
import { AuthContext } from "../../contexts/AuthContext.jsx";
import { useNavigate, Link } from "react-router-dom";
import { jwtDecode } from "jwt-decode";
import ecoLogo from "../../assets/logo/vahatra.jpg";
import bondy from "../../assets/logo/bondy.jpg";

const Login = () => {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const { login } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();

    const success = await login(username, password);
    if (success) {
      try {
        // token already in localStorage by AuthContext; decode only if needed for debug
        const token = localStorage.getItem("token");
        if (token) {
          const decoded = jwtDecode(token);
          console.log("JWT decoded (debug):", decoded);
        }
        navigate("/dashboard"); // redirect on success
      } catch (err) {
        console.error("Erreur décodage token :", err);
        navigate("/dashboard");
      }
    } else {
      alert("Nom d’utilisateur ou mot de passe incorrect");
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-100 text-sm">
      <div className="flex flex-col items-center justify-center w-full h-full">
        <div
          className="max-w-[460px] h-[550px] bg-cover bg-center bg-no-repeat text-center rounded shadow-md"
          style={{
            backgroundImage: `linear-gradient(rgba(255,252,252,0.9), rgba(255,255,255,0.9)), url(${bondy})`,
          }}
        >
          <div className="text-center pt-2 mb-1">
            <img
              src={ecoLogo}
              alt="Logo Vahatra"
              className="w-24 h-24 mx-auto"
            />
          </div>

          <h1 className="text-[#563709] text-xl font-bold mb-2">CONNEXION</h1>

          <form onSubmit={handleSubmit} className="px-4">
            <label
              htmlFor="user"
              className="block text-left text-[#563709] font-bold mt-2 ml-4"
            >
              Utilisateur
            </label>
            <input
              type="text"
              id="user"
              name="username"
              placeholder="Entrer votre utilisateur"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
              className="w-[90%] px-4 py-3 mt-1 mb-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#563709]"
            />

            <label
              htmlFor="password"
              className="block text-left text-[#563709] font-bold mt-2 ml-4"
            >
              Mot de passe
            </label>
            <input
              type="password"
              id="password"
              name="password"
              placeholder="Entrer votre mot de passe"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="w-[90%] px-4 py-3 mt-1 mb-4 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#563709]"
            />

            <input
              type="submit"
              value="Se connecter"
              className="w-1/2 bg-[#563709] text-white py-3 rounded-md hover:bg-[#412a07] cursor-pointer transition duration-200"
            />
          </form>
          <p className="mt-3 text-gray-600 text-sm">
            Vous n'avez pas de compte ?{" "}
            <span
              onClick={() => navigate("/register")}
              className="text-[#563709] font-semibold cursor-pointer hover:underline"
            >
              S'inscrire
            </span>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;
