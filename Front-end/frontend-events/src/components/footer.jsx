import React from 'react';

const Footer = () => {
    return (
        <footer
            style={{
                marginTop: '40px',
                padding: '20px',
                textAlign: 'center',
                borderTop: '1px solid #333',
                backgroundColor: '#1e1e1e',
                color: '#aaaaaa',
            }}
        >
            <p style={{ margin: 0 }}>
                © {new Date().getFullYear()} Events — Tous droits réservés.
            </p>
        </footer>
    );
};

export default Footer;
