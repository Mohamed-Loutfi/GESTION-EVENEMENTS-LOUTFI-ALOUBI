import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import apiClient from '../http-common';

const MAX_TICKETS = 4;

const ReservationForm = () => {
    const { eventId } = useParams();
    const navigate = useNavigate();

    const [requestedTickets, setRequestedTickets] = useState(1);
    const [eventDetails, setEventDetails] = useState(null);
    const [loading, setLoading] = useState(false);
    const [eventLoading, setEventLoading] = useState(true);
    const [message, setMessage] = useState('');

    useEffect(() => {
        const fetchEvent = async () => {
            try {
                const resp = await apiClient.get(`/events/${eventId}`);
                setEventDetails(resp.data);
            } catch {
                setMessage("Erreur lors du chargement de l'événement.");
            } finally {
                setEventLoading(false);
            }
        };

        fetchEvent();
    }, [eventId]);

    const handleReservation = async (e) => {
        e.preventDefault();
        setMessage('');
        setLoading(true);

        if (requestedTickets < 1 || requestedTickets > MAX_TICKETS) {
            setMessage(`Erreur: Vous devez réserver entre 1 et ${MAX_TICKETS} tickets.`);
            setLoading(false);
            return;
        }

        try {
            const response = await apiClient.post('/reservations', {
                eventId: parseInt(eventId),
                requestedTickets: requestedTickets,
            });

            const reservation = response.data;

            setMessage(
                `Réservation réussie pour ${requestedTickets} tickets ! Montant total: ${reservation.totalAmount} €.`
            );

            setTimeout(() => {
                navigate(`/payment/${reservation.id}`);
            }, 2000);
        } catch (error) {
            setMessage("Échec : " + (error.response?.data || "Erreur inconnue."));
        } finally {
            setLoading(false);
        }
    };

    const styles = {
        page: {
            minHeight: "100vh",
            width: "100%",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            padding: "20px"
        },
        card: {
            background: "#2c2c2c",
            padding: "30px",
            borderRadius: "12px",
            width: "100%",
            maxWidth: "500px",
            boxShadow: "0 8px 32px rgba(0,0,0,0.3)",
            color: "white",
            border: "1px solid #444"
        },
        title: {
            textAlign: "center",
            marginBottom: "20px",
            fontSize: "24px",
            color: "#007bff",
            fontWeight: "600"
        },
        eventBox: {
            padding: "15px",
            background: "#3a3a3a",
            borderRadius: "8px",
            marginBottom: "25px",
            borderLeft: "4px solid #007bff"
        },
        eventDetail: {
            color: "#ccc",
            margin: "5px 0",
            fontSize: "14px"
        },
        label: {
            display: "block",
            marginBottom: "5px",
            color: "#ccc"
        },
        input: {
            width: "100%",
            padding: "12px",
            borderRadius: "6px",
            border: "1px solid #555",
            backgroundColor: "#333",
            color: "white",
            fontSize: "16px"
        },
        button: {
            marginTop: "20px",
            padding: "14px",
            borderRadius: "6px",
            border: "none",
            background: "#007bff",
            color: "white",
            fontSize: "16px",
            cursor: "pointer",
            fontWeight: "600",
            width: "100%"
        },
        disabledButton: {
            background: "#6c757d",
            cursor: "not-allowed"
        },
        message: {
            marginTop: "20px",
            padding: "10px",
            borderRadius: "6px",
            textAlign: "center",
            fontSize: "14px"
        }
    };

    if (eventLoading) {
        return <div style={styles.page}><h2 style={{ color: "white" }}>Chargement...</h2></div>;
    }

    return (
        <div style={styles.page}>
            <div style={styles.card}>
                <h2 style={styles.title}>Réserver des Tickets</h2>

                {eventDetails && (
                    <div style={styles.eventBox}>
                        <h3 style={{ margin: 0 }}>{eventDetails.title}</h3>
                        <p style={styles.eventDetail}>
                            📅 {new Date(eventDetails.date).toLocaleString('fr-FR')}
                        </p>
                        <p style={styles.eventDetail}>
                            📍 {eventDetails.location}
                        </p>
                        <p style={styles.eventDetail}>
                            🎫 Tickets disponibles : {eventDetails.availableTickets}
                        </p>
                        <p style={styles.eventDetail}>
                            💰 Prix : {eventDetails.price} €
                        </p>
                    </div>
                )}

                <form onSubmit={handleReservation}>
                    <label htmlFor="tickets" style={styles.label}>Nombre de tickets</label>

                    <input
                        type="number"
                        id="tickets"
                        min="1"
                        max={MAX_TICKETS}
                        value={requestedTickets}
                        onChange={(e) => setRequestedTickets(parseInt(e.target.value))}
                        style={styles.input}
                        disabled={loading}
                    />

                    <button
                        type="submit"
                        style={{
                            ...styles.button,
                            ...(loading ? styles.disabledButton : {})
                        }}
                        disabled={loading}
                    >
                        {loading ? "Traitement..." : "Confirmer"}
                    </button>
                </form>

                {message && (
                    <div
                        style={{
                            ...styles.message,
                            background: message.startsWith("Échec") ? "#44000055" : "#00440055",
                            color: message.startsWith("Échec") ? "#ff4444" : "#00C851",
                            border: message.startsWith("Échec") ? "1px solid #ff4444" : "1px solid #00C851"
                        }}
                    >
                        {message}
                    </div>
                )}
            </div>
        </div>
    );
};

export default ReservationForm;
