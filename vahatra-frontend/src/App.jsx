import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "./contexts/AuthContext.jsx";
import Login from "./pages/comptes/Login.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import PrivateRoute from "./router/PrivateRoute.jsx";
import PlantationDetail from "./pages/plantations/PlantationDetail.jsx";
import Register from "./pages/comptes/Register.jsx";
import UserManagement from "./pages/comptes/UserManagement.jsx";
import ListPlantation from "./pages/plantations/ListPlantation.jsx";
import ListEspece from "./pages/espece/ListEspece.jsx";
import EspeceListTraitement from "./pages/plantations/EspeceListTraitement.jsx";
import TraitementList from "./pages/traitement/TraitementList.jsx";

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          {/* Page login accessible sans authentification */}
          <Route path="/login" element={<Login />} />

          {/* Dashboard devient la route principale "/" */}
          <Route
            path="/"
            element={
              <PrivateRoute>
                <Dashboard />
              </PrivateRoute>
            }
          />

          {/* Redirection optionnelle de /dashboard vers / */}
          <Route path="/dashboard" element={<Navigate to="/" replace />} />
          <Route path="/register" element={<Register />} />

          <Route
            path="/plantation/:id"
            element={
              <PrivateRoute>
                <PlantationDetail />
              </PrivateRoute>
            }
          />
          <Route
            path="/users"
            element={
              <PrivateRoute>
                <UserManagement />
              </PrivateRoute>
            }
          />
          <Route
            path="/plantations"
            element={
              <PrivateRoute>
                <ListPlantation />
              </PrivateRoute>
            }
          />
          <Route
            path="/especes"
            element={
              <PrivateRoute>
                <ListEspece />
              </PrivateRoute>
            }
          />

          <Route path="/especes/:id"
            element={
              <PrivateRoute>
                <EspeceListTraitement />
              </PrivateRoute>
            }
          />
          <Route path="/plantations/especes"
            element={
              <PrivateRoute><ListEspece /></PrivateRoute>
            }
          />

          {/* Page listant les traitements d’une espèce spécifique */}
          <Route path="/especes/:id/traitements"
            element={
              <PrivateRoute>
                <EspeceListTraitement />
              </PrivateRoute>
            }
          />

          <Route path="traitements/especes"
            element={
              <PrivateRoute>
                <TraitementList />
              </PrivateRoute>
            }
          />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;
