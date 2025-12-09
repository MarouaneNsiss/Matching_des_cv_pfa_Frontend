import React, { useState , useEffect} from 'react';
import axios from 'axios';
import 'bootstrap/dist/css/bootstrap.min.css';
import { Link } from 'react-router-dom'; // Import nécessaire pour Link
import Swal from 'sweetalert2';
import { Spinner } from 'react-bootstrap'; // Ajout de l'import manquant
import { Country, City } from 'country-state-city';

const PageRecruteur = ({ onBackToSelection }) => {
  const [formData, setFormData] = useState({
    prenom: '',
    nom: '',
    email: '',
    telephone:'',
    password: '',
    gender:'',
    entreprise: '',
    ville:'',
    adresse:'',
    number_employees: '',
    site: '',
    logo: '',
    jobFunction: '',
    pays: '',
  });
  const [isLoading, setIsLoading] = useState(false);
  const [pays, setPays] = useState([]);
  const [villes, setVilles] = useState([]);
  const [selectedPays, setSelectedPays] = useState('');
  useEffect(() => {
    const countryList = Country.getAllCountries().map(country => ({
      name: country.name,
      code: country.isoCode
    })).sort((a, b) => a.name.localeCompare(b.name));
    
    setPays(countryList);
  }, []);
  
  useEffect(() => {
    if (selectedPays) {
      // Find the country code from the selected country name
      const selectedCountry = Country.getAllCountries().find(
        country => country.name === selectedPays
      );
      
      if (selectedCountry) {
        const cityList = City.getCitiesOfCountry(selectedCountry.isoCode)
          .map(city => city.name);
        setVilles(cityList);
      } else {
        setVilles([]);
      }
    }
  }, [selectedPays]);
  const handleChange = (e) => {
    const { name, value, files } = e.target;
    if (name === 'logo' && files && files[0]) {
      setFormData({ ...formData, [name]: files[0] });
    } 
    else if (name === 'pays') {
      setSelectedPays(value);
      setFormData({ ...formData, pays: value, ville: '' }); // Reset la ville
    }else {
      setFormData({ ...formData, [name]: value });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true)
    try {
      const response = await axios.post("http://localhost:8080/inscription/recruteur/register", recruteurDTO, {
        headers: {
          "Content-Type": "multipart/form-data", // Important pour envoyer des fichiers
        },
      });
      
      if (response.status === 200) {
        Swal.fire({
          title: "Succès !",
          text: "Compte recruteur créé avec succès,veuillez verifier votre email !",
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
      title: "Erreur !",
      text: errorMessage,
      icon: "error",
      confirmButtonText: "OK",
    });
  }finally {
    setIsLoading(false); // Désactiver le chargement après la réponse
  }
  };
  

  return (
    <div className="bg-light min-vh-100 py-5">
      <div className="container">
        <div className="card shadow border-0 mx-auto" style={{ maxWidth: '800px' }}>
          {/* Header */}
          <div className="card-header p-4" style={{ backgroundColor: '#ff7e20', color: 'white' }}>
            <div className="d-flex justify-content-between align-items-center mb-3">
              <Link to="/inscription" className="btn btn-outline-light d-flex align-items-center text-decoration-none">
                <i className="bi bi-arrow-left me-2"></i> Retour
              </Link>
              <h2 className="fw-bold fs-4 m-0">Créez Votre Compte</h2>
              <div style={{ width: '40px' }}></div>
            </div>
            <p className="text-center mb-0">
              <i className="bi bi-building me-2"></i>
              Inscription en tant que Recruteur
            </p>
          </div>
          
          {/* Body */}
          <div className="card-body p-4">
            <form onSubmit={handleSubmit}>
              {/* Personal Info */}
              <div className="row mb-3">
                <div className="col-md-6 mb-3 mb-md-0">
                  <label htmlFor="prenom" className="form-label fw-medium">Prénom</label>
                  <input type="text" className="form-control" id="prenom" name="prenom" 
                    value={formData.prenom} onChange={handleChange} required
                    placeholder="Entrez votre prénom" />
                </div>
                <div className="col-md-6">
                  <label htmlFor="nom" className="form-label fw-medium">Nom</label>
                  <input type="text" className="form-control" id="nom" name="nom" 
                    value={formData.nom} onChange={handleChange} required
                    placeholder="Entrez votre nom" />
                </div>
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
                  <option value="MALE">MALE</option>
                  <option value="FEMALE">FEMALE</option>
                  
                </select>
              </div>
              <div className="mb-3">
                <label htmlFor="email" className="form-label fw-medium">Adresse Email</label>
                <input type="email" className="form-control" id="email" name="email" 
                  value={formData.email} onChange={handleChange} required
                  placeholder="Entrez votre email professionnel" />
              </div>
              <div className="mb-3">
                <label htmlFor="telephone" className="form-label fw-medium">Télephone</label>
                <input type="telephone" className="form-control" id="telephone" name="telephone" 
                  value={formData.telephone} onChange={handleChange} required
                  placeholder="Entrez votre Numéro de téléphone" />
              </div>
              <div className="mb-4">
                <label htmlFor="password" className="form-label fw-medium">Mot de Passe</label>
                <input type="password" className="form-control" id="password" name="password" 
                  value={formData.password} onChange={handleChange} required
                  placeholder="Créez un mot de passe" />
              </div>
              
              {/* Company Info */}
              <h5 className="mb-3 pb-2 text-warning border-bottom border-warning">Informations de l'Entreprise</h5>
              
              <div className="mb-3">
                <label htmlFor="entreprise" className="form-label fw-medium">Nom de l'Entreprise</label>
                <input type="text" className="form-control" id="entreprise" name="entreprise" 
                  value={formData.entreprise} onChange={handleChange} required
                  placeholder="Entrez le nom de votre entreprise" />
              </div>
               {/* Sélection du pays */}
      <div className="mb-3">
        <label htmlFor="pays" className="form-label fw-medium">Pays</label>
        <select
          className="form-select"
          id="pays"
          name="pays"
          value={formData.pays}
          onChange={handleChange}
          required
        >
          <option value="">Sélectionnez un pays</option>
          {pays.map((country) => (
            <option key={country.code} value={country.name}>
              {country.name}
            </option>
          ))}
        </select>
      </div>

      {/* Sélection de la ville */}
      <div className="mb-3">
        <label htmlFor="ville" className="form-label fw-medium">Ville</label>
        <select
          className="form-select"
          id="ville"
          name="ville"
          value={formData.ville}
          onChange={handleChange}
          disabled={!selectedPays || villes.length === 0}
          required
        >
          <option value="">Sélectionnez une ville</option>
          {villes.map((city, index) => (
            <option key={index} value={city}>
              {city}
            </option>
          ))}
        </select>
      </div>
              
              <div className="mb-3">
                <label htmlFor="ville" className="form-label fw-medium">Adresse </label>
                <input type="text" className="form-control" id="adresse" name="adresse" 
                  value={formData.adresse} onChange={handleChange} required
                  placeholder="Entrez l'adresse de l'entreprise" />
              </div>
              <div className="mb-3">
                <label htmlFor="jobFunction" className="form-label fw-medium">Votre Fonction</label>
                <input type="text" className="form-control" id="jobFunction" 
                  name="jobFunction" value={formData.jobFunction} 
                  onChange={handleChange} required
                  placeholder="Entrez votre titre de poste" />
              </div>
              
            
              
              <div className="mb-3">
                <label htmlFor="number_employees" className="form-label fw-medium">Nombre d'Employés</label>
                <select className="form-select" id="number_employees" name="number_employees"
                  value={formData.number_employees} onChange={handleChange}>
                  <option value="">Sélectionnez la taille de l'entreprise</option>
                  <option value="1-10">1-10</option>
                  <option value="11-50">11-50</option>
                  <option value="51-200">51-200</option>
                  <option value="201-500">201-500</option>
                  <option value="501-1000">501-1000</option>
                  <option value="1001+">1001+</option>
                </select>
              </div>

              <div className="mb-3">
                <label htmlFor="site" className="form-label fw-medium">Site Web (optionnel)</label>
                <input type="url" className="form-control" id="site" name="site"
                  value={formData.site} onChange={handleChange}
                  placeholder="Entrez l'URL de votre site web" />
              </div>

              <div className="mb-3">
                <label htmlFor="logo" className="form-label fw-medium">Logo de l'Entreprise</label>
                <input type="file" className="form-control" id="logo" name="logo"
                  onChange={handleChange} accept="image/*" />
                <div className="form-text">Format recommandé: PNG, JPEG (max 2MB)</div>
              </div>

              <div className="form-check mb-4">
                <input className="form-check-input" type="checkbox" id="termsCheck" required />
                <label className="form-check-label ms-2" htmlFor="termsCheck">
                  J'accepte les <a href="#" className="text-warning text-decoration-none fw-medium">Conditions Générales</a>
                </label>
              </div>

              {/* Submit Button */}
              <div className="d-grid gap-2">
                <button type="submit" className="btn btn-lg fw-bold" 
                  style={{ backgroundColor: '#ff7e20', borderColor: '#ff7e20', color: 'white' }} 
                  disabled={isLoading} // Désactiver le bouton si en cours de chargement
            >
              {isLoading ? <Spinner animation="border" size="sm" /> : "Créez le compte"}
                </button>
              </div>
            </form>

            <div className="text-center mt-4">
              <p>              Vous avez déjà un compte? 
 <Link to="/Login" className="text-warning text-decoration-none fw-medium"> Se Connecter</Link></p>
            </div>
          </div>
          
          
        </div>
      </div>
    </div>
  );
};

export default PageRecruteur;