import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import 'bootstrap/dist/css/bootstrap.min.css';

const RoleSelectionPage = ({ onRoleSelect }) => {
  const [fadeIn, setFadeIn] = useState(false);

  // Animation effect when component mounts
  useEffect(() => {
    setFadeIn(true);
  }, []);

  // Container style with background
  const containerStyle = {
    background: 'linear-gradient(135deg, #f5f7fa 0%, #e4e8ed 100%)',
    minHeight: '100vh',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '40px 0',
    transition: 'all 0.5s ease'
  };

  // Card style with animation
  const cardStyle = {
    borderRadius: '16px',
    overflow: 'hidden',
    boxShadow: '0 15px 30px rgba(0, 0, 0, 0.1), 0 5px 15px rgba(0, 0, 0, 0.07)',
    transition: 'all 0.5s ease',
    opacity: fadeIn ? '1' : '0',
    transform: fadeIn ? 'translateY(0)' : 'translateY(20px)',
    maxWidth: '600px',
    width: '100%',
    margin: '0 auto',
    border: 'none'
  };

  // Role card styles
  const roleCardStyle = {
    padding: '30px',
    margin: '10px',
    borderRadius: '12px',
    border: 'none',
    cursor: 'pointer',
    transition: 'all 0.3s ease',
    boxShadow: '0 5px 15px rgba(0,0,0,0.05)',
  };

  const beneficiaryCardStyle = {
    ...roleCardStyle,
    background: 'linear-gradient(135deg, #e9f2ff 0%, #d7e6ff 100%)',
    border: '2px solid transparent',
  };

  const recruiterCardStyle = {
    ...roleCardStyle,
    background: 'linear-gradient(135deg, #fff0e6 0%, #ffe4cc 100%)',
    border: '2px solid transparent',
  };

  return (
    <div style={containerStyle}>
      <div className="container">
        <div className="card" style={cardStyle}>
          <div className="card-header text-center p-4">
            <h2 style={{ fontWeight: '700', fontSize: '28px' }}>Bienvenue</h2>
            <p className="mb-0">Veuillez sélectionner votre profil pour continuer</p>
          </div>
          
          <div className="card-body p-4">
            <div className="row">
              <div className="col-md-6">
                <div 
                  className="card h-100" 
                  style={beneficiaryCardStyle}
                  onClick={() => onRoleSelect('beneficiary')}
                >
                  <Link to="/inscription/beneficiaire/register" style={{ textDecoration: 'none' }}>

                  <div className="card-body text-center">
                      <div className="mb-3">
                        <i className="bi bi-person-circle" style={{ fontSize: '48px', color: '#1a65ee',textDecoration:'none'}}></i>
                      </div>
                      <h4 style={{ color: '#1a65ee', fontWeight: '600' }}>Bénéficiaire</h4>
                      <p className="text-muted">Rejoignez en tant que personne cherchant des opportunités.</p>
                  </div>
                  </Link>
                </div>
              </div>

              <div className="col-md-6">
                <div 
                  className="card h-100" 
                  style={recruiterCardStyle}
                  onClick={() => onRoleSelect('recruiter')}
                >
                  <Link to="/inscription/recruteur/register" style={{ textDecoration: 'none' }}>
                  <div className="card-body text-center">
                    <div className="mb-3">
                      <i className="bi bi-building" style={{ fontSize: '48px', color: '#ff7e20' }}></i>
                    </div>
                    <h4 style={{ color: '#ff7e20', fontWeight: '600' }}>Recruteur</h4>
                    <p className="text-muted">Rejoignez en tant qu'entreprise à la recherche de talents.</p>
                  </div>
                  </Link>
                </div>
              </div>
            </div>
          </div>
          
          <div className="card-footer p-4 text-center" style={{ background: '#f8f9fa' }}>
             <p className="mb-0" style={{ fontSize: '15px' }}>
               Vous avez déjà un compte? 
                <Link to="/Login" 
                 style={{ 
                   color: 'red',
                   textDecoration: 'none',
                   fontWeight: '500',
                   transition: 'all 0.3s ease'
                   }}
                >
                   Se Connecter
                </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RoleSelectionPage;
