import React, { useState, useEffect, useMemo } from 'react';
import { FiCamera, FiSave } from 'react-icons/fi';
import { FaUserCircle } from 'react-icons/fa';
import { Country, City } from 'country-state-city';

const UserInfo = ({ label, name, value, onChange, type = 'text', options = [], readOnly = false }) => (
  <div>
    <label className="text-gray-500 text-sm font-medium">{label}</label>
    {type === 'select' ? (
      <select
        name={name}
        value={value}
        onChange={onChange}
        className="w-full px-4 py-2 border rounded-md focus:ring focus:ring-blue-300"
        disabled={readOnly}
      >
        {options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
    ) : (
      <input
        type={type}
        name={name}
        value={value}
        onChange={onChange}
        className="w-full px-4 py-2 border rounded-md focus:ring focus:ring-blue-300"
        disabled={readOnly}
      />
    )}
  </div>
);

const Recruteurprofilservice = () => {
  const [user, setUser] = useState(null);
  const [image, setImage] = useState(null);
  const [formData, setFormData] = useState({
    nom: '',
    prenom: '',
    email: '',
    telephone: '',
    adresse: '',
    dateNaissance: '',
    sexe: '',
    ville: '',
    pays: '',
    entreprise: '',
    jobFunction: '',
    site: '',
    number_employees: '',
  });

  const [countries, setCountries] = useState([]);
  const [cities, setCities] = useState([]);
  const [selectedCountry, setSelectedCountry] = useState('');
  const [selectedCity, setSelectedCity] = useState('');
  const [isEditable, setIsEditable] = useState(false);

  const getInitials = useMemo(() => `${user?.nom[0]}${user?.prenom[0]}`, [user]);

  useEffect(() => {
    // Simulate fetching user data
    const fetchUserData = async () => {
      await new Promise((resolve) => setTimeout(resolve, 1000)); // Simulate delay
      const userData = {
        nom: 'John',
        prenom: 'Doe',
        email: 'john.doe@example.com',
        telephone: '+1234567890',
        adresse: '123 Business Street',
        dateNaissance: '1990-05-15',
        sexe: 'Homme',
        ville: 'Casablanca',
        pays: 'Morocco',
        entreprise: 'TechCorp',
        jobFunction: 'CEO',
        site: 'www.techcorp.com',
        number_employees: '100-500',
      };
      setUser(userData);
      setFormData({ ...userData });
    };
    fetchUserData();

    // Fetch countries and cities
    const countryList = Country.getAllCountries().map((country) => country.name);
    setCountries(countryList);
  }, []);

  useEffect(() => {
    if (selectedCountry) {
      const selectedCountryCode = Country.getAllCountries().find(c => c.name === selectedCountry)?.isoCode;
      if (selectedCountryCode) {
        const cityList = City.getCitiesOfCountry(selectedCountryCode).map(city => city.name);
        setCities(cityList);
      }
    }
  }, [selectedCountry]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setImage(reader.result);
      reader.readAsDataURL(file);
    }
  };

 

  const handleSubmit = (e) => {
    e.preventDefault();
    setUser({ ...user, ...formData });
    alert('Profil mis à jour avec succès!');
  };

  const handleEdit = () => {
    setIsEditable(true);
  };

  return (
    <div className="container py-5">
      <h2 className="mb-4">Profil Recruteur</h2>
      <div className="card shadow">
        <div className="card-body">
          {/* Button to edit profile */}
          

          {/* Profile Section */}
          <div className="flex items-center space-x-4">
            <div className="relative w-28 h-28 flex items-center justify-center bg-gray-200 rounded-full">
              {image ? (
                <img
                  src={image}
                  alt="Profile"
                  className="w-full h-full object-cover rounded-full"
                />
              ) : (
                <span className="text-2xl font-bold text-gray-700">{getInitials}</span>
              )}
              <label className="absolute bottom-0 right-0 bg-blue-500 p-3 rounded-full cursor-pointer hover:bg-blue-600 transition-colors">
                <FiCamera className="text-white text-xl" />
                <input type="file" className="hidden" onChange={handleImageChange} accept="image/*" />
              </label>
            </div>
            <div>
              <h2 className="text-2xl font-semibold text-gray-800">{user?.prenom} {user?.nom}</h2>
              <p className="text-gray-500 text-lg">{user?.email}</p>
            </div>
          </div>

          {/* Personal Info Section */}
          <h3 className="text-xl font-semibold text-gray-800 mt-10">Informations Personnelles</h3>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <UserInfo label="Nom" name="nom" value={formData.nom} onChange={handleChange} readOnly={!isEditable} />
              <UserInfo label="Prénom" name="prenom" value={formData.prenom} onChange={handleChange} readOnly={!isEditable} />
              <UserInfo label="Email" name="email" type="email" value={formData.email} onChange={handleChange} readOnly={!isEditable} />
              <UserInfo label="Téléphone" name="telephone" value={formData.telephone} onChange={handleChange} readOnly={!isEditable} />
              <UserInfo label="Adresse" name="adresse" value={formData.adresse} onChange={handleChange} readOnly={!isEditable} />
              <UserInfo label="Date de Naissance" name="dateNaissance" type="date" value={formData.dateNaissance} onChange={handleChange} readOnly={!isEditable} />
              <UserInfo label="Sexe" name="sexe" type="select" value={formData.sexe} onChange={handleChange} options={['Homme', 'Femme', 'Autre']} readOnly={!isEditable} />
              <UserInfo label="Ville" name="ville" value={formData.ville} onChange={handleChange} readOnly={!isEditable} />
              <UserInfo label="Pays" name="pays" value={formData.pays} onChange={handleChange} readOnly={!isEditable} />
            </div>

            {/* Company Info Section */}
            <h3 className="text-xl font-semibold text-gray-800 mt-10">Informations de l'Entreprise</h3>
            <div className="space-y-6">
              <UserInfo label="Nom de l'Entreprise" name="entreprise" value={formData.entreprise} onChange={handleChange} readOnly={!isEditable} />
              <UserInfo label="Fonction" name="jobFunction" value={formData.jobFunction} onChange={handleChange} readOnly={!isEditable} />
              <UserInfo label="Site Web" name="site" value={formData.site} onChange={handleChange} readOnly={!isEditable} />
              <UserInfo label="Nombre d'Employés" name="number_employees" value={formData.number_employees} onChange={handleChange} readOnly={!isEditable} />
              <UserInfo label="Adresse de l'Entreprise" name="adresse" value={formData.adresse} onChange={handleChange} readOnly={!isEditable} />
              <UserInfo label="Ville de l'Entreprise" name="ville" value={formData.ville} onChange={handleChange} readOnly={!isEditable} />
              <UserInfo label="Pays de l'Entreprise" name="pays" value={formData.pays} onChange={handleChange} readOnly={!isEditable} />
              
            </div>

            {/* Save Button */}
            <div className="flex justify-between mt-6">
              <button type="submit" className="px-6 py-3 bg-blue-700 text-white rounded-lg hover:bg-blue-800 flex items-center">
                <FiSave className="mr-2 text-lg" />
                Sauvegarder toutes les informations
              </button>
              <button 
                onClick={handleEdit} 
                className="px-6 py-3 bg-blue-700 text-white rounded-lg hover:bg-blue-800 flex items-center"
              >
                Modifier le Profil
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Recruteurprofilservice;
