import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, Navigate } from 'react-router-dom';
import LoginPage from './components/LoginPage';
import RegisterPage from './components/RegisterPage'; 
import EventList from './components/EventList';
import OrganizerDashboard from './components/OrganizerDashboard';
import ReservationForm from './components/ReservationForm';
import PaymentPage from './components/PaymentPage';
import MyTickets from './components/MyTickets';
import Footer from './components/footer';
// ...
// Importez ici les autres composants (ex: PaymentSimulator, UserReservations)

import AuthService from './services/authService';

// Composant de Navigation
// Reçoit l'état de connexion, le rôle et la fonction de déconnexion en props
// Composant de Navigation
const Navbar = ({ isLoggedIn, handleLogout, isOrganizer }) => { 
    return (
        <nav style={{
            position: 'fixed', 
            top: '0', 
            width: '100%', 
            zIndex: 1000,
            padding: '10px 20px', // Ajout de padding horizontal
            borderBottom: '1px solid #ccc', 
            // CLÉ : Utiliser Flexbox pour aligner les éléments sur une ligne
            display: 'flex', 
            justifyContent: 'space-between', // Permet d'espacer les groupes (Gauche vs Droite)
            alignItems: 'center', // Alignement vertical au centre
            backgroundColor: '#1e1e1e',
        }}>
            
            {/* GROUPE GAUCHE : Catalogue, Dashboard, Tickets */}
            <div style={{ display: 'flex', gap: '15px', alignItems: 'center' }}>
                <Link to="/" style={{ textDecoration: 'none', color: 'cornflowerblue' }}>
                    Évenements
                </Link>
                
                {/* 1. LIEN DU DASHBOARD */}
                {isLoggedIn && isOrganizer && (
                    <Link 
                        to="/organizer/dashboard" 
                        style={{ textDecoration: 'none', color: 'cornflowerblue' }}
                    >
                        Dashboard Organisateur
                    </Link>
                )}

                {/* --- LIEN MES TICKETS (Pour Participant ou tout connecté) --- */}
                {isLoggedIn && !isOrganizer && (
                    <Link to="/my-tickets" style={{ textDecoration: 'none', color: 'cornflowerblue' }}>
                        Mes Tickets
                    </Link>
                )}
            </div>

            {/* GROUPE DROIT : Connexion / Déconnexion */}
            <div style={{ display: 'flex', gap: '15px', alignItems: 'center' }}>
                {!isLoggedIn ? (
                    <>
                        <Link to="/login" style={{ textDecoration: 'none', color: 'cornflowerblue' }}>Connexion</Link>
                        <Link to="/register" style={{ textDecoration: 'none', color: 'cornflowerblue',paddingRight: 50 }}>Inscription</Link>
                    </>
                ) : (
                    <button onClick={handleLogout} style={{ 
                        textDecoration:'none', 
                        background: 'none', 
                        border: 'none', 
                        cursor: 'pointer', 
                        color: 'cornflowerblue', 
                        paddingRight: 50
                    }}>
                        Déconnexion
                    </button>
                )}
            </div>
        </nav>
    );
};

function App() {
    // 1. Initialise l'état de connexion
    const [isLoggedIn, setIsLoggedIn] = useState(!!AuthService.getToken());
    // 2. Initialise l'état du rôle Organisateur
    const [isOrganizer, setIsOrganizer] = useState(AuthService.isOrganizer());
    
    // Fonction appelée par LoginPage après un succès pour mettre à jour l'état global
    const handleSuccessfulLogin = (isOrg) => {
        setIsLoggedIn(true);
        setIsOrganizer(isOrg); 
    }
    
    // Fonction de déconnexion
    const handleLogout = () => {
        AuthService.logout();
        setIsLoggedIn(false);
        setIsOrganizer(false); // Réinitialiser l'état du rôle après déconnexion
    };

    return (
        <Router>
            <div className="App">
                {/* Passer tous les états et fonctions nécessaires à Navbar */}
                <Navbar 
                    isLoggedIn={isLoggedIn} 
                    handleLogout={handleLogout} 
                    isOrganizer={isOrganizer} // <-- Transmet l'état du rôle
                />
                
                <div style={{ 
                    // 1. Décalage vertical : Pousser le contenu sous la Navbar fixe (ex: 50px)
                    marginTop: '50px',
                    
                    // 3. Ajouter un padding interne pour que le contenu ne touche pas les bords
                    padding: '20px', 

                }}>
                    <Routes>
                        {/* 1. Page d'accueil / Catalogue : PUBLIQUE */}
                        <Route path="/" element={<EventList isLoggedIn={isLoggedIn} />} />

                        {/* 2. Page de Connexion : Utilise handleSuccessfulLogin pour la mise à jour des rôles */}
                        <Route 
                            path="/login" 
                            element={
                                isLoggedIn 
                                ? <Navigate to="/" /> 
                                : <LoginPage handleSuccessfulLogin={handleSuccessfulLogin} />
                            } 
                        />
                        
                        {/* 3. Page d'Inscription */}
                        <Route path="/register" element={<RegisterPage />} /> 

                        {/* 4. ROUTE SÉCURISÉE POUR L'ORGANISATEUR */}
                        {/* Bien que le Back-end vérifie le rôle, nous redirigeons si l'utilisateur n'est pas logué du tout */}
                        <Route 
                            path="/organizer/dashboard" 
                            element={isLoggedIn ? <OrganizerDashboard /> : <Navigate to="/login" />} 
                        />
                        <Route 
                            path="/events/:eventId/reserve" 
                            // Doit être accessible uniquement aux utilisateurs connectés (PARTICIPANTs)
                            element={isLoggedIn ? <ReservationForm /> : <Navigate to="/login" />} 
                        />

                        // 6. Route de la Page de Paiement (nécessite l'ID de la réservation)
                        <Route 
                            path="/payment/:reservationId" 
                            element={isLoggedIn ? <PaymentPage /> : <Navigate to="/login" />} 
                        />
                        <Route path="/my-tickets" element={<MyTickets isLoggedIn={isLoggedIn} />} />
                        
                    </Routes>
                </div>
                <Footer/>
            </div>
        </Router>
    );
}

export default App;