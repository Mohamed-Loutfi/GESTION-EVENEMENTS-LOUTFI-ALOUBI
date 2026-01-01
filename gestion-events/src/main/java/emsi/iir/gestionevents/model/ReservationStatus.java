package emsi.iir.gestionevents.model;

public enum ReservationStatus {
    PENDING,  // En attente de paiement après la réservation
    PAID,     // Paiement réussi
    CANCELED, // Annulé (par l'utilisateur ou par timeout)
    FAILED    // Paiement échoué
}
