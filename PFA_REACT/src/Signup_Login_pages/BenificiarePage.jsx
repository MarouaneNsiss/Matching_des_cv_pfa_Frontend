import React, { useState } from 'react';
import 'bootstrap/dist/css/bootstrap.min.css';
import { Link } from "react-router-dom";
import { Spinner } from 'react-bootstrap';
import Swal from 'sweetalert2';
import axios from 'axios';


const BeneficiairePage = ({ onBackToSelection }) => {
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    gender: '',
    telephone: '',
    adresse: '',
  });

  const [isLoading, setIsLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const response = await axios.post("http://localhost:8080/inscription/beneficiaire/register", formData);
      
      if (response.status === 200) {
        Swal.fire({
          title: "Succès !",
          text: "Compte bénéficiaire créé avec succès, veuillez vérifier votre email !",
          icon: "success",
          confirmButtonText: "OK",
        });
      }
    } catch (error) {
      let errorMessage = "Une erreur est survenue, veuillez réessayer.";
      if (error.response && error.response.data) {
        errorMessage = error.response.data.errorMessage || error.response.data;
      } else if (error.request) {
        errorMessage = "Impossible de contacter le serveur. Vérifiez votre connexion.";
      }
    
      Swal.fire({
        title: "Erreur",
        text: errorMessage,
        icon: "error",
        confirmButtonText: "OK",
      });
    } finally {
      setIsLoading(false); // Désactiver le chargement après la réponse
    }
  };

  return (
    <div className="bg-light min-vh-100 d-flex align-items-center justify-content-center py-5">
      <div className="container">
        <div className="card shadow border-0 mx-auto" style={{ maxWidth: '800px', borderRadius: '16px' }}>
          {/* Card Header */}
          <div className="card-header p-4 text-white" style={{ background: 'linear-gradient(135deg, #1a65ee 0%, #0a337f 100%)' }}>
            <div className="d-flex justify-content-between align-items-center mb-3">
              <Link to="/inscription" className="btn btn-outline-light d-flex align-items-center text-decoration-none">
                <i className="bi bi-arrow-left me-2"></i> Retour
              </Link>
              <h2 className="fw-bold fs-4 m-0">Créez Votre Compte</h2>
              <div style={{ width: '40px' }}></div>
            </div>
            <p className="text-center mb-0">
              <i className="bi bi-person-circle me-2"></i>
              Inscription en tant que Bénéficiaire
            </p>
          </div>

          {/* Card Body */}
          <div className="card-body p-4 bg-white">
            <form onSubmit={handleSubmit}>
              {/* Common Fields */}
              <div className="row mb-3">
                <div className="col-md-6 mb-3 mb-md-0">
                  <label htmlFor="firstName" className="form-label fw-medium">Prénom</label>
                  <input
                    type="text"
                    className="form-control p-3 rounded-2"
                    id="firstName"
                    name="firstName"
                    value={formData.firstName}
                    onChange={handleChange}
                    required
                    placeholder="Entrez votre prénom"
                  />
                </div>
                <div className="col-md-6">
                  <label htmlFor="lastName" className="form-label fw-medium">Nom</label>
                  <input
                    type="text"
                    className="form-control p-3 rounded-2"
                    id="lastName"
                    name="lastName"
                    value={formData.lastName}
                    onChange={handleChange}
                    required
                    placeholder="Entrez votre nom"
                  />
                </div>
              </div>

              <div className="mb-3">
                <label htmlFor="email" className="form-label fw-medium">Adresse Email</label>
                <input
                  type="email"
                  className="form-control p-3 rounded-2"
                  id="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                  placeholder="Entrez votre email"
                />
              </div>

              <div className="mb-4">
                <label htmlFor="password" className="form-label fw-medium">Mot de Passe</label>
                <input
                  type="password"
                  className="form-control p-3 rounded-2"
                  id="password"
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  required
                  placeholder="Créez un mot de passe"
                />
              </div>

              {/* Beneficiary specific fields */}
              <h5 className="mb-3 pb-2 text-primary fw-bold border-bottom border-light">
                Informations Personnelles
              </h5>
              <div className="row mb-3">
                <div className="col-md-6">
                  <label htmlFor="telephone" className="form-label fw-medium">Numéro de Téléphone</label>
                  <input
                    type="tel"
                    className="form-control p-3 rounded-2"
                    id="telephone"
                    name="telephone"
                    value={formData.telephone}
                    onChange={handleChange}
                    placeholder="Entrez votre numéro de téléphone"
                  />
                </div>
              </div>
              <div className="mb-3">
                <label htmlFor="adresse" className="form-label fw-medium">Adresse</label>
                <input
                  type="text"
                  className="form-control p-3 rounded-2"
                  id="adresse"
                  name="adresse"
                  value={formData.adresse}
                  onChange={handleChange}
                  placeholder="Entrez votre adresse"
                />
              </div>
              <div className="mb-3">
                <label htmlFor="gender" className="form-label fw-medium">Sexe</label>
                <select
                  className="form-select p-3 rounded-2"
                  id="gender"
                  name="gender"
                  value={formData.gender}
                  onChange={handleChange}
                >
                  <option value="">Sélectionnez votre Sexe</option>
                  <option value="MALE">Homme</option>
                  <option value="FEMALE">Femme</option>
                </select>
              </div>

              {/* Submit Button */}
              <div className="d-grid gap-2">
                <button 
                  type="submit" 
                  className="btn btn-lg text-white fw-bold rounded-2 p-3"
                  style={{ background: 'linear-gradient(to right, #1a65ee, #0a337f)' }}
                  disabled={isLoading}
                >
                  {isLoading ? <Spinner animation="border" size="sm" /> : "Créer un compte"}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BeneficiairePage;
