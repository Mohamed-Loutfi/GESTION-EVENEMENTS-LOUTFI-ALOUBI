import React, { useState } from 'react';
import AuthService from '../services/authService'; 
import { useNavigate, Link } from 'react-router-dom';

const LoginPage = ({ handleSuccessfulLogin }) => { 
    const [formData, setFormData] = useState({
        username: '',
        password: ''
    });
    const [message, setMessage] = useState({ text: '', type: '' });
    const [isLoading, setIsLoading] = useState(false);
    
    const navigate = useNavigate();

    const handleChange = (e) => {
        const { id, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [id]: value
        }));
    };

    const validateForm = () => {
        if (!formData.username || !formData.password) {
            setMessage({ text: 'Veuillez remplir tous les champs.', type: 'error' });
            return false;
        }

        if (formData.password.length < 6) {
            setMessage({ text: 'Le mot de passe doit contenir au moins 6 caractères.', type: 'error' });
            return false;
        }

        return true;
    };

    const handleLogin = async (e) => {
        e.preventDefault();
        setMessage({ text: '', type: '' });

        if (!validateForm()) {
            return;
        }

        setIsLoading(true);

        try {
            const authData = await AuthService.login(formData.username, formData.password); 
            
            if (authData && authData.token) {
                const isOrg = authData.roles && authData.roles.includes('ORGANISATEUR');
                handleSuccessfulLogin(isOrg); 
                
                setMessage({ 
                    text: 'Connexion réussie ! Redirection en cours...', 
                    type: 'success' 
                });
                
                setTimeout(() => {
                    navigate('/'); 
                }, 1000);
            }
        } catch (error) {
            const errorMessage = 
                (error.response?.data?.message) || 
                'Erreur de connexion (identifiants incorrects ou serveur injoignable).';
            setMessage({ text: errorMessage, type: 'error' });
        } finally {
            setIsLoading(false);
        }
    };

    // Styles CSS intégrés - Cohérents avec RegisterPage
    const styles = {
        pageContainer: {
            minHeight: '100vh',
            width: '100%',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            padding: '20px'
        },
        cardContainer: {
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            width: '100%',
            maxWidth: '1200px',
            margin: '0 auto'
        },
        card: {
            backgroundColor: '#2c2c2c',
            padding: '25px',
            borderRadius: '12px',
            boxShadow: '0 8px 32px rgba(0, 0, 0, 0.3)',
            width: '100%',
            maxWidth: '420px',
            border: '1px solid #404040'
        },
        title: {
            textAlign: 'center',
            color: '#007bff',
            marginBottom: '20px',
            fontSize: '24px',
            fontWeight: '600'
        },
        form: {
            display: 'flex',
            flexDirection: 'column',
            gap: '15px'
        },
        formGroup: {
            marginBottom: '3px'
        },
        label: {
            display: 'block',
            marginBottom: '6px',
            color: '#e0e0e0',
            fontSize: '13px',
            fontWeight: '500'
        },
        input: {
            width: '100%',
            padding: '10px 12px',
            borderRadius: '6px',
            border: '1px solid #555',
            backgroundColor: '#333',
            color: 'white',
            fontSize: '14px',
            transition: 'all 0.3s ease',
            boxSizing: 'border-box',
            height: '40px'
        },
        inputFocus: {
            outline: 'none',
            borderColor: '#007bff',
            boxShadow: '0 0 0 2px rgba(0, 123, 255, 0.25)'
        },
        submitBtn: {
            padding: '12px',
            backgroundColor: '#007bff',
            color: 'white',
            border: 'none',
            borderRadius: '6px',
            cursor: 'pointer',
            fontSize: '15px',
            fontWeight: '600',
            transition: 'all 0.3s ease',
            marginTop: '8px',
            width: '100%',
            height: '42px'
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
        message: {
            marginTop: '15px',
            padding: '10px',
            borderRadius: '6px',
            textAlign: 'center',
            fontSize: '13px',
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
        registerLink: {
            textAlign: 'center',
            marginTop: '20px',
            paddingTop: '15px',
            borderTop: '1px solid #444',
            color: '#aaa',
            fontSize: '13px'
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
        },
        forgotPassword: {
            textAlign: 'right',
            marginTop: '5px'
        },
        forgotPasswordLink: {
            color: '#888',
            textDecoration: 'none',
            fontSize: '12px',
            transition: 'color 0.3s ease'
        },
        forgotPasswordLinkHover: {
            color: '#007bff'
        }
    };

    return (
        <div style={styles.pageContainer}>
            <div style={styles.cardContainer}>
                <div style={styles.card}>
                    <h2 style={styles.title}>Connexion</h2>
                    
                    <form onSubmit={handleLogin} style={styles.form}>
                        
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
                            <label htmlFor="password" style={styles.label}>Mot de passe:</label>
                            <input 
                                type="password" 
                                id="password" 
                                value={formData.password}
                                onChange={handleChange}
                                required 
                                disabled={isLoading}
                                placeholder="Entrez votre mot de passe"
                                style={styles.input}
                                onFocus={(e) => e.target.style = {...styles.input, ...styles.inputFocus}}
                                onBlur={(e) => e.target.style = styles.input}
                            />
                            
                            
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
                            {isLoading ? 'Connexion en cours...' : 'Se connecter'}
                        </button>
                    </form>

                    <div style={styles.registerLink}>
                        <span>Pas encore de compte ? </span>
                        <Link 
                            to="/register" 
                            style={styles.link}
                            onMouseEnter={(e) => e.target.style = {...styles.link, ...styles.linkHover}}
                            onMouseLeave={(e) => e.target.style = styles.link}
                        >
                            S'inscrire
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

export default LoginPage;