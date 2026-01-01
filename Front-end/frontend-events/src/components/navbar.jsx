import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import AuthService from '../services/authService'; 

// Le composant reçoit les props isOrganizer, isLoggedIn, et handleLogout de App.jsx
const Navbar = ({ isLoggedIn, handleLogout, isOrganizer }) => { 
    
    // NOTE: isOrganizer est maintenant passé en prop depuis App.jsx

    return (
        <nav className="navbar">
            <ul className="nav-list">
                <li className="nav-item"><Link to="/" className="nav-link">Accueil (Catalogue)</Link></li>
                
                {/* --- RENDU CONDITIONNEL POUR L'AUTHENTIFICATION --- */}
                {isLoggedIn ? (
                    <>
                        {/* 1. LIEN MES TICKETS (Visible pour tous les utilisateurs connectés, surtout les PARTICIPANTs) */}
                        <li className="nav-item">
                            <Link to="/my-tickets" className="nav-link">
                                Mes Tickets
                            </Link>
                        </li>

                        {/* 2. LIEN DASHBOARD ORGANISATEUR (Visible uniquement si isOrganizer est vrai) */}
                        {isOrganizer && (
                            <li className="nav-item">
                                <Link to="/organizer/dashboard" className="nav-link" style={{ fontWeight: 'bold', color: 'orange' }}>
                                    Dashboard Organisateur
                                </Link>
                            </li>
                        )}
                        
                        {/* 3. Bouton de déconnexion */}
                        <li className="nav-item">
                            <button onClick={handleLogout} className="nav-link-button">Déconnexion</button>
                        </li>
                    </>
                ) : (
                    /* --- RENDU NON CONNECTÉ --- */
                    <>
                        <li className="nav-item"><Link to="/login" className="nav-link">Connexion</Link></li>
                        <li className="nav-item"><Link to="/register" className="nav-link">Inscription</Link></li>
                    </>
                )}
            </ul>
        </nav>
    );
};

export default Navbar;