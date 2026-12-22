import { useState } from 'react';
import { BrowserRouter, HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import Authentification from './pages/Authentification';
import Layout from './composants/Layout';
import Dashboard from './pages/Dashboard';
import Clients from './pages/Clients';
import Devis from './pages/Devis';
import Factures from './pages/Factures';
import './App.css';

// La démo est un site statique dans un sous-dossier : la page est notée après un # pour survivre à un rechargement
const Routeur = import.meta.env.VITE_DEMO ? HashRouter : BrowserRouter;

function App() {
  const [estConnecte, setEstConnecte] = useState(!!localStorage.getItem('crm_token'));

  const gererDeconnexion = () => {
    localStorage.removeItem('crm_token');
    localStorage.removeItem('crm_user');
    setEstConnecte(false);
  };

  // Si pas connecté, affiche le module d'auth
  if (!estConnecte) {
    return <Authentification onLoginSuccess={() => setEstConnecte(true)} />;
  }

  // Application une fois connectée avec Système de Routage
  return (
    <Routeur>
      <Routes>
        <Route path="/" element={<Layout onLogout={gererDeconnexion} />}>
          <Route index element={<Dashboard />} />
          <Route path="clients" element={<Clients />} />
          <Route path="devis" element={<Devis />} />
          <Route path="factures" element={<Factures />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </Routeur>
  );
}

export default App;
