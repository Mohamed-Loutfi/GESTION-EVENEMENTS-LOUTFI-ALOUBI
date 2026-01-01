import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import apiClient from '../http-common';

const MyTickets = ({ isLoggedIn }) => {
    const [tickets, setTickets] = useState([]);
    const [loading, setLoading] = useState(true);
    const [message, setMessage] = useState({ text: '', type: '' });
    const [filter, setFilter] = useState('ALL'); // ALL, CONFIRMED, CANCELLED, PENDING
    const [showDetails, setShowDetails] = useState({});
    const navigate = useNavigate();

    // Vérifier si l'utilisateur est connecté
    useEffect(() => {
        if (!isLoggedIn) {
            setMessage({ 
                text: "Vous devez être connecté pour voir vos tickets. Redirection...", 
                type: 'error' 
            });
            const timer = setTimeout(() => navigate('/login'), 2000);
            return () => clearTimeout(timer);
        }
    }, [isLoggedIn, navigate]);

    // Fonction corrigée pour regrouper les tickets par événement
    const aggregateTicketsByEvent = (ticketsList) => {
        const groups = {};
        
        ticketsList.forEach(ticket => {
            // Obtenir l'ID de l'événement avec plusieurs tentatives
            let eventId = null;
            
            // Tentative 1: eventId direct
            if (ticket.eventId) {
                eventId = ticket.eventId;
            }
            // Tentative 2: event.id
            else if (ticket.event && ticket.event.id) {
                eventId = ticket.event.id;
            }
            // Tentative 3: reservation.eventId
            else if (ticket.reservation && ticket.reservation.eventId) {
                eventId = ticket.reservation.eventId;
            }
            // Tentative 4: générer un ID unique basé sur le nom et la date
            else if (ticket.eventName) {
                // Créer un ID unique basé sur le nom et la date
                eventId = `${ticket.eventName}_${ticket.eventDate || ''}`.replace(/\s+/g, '_');
            }
            // Dernier recours: utiliser l'ID du ticket
            else {
                eventId = `ticket_${ticket.id}`;
            }
            
            // Obtenir le nom de l'événement
            const eventName = ticket.eventName || 
                            (ticket.event && ticket.event.title) || 
                            (ticket.reservation && ticket.reservation.eventName) || 
                            'Événement inconnu';
            
            // Obtenir la date de l'événement
            const eventDate = ticket.eventDate || 
                            (ticket.event && ticket.event.date) || 
                            (ticket.reservation && ticket.reservation.eventDate);
            
            // Obtenir le lieu de l'événement
            const eventLocation = ticket.eventLocation || 
                                (ticket.event && ticket.event.location) || 
                                (ticket.reservation && ticket.reservation.eventLocation) ||
                                'Lieu non spécifié';
            
            if (!groups[eventId]) {
                groups[eventId] = {
                    eventId,
                    eventName,
                    eventDate,
                    eventLocation,
                    eventImage: ticket.event?.imageUrl,
                    tickets: [],
                    totalTickets: 0,
                    totalAmount: 0
                };
            }
            
            // Ajouter les informations du ticket
            const ticketInfo = {
                id: ticket.id,
                numberOfTickets: ticket.numberOfTickets || 
                                ticket.quantity || 
                                (ticket.reservation && ticket.reservation.requestedTickets) || 
                                1,
                totalAmount: ticket.totalAmount || 
                           ticket.amount || 
                           (ticket.reservation && ticket.reservation.totalAmount) || 
                           0,
                status: ticket.status || 
                       (ticket.reservation && ticket.reservation.status) || 
                       'PENDING',
                purchaseDate: ticket.purchaseDate || 
                            ticket.createdAt || 
                            (ticket.reservation && ticket.reservation.createdAt),
                reservationId: ticket.reservationId || 
                             (ticket.reservation && ticket.reservation.id)
            };
            
            groups[eventId].tickets.push(ticketInfo);
            groups[eventId].totalTickets += ticketInfo.numberOfTickets;
            groups[eventId].totalAmount += ticketInfo.totalAmount;
        });
        
        return groups;
    };

    const fetchMyTickets = async () => {
        if (!isLoggedIn) return;

        setLoading(true);
        setMessage({ text: '', type: '' });

        try {
            // Essayer plusieurs endpoints possibles selon votre API
            let response = null;
            
            // Essayez d'abord l'endpoint le plus probable
            try {
                response = await apiClient.get('/participant/tickets');
                if (response.data && response.data.length > 0) {
                    console.log('Tickets récupérés depuis /participant/tickets:', response.data);
                    setTickets(response.data);
                    return;
                }
            } catch (err) {
                console.log('Endpoint /participant/tickets non disponible, essai suivant...');
            }
            
            // Deuxième essai
            try {
                response = await apiClient.get('/reservations/my-tickets');
                if (response.data && response.data.length > 0) {
                    console.log('Tickets récupérés depuis /reservations/my-tickets:', response.data);
                    setTickets(response.data);
                    return;
                }
            } catch (err) {
                console.log('Endpoint /reservations/my-tickets non disponible, essai suivant...');
            }
            
            // Troisième essai
            try {
                response = await apiClient.get('/tickets/my');
                if (response.data && response.data.length > 0) {
                    console.log('Tickets récupérés depuis /tickets/my:', response.data);
                    setTickets(response.data);
                    return;
                }
            } catch (err) {
                console.log('Endpoint /tickets/my non disponible, essai suivant...');
            }
            
            // Quatrième essai: récupérer les réservations
            try {
                response = await apiClient.get('/reservations');
                if (response.data && response.data.length > 0) {
                    console.log('Réservations récupérées depuis /reservations:', response.data);
                    // Transformer les réservations en format ticket
                    const ticketsFromReservations = response.data.map(reservation => ({
                        ...reservation,
                        id: reservation.id,
                        eventId: reservation.eventId,
                        eventName: reservation.eventName,
                        eventDate: reservation.eventDate,
                        eventLocation: reservation.eventLocation,
                        numberOfTickets: reservation.requestedTickets,
                        totalAmount: reservation.totalAmount,
                        status: reservation.status,
                        purchaseDate: reservation.createdAt,
                        reservationId: reservation.id
                    }));
                    setTickets(ticketsFromReservations);
                    return;
                }
            } catch (err) {
                console.log('Endpoint /reservations non disponible');
            }
            
            // Si aucun endpoint ne fonctionne
            setMessage({ 
                text: 'Aucun ticket trouvé pour votre compte.', 
                type: 'info' 
            });
            
        } catch (error) {
            console.error('Error fetching tickets:', error);
            if (error.response?.status === 401) {
                setMessage({ 
                    text: 'Session expirée. Veuillez vous reconnecter.', 
                    type: 'error' 
                });
                setTimeout(() => navigate('/login'), 2000);
            } else if (error.response?.status === 404) {
                setMessage({ 
                    text: 'Aucun ticket trouvé pour votre compte.', 
                    type: 'info' 
                });
            } else {
                setMessage({ 
                    text: 'Erreur de chargement des tickets. Veuillez réessayer plus tard.', 
                    type: 'error' 
                });
            }
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (isLoggedIn) fetchMyTickets();
    }, [isLoggedIn]);

    // Filtrer les tickets selon le statut
    const filteredTickets = tickets.filter(ticket => {
        if (filter === 'ALL') return true;
        const status = ticket.status?.toUpperCase();
        return status === filter;
    });

    const aggregatedTickets = Object.values(aggregateTicketsByEvent(filteredTickets));
    
    // Ajouter un log pour déboguer
    useEffect(() => {
        if (tickets.length > 0) {
            console.log('Tickets bruts:', tickets);
            console.log('Tickets groupés:', aggregatedTickets);
        }
    }, [tickets]);

    // Styles CSS intégrés
    const styles = {
        pageContainer: {
            minHeight: '100vh',
            width: '100%',
            padding: '40px 20px',
        },
        container: {
            maxWidth: '1200px',
            margin: '0 auto',
            color: 'white'
        },
        header: {
            textAlign: 'center',
            marginBottom: '40px'
        },
        title: {
            fontSize: '36px',
            fontWeight: '700',
            color: '#fff',
            marginBottom: '10px',
            textShadow: '0 2px 4px rgba(0,0,0,0.3)'
        },
        subtitle: {
            fontSize: '16px',
            color: 'rgba(255,255,255,0.9)',
            marginBottom: '30px'
        },
        filterContainer: {
            display: 'flex',
            justifyContent: 'center',
            gap: '10px',
            marginBottom: '30px',
            flexWrap: 'wrap'
        },
        filterButton: {
            padding: '10px 20px',
            borderRadius: '25px',
            border: '2px solid #007bff',
            backgroundColor: 'transparent',
            color: '#007bff',
            fontSize: '14px',
            fontWeight: '600',
            cursor: 'pointer',
            transition: 'all 0.3s ease'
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
        cardsContainer: {
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))',
            gap: '25px',
            padding: '10px'
        },
        card: {
            backgroundColor: '#2c2c2c',
            borderRadius: '15px',
            boxShadow: '0 8px 32px rgba(0,0,0,0.3)',
            border: '1px solid #404040',
            overflow: 'hidden',
            transition: 'transform 0.3s ease, box-shadow 0.3s ease'
        },
        cardHover: {
            transform: 'translateY(-5px)',
            boxShadow: '0 12px 40px rgba(0,0,0,0.4)'
        },
        cardHeader: {
            padding: '20px',
            borderBottom: '1px solid #404040',
            background: 'linear-gradient(90deg, #007bff 0%, #0056b3 100%)'
        },
        eventName: {
            fontSize: '20px',
            fontWeight: '600',
            color: '#fff',
            marginBottom: '5px'
        },
        eventDate: {
            fontSize: '14px',
            color: 'rgba(255,255,255,0.9)',
            display: 'flex',
            alignItems: 'center',
            gap: '8px'
        },
        cardBody: {
            padding: '20px'
        },
        infoRow: {
            display: 'flex',
            justifyContent: 'space-between',
            marginBottom: '12px',
            paddingBottom: '12px',
            borderBottom: '1px solid #3a3a3a'
        },
        infoLabel: {
            color: '#aaa',
            fontSize: '14px'
        },
        infoValue: {
            color: '#fff',
            fontSize: '16px',
            fontWeight: '500'
        },
        amountValue: {
            color: '#00C851',
            fontSize: '18px',
            fontWeight: 'bold'
        },
        statusBadge: {
            display: 'inline-block',
            padding: '6px 15px',
            borderRadius: '20px',
            fontSize: '13px',
            fontWeight: '600',
            textTransform: 'uppercase',
            letterSpacing: '0.5px'
        },
        statusConfirmed: {
            backgroundColor: 'rgba(0, 200, 81, 0.2)',
            color: '#00C851',
            border: '1px solid #00C851'
        },
        statusCancelled: {
            backgroundColor: 'rgba(255, 68, 68, 0.2)',
            color: '#ff4444',
            border: '1px solid #ff4444'
        },
        statusPending: {
            backgroundColor: 'rgba(255, 187, 51, 0.2)',
            color: '#ffbb33',
            border: '1px solid #ffbb33'
        },
        detailsButton: {
            width: '100%',
            padding: '12px',
            marginTop: '15px',
            backgroundColor: 'transparent',
            color: '#007bff',
            border: '2px solid #007bff',
            borderRadius: '8px',
            fontSize: '14px',
            fontWeight: '600',
            cursor: 'pointer',
            transition: 'all 0.3s ease'
        },
        detailsButtonHover: {
            backgroundColor: '#007bff',
            color: 'white'
        },
        ticketDetails: {
            marginTop: '15px',
            padding: '15px',
            backgroundColor: '#3a3a3a',
            borderRadius: '8px',
            border: '1px solid #555'
        },
        ticketDetailItem: {
            display: 'flex',
            justifyContent: 'space-between',
            marginBottom: '8px',
            fontSize: '13px',
            color: '#ccc'
        },
        noTickets: {
            textAlign: 'center',
            padding: '60px 20px',
            color: '#aaa',
            fontSize: '18px',
            backgroundColor: 'rgba(44, 44, 44, 0.8)',
            borderRadius: '12px',
            marginTop: '20px'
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
            padding: '100px 20px'
        },
        message: {
            padding: '15px',
            borderRadius: '8px',
            textAlign: 'center',
            fontSize: '14px',
            fontWeight: '500',
            margin: '20px auto',
            maxWidth: '600px'
        },
        messageError: {
            backgroundColor: 'rgba(255, 68, 68, 0.1)',
            color: '#ff4444',
            border: '1px solid #ff4444'
        },
        messageInfo: {
            backgroundColor: 'rgba(0, 123, 255, 0.1)',
            color: '#007bff',
            border: '1px solid #007bff'
        },
        debugInfo: {
            backgroundColor: 'rgba(255, 255, 255, 0.1)',
            padding: '10px',
            borderRadius: '8px',
            marginBottom: '20px',
            fontSize: '12px',
            color: '#ccc'
        },
        '@keyframes spin': {
            to: { transform: 'rotate(360deg)' }
        }
    };

    const getStatusStyle = (status) => {
        const statusUpper = status?.toUpperCase();
        switch(statusUpper) {
            case 'CONFIRMED':
            case 'COMPLETED':
            case 'PAID':
            case 'SUCCESS':
                return styles.statusConfirmed;
            case 'FAILED':
            case 'CANCELLED':
            case 'REFUNDED':
            case 'CANCELED':
                return styles.statusCancelled;
            case 'PENDING':
            case 'PROCESSING':
            case 'WAITING':
                return styles.statusPending;
            default:
                return styles.statusPending;
        }
    };

    const getStatusText = (status) => {
        const statusUpper = status?.toUpperCase();
        switch(statusUpper) {
            case 'CONFIRMED':
            case 'COMPLETED':
            case 'PAID':
            case 'SUCCESS':
                return 'Confirmé';
            case 'FAILED':
            case 'CANCELLED':
            case 'REFUNDED':
            case 'CANCELED':
                return 'Annulé';
            case 'PENDING':
            case 'PROCESSING':
            case 'WAITING':
                return 'En attente';
            default:
                return status || 'En attente';
        }
    };

    const toggleDetails = (eventId) => {
        setShowDetails(prev => ({
            ...prev,
            [eventId]: !prev[eventId]
        }));
    };

    // Afficher le message si présent
    if (message.text) {
        return (
            <div style={styles.pageContainer}>
                <div style={styles.container}>
                    <div style={{
                        ...styles.message,
                        ...(message.type === 'error' ? styles.messageError : styles.messageInfo)
                    }}>
                        {message.text}
                    </div>
                </div>
            </div>
        );
    }

    // Afficher le chargement
    if (loading) {
        return (
            <div style={styles.pageContainer}>
                <div style={styles.container}>
                    <div style={styles.loadingContainer}>
                        <div style={styles.loadingSpinner}></div>
                        <p style={{ marginTop: '20px', color: '#fff' }}>Chargement de vos tickets...</p>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div style={styles.pageContainer}>
            <div style={styles.container}>
                <div style={styles.header}>
                    <h1 style={styles.title}>Mes Tickets</h1>
                    <p style={styles.subtitle}>
                        Consultez vos tickets d'événements
                    </p>
                </div>

                {/* Debug info - à retirer en production */}
                {/*tickets.length > 0 && (
                    <div style={styles.debugInfo}>
                        <div>Total tickets: {tickets.length}</div>
                        <div>Groupes: {aggregatedTickets.length}</div>
                        <div>Filtre actuel: {filter}</div>
                    </div>
                )*/}

                <div style={styles.filterContainer}>
                    {['ALL', 'PAID', 'PENDING', 'FAILED'].map(filterType => (
                        <button
                            key={filterType}
                            style={{
                                ...styles.filterButton,
                                ...(filter === filterType ? styles.filterButtonActive : {})
                            }}
                            onClick={() => setFilter(filterType)}
                            onMouseEnter={(e) => {
                                if (filter !== filterType) {
                                    e.target.style.backgroundColor = styles.filterButtonHover.backgroundColor;
                                    e.target.style.color = styles.filterButtonHover.color;
                                    e.target.style.borderColor = styles.filterButtonHover.borderColor;
                                }
                            }}
                            onMouseLeave={(e) => {
                                if (filter !== filterType) {
                                    e.target.style.backgroundColor = 'transparent';
                                    e.target.style.color = styles.filterButton.color;
                                    e.target.style.borderColor = styles.filterButton.borderColor;
                                }
                            }}
                        >
                            {filterType === 'ALL' ? 'Tous' : 
                             filterType === 'PAID' ? 'Confirmés' :
                             filterType === 'PENDING' ? 'En attente' : 'Annulés'}
                        </button>
                    ))}
                </div>

                {aggregatedTickets.length === 0 ? (
                    <div style={styles.noTickets}>
                        <div style={{ fontSize: '60px', marginBottom: '20px' }}>🎫</div>
                        <h3 style={{ color: '#fff', marginBottom: '15px' }}>
                            {filter === 'ALL' 
                                ? 'Vous n\'avez pas encore de tickets.'
                                : `Aucun ticket ${filter === 'PAID' ? 'confirmé' : 
                                   filter === 'PENDING' ? 'en attente' : 'annulé'}.`}
                        </h3>
                        <p style={{ color: '#aaa' }}>
                            {filter !== 'ALL' && 'Essayez de changer de filtre ou '}
                            <a 
                                href="/events" 
                                style={{ color: '#007bff', textDecoration: 'none' }}
                                onClick={(e) => {
                                    e.preventDefault();
                                    navigate('/events');
                                }}
                            >
                                parcourez les événements disponibles
                            </a>
                        </p>
                    </div>
                ) : (
                    <>
                        <div style={{ 
                            color: '#fff', 
                            marginBottom: '20px', 
                            fontSize: '16px',
                            padding: '10px',
                            backgroundColor: 'rgba(44, 44, 44, 0.5)',
                            borderRadius: '8px'
                        }}>
                            {aggregatedTickets.length} événement{aggregatedTickets.length > 1 ? 's' : ''} trouvé{aggregatedTickets.length > 1 ? 's' : ''}
                        </div>
                        <div style={styles.cardsContainer}>
                            {aggregatedTickets.map((ticketGroup) => (
                                <div 
                                    key={ticketGroup.eventId} 
                                    style={styles.card}
                                    onMouseEnter={(e) => e.currentTarget.style.transform = styles.cardHover.transform}
                                    onMouseLeave={(e) => e.currentTarget.style.transform = 'none'}
                                >
                                    <div style={styles.cardHeader}>
                                        <h3 style={styles.eventName}>{ticketGroup.eventName}</h3>
                                        <div style={styles.eventDate}>
                                            <span>📅</span>
                                            <span>
                                                {ticketGroup.eventDate 
                                                    ? new Date(ticketGroup.eventDate).toLocaleDateString('fr-FR', {
                                                        weekday: 'long',
                                                        year: 'numeric',
                                                        month: 'long',
                                                        day: 'numeric',
                                                        hour: '2-digit',
                                                        minute: '2-digit'
                                                    })
                                                    : 'Date non spécifiée'}
                                            </span>
                                        </div>
                                    </div>
                                    
                                    <div style={styles.cardBody}>
                                        <div style={styles.infoRow}>
                                            <span style={styles.infoLabel}>Lieu:</span>
                                            <span style={styles.infoValue}>
                                                {ticketGroup.eventLocation || 'Non spécifié'}
                                            </span>
                                        </div>
                                        
                                        <div style={styles.infoRow}>
                                            <span style={styles.infoLabel}>Tickets:</span>
                                            <span style={styles.infoValue}>
                                                {ticketGroup.totalTickets} place(s)
                                            </span>
                                        </div>
                                        
                                        <div style={styles.infoRow}>
                                            <span style={styles.infoLabel}>Montant total:</span>
                                            <span style={styles.amountValue}>
                                                {ticketGroup.totalAmount.toFixed(2)} MAD
                                            </span>
                                        </div>
                                        
                                        <div style={{ 
                                            ...styles.statusBadge, 
                                            ...getStatusStyle(ticketGroup.tickets[0]?.status)
                                        }}>
                                            {getStatusText(ticketGroup.tickets[0]?.status)}
                                        </div>
                                        
                                        <button
                                            style={styles.detailsButton}
                                            onClick={() => toggleDetails(ticketGroup.eventId)}
                                            onMouseEnter={(e) => {
                                                e.target.style.backgroundColor = styles.detailsButtonHover.backgroundColor;
                                                e.target.style.color = styles.detailsButtonHover.color;
                                            }}
                                            onMouseLeave={(e) => {
                                                e.target.style.backgroundColor = styles.detailsButton.backgroundColor;
                                                e.target.style.color = styles.detailsButton.color;
                                            }}
                                        >
                                            {showDetails[ticketGroup.eventId] ? 'Masquer les détails' : 'Voir les détails'}
                                        </button>
                                        
                                        {showDetails[ticketGroup.eventId] && (
                                            <div style={styles.ticketDetails}>
                                                <div style={{ 
                                                    color: '#fff', 
                                                    marginBottom: '10px',
                                                    fontSize: '14px',
                                                    fontWeight: '600'
                                                }}>
                                                    Détails des réservations:
                                                </div>
                                                {ticketGroup.tickets.map((ticket, idx) => (
                                                    <div key={idx} style={styles.ticketDetailItem}>
                                                        <span>Réservation #{ticket.reservationId || ticket.id}:</span>
                                                        <span>
                                                            {ticket.numberOfTickets} place(s) - {ticket.totalAmount.toFixed(2)} MAD
                                                        </span>
                                                    </div>
                                                ))}
                                                <div style={{ 
                                                    ...styles.ticketDetailItem, 
                                                    borderTop: '1px solid #555', 
                                                    paddingTop: '10px',
                                                    marginTop: '10px',
                                                    fontWeight: 'bold'
                                                }}>
                                                    <span>Date d'achat:</span>
                                                    <span>
                                                        {ticketGroup.tickets[0]?.purchaseDate 
                                                            ? new Date(ticketGroup.tickets[0].purchaseDate).toLocaleDateString('fr-FR', {
                                                                day: '2-digit',
                                                                month: '2-digit',
                                                                year: 'numeric',
                                                                hour: '2-digit',
                                                                minute: '2-digit'
                                                            })
                                                            : 'Non spécifiée'}
                                                    </span>
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </>
                )}
            </div>
        </div>
    );
};

export default MyTickets;