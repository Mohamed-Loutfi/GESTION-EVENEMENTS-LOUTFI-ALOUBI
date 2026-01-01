import React, { useState, useEffect } from 'react';
import apiClient from '../http-common';

const OrganizerDashboard = () => {
    const [events, setEvents] = useState([]);
    const [formData, setFormData] = useState({ 
        name: '', 
        description: '', 
        location: '', 
        date: '', 
        ticketCapacity: 50,
        unitPrice: 100.0,
        category: 'CONCERT'
    });
    const [editingEventId, setEditingEventId] = useState(null);
    const [message, setMessage] = useState({ text: '', type: '' });
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('list'); // 'list' ou 'form'

    useEffect(() => {
        fetchEvents();
    }, []);

    const fetchEvents = () => {
        setLoading(true);
        apiClient.get('/events')
            .then(response => {
                setEvents(response.data);
                setLoading(false);
            })
            .catch(err => {
                setMessage({ text: 'Erreur de chargement des événements.', type: 'error' });
                setLoading(false);
                console.error("Erreur:", err);
            });
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
           if (name === 'date') {
        if (!value) {
            setDateError("La date est obligatoire.");
        } else {
            const d = new Date(value);

            if (isNaN(d.getTime())) {
                setDateError("Format de date invalide.");
            } else if (d < new Date()) {
                setDateError("La date ne peut pas être dans le passé.");
            } else {
                setDateError("");
            }
        }
    }
        setFormData(prev => ({ 
            ...prev, 
            [name]: name === 'ticketCapacity' || name === 'unitPrice' ? parseFloat(value) || 0 : value 
        }));
    };

    const validateForm = () => {
        if (!formData.name.trim()) {
            setMessage({ text: 'Le nom de l\'événement est requis.', type: 'error' });
            return false;
        }
        
        if (!formData.location.trim()) {
            setMessage({ text: 'Le lieu de l\'événement est requis.', type: 'error' });
            return false;
        }
        
        if (!formData.date || dateError) {
            setMessage({ text: 'La date de l\'événement est requise.', type: 'error' });
            return false;
        }
        
        if (formData.ticketCapacity < 1) {
            setMessage({ text: 'La capacité doit être d\'au moins 1 ticket.', type: 'error' });
            return false;
        }
        
        if (formData.unitPrice < 0) {
            setMessage({ text: 'Le prix ne peut pas être négatif.', type: 'error' });
            return false;
        }
        
        return true;
    };
    const [dateError, setDateError] = useState('');

    const handleSubmit = (e) => {
        e.preventDefault();
        setMessage({ text: '', type: '' });

        if (!validateForm()) {
            return;
        }

        const method = editingEventId ? 'put' : 'post';
        const url = editingEventId ? `/events/${editingEventId}` : '/events';
        
        const eventData = {
            ...formData,
            date: new Date(formData.date).toISOString(),
            ticketCapacity: parseInt(formData.ticketCapacity),
            unitPrice: parseFloat(formData.unitPrice)
        };

        apiClient[method](url, eventData)
            .then(() => {
                setMessage({ 
                    text: `Événement ${editingEventId ? 'modifié' : 'ajouté'} avec succès!`, 
                    type: 'success' 
                });
                setEditingEventId(null);
                setFormData({ 
                    name: '', 
                    description: '', 
                    location: '', 
                    date: '', 
                    ticketCapacity: 50,
                    unitPrice: 100.0,
                    category: 'CONCERT'
                });
                setActiveTab('list');
                fetchEvents();
            })
            .catch(err => {
                const errorDetail = err.response?.data?.message || err.response?.data || 
                    'Échec de la communication API. Vérifiez les droits ou le format des données.';
                setMessage({ text: `Erreur: ${errorDetail}`, type: 'error' });
                console.error("Erreur:", err.response || err);
            });
    };

    const handleEdit = (event) => {
        setEditingEventId(event.id);
        setFormData({ 
            name: event.name, 
            description: event.description || '', 
            location: event.location, 
            date: event.date ? event.date.substring(0, 16) : '', 
            ticketCapacity: event.ticketCapacity || 50,
            unitPrice: event.unitPrice || 100.0,
            category: event.category || 'CONCERT'
        });
        setActiveTab('form');
        setMessage({ text: '', type: '' });
    };

    const handleDelete = (id) => {
        if (window.confirm('Êtes-vous sûr de vouloir supprimer cet événement ? Cette action est irréversible.')) {
            apiClient.delete(`/events/${id}`)
                .then(() => {
                    setMessage({ text: 'Événement supprimé avec succès.', type: 'success' });
                    fetchEvents();
                })
                .catch(err => {
                    setMessage({ text: 'Erreur: Échec de la suppression.', type: 'error' });
                    console.error("Erreur:", err);
                });
        }
    };

    const resetForm = () => {
        setEditingEventId(null);
        setFormData({ 
            name: '', 
            description: '', 
            location: '', 
            date: '', 
            ticketCapacity: 50,
            unitPrice: 100.0,
            category: 'CONCERT'
        });
        setActiveTab('list');
        setMessage({ text: '', type: '' });
    };

    // Styles CSS intégrés
    const styles = {
        pageContainer: {
            minHeight: '100vh',
            width: '100%',
            padding: '30px 20px',
        },
        container: {
            maxWidth: '1400px',
            margin: '0 auto',
            color: 'white'
        },
        header: {
            textAlign: 'center',
            marginBottom: '40px'
        },
        title: {
            fontSize: '36px',
            fontWeight: '800',
            color: '#fff',
            marginBottom: '10px',
            textShadow: '0 2px 4px rgba(0,0,0,0.3)'
        },
        subtitle: {
            fontSize: '16px',
            color: 'rgba(255,255,255,0.9)',
            marginBottom: '30px'
        },
        tabsContainer: {
            display: 'flex',
            gap: '10px',
            marginBottom: '30px',
            backgroundColor: 'rgba(44, 44, 44, 0.8)',
            borderRadius: '15px',
            padding: '10px',
            border: '1px solid #404040'
        },
        tabButton: {
            flex: 1,
            padding: '15px',
            backgroundColor: 'transparent',
            color: '#007bff',
            border: '2px solid #007bff',
            borderRadius: '10px',
            fontSize: '16px',
            fontWeight: '600',
            cursor: 'pointer',
            transition: 'all 0.3s ease'
        },
        tabButtonActive: {
            backgroundColor: '#007bff',
            color: 'white',
            transform: 'scale(1.02)'
        },
        tabButtonHover: {
            backgroundColor: '#0056b3',
            color: 'white',
            borderColor: '#0056b3'
        },
        formCard: {
            backgroundColor: '#2c2c2c',
            borderRadius: '15px',
            padding: '30px',
            boxShadow: '0 8px 32px rgba(0,0,0,0.3)',
            border: '1px solid #404040',
            marginBottom: '30px'
        },
        formTitle: {
            fontSize: '24px',
            fontWeight: '700',
            color: '#007bff',
            marginBottom: '25px',
            textAlign: 'center'
        },
        formGrid: {
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
            gap: '25px'
        },
        formGroup: {
            marginBottom: '20px'
        },
        label: {
            display: 'block',
            marginBottom: '8px',
            color: '#e0e0e0',
            fontSize: '14px',
            fontWeight: '500'
        },
        input: {
            width: '100%',
            padding: '12px 15px',
            borderRadius: '8px',
            border: '1px solid #555',
            backgroundColor: '#333',
            color: 'white',
            fontSize: '14px',
            transition: 'all 0.3s ease',
            boxSizing: 'border-box'
        },
        inputFocus: {
            outline: 'none',
            borderColor: '#007bff',
            boxShadow: '0 0 0 3px rgba(0,123,255,0.25)'
        },
        textarea: {
            width: '100%',
            padding: '12px 15px',
            borderRadius: '8px',
            border: '1px solid #555',
            backgroundColor: '#333',
            color: 'white',
            fontSize: '14px',
            minHeight: '100px',
            resize: 'vertical',
            transition: 'all 0.3s ease'
        },
        select: {
            width: '100%',
            padding: '12px 15px',
            borderRadius: '8px',
            border: '1px solid #555',
            backgroundColor: '#333',
            color: 'white',
            fontSize: '14px',
            cursor: 'pointer'
        },
        buttonGroup: {
            display: 'flex',
            gap: '15px',
            marginTop: '30px',
            gridColumn: '1 / -1'
        },
        submitButton: {
            flex: 1,
            padding: '15px',
            backgroundColor: '#007bff',
            color: 'white',
            border: 'none',
            borderRadius: '10px',
            fontSize: '16px',
            fontWeight: '600',
            cursor: 'pointer',
            transition: 'all 0.3s ease'
        },
        submitButtonHover: {
            backgroundColor: '#0056b3',
            transform: 'scale(1.02)'
        },
        cancelButton: {
            flex: 1,
            padding: '15px',
            backgroundColor: 'transparent',
            color: '#ff4444',
            border: '2px solid #ff4444',
            borderRadius: '10px',
            fontSize: '16px',
            fontWeight: '600',
            cursor: 'pointer',
            transition: 'all 0.3s ease'
        },
        cancelButtonHover: {
            backgroundColor: '#ff4444',
            color: 'white'
        },
        message: {
            padding: '15px',
            borderRadius: '8px',
            textAlign: 'center',
            fontSize: '14px',
            fontWeight: '500',
            marginBottom: '20px'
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
        eventsTable: {
            width: '100%',
            backgroundColor: '#2c2c2c',
            borderRadius: '15px',
            overflow: 'hidden',
            boxShadow: '0 8px 32px rgba(0,0,0,0.3)',
            border: '1px solid #404040'
        },
        tableHeader: {
            backgroundColor: '#3a3a3a',
            color: '#007bff',
            fontSize: '14px',
            fontWeight: '600',
            textTransform: 'uppercase',
            letterSpacing: '0.5px'
        },
        tableRow: {
            transition: 'background-color 0.3s ease'
        },
        tableRowHover: {
            backgroundColor: '#3a3a3a'
        },
        tableCell: {
            padding: '15px',
            color: '#ccc',
            fontSize: '14px',
            borderBottom: '1px solid #404040'
        },
        statusBadge: {
            display: 'inline-block',
            padding: '6px 12px',
            borderRadius: '20px',
            fontSize: '12px',
            fontWeight: '600',
            textTransform: 'uppercase'
        },
        statusActive: {
            backgroundColor: 'rgba(0, 200, 81, 0.2)',
            color: '#00C851',
            border: '1px solid #00C851'
        },
        statusSoldOut: {
            backgroundColor: 'rgba(255, 68, 68, 0.2)',
            color: '#ff4444',
            border: '1px solid #ff4444'
        },
        actionButton: {
            padding: '8px 15px',
            marginRight: '10px',
            borderRadius: '6px',
            fontSize: '13px',
            fontWeight: '600',
            cursor: 'pointer',
            transition: 'all 0.3s ease',
            border: 'none'
        },
        editButton: {
            backgroundColor: 'rgba(0, 123, 255, 0.2)',
            color: '#007bff',
            border: '1px solid #007bff'
        },
        deleteButton: {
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
            padding: '100px 20px'
        },
        statsContainer: {
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
            gap: '20px',
            marginBottom: '30px'
        },
        statCard: {
            backgroundColor: 'rgba(44, 44, 44, 0.8)',
            borderRadius: '12px',
            padding: '20px',
            border: '1px solid #404040',
            textAlign: 'center'
        },
        statValue: {
            fontSize: '32px',
            fontWeight: '800',
            color: '#007bff',
            marginBottom: '10px'
        },
        statLabel: {
            fontSize: '14px',
            color: '#aaa',
            textTransform: 'uppercase',
            letterSpacing: '1px'
        },
        emptyState: {
            textAlign: 'center',
            padding: '60px 20px',
            color: '#aaa',
            backgroundColor: 'rgba(44, 44, 44, 0.8)',
            borderRadius: '15px',
            border: '1px solid #404040',
            marginTop: '20px'
        },
        '@keyframes spin': {
            to: { transform: 'rotate(360deg)' }
        }
    };

    // Calcul des statistiques
    const stats = {
        totalEvents: events.length,
        totalCapacity: events.reduce((sum, event) => sum + (event.ticketCapacity || 0), 0),
        totalAvailable: events.reduce((sum, event) => sum + (event.availableTickets || 0), 0),
        totalSold: events.reduce((sum, event) => sum + ((event.ticketCapacity || 0) - (event.availableTickets || 0)), 0)
    };

    if (loading) {
        return (
            <div style={styles.pageContainer}>
                <div style={styles.container}>
                    <div style={styles.loadingContainer}>
                        <div style={styles.loadingSpinner}></div>
                        <p style={{ marginTop: '20px', color: '#fff' }}>
                            Chargement du tableau de bord...
                        </p>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div style={styles.pageContainer}>
            <div style={styles.container}>
                <div style={styles.header}>
                    <h1 style={styles.title}>Tableau de Bord Organisateur</h1>
                    <p style={styles.subtitle}>
                        Gérez vos événements, consultez les statistiques et créez de nouvelles expériences
                    </p>
                </div>

                {message.text && (
                    <div style={{
                        ...styles.message,
                        ...(message.type === 'success' ? styles.messageSuccess : styles.messageError)
                    }}>
                        {message.text}
                    </div>
                )}

                <div style={styles.statsContainer}>
                    <div style={styles.statCard}>
                        <div style={styles.statValue}>{stats.totalEvents}</div>
                        <div style={styles.statLabel}>Événements</div>
                    </div>
                    <div style={styles.statCard}>
                        <div style={styles.statValue}>{stats.totalCapacity}</div>
                        <div style={styles.statLabel}>Capacité Totale</div>
                    </div>
                    
                    <div style={styles.statCard}>
                        <div style={styles.statValue}>{stats.totalAvailable}</div>
                        <div style={styles.statLabel}>Tickets Disponibles</div>
                    </div>
                </div>

                <div style={styles.tabsContainer}>
                    <button
                        style={{
                            ...styles.tabButton,
                            ...(activeTab === 'list' ? styles.tabButtonActive : {})
                        }}
                        onClick={() => setActiveTab('list')}
                        onMouseEnter={(e) => {
                            if (activeTab !== 'list') {
                                e.target.style.backgroundColor = styles.tabButtonHover.backgroundColor;
                                e.target.style.color = styles.tabButtonHover.color;
                                e.target.style.borderColor = styles.tabButtonHover.borderColor;
                            }
                        }}
                        onMouseLeave={(e) => {
                            if (activeTab !== 'list') {
                                e.target.style.backgroundColor = 'transparent';
                                e.target.style.color = styles.tabButton.color;
                                e.target.style.borderColor = styles.tabButton.borderColor;
                            }
                        }}
                    >
                        📋 Liste des Événements
                    </button>
                    <button
                        style={{
                            ...styles.tabButton,
                            ...(activeTab === 'form' ? styles.tabButtonActive : {})
                        }}
                        onClick={() => setActiveTab('form')}
                        onMouseEnter={(e) => {
                            if (activeTab !== 'form') {
                                e.target.style.backgroundColor = styles.tabButtonHover.backgroundColor;
                                e.target.style.color = styles.tabButtonHover.color;
                                e.target.style.borderColor = styles.tabButtonHover.borderColor;
                            }
                        }}
                        onMouseLeave={(e) => {
                            if (activeTab !== 'form') {
                                e.target.style.backgroundColor = 'transparent';
                                e.target.style.color = styles.tabButton.color;
                                e.target.style.borderColor = styles.tabButton.borderColor;
                            }
                        }}
                    >
                        {editingEventId ? '✏️ Modifier Événement' : '➕ Nouvel Événement'}
                    </button>
                </div>

                {activeTab === 'form' ? (
                    <div style={styles.formCard}>
                        <h2 style={styles.formTitle}>
                            {editingEventId ? 'Modifier l\'Événement' : 'Créer un Nouvel Événement'}
                        </h2>
                        
                        <form onSubmit={handleSubmit}>
                            <div style={styles.formGrid}>
                                <div style={styles.formGroup}>
                                    <label htmlFor="name" style={styles.label}>Nom de l'événement *</label>
                                    <input
                                        id="name"
                                        name="name"
                                        type="text"
                                        placeholder="Ex: Concert de Jazz"
                                        value={formData.name}
                                        onChange={handleChange}
                                        required
                                        style={styles.input}
                                        onFocus={(e) => e.target.style = {...styles.input, ...styles.inputFocus}}
                                        onBlur={(e) => e.target.style = styles.input}
                                    />
                                </div>

                                <div style={styles.formGroup}>
                                    <label htmlFor="location" style={styles.label}>Lieu *</label>
                                    <input
                                        id="location"
                                        name="location"
                                        type="text"
                                        placeholder="Ex: Théâtre National"
                                        value={formData.location}
                                        onChange={handleChange}
                                        required
                                        style={styles.input}
                                        onFocus={(e) => e.target.style = {...styles.input, ...styles.inputFocus}}
                                        onBlur={(e) => e.target.style = styles.input}
                                    />
                                </div>

                                <div style={styles.formGroup}>
                                    <label htmlFor="date" style={styles.label}>Date et Heure *</label>
                                    <input
                                        id="date"
                                        name="date"
                                        type="datetime-local"
                                        value={formData.date}
                                        onChange={handleChange}
                                        required
                                        style={styles.input}
                                    />
                                    {dateError && (
                                            <p style={{ color: "#ff4444", marginTop: "5px", fontSize: "13px" }}>
                                                {dateError}
                                            </p>
                        )}
                                    
                                </div>

                                

                                <div style={styles.formGroup}>
                                    <label htmlFor="ticketCapacity" style={styles.label}>
                                        Capacité (nombre de tickets) *
                                    </label>
                                    <input
                                        id="ticketCapacity"
                                        name="ticketCapacity"
                                        type="number"
                                        min="1"
                                        step="1"
                                        value={formData.ticketCapacity}
                                        onChange={handleChange}
                                        required
                                        style={styles.input}
                                        onFocus={(e) => e.target.style = {...styles.input, ...styles.inputFocus}}
                                        onBlur={(e) => e.target.style = styles.input}
                                    />
                                </div>

                                <div style={styles.formGroup}>
                                    <label htmlFor="unitPrice" style={styles.label}>
                                        Prix unitaire (MAD) *
                                    </label>
                                    <input
                                        id="unitPrice"
                                        name="unitPrice"
                                        type="number"
                                        min="0"
                                        step="0.01"
                                        value={formData.unitPrice}
                                        onChange={handleChange}
                                        required
                                        style={styles.input}
                                        onFocus={(e) => e.target.style = {...styles.input, ...styles.inputFocus}}
                                        onBlur={(e) => e.target.style = styles.input}
                                    />
                                </div>

                                <div style={{ ...styles.formGroup, gridColumn: '1 / -1' }}>
                                    <label htmlFor="description" style={styles.label}>Description</label>
                                    <textarea
                                        id="description"
                                        name="description"
                                        placeholder="Décrivez votre événement..."
                                        value={formData.description}
                                        onChange={handleChange}
                                        style={styles.textarea}
                                        onFocus={(e) => e.target.style = {...styles.textarea, ...styles.inputFocus}}
                                        onBlur={(e) => e.target.style = styles.textarea}
                                    />
                                </div>

                                <div style={styles.buttonGroup}>
                                    <button
                                        type="submit"
                                        style={styles.submitButton}
                                        onMouseEnter={(e) => {
                                            e.target.style.backgroundColor = styles.submitButtonHover.backgroundColor;
                                            e.target.style.transform = styles.submitButtonHover.transform;
                                        }}
                                        onMouseLeave={(e) => {
                                            e.target.style.backgroundColor = styles.submitButton.backgroundColor;
                                            e.target.style.transform = 'none';
                                        }}
                                    >
                                        {editingEventId ? 'Sauvegarder les modifications' : 'Créer l\'événement'}
                                    </button>
                                    
                                    <button
                                        type="button"
                                        style={styles.cancelButton}
                                        onClick={resetForm}
                                        onMouseEnter={(e) => {
                                            e.target.style.backgroundColor = styles.cancelButtonHover.backgroundColor;
                                            e.target.style.color = styles.cancelButtonHover.color;
                                        }}
                                        onMouseLeave={(e) => {
                                            e.target.style.backgroundColor = styles.cancelButton.backgroundColor;
                                            e.target.style.color = styles.cancelButton.color;
                                        }}
                                    >
                                        Annuler
                                    </button>
                                </div>
                            </div>
                        </form>
                    </div>
                ) : (
                    <>
                        {events.length === 0 ? (
                            <div style={styles.emptyState}>
                                <div style={{ fontSize: '60px', marginBottom: '20px' }}>📭</div>
                                <h3 style={{ color: '#fff', marginBottom: '10px' }}>Aucun événement</h3>
                                <p style={{ color: '#aaa', marginBottom: '20px' }}>
                                    Vous n'avez pas encore créé d'événement.
                                </p>
                                <button
                                    style={styles.tabButton}
                                    onClick={() => setActiveTab('form')}
                                    onMouseEnter={(e) => {
                                        e.target.style.backgroundColor = styles.tabButtonHover.backgroundColor;
                                        e.target.style.color = styles.tabButtonHover.color;
                                        e.target.style.borderColor = styles.tabButtonHover.borderColor;
                                    }}
                                    onMouseLeave={(e) => {
                                        e.target.style.backgroundColor = 'transparent';
                                        e.target.style.color = styles.tabButton.color;
                                        e.target.style.borderColor = styles.tabButton.borderColor;
                                    }}
                                >
                                    Créer votre premier événement
                                </button>
                            </div>
                        ) : (
                            <div style={styles.eventsTable}>
                                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                                    <thead>
                                        <tr style={styles.tableHeader}>
                                            <th style={{ ...styles.tableCell, width: '20%' }}>Nom</th>
                                            <th style={{ ...styles.tableCell, width: '15%' }}>Date</th>
                                            <th style={{ ...styles.tableCell, width: '15%' }}>Lieu</th>
                                            <th style={{ ...styles.tableCell, width: '10%' }}>Prix</th>
                                            <th style={{ ...styles.tableCell, width: '10%' }}>Capacité</th>
                                            <th style={{ ...styles.tableCell, width: '10%' }}>Disponible</th>
                                            <th style={{ ...styles.tableCell, width: '10%' }}>Statut</th>
                                            <th style={{ ...styles.tableCell, width: '10%' }}>Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {events.map(event => {
                                            const isSoldOut = (event.availableTickets || 0) <= 0;
                                            const isPast = new Date(event.date) < new Date();
                                            
                                            return (
                                                <tr 
                                                    key={event.id} 
                                                    style={styles.tableRow}
                                                    onMouseEnter={(e) => e.currentTarget.style.backgroundColor = styles.tableRowHover.backgroundColor}
                                                    onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                                                >
                                                    <td style={styles.tableCell}>
                                                        <strong style={{ color: '#fff' }}>{event.name}</strong>
                                                        {event.description && (
                                                            <div style={{ fontSize: '12px', color: '#888', marginTop: '5px' }}>
                                                                {event.description.length > 50 
                                                                    ? `${event.description.substring(0, 50)}...`
                                                                    : event.description}
                                                            </div>
                                                        )}
                                                    </td>
                                                    <td style={styles.tableCell}>
                                                        {new Date(event.date).toLocaleDateString('fr-FR', {
                                                            day: '2-digit',
                                                            month: 'short',
                                                            year: 'numeric',
                                                            hour: '2-digit',
                                                            minute: '2-digit'
                                                        })}
                                                    </td>
                                                    <td style={styles.tableCell}>{event.location}</td>
                                                    <td style={styles.tableCell}>
                                                        <strong style={{ color: '#00C851' }}>
                                                            {event.unitPrice ? `${event.unitPrice.toFixed(2)} MAD` : 'Gratuit'}
                                                        </strong>
                                                    </td>
                                                    <td style={styles.tableCell}>{event.ticketCapacity}</td>
                                                    <td style={styles.tableCell}>
                                                        <span style={{ 
                                                            color: event.availableTickets <= 10 ? '#ff4444' : '#00C851',
                                                            fontWeight: '600'
                                                        }}>
                                                            {event.availableTickets}
                                                        </span>
                                                    </td>
                                                    <td style={styles.tableCell}>
                                                        <span style={{
                                                            ...styles.statusBadge,
                                                            ...(isSoldOut ? styles.statusSoldOut : 
                                                                isPast ? { backgroundColor: '#666', color: '#ccc' } : 
                                                                styles.statusActive)
                                                        }}>
                                                            {isSoldOut ? 'Épuisé' : 
                                                             isPast ? 'Terminé' : 
                                                             'Actif'}
                                                        </span>
                                                    </td>
                                                    <td style={styles.tableCell}>
                                                        <button
                                                            onClick={() => handleEdit(event)}
                                                            style={{
                                                                ...styles.actionButton,
                                                                ...styles.editButton
                                                            }}
                                                            onMouseEnter={(e) => {
                                                                e.target.style.backgroundColor = '#007bff';
                                                                e.target.style.color = 'white';
                                                            }}
                                                            onMouseLeave={(e) => {
                                                                e.target.style.backgroundColor = styles.editButton.backgroundColor;
                                                                e.target.style.color = styles.editButton.color;
                                                            }}
                                                        >
                                                            Modifier
                                                        </button>
                                                        <button
                                                            onClick={() => handleDelete(event.id)}
                                                            style={{
                                                                ...styles.actionButton,
                                                                ...styles.deleteButton
                                                            }}
                                                            onMouseEnter={(e) => {
                                                                e.target.style.backgroundColor = '#ff4444';
                                                                e.target.style.color = 'white';
                                                            }}
                                                            onMouseLeave={(e) => {
                                                                e.target.style.backgroundColor = styles.deleteButton.backgroundColor;
                                                                e.target.style.color = styles.deleteButton.color;
                                                            }}
                                                        >
                                                            Supprimer
                                                        </button>
                                                    </td>
                                                </tr>
                                            );
                                        })}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </>
                )}
            </div>
        </div>
    );
};

export default OrganizerDashboard;