import axios from 'axios';

const API_URL = 'http://localhost:8090/api/auth/'; 

const TOKEN_KEY = 'userToken';
const USER_KEY = 'user';

// --- FONCTIONS UTILITAIRES (Définies en premier) ---

const getToken = () => {
    return localStorage.getItem(TOKEN_KEY);
};

const getCurrentUser = () => {
    const user = localStorage.getItem(USER_KEY);
    return user ? JSON.parse(user) : null;
}

const isOrganizer = () => {
    const user = getCurrentUser(); 
    // Assurez-vous que le nom du rôle correspond
    return user && user.roles && user.roles.includes("ORGANISATEUR");
};

// --- FONCTIONS D'ACTION ---

// CORRECTION : AJOUT du paramètre 'email' et envoi de l'email dans le corps de la requête.
const register = (username, password, role, email) => { 
    return axios.post(API_URL + 'register', {
        username,
        email,      // NOUVEAU : ENVOI DE L'EMAIL AU BACK-END
        password,
        role: role.toUpperCase() 
    });
};

const login = async (username, password) => {
    const response = await axios.post(API_URL + 'login', { username, password });
    
    // Le Back-end envoie un objet contenant { token, username, roles }
    if (response.data.token) { 
        localStorage.setItem(USER_KEY, JSON.stringify(response.data)); 
        localStorage.setItem(TOKEN_KEY, response.data.token); 
    }
    return response.data;
};

const logout = () => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
};


// --- EXPORTATION (Toutes les fonctions sont maintenant définies) ---
const AuthService = {
    register,
    login,
    logout,
    getToken,
    isOrganizer,
    getCurrentUser,
};

export default AuthService;