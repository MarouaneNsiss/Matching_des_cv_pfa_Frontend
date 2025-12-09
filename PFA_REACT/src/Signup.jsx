import React, { useState, useEffect } from 'react';
import 'bootstrap/dist/css/bootstrap.min.css';

const SignupPage = () => {
  const [userType, setUserType] = useState('beneficiary');
  const [formData, setFormData] = useState({
    prénom: '',
    nom: '',
    email: '',
    motDePasse: '',
    // Beneficiary fields
    genre: '',
    dateDeNaissance: '',
    téléphone: '',
    adresse: '',
    
    // Recruiter fields
    entreprise: '',
    fonction: '',
    industrie: '',
    nombreEmployés: '',
    siteWeb: '',
    logo: '',
    fonctionProfessionnelle: '',
    pays: '',
  });
  const [formSubmitted, setFormSubmitted] = useState(false);
  const [fadeIn, setFadeIn] = useState(false);

  // Animation effect when component mounts
  useEffect(() => {
    setFadeIn(true);
  }, []);
  
  // Animation effect when user type changes
  useEffect(() => {
    setFadeIn(false);
    const timer = setTimeout(() => setFadeIn(true), 300);
    return () => clearTimeout(timer);
  }, [userType]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setFormSubmitted(true);
    setTimeout(() => {
      console.log('Formulaire soumis:', formData);
      alert('Compte créé avec succès !');
      setFormSubmitted(false);
    }, 1500);
  };

  // Common styles
  const containerStyle = {
    background: 'linear-gradient(135deg, #f5f7fa 0%, #e4e8ed 100%)',
    minHeight: '100vh',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '40px 0',
    transition: 'all 0.5s ease'
  };
  
  const cardStyle = {
    borderRadius: '16px',
    overflow: 'hidden',
    boxShadow: '0 15px 30px rgba(0, 0, 0, 0.1), 0 5px 15px rgba(0, 0, 0, 0.07)',
    transition: 'all 0.5s ease',
    opacity: fadeIn ? '1' : '0',
    transform: fadeIn ? 'translateY(0)' : 'translateY(20px)',
    maxWidth: '800px',
    width: '100%',
    margin: '0 auto',
    border: 'none'
  };
  
  const formContentStyle = {
    transition: 'all 0.4s ease',
    opacity: fadeIn ? '1' : '0',
    transform: fadeIn ? 'translateY(0)' : 'translateY(10px)'
  };

  // Gradient styles
  const blueGradient = {
    background: 'linear-gradient(135deg, #1a65ee 0%, #0a337f 100%)',
    color: 'white',
    padding: '30px 20px',
    borderRadius: '0'
  };

  const orangeGradient = {
    background: 'linear-gradient(135deg, #ff7e20 0%, #cb4e00 100%)',
    color: 'white',
    padding: '30px 20px',
    borderRadius: '0'
  };
  
  // Button styles
  const blueButtonStyle = {
    background: 'linear-gradient(to right, #1a65ee, #0a337f)',
    color: 'white',
    padding: '12px 24px',
    border: 'none',
    borderRadius: '8px',
    fontWeight: '600',
    boxShadow: '0 4px 10px rgba(26, 101, 238, 0.3)',
    transition: 'all 0.3s ease'
  };
  
  const orangeButtonStyle = {
    background: 'linear-gradient(to right, #ff7e20, #cb4e00)',
    color: 'white',
    padding: '12px 24px',
    border: 'none',
    borderRadius: '8px',
    fontWeight: '600',
    boxShadow: '0 4px 10px rgba(255, 126, 32, 0.3)',
    transition: 'all 0.3s ease'
  };

  // Input hover effect
  const inputStyle = {
    transition: 'all 0.3s ease',
    borderRadius: '8px',
    padding: '12px 16px',
    border: '1px solid #dee2e6'
  };
  
  // Toggle button styles
  const toggleButtonStyle = {
    background: 'transparent',
    border: '2px solid white',
    borderRadius: '30px',
    color: 'white',
    padding: '8px 18px',
    margin: '0 5px',
    transition: 'all 0.3s ease',
    fontWeight: '500'
  };
  
  const activeToggleStyle = {
    background: 'white',
    color: userType === 'beneficiary' ? '#1a65ee' : '#ff7e20',
    borderColor: 'white'
  };

  return (
    <div style={containerStyle}>
      <div className="container">
        <div className="card" style={cardStyle}>
          {/* Card Header */}
          <div className="card-header p-4" style={userType === 'beneficiary' ? blueGradient : orangeGradient}>
            <h2 className="text-center mb-4" style={{ fontWeight: '700', fontSize: '28px' }}>Créez Votre Compte</h2>
            
            {/* Toggle Buttons */}
            <div className="d-flex justify-content-center mb-2">
              <button
                type="button"
                style={{ ...toggleButtonStyle, ...(userType === 'beneficiary' ? activeToggleStyle : {}) }}
                onClick={() => setUserType('beneficiary')}
              >
                <i className="bi bi-person me-2"></i>Bénéficiaire
              </button>
              <button
                type="button"
                style={{ ...toggleButtonStyle, ...(userType === 'recruiter' ? activeToggleStyle : {}) }}
                onClick={() => setUserType('recruiter')}
              >
                <i className="bi bi-building me-2"></i>Recruteur
              </button>
            </div>
          </div>
          
          {/* Card Body */}
          <div className="card-body p-4" style={{ background: '#ffffff' }}>
            <div style={formContentStyle}>
              <form onSubmit={handleSubmit}>
                {/* Common Fields */}
                <div className="row mb-3">
                  <div className="col-md-6 mb-3 mb-md-0">
                    <label htmlFor="prénom" className="form-label" style={{ fontWeight: '500' }}>Prénom</label>
                    <input
                      type="text"
                      className="form-control"
                      id="prénom"
                      name="prénom"
                      value={formData.prénom}
                      onChange={handleChange}
                      required
                      style={inputStyle}
                      placeholder="Entrez votre prénom"
                    />
                  </div>
                  <div className="col-md-6">
                    <label htmlFor="nom" className="form-label" style={{ fontWeight: '500' }}>Nom</label>
                    <input
                      type="text"
                      className="form-control"
                      id="nom"
                      name="nom"
                      value={formData.nom}
                      onChange={handleChange}
                      required
                      style={inputStyle}
                      placeholder="Entrez votre nom"
                    />
                  </div>
                </div>

                <div className="mb-3">
                  <label htmlFor="email" className="form-label" style={{ fontWeight: '500' }}>Adresse Email</label>
                  <input
                    type="email"
                    className="form-control"
                    id="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    required
                    style={inputStyle}
                    placeholder="Entrez votre email"
                  />
                </div>

                <div className="mb-4">
                  <label htmlFor="motDePasse" className="form-label" style={{ fontWeight: '500' }}>Mot de Passe</label>
                  <input
                    type="password"
                    className="form-control"
                    id="motDePasse"
                    name="motDePasse"
                    value={formData.motDePasse}
                    onChange={handleChange}
                    required
                    style={inputStyle}
                    placeholder="Créez un mot de passe"
                  />
                </div>

                {/* Dynamic Fields based on user type with animation */}
                <div style={{
                  transition: 'all 0.5s ease',
                  opacity: fadeIn ? '1' : '0',
                  transform: fadeIn ? 'translateY(0)' : 'translateY(10px)',
                  marginBottom: '24px'
                }}>
                  {userType === 'beneficiary' ? (
                    <>
                      <h5 style={{ 
                        marginBottom: '20px', 
                        color: '#1a65ee', 
                        fontWeight: '600',
                        borderBottom: '2px solid #e6eeff',
                        paddingBottom: '10px' 
                      }}>
                        Informations Personnelles
                      </h5>
                      <div className="row mb-3">
                        <div className="col-md-6 mb-3 mb-md-0">
                          <label htmlFor="dateDeNaissance" className="form-label" style={{ fontWeight: '500' }}>Date de Naissance</label>
                          <input
                            type="date"
                            className="form-control"
                            id="dateDeNaissance"
                            name="dateDeNaissance"
                            value={formData.dateDeNaissance}
                            onChange={handleChange}
                            style={inputStyle}
                          />
                        </div>
                        <div className="col-md-6">
                          <label htmlFor="téléphone" className="form-label" style={{ fontWeight: '500' }}>Numéro de Téléphone</label>
                          <input
                            type="tel"
                            className="form-control"
                            id="téléphone"
                            name="téléphone"
                            value={formData.téléphone}
                            onChange={handleChange}
                            style={inputStyle}
                            placeholder="Entrez votre numéro de téléphone"
                          />
                        </div>
                      </div>
                      <div className="mb-3">
                        <label htmlFor="adresse" className="form-label" style={{ fontWeight: '500' }}>Adresse</label>
                        <input
                          type="text"
                          className="form-control"
                          id="adresse"
                          name="adresse"
                          value={formData.adresse}
                          onChange={handleChange}
                          style={inputStyle}
                          placeholder="Entrez votre adresse"
                        />
                      </div>
                      <div className="mb-3">
                        <label htmlFor="genre" className="form-label" style={{ fontWeight: '500' }}>Genre</label>
                        <select
                          className="form-select"
                          id="genre"
                          name="genre"
                          value={formData.genre}
                          onChange={handleChange}
                          style={inputStyle}
                        >
                          <option value="">Sélectionnez votre genre</option>
                          <option value="homme">Homme</option>
                          <option value="femme">Femme</option>
                          <option value="autre">Autre</option>
                          <option value="prefere_ne_pas_dire">Préfère ne pas dire</option>
                        </select>
                      </div>
                    </>
                  ) : (
                    <>
                      <h5 style={{ 
                        marginBottom: '20px', 
                        color: '#ff7e20', 
                        fontWeight: '600',
                        borderBottom: '2px solid #fff0e6',
                        paddingBottom: '10px' 
                      }}>
                        Informations de l'Entreprise
                      </h5>
                      <div className="mb-3">
                        <label htmlFor="entreprise" className="form-label" style={{ fontWeight: '500' }}>Nom de l'Entreprise</label>
                        <input
                          type="text"
                          className="form-control"
                          id="entreprise"
                          name="entreprise"
                          value={formData.entreprise}
                          onChange={handleChange}
                          style={inputStyle}
                          placeholder="Entrez le nom de votre entreprise"
                        />
                      </div>
                      <div className="mb-3">
                        <label htmlFor="fonctionProfessionnelle" className="form-label" style={{ fontWeight: '500' }}>Votre Fonction</label>
                        <input
                          type="text"
                          className="form-control"
                          id="fonctionProfessionnelle"
                          name="fonctionProfessionnelle"
                          value={formData.fonctionProfessionnelle}
                          onChange={handleChange}
                          style={inputStyle}
                          placeholder="Entrez votre titre de poste"
                        />
                      </div>
                      <div className="mb-3">
                        <label htmlFor="industrie" className="form-label" style={{ fontWeight: '500' }}>Secteur d'Activité</label>
                        <select
                          className="form-select"
                          id="industrie"
                          name="industrie"
                          value={formData.industrie}
                          onChange={handleChange}
                          style={inputStyle}
                        >
                          <option value="">Sélectionnez votre secteur</option>
                          <option value="technologie">Technologie</option>
                          <option value="sante">Santé</option>
                          <option value="finance">Finance</option>
                          <option value="education">Éducation</option>
                          <option value="commerce">Commerce</option>
                          <option value="fabrication">Fabrication</option>
                          <option value="autre">Autre</option>
                        </select>
                      </div>
                      <div className="mb-3">
                        <label htmlFor="pays" className="form-label" style={{ fontWeight: '500' }}>Pays</label>
                        <input
                          type="text"
                          className="form-control"
                          id="pays"
                          name="pays"
                          value={formData.pays}
                          onChange={handleChange}
                          style={inputStyle}
                          placeholder="Entrez le pays"
                        />
                      </div>
                      <div className="mb-3">
                        <label htmlFor="nombreEmployés" className="form-label" style={{ fontWeight: '500' }}>Nombre d'Employés</label>
                        <select
                          className="form-select"
                          id="nombreEmployés"
                          name="nombreEmployés"
                          value={formData.nombreEmployés}
                          onChange={handleChange}
                          style={inputStyle}
                        >
                          <option value="">Sélectionnez la taille de l'entreprise</option>
                          <option value="1-10">1-10</option>
                          <option value="11-50">11-50</option>
                          <option value="51-200">51-200</option>
                          <option value="201-500">201-500</option>
                          <option value="501-1000">501-1000</option>
                          <option value="1001+">1001+</option>
                        </select>
                      </div>
                    </>
                  )}
                </div>

                <div className="form-check mb-4">
                  <input
                    className="form-check-input"
                    type="checkbox"
                    id="termsCheck"
                    required
                    style={{ 
                      borderColor: userType === 'beneficiary' ? '#1a65ee' : '#ff7e20',
                      width: '18px',
                      height: '18px'
                    }}
                  />
                  <label className="form-check-label ms-2" htmlFor="termsCheck">
                    J'accepte les <a href="#" style={{ 
                      color: userType === 'beneficiary' ? '#1a65ee' : '#ff7e20',
                      textDecoration: 'none',
                      fontWeight: '500'
                    }}>Conditions Générales</a>
                  </label>
                </div>

                {/* Submit Button with animation */}
                <div className="d-grid gap-2">
                  <button 
                    type="submit" 
                    className="btn btn-lg"
                    style={userType === 'beneficiary' ? blueButtonStyle : orangeButtonStyle}
                    disabled={formSubmitted}
                  >
                    {formSubmitted ? (
                      <>
                        <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                        Création du Compte...
                      </>
                    ) : (
                      'Créer un Compte'
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
          
          <div className="card-footer p-4 text-center" style={{ background: '#f8f9fa' }}>
            <p className="mb-0" style={{ fontSize: '15px' }}>
              Vous avez déjà un compte? <a 
                href="#" 
                style={{ 
                  color: userType === 'beneficiary' ? '#1a65ee' : '#ff7e20',
                  textDecoration: 'none',
                  fontWeight: '500',
                  transition: 'all 0.3s ease'
                }}
              >
                Se Connecter
              </a>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

// For Bootstrap Icons
const BootstrapIcons = () => {
  return (
    <link 
      rel="stylesheet" 
      href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.10.0/font/bootstrap-icons.css"
    />
  );
};

// Wrapper component that includes Bootstrap Icons
const SignupPageWithIcons = () => {
  return (
    <>
      <BootstrapIcons />
      <SignupPage />
    </>
  );
};

export default SignupPageWithIcons;