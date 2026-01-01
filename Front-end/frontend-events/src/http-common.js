import axios from 'axios';
// Le chemin vers authService est correct car http-common.js est dans /src
import AuthService from './services/authService'; 

const apiClient = axios.create({
  // Base URL de votre API Spring Boot
  baseURL: 'http://localhost:8090/api', 
  headers: {
    'Content-Type': 'application/json',
  },
});

// Intercepteur : Ajoute l'en-tête Authorization (le JWT) à chaque requête
apiClient.interceptors.request.use(config => {
  const token = AuthService.getToken();
  if (token) {
    // Le format 'Bearer <token>' est obligatoire pour Spring Security
    config.headers.Authorization = 'Bearer ' + token; 
  }
  return config;
}, error => {
  return Promise.reject(error);
});

export default apiClient;