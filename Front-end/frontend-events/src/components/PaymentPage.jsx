import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import apiClient from '../http-common';

const PaymentPage = () => {
    const { reservationId } = useParams();
    const navigate = useNavigate();

    const [status, setStatus] = useState('Attente de paiement...');
    const [loading, setLoading] = useState(false);
    const [reservationDetails, setReservationDetails] = useState(null);

    // Charger les détails de la réservation si nécessaire
    useEffect(() => {
        const fetchReservation = async () => {
            try {
                const resp = await apiClient.get(`/reservations/${reservationId}`);
                setReservationDetails(resp.data);
            } catch {
                setReservationDetails(null);
            }
        };
        fetchReservation();
    }, [reservationId]);

    const handlePaymentSimulation = async (success) => {
        setLoading(true);
        setStatus('Traitement en cours...');

        try {
            const response = await apiClient.post(
                `/reservations/${reservationId}/pay?success=${success}`
            );
            const newStatus = response.data.status;
            setStatus(`Paiement ${success ? 'RÉUSSI' : 'ÉCHOUÉ'} ! Statut final: ${newStatus}.`);
            
            // Redirection après 3 secondes (optionnel)
            setTimeout(() => {
                navigate('/my-tickets');
            }, 3000);

        } catch {
            setStatus('Erreur: Impossible de contacter le service de paiement ou réservation invalide.');
        } finally {
            setLoading(false);
        }
    };

    const styles = {
        pageContainer: {
            minHeight: '100vh',
            width: '100%',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            padding: '20px'
        },
        card: {
            backgroundColor: '#2c2c2c',
            padding: '30px',
            borderRadius: '12px',
            width: '100%',
            maxWidth: '500px',
            boxShadow: '0 8px 32px rgba(0, 0, 0, 0.3)',
            border: '1px solid #444',
            color: 'white',
            textAlign: 'center'
        },
        title: {
            fontSize: '24px',
            fontWeight: '600',
            marginBottom: '20px',
            color: '#007bff'
        },
        info: {
            margin: '10px 0',
            fontSize: '16px'
        },
        status: {
            fontWeight: 'bold',
            marginTop: '20px',
            fontSize: '16px'
        },
        buttonGroup: {
            display: 'flex',
            justifyContent: 'center',
            gap: '20px',
            marginTop: '20px'
        },
        button: {
            padding: '12px 20px',
            fontSize: '16px',
            fontWeight: '600',
            border: 'none',
            borderRadius: '6px',
            cursor: 'pointer',
            transition: 'all 0.3s ease'
        },
        successButton: {
            backgroundColor: 'green',
            color: 'white'
        },
        errorButton: {
            backgroundColor: 'red',
            color: 'white'
        },
        disabledButton: {
            opacity: 0.7,
            cursor: 'not-allowed'
        }
    };

    return (
        <div style={styles.pageContainer}>
            <div style={styles.card}>
                <h2 style={styles.title}>Simulation de Paiement</h2>

                <p style={styles.info}><strong>Réservation ID :</strong> {reservationId}</p>
                {reservationDetails && (
                    <p style={styles.info}>
                        <strong>Montant total :</strong> {reservationDetails.totalAmount} €
                    </p>
                )}

                <p style={styles.status}>Statut : {status}</p>

                {(status.includes('Attente') || loading) && (
                    <div style={styles.buttonGroup}>
                        <button
                            style={{ ...styles.button, ...styles.successButton, ...(loading ? styles.disabledButton : {}) }}
                            onClick={() => handlePaymentSimulation(true)}
                            disabled={loading}
                        >
                            {loading ? '...' : 'Simuler SUCCÈS'}
                        </button>
                        <button
                            style={{ ...styles.button, ...styles.errorButton, ...(loading ? styles.disabledButton : {}) }}
                            onClick={() => handlePaymentSimulation(false)}
                            disabled={loading}
                        >
                            {loading ? '...' : 'Simuler ÉCHEC'}
                        </button>
                    </div>
                )}

                {!status.includes('Attente') && !loading && (
                    <p style={{ marginTop: '20px', color: '#aaa' }}>
                        Opération terminée. Vous pouvez vérifier le statut dans votre tableau de tickets.
                    </p>
                )}
            </div>
        </div>
    );
};

export default PaymentPage;
