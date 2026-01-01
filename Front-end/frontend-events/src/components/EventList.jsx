import React, { useState, useEffect } from 'react';
import apiClient from '../http-common';
import { useNavigate } from 'react-router-dom';
import AuthService from '../services/authService';

const EventList = ({ isLoggedIn }) => {
    const [events, setEvents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [message, setMessage] = useState({ text: '', type: '' });
    const [filter, setFilter] = useState('ALL'); // ALL, UPCOMING, PAST, FREE
    const [searchTerm, setSearchTerm] = useState('');
    const [sortBy, setSortBy] = useState('date'); // date, price, name
    
    const navigate = useNavigate();

    // Fonction pour charger la liste des événements depuis le backend
    const fetchEvents = () => {
        setLoading(true);
        setMessage({ text: '', type: '' });

        apiClient.get('/events')
            .then(response => {
                setEvents(response.data);
                setLoading(false);
            })
            .catch(error => {
                setMessage({ 
                    text: 'Erreur de chargement du catalogue. Serveur Back-end injoignable ou erreur interne.', 
                    type: 'error' 
                });
                setLoading(false);
                console.error("Erreur de l'API:", error);
            });
    };

    useEffect(() => {
        fetchEvents();
    }, []);

    const handleReserve = (eventId, eventName) => {
        if (!isLoggedIn) {
            setMessage({ 
                text: "Vous devez être connecté pour réserver des tickets. Redirection...", 
                type: 'warning' 
            });
            setTimeout(() => navigate('/login'), 1500);
            return;
        }
        navigate(`/events/${eventId}/reserve`);
    };

    const handleViewDetails = (eventId) => {
        navigate(`/events/${eventId}`);
    };

    // Filtrer et trier les événements
    const filteredEvents = events.filter(event => {
        const matchesSearch = event.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                            event.location.toLowerCase().includes(searchTerm.toLowerCase()) ||
                            event.description?.toLowerCase().includes(searchTerm.toLowerCase());
        
        const now = new Date();
        const eventDate = new Date(event.date);
        
        switch(filter) {
            case 'UPCOMING':
                return matchesSearch && eventDate >= now;
            case 'PAST':
                return matchesSearch && eventDate < now;
            case 'FREE':
                return matchesSearch && (!event.unitPrice || event.unitPrice === 0);
            default:
                return matchesSearch;
        }
    }).sort((a, b) => {
        switch(sortBy) {
            case 'price':
                return (a.unitPrice || 0) - (b.unitPrice || 0);
            case 'name':
                return a.name.localeCompare(b.name);
            case 'date':
            default:
                return new Date(a.date) - new Date(b.date);
        }
    });
     const [isOrganizer, setIsOrganizer] = useState(AuthService.isOrganizer());
    // Styles CSS intégrés
    const styles = {
        pageContainer: {
            minHeight: '100vh',
            width: '100%',
            padding: '30px 20px'
        },
        container: {
            maxWidth: '1400px',
            margin: '0 auto'
        },
        header: {
            textAlign: 'center',
            marginBottom: '40px',
            color: 'cornflowerblue'
        },
        title: {
            fontSize: '42px',
            fontWeight: '800',
            marginBottom: '15px',
            textShadow: '0 2px 10px rgba(0,0,0,0.3)'
        },
        subtitle: {
            fontSize: '18px',
            color: 'rgba(255,255,255,0.9)',
            marginBottom: '30px',
            maxWidth: '600px',
            margin: '0 auto'
        },
        controlsContainer: {
            backgroundColor: 'rgba(44, 44, 44, 0.8)',
            borderRadius: '15px',
            padding: '25px',
            marginBottom: '30px',
            border: '1px solid #404040'
        },
        searchBar: {
            display: 'flex',
            marginBottom: '25px',
            gap: '15px'
        },
        searchInput: {
            flex: 1,
            padding: '15px 20px',
            borderRadius: '10px',
            border: '2px solid #555',
            backgroundColor: '#333',
            color: 'white',
            fontSize: '16px',
            transition: 'all 0.3s ease'
        },
        searchInputFocus: {
            borderColor: '#007bff',
            boxShadow: '0 0 0 3px rgba(0,123,255,0.25)'
        },
        filterContainer: {
            display: 'flex',
            flexWrap: 'wrap',
            gap: '15px',
            marginBottom: '25px'
        },
        filterButton: {
            padding: '12px 25px',
            borderRadius: '25px',
            border: '2px solid #007bff',
            backgroundColor: 'transparent',
            color: '#007bff',
            fontSize: '14px',
            fontWeight: '600',
            cursor: 'pointer',
            transition: 'all 0.3s ease',
            display: 'flex',
            alignItems: 'center',
            gap: '8px'
        },
        filterButtonActive: {
            backgroundColor: '#007bff',
            color: 'white',
            transform: 'scale(1.05)'
        },
        filterButtonHover: {
            backgroundColor: '#0056b3',
            color: 'white',
            borderColor: '#0056b3'
        },
        sortContainer: {
            display: 'flex',
            alignItems: 'center',
            gap: '15px',
            color: '#ccc'
        },
        sortSelect: {
            padding: '10px 20px',
            borderRadius: '10px',
            border: '2px solid #555',
            backgroundColor: '#333',
            color: 'white',
            fontSize: '14px',
            cursor: 'pointer'
        },
        eventsGrid: {
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))',
            gap: '30px',
            padding: '10px'
        },
        eventCard: {
            backgroundColor: '#2c2c2c',
            borderRadius: '15px',
            overflow: 'hidden',
            boxShadow: '0 10px 40px rgba(0,0,0,0.3)',
            border: '1px solid #404040',
            transition: 'transform 0.3s ease, box-shadow 0.3s ease',
            height: '100%',
            display: 'flex',
            flexDirection: 'column',
            position: 'relative' // Ajouté pour positionner l'indicateur
        },
        eventCardHover: {
            transform: 'translateY(-10px)',
            boxShadow: '0 20px 50px rgba(0,0,0,0.4)'
        },
        eventImage: {
            width: '100%',
            height: '200px',
            objectFit: 'cover',
            backgroundColor: '#3a3a3a'
        },
        eventContent: {
            padding: '25px',
            flex: 1,
            display: 'flex',
            flexDirection: 'column'
        },
        eventName: {
            fontSize: '22px',
            fontWeight: '700',
            color: '#fff',
            marginBottom: '15px',
            lineHeight: '1.3'
        },
        eventDescription: {
            color: '#aaa',
            fontSize: '14px',
            lineHeight: '1.6',
            marginBottom: '20px',
            flex: 1
        },
        eventDetails: {
            backgroundColor: '#3a3a3a',
            padding: '15px',
            borderRadius: '10px',
            marginBottom: '25px'
        },
        detailItem: {
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            marginBottom: '12px',
            color: '#ccc',
            fontSize: '14px'
        },
        detailIcon: {
            color: '#007bff',
            width: '20px',
            flexShrink: 0
        },
        detailText: {
            flex: 1
        },
        priceBadge: {
            backgroundColor: '#00C851',
            color: 'white',
            padding: '8px 15px',
            borderRadius: '20px',
            fontSize: '18px',
            fontWeight: 'bold',
            textAlign: 'center',
            marginBottom: '20px'
        },
        freeBadge: {
            backgroundColor: '#007bff',
            color: 'white',
            padding: '8px 15px',
            borderRadius: '20px',
            fontSize: '18px',
            fontWeight: 'bold',
            textAlign: 'center',
            marginBottom: '20px'
        },
        ticketsInfo: {
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '20px',
            padding: '12px',
            backgroundColor: '#3a3a3a',
            borderRadius: '8px'
        },
        ticketsCount: {
            color: '#fff',
            fontSize: '16px',
            fontWeight: '600',
            display: 'flex',
            alignItems: 'center',
            gap: '8px'
        },
        lowTickets: {
            color: '#ff4444',
            fontSize: '14px',
            fontWeight: '600'
        },
        buttonGroup: {
            display: 'flex',
            gap: '15px',
            marginTop: 'auto'
        },
        reserveButton: {
            flex: 2,
            padding: '15px',
            backgroundColor: '#007bff',
            color: 'white',
            border: 'none',
            borderRadius: '10px',
            fontSize: '16px',
            fontWeight: '600',
            cursor: 'pointer',
            transition: 'all 0.3s ease',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '10px'
        },
        reserveButtonHover: {
            backgroundColor: '#0056b3',
            transform: 'scale(1.02)'
        },
        reserveButtonDisabled: {
            backgroundColor: '#6c757d',
            cursor: 'not-allowed',
            opacity: '0.7'
        },
        detailsButton: {
            flex: 1,
            padding: '15px',
            backgroundColor: 'transparent',
            color: '#007bff',
            border: '2px solid #007bff',
            borderRadius: '10px',
            fontSize: '16px',
            fontWeight: '600',
            cursor: 'pointer',
            transition: 'all 0.3s ease',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '10px'
        },
        detailsButtonHover: {
            backgroundColor: '#007bff',
            color: 'white'
        },
        statusIndicator: {
            position: 'absolute',
            top: '15px',
            right: '15px',
            padding: '8px 15px',
            borderRadius: '20px',
            fontSize: '12px',
            fontWeight: '600',
            textTransform: 'uppercase',
            letterSpacing: '0.5px',
            zIndex: 10 // Ajouté pour être au-dessus des autres éléments
        },
        statusUpcoming: {
            backgroundColor: 'rgba(0, 123, 255, 0.2)',
            color: '#007bff',
            border: '1px solid #007bff'
        },
        statusPast: {
            backgroundColor: 'rgba(108, 117, 125, 0.2)',
            color: '#6c757d',
            border: '1px solid #6c757d'
        },
        statusSoldOut: {
            backgroundColor: 'rgba(255, 68, 68, 0.2)',
            color: '#ff4444',
            border: '1px solid #ff4444'
        },
        loadingSpinner: {
            display: 'inline-block',
            width: '50px',
            height: '50px',
            border: '4px solid rgba(255,255,255,.3)',
            borderRadius: '50%',
            borderTopColor: '#007bff',
            animation: 'spin 1s ease-in-out infinite',
            margin: '0 auto'
        },
        loadingContainer: {
            textAlign: 'center',
            padding: '100px 20px',
            color: 'white'
        },
        message: {
            padding: '20px',
            borderRadius: '10px',
            textAlign: 'center',
            fontSize: '16px',
            fontWeight: '500',
            margin: '40px auto',
            maxWidth: '600px',
            color: 'white'
        },
        messageError: {
            backgroundColor: 'rgba(255, 68, 68, 0.2)',
            border: '1px solid #ff4444'
        },
        messageWarning: {
            backgroundColor: 'rgba(255, 187, 51, 0.2)',
            border: '1px solid #ffbb33'
        },
        emptyState: {
            textAlign: 'center',
            padding: '80px 20px',
            color: '#aaa',
            backgroundColor: 'rgba(44, 44, 44, 0.8)',
            borderRadius: '15px',
            border: '1px solid #404040'
        },
        emptyStateIcon: {
            fontSize: '60px',
            marginBottom: '20px',
            color: '#666'
        },
        loginStatus: {
            display: 'inline-block',
            padding: '10px 20px',
            borderRadius: '25px',
            backgroundColor: isLoggedIn ? 'rgba(0, 200, 81, 0.2)' : 'rgba(255, 68, 68, 0.2)',
            color: isLoggedIn ? '#00C851' : '#ff4444',
            border: `1px solid ${isLoggedIn ? '#00C851' : '#ff4444'}`,
            fontSize: '14px',
            fontWeight: '600',
            marginBottom: '20px'
        },
        '@keyframes spin': {
            to: { transform: 'rotate(360deg)' }
        }
    };

    const getEventStatus = (event) => {
        const now = new Date();
        const eventDate = new Date(event.date);
        
        if (event.availableTickets <= 0) return 'SOLD_OUT';
        if (eventDate < now) return 'PAST';
        return 'UPCOMING';
    };

    if (loading) {
        return (
            <div style={styles.pageContainer}>
                <div style={styles.container}>
                    <div style={styles.loadingContainer}>
                        <div style={styles.loadingSpinner}></div>
                        <p style={{ marginTop: '20px', fontSize: '18px' }}>
                            Chargement du catalogue...
                        </p>
                    </div>
                </div>
            </div>
        );
    }

    if (message.text) {
        return (
            <div style={styles.pageContainer}>
                <div style={styles.container}>
                    <div style={{
                        ...styles.message,
                        ...(message.type === 'error' ? styles.messageError : 
                            message.type === 'warning' ? styles.messageWarning : {})
                    }}>
                        {message.text}
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div style={styles.pageContainer}>
            <div style={styles.container}>
                <div style={styles.header}>
                    <h1 style={styles.title}>Catalogue des Événements</h1>
                    <p style={styles.subtitle}>
                        Découvrez et réservez vos événements préférés
                    </p>
                    <div style={styles.loginStatus}>
                        {isLoggedIn ? '✅ Connecté' : '🔒 Non connecté'}
                    </div>
                </div>

                <div style={styles.controlsContainer}>
                    <div style={styles.searchBar}>
                        <input
                            type="text"
                            placeholder="Rechercher un événement, un lieu..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            style={styles.searchInput}
                            onFocus={(e) => e.target.style = {...styles.searchInput, ...styles.searchInputFocus}}
                            onBlur={(e) => e.target.style = styles.searchInput}
                        />
                    </div>

                    <div style={styles.filterContainer}>
                        {[
                            { key: 'ALL', label: 'Tous', icon: '🎪' },
                            { key: 'UPCOMING', label: 'À venir', icon: '📅' },
                            { key: 'PAST', label: 'Passés', icon: '⏪' },
                            { key: 'FREE', label: 'Gratuits', icon: '🎁' }
                        ].map(filterItem => (
                            <button
                                key={filterItem.key}
                                style={{
                                    ...styles.filterButton,
                                    ...(filter === filterItem.key ? styles.filterButtonActive : {})
                                }}
                                onClick={() => setFilter(filterItem.key)}
                                onMouseEnter={(e) => {
                                    if (filter !== filterItem.key) {
                                        e.target.style.backgroundColor = styles.filterButtonHover.backgroundColor;
                                        e.target.style.color = styles.filterButtonHover.color;
                                        e.target.style.borderColor = styles.filterButtonHover.borderColor;
                                    }
                                }}
                                onMouseLeave={(e) => {
                                    if (filter !== filterItem.key) {
                                        e.target.style.backgroundColor = 'transparent';
                                        e.target.style.color = styles.filterButton.color;
                                        e.target.style.borderColor = styles.filterButton.borderColor;
                                    }
                                }}
                            >
                                <span>{filterItem.icon}</span>
                                <span>{filterItem.label}</span>
                            </button>
                        ))}
                    </div>

                    <div style={styles.sortContainer}>
                        <span>Trier par :</span>
                        <select 
                            value={sortBy} 
                            onChange={(e) => setSortBy(e.target.value)}
                            style={styles.sortSelect}
                        >
                            <option value="date">Date (plus proche)</option>
                            <option value="price">Prix (croissant)</option>
                            <option value="name">Nom (A-Z)</option>
                        </select>
                    </div>
                </div>

                {filteredEvents.length === 0 ? (
                    <div style={styles.emptyState}>
                        <div style={styles.emptyStateIcon}>🎭</div>
                        <h3 style={{ color: '#fff', marginBottom: '15px' }}>
                            Aucun événement trouvé
                        </h3>
                        <p style={{ color: '#aaa' }}>
                            {searchTerm 
                                ? `Aucun résultat pour "${searchTerm}"`
                                : 'Aucun événement disponible pour le moment.'}
                        </p>
                        {searchTerm && (
                            <button
                                onClick={() => setSearchTerm('')}
                                style={{
                                    ...styles.filterButton,
                                    marginTop: '20px'
                                }}
                            >
                                Réinitialiser la recherche
                            </button>
                        )}
                    </div>
                ) : (
                    <>
                        <div style={{ 
                            color: '#fff', 
                            marginBottom: '20px', 
                            fontSize: '18px',
                            fontWeight: '600'
                        }}>
                            {filteredEvents.length} événement{filteredEvents.length > 1 ? 's' : ''} trouvé{filteredEvents.length > 1 ? 's' : ''}
                        </div>
                        <div style={styles.eventsGrid}>
                            {filteredEvents.map(event => {
                                const status = getEventStatus(event);
                                const isUpcoming = status === 'UPCOMING';
                                const isSoldOut = status === 'SOLD_OUT';
                                const isPast = status === 'PAST';
                                
                                return (
                                    <div 
                                        key={event.id} 
                                        style={styles.eventCard}
                                        onMouseEnter={(e) => e.currentTarget.style.transform = styles.eventCardHover.transform}
                                        onMouseLeave={(e) => e.currentTarget.style.transform = 'none'}
                                    >
                                        <div style={{
                                            ...styles.statusIndicator,
                                            ...(isSoldOut ? styles.statusSoldOut : 
                                                isPast ? styles.statusPast : 
                                                styles.statusUpcoming)
                                        }}>
                                            {isSoldOut ? 'Épuisé' : 
                                             isPast ? 'Terminé' : 
                                             'À venir'}
                                        </div>
                                        
                                        {/* Image de l'événement */}
                                        <div style={styles.eventImage}>
                                            {event.imageUrl ? (
                                                <img 
                                                    src={event.imageUrl} 
                                                    alt={event.name}
                                                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                                                />
                                            ) : (
                                                <div style={{ 
                                                    width: '100%', 
                                                    height: '100%', 
                                                    display: 'flex', 
                                                    alignItems: 'center', 
                                                    justifyContent: 'center',
                                                    color: '#666',
                                                    fontSize: '24px'
                                                }}>
                                                    🎪
                                                </div>
                                            )}
                                        </div>
                                        
                                        <div style={styles.eventContent}>
                                            <h3 style={styles.eventName}>{event.name}</h3>
                                            
                                            {event.description && (
                                                <p style={styles.eventDescription}>
                                                    {event.description.length > 120 
                                                        ? `${event.description.substring(0, 120)}...`
                                                        : event.description}
                                                </p>
                                            )}
                                            
                                            <div style={styles.eventDetails}>
                                                <div style={styles.detailItem}>
                                                    <span style={styles.detailIcon}>📅</span>
                                                    <span style={styles.detailText}>
                                                        {new Date(event.date).toLocaleDateString('fr-FR', {
                                                            weekday: 'long',
                                                            year: 'numeric',
                                                            month: 'long',
                                                            day: 'numeric',
                                                            hour: '2-digit',
                                                            minute: '2-digit'
                                                        })}
                                                    </span>
                                                </div>
                                                <div style={styles.detailItem}>
                                                    <span style={styles.detailIcon}>📍</span>
                                                    <span style={styles.detailText}>{event.location}</span>
                                                </div>
                                               
                                            </div>
                                            
                                            {event.unitPrice && event.unitPrice > 0 ? (
                                                <div style={styles.priceBadge}>
                                                    {event.unitPrice.toFixed(2)} MAD / ticket
                                                </div>
                                            ) : (
                                                <div style={styles.freeBadge}>
                                                    GRATUIT
                                                </div>
                                            )}
                                            
                                            <div style={styles.ticketsInfo}>
                                                <div style={styles.ticketsCount}>
                                                    <span>🎫</span>
                                                    <span>
                                                        {isSoldOut ? 'Épuisé' : 
                                                         `${event.availableTickets} ticket${event.availableTickets > 1 ? 's' : ''} disponible${event.availableTickets > 1 ? 's' : ''}`}
                                                    </span>
                                                </div>
                                                {event.availableTickets > 0 && event.availableTickets <= 10 && (
                                                    <div style={styles.lowTickets}>
                                                        ⚠️ Bientôt épuisé
                                                    </div>
                                                )}
                                            </div>
                                            
                                            <div style={styles.buttonGroup}>
                                                <button
                                                    onClick={() => handleReserve(event.id, event.name)}
                                                    disabled={!isLoggedIn || isSoldOut || isPast}
                                                    style={{
                                                        ...styles.reserveButton,
                                                        ...((!isLoggedIn || isSoldOut || isPast || isOrganizer) ? styles.reserveButtonDisabled : {})
                                                    }}
                                                    onMouseEnter={(e) => {
                                                        if (isLoggedIn && !isSoldOut && !isPast) {
                                                            e.target.style.backgroundColor = styles.reserveButtonHover.backgroundColor;
                                                            e.target.style.transform = styles.reserveButtonHover.transform;
                                                        }
                                                    }}
                                                    onMouseLeave={(e) => {
                                                        if (isLoggedIn && !isSoldOut && !isPast) {
                                                            e.target.style.backgroundColor = styles.reserveButton.backgroundColor;
                                                            e.target.style.transform = 'none';
                                                        }
                                                    }}
                                                >
                                                    <span>💰</span>
                                                    {!isLoggedIn ? 'Connectez-vous' :
                                                     isSoldOut ? 'Épuisé' :
                                                     isPast ? 'Terminé' : 'Réserver'}
                                                </button>
                                                
                                                
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </>
                )}
            </div>
        </div>
    );
};

export default EventList;