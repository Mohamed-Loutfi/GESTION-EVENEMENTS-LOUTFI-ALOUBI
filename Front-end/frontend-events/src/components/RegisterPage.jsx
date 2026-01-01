import React, { useState } from 'react';
import AuthService from '../services/authService'; 
import { useNavigate, Link } from 'react-router-dom';

const RegisterPage = () => {
    const [formData, setFormData] = useState({
        username: '',
        email: '',
        password: '',
        confirmPassword: '',
        role: 'PARTICIPANT'
    });
    const [message, setMessage] = useState({ text: '', type: '' });
    const [isLoading, setIsLoading] = useState(false);
    const [passwordStrength, setPasswordStrength] = useState('');
    const navigate = useNavigate();

    const handleChange = (e) => {
        const { id, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [id]: value
        }));

        if (id === 'password') {
            checkPasswordStrength(value);
        }
    };

    const checkPasswordStrength = (password) => {
        let strength = '';
        if (password.length === 0) {
            strength = '';
        } else if (password.length < 6) {
            strength = 'Faible';
        } else if (password.length < 10) {
            strength = 'Moyen';
        } else if (/[A-Z]/.test(password) && /[0-9]/.test(password) && /[^A-Za-z0-9]/.test(password)) {
            strength = 'Fort';
        } else {
            strength = 'Moyen';
        }
        setPasswordStrength(strength);
    };

    const validateForm = () => {
        if (!formData.username || !formData.email || !formData.password || !formData.confirmPassword) {
            setMessage({ text: 'Veuillez remplir tous les champs.', type: 'error' });
            return false;
        }

        if (formData.password !== formData.confirmPassword) {
            setMessage({ text: 'Les mots de passe ne correspondent pas.', type: 'error' });
            return false;
        }

        if (formData.password.length < 6) {
            setMessage({ text: 'Le mot de passe doit contenir au moins 6 caractères.', type: 'error' });
            return false;
        }

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(formData.email)) {
            setMessage({ text: 'Veuillez entrer une adresse email valide.', type: 'error' });
            return false;
        }

        return true;
    };

    const handleRegister = async (e) => {
        e.preventDefault();
        setMessage({ text: '', type: '' });

        if (!validateForm()) {
            return;
        }

        setIsLoading(true);

        try {
            await AuthService.register(
                formData.username, 
                formData.password, 
                formData.role, 
                formData.email
            );
            
            setMessage({ 
                text: 'Inscription réussie ! Redirection vers la page de connexion...', 
                type: 'success' 
            });
            
            setTimeout(() => {
                navigate('/login');
            }, 2000);
            
        } catch (error) {
            const errorMessage = 
                (error.response?.data?.message) || 
                'Erreur lors de l\'inscription (nom d\'utilisateur ou email déjà utilisé).';
            setMessage({ text: errorMessage, type: 'error' });
        } finally {
            setIsLoading(false);
        }
    };

    const getPasswordStrengthColor = () => {
        switch(passwordStrength) {
            case 'Faible': return '#ff4444';
            case 'Moyen': return '#ffbb33';
            case 'Fort': return '#00C851';
            default: return 'transparent';
        }
    };

    // Styles CSS intégrés - RÉDUITS VERTICALEMENT
    const styles = {
        pageContainer: {
            minHeight: '100vh',
            width: '100%',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            padding: '20px',
            
        },
        cardContainer: {
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            width: '100%',
            maxWidth: '1200px',
            margin: '0 auto'
        },
        // CARTE RÉDUITE
        card: {
            backgroundColor: '#2c2c2c',
            padding: '25px', // Réduit de 40px à 25px
            borderRadius: '12px',
            boxShadow: '0 8px 32px rgba(0, 0, 0, 0.3)',
            width: '100%',
            maxWidth: '450px', // Légèrement réduit
            border: '1px solid #404040'
        },
        // TITRE RÉDUIT
        title: {
            textAlign: 'center',
            color: '#007bff',
            marginBottom: '20px', // Réduit de 30px à 20px
            fontSize: '24px', // Réduit de 28px à 24px
            fontWeight: '600'
        },
        // FORMULAIRE COMPACT
        form: {
            display: 'flex',
            flexDirection: 'column',
            gap: '15px' // Réduit de 20px à 15px
        },
        formGroup: {
            marginBottom: '3px' // Réduit
        },
        label: {
            display: 'block',
            marginBottom: '6px', // Réduit de 8px à 6px
            color: '#e0e0e0',
            fontSize: '13px', // Réduit de 14px à 13px
            fontWeight: '500'
        },
        // CHAMPS DE SAISIE PLUS COMPACTS
        input: {
            width: '100%',
            padding: '10px 12px', // Réduit de 12px 15px
            borderRadius: '6px',
            border: '1px solid #555',
            backgroundColor: '#333',
            color: 'white',
            fontSize: '14px',
            transition: 'all 0.3s ease',
            boxSizing: 'border-box',
            height: '40px' // Hauteur fixe pour uniformité
        },
        inputFocus: {
            outline: 'none',
            borderColor: '#007bff',
            boxShadow: '0 0 0 2px rgba(0, 123, 255, 0.25)'
        },
        // SELECT PLUS COMPACT
        select: {
            width: '100%',
            padding: '10px 12px',
            borderRadius: '6px',
            border: '1px solid #555',
            backgroundColor: '#333',
            color: 'white',
            fontSize: '14px',
            cursor: 'pointer',
            appearance: 'none',
            height: '40px', // Hauteur fixe
           
        },
        // BOUTON PLUS COMPACT
        submitBtn: {
            padding: '12px', // Réduit de 14px
            backgroundColor: '#007bff',
            color: 'white',
            border: 'none',
            borderRadius: '6px',
            cursor: 'pointer',
            fontSize: '15px', // Réduit de 16px
            fontWeight: '600',
            transition: 'all 0.3s ease',
            marginTop: '8px', // Réduit de 10px
            width: '100%',
            height: '42px' // Hauteur fixe
        },
        submitBtnHover: {
            backgroundColor: '#0056b3',
            transform: 'translateY(-2px)',
            boxShadow: '0 4px 12px rgba(0, 123, 255, 0.3)'
        },
        submitBtnDisabled: {
            backgroundColor: '#6c757d',
            cursor: 'not-allowed',
            opacity: '0.7'
        },
        // MESSAGE PLUS COMPACT
        message: {
            marginTop: '15px', // Réduit de 20px
            padding: '10px', // Réduit de 12px
            borderRadius: '6px',
            textAlign: 'center',
            fontSize: '13px', // Réduit de 14px
            fontWeight: '500'
        },
        messageSuccess: {
            backgroundColor: 'rgba(0, 200, 81, 0.1)',
            color: '#00C851',
            border: '1px solid #00C851'
        },
        messageError: {
            backgroundColor: 'rgba(255, 68, 68, 0.1)',
            color: '#ff4444',
            border: '1px solid #ff4444'
        },
        // INDICATEUR DE FORCE PLUS PETIT
        passwordStrength: {
            marginTop: '4px', // Réduit
            fontSize: '11px', // Réduit de 12px
            display: 'flex',
            alignItems: 'center',
            gap: '4px'
        },
        // HINT PLUS PETIT
        roleHint: {
            display: 'block',
            marginTop: '6px', // Réduit de 8px
            fontSize: '11px', // Réduit de 12px
            color: '#888',
            fontStyle: 'italic',
            lineHeight: '1.3'
        },
        // LIEN DE CONNEXION PLUS COMPACT
        loginLink: {
            textAlign: 'center',
            marginTop: '20px', // Réduit de 25px
            paddingTop: '15px', // Réduit de 20px
            borderTop: '1px solid #444',
            color: '#aaa',
            fontSize: '13px' // Réduit de 14px
        },
        link: {
            color: '#007bff',
            textDecoration: 'none',
            fontWeight: '600',
            marginLeft: '5px',
            transition: 'color 0.3s ease',
            fontSize: '13px'
        },
        linkHover: {
            color: '#0056b3',
            textDecoration: 'underline'
        }
    };

    return (
        <div style={styles.pageContainer}>
            <div style={styles.cardContainer}>
                <div style={styles.card}>
                    <h2 style={styles.title}>Inscription</h2>
                    
                    <form onSubmit={handleRegister} style={styles.form}>
                        
                        <div style={styles.formGroup}>
                            <label htmlFor="username" style={styles.label}>Nom d'utilisateur:</label>
                            <input 
                                type="text" 
                                id="username" 
                                value={formData.username}
                                onChange={handleChange}
                                required 
                                disabled={isLoading}
                                placeholder="Entrez votre nom d'utilisateur"
                                style={styles.input}
                                onFocus={(e) => e.target.style = {...styles.input, ...styles.inputFocus}}
                                onBlur={(e) => e.target.style = styles.input}
                            />
                        </div>
                        
                        <div style={styles.formGroup}>
                            <label htmlFor="email" style={styles.label}>Email:</label>
                            <input 
                                type="email" 
                                id="email" 
                                value={formData.email}
                                onChange={handleChange}
                                required 
                                disabled={isLoading}
                                placeholder="exemple@email.com"
                                style={styles.input}
                                onFocus={(e) => e.target.style = {...styles.input, ...styles.inputFocus}}
                                onBlur={(e) => e.target.style = styles.input}
                            />
                        </div>
                        
                        <div style={styles.formGroup}>
                            <label htmlFor="password" style={styles.label}>Mot de passe:</label>
                            <input 
                                type="password" 
                                id="password" 
                                value={formData.password}
                                onChange={handleChange}
                                required 
                                disabled={isLoading}
                                placeholder="Minimum 6 caractères"
                                style={styles.input}
                                onFocus={(e) => e.target.style = {...styles.input, ...styles.inputFocus}}
                                onBlur={(e) => e.target.style = styles.input}
                            />
                            {passwordStrength && (
                                <div style={styles.passwordStrength}>
                                    <span>Force: </span>
                                    <span style={{ color: getPasswordStrengthColor(), fontWeight: 'bold' }}>
                                        {passwordStrength}
                                    </span>
                                </div>
                            )}
                        </div>
                        
                        <div style={styles.formGroup}>
                            <label htmlFor="confirmPassword" style={styles.label}>Confirmer le mot de passe:</label>
                            <input 
                                type="password" 
                                id="confirmPassword" 
                                value={formData.confirmPassword}
                                onChange={handleChange}
                                required 
                                disabled={isLoading}
                                placeholder="Retapez votre mot de passe"
                                style={styles.input}
                                onFocus={(e) => e.target.style = {...styles.input, ...styles.inputFocus}}
                                onBlur={(e) => e.target.style = styles.input}
                            />
                        </div>
                        
                        <div style={styles.formGroup}>
                            <label htmlFor="role" style={styles.label}>Rôle:</label>
                            <select 
                                id="role" 
                                value={formData.role}
                                onChange={handleChange}
                                required 
                                disabled={isLoading}
                                style={styles.select}
                            >
                                <option value="PARTICIPANT">Participant</option>
                                <option value="ORGANISATEUR">Organisateur</option>
                            </select>
                            <small style={styles.roleHint}>
                                {formData.role === 'PARTICIPANT' 
                                    ? 'Peut rejoindre et participer aux événements' 
                                    : 'Peut créer et gérer des événements'}
                            </small>
                        </div>
                        
                        <button 
                            type="submit" 
                            style={{
                                ...styles.submitBtn,
                                ...(isLoading ? styles.submitBtnDisabled : {})
                            }}
                            disabled={isLoading}
                            onMouseEnter={(e) => {
                                if (!isLoading) {
                                    e.target.style.backgroundColor = styles.submitBtnHover.backgroundColor;
                                    e.target.style.transform = styles.submitBtnHover.transform;
                                    e.target.style.boxShadow = styles.submitBtnHover.boxShadow;
                                }
                            }}
                            onMouseLeave={(e) => {
                                if (!isLoading) {
                                    e.target.style.backgroundColor = styles.submitBtn.backgroundColor;
                                    e.target.style.transform = 'none';
                                    e.target.style.boxShadow = 'none';
                                }
                            }}
                        >
                            {isLoading ? 'Inscription en cours...' : "S'inscrire"}
                        </button>
                    </form>

                    <div style={styles.loginLink}>
                        <span>Déjà un compte ? </span>
                        <Link 
                            to="/login" 
                            style={styles.link}
                            onMouseEnter={(e) => e.target.style = {...styles.link, ...styles.linkHover}}
                            onMouseLeave={(e) => e.target.style = styles.link}
                        >
                            Se connecter
                        </Link>
                    </div>

                    {message.text && (
                        <div style={{
                            ...styles.message,
                            ...(message.type === 'success' ? styles.messageSuccess : styles.messageError)
                        }}>
                            {message.text}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default RegisterPage;