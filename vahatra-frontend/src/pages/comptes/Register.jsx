// src/pages/Register.jsx
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import ecoLogo from "../../assets/logo/vahatra.jpg";
import bondy from "../../assets/logo/bondy.jpg";

const Register = () => {
  const [formData, setFormData] = useState({
    username: "",
    email: "",
    password: "",
    password2: "",
    first_name: "",
    last_name: "",
  });
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData((s) => ({ ...s, [e.target.name]: e.target.value }));
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (formData.password !== formData.password2) {
      setError("Les mots de passe ne correspondent pas");
      return;
    }
    try {
      await axios.post("http://localhost:8000/api/register/", formData);
      navigate("/login");
    } catch (err) {
      // Essaie d'extraire un message utile selon la réponse du backend
      const msg =
        err?.response?.data?.detail ||
        err?.response?.data?.error ||
        (err?.response?.data && JSON.stringify(err.response.data)) ||
        "Erreur lors de l'inscription";
      setError(msg);
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-100 text-sm">
      <div className="flex flex-col items-center justify-center w-full h-full">
        {/* même bloc visuel que Login */}
        <div
          className="max-w-[460px] h-[550px] bg-cover bg-center bg-no-repeat text-center rounded shadow-md"
          style={{
            backgroundImage: `linear-gradient(rgba(255,252,252,0.9), rgba(255,255,255,0.9)), url(${bondy})`,
          }}
        >
          <div className="text-center pt-2 mb-1">
            <img src={ecoLogo} alt="Logo Vahatra" className="w-24 h-24 mx-auto" />
          </div>

          <h1 className="text-[#563709] text-xl font-bold mb-2">CRÉER UN COMPTE</h1>

          {error && (
            <div className="mx-6 mb-2 rounded bg-red-100 px-3 py-2 text-left text-sm text-red-700">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="px-4">
            <div className="grid grid-cols-2 gap-3">
              <input
                type="text"
                name="last_name"
                placeholder="Nom"
                value={formData.last_name}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#563709]"
                required
              />
              <input
                type="text"
                name="first_name"
                placeholder="Prénom"
                value={formData.first_name}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#563709]"
                required
              />
            </div>

            <input
              type="text"
              name="username"
              placeholder="Nom d'utilisateur"
              value={formData.username}
              onChange={handleChange}
              required
              className="w-[90%] px-4 py-3 mt-3 mb-1 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#563709]"
            />

            <input
              type="email"
              name="email"
              placeholder="Adresse e-mail"
              value={formData.email}
              onChange={handleChange}
              required
              className="w-[90%] px-4 py-3 mt-1 mb-1 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#563709]"
            />

            <input
              type="password"
              name="password"
              placeholder="Mot de passe"
              value={formData.password}
              onChange={handleChange}
              required
              className="w-[90%] px-4 py-3 mt-1 mb-1 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#563709]"
            />

            <input
              type="password"
              name="password2"
              placeholder="Confirmer le mot de passe"
              value={formData.password2}
              onChange={handleChange}
              required
              className="w-[90%] px-4 py-3 mt-1 mb-4 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#563709]"
            />

            <input
              type="submit"
              value="S'INSCRIRE"
              className="w-1/2 bg-[#563709] text-white py-3 rounded-md hover:bg-[#412a07] cursor-pointer transition duration-200"
            />

            <p className="mt-3 text-gray-600 text-sm">
              Déjà un compte ?{" "}
              <span
                onClick={() => navigate("/login")}
                className="text-[#563709] font-semibold cursor-pointer hover:underline"
              >
                Se connecter
              </span>
            </p>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Register;
