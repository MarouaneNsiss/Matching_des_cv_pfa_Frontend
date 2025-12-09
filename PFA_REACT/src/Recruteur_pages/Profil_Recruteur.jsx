import React, { useState, useEffect, useMemo } from 'react';
import { FiCamera, FiSave } from 'react-icons/fi';
import { FaUserCircle } from 'react-icons/fa';
import { Country, City } from 'country-state-city';
import useAxiosPrivate from '../hooks/useAxiosPrivate';
import useAuth from '../hooks/useAuth';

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

const Profil_Recruteur = () => {
  const axiosPrivate = useAxiosPrivate();
  const { auth } = useAuth();
  const [user, setUser] = useState(null);
  const [image, setImage] = useState(null);
  const [tempImageFile, setTempImageFile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [formData, setFormData] = useState({
    nom: '',
    prenom: '',
    email: '',
    telephone: '',
    adresse: '',
    bio: '',
    gender: '',
    entreprise: '',
    ville: '',
    pays: '',
    number_employees: '',
    site: '',
    jobFunction: '',
  });

  const [countries, setCountries] = useState([]);
  const [cities, setCities] = useState([]);
  const [selectedCountry, setSelectedCountry] = useState('');
  const [selectedCity, setSelectedCity] = useState('');
  const [isEditable, setIsEditable] = useState(false);

  const getInitials = useMemo(() => `${user?.nom?.[0]}${user?.prenom?.[0]}`, [user]);

  useEffect(() => {
    const fetchUserData = async () => {
      try {
        setLoading(true);
        const response = await axiosPrivate.get(`/api/recruteur/${auth?.id}`);
        const userData = response.data;
        setUser(userData);
        setFormData({
          nom: userData.nom || '',
          prenom: userData.prenom || '',
          email: userData.email || '',
          telephone: userData.telephone || '',
          adresse: userData.adresse || '',
          bio: userData.bio || '',
          gender: userData.gender || '',
          entreprise: userData.entreprise || '',
          ville: userData.ville || '',
          pays: userData.pays || '',
          number_employees: userData.number_employees || '',
          site: userData.site || '',
          jobFunction: userData.jobFunction || '',
        });
        if (userData.imageBase64) {
          setImage(`data:image/jpeg;base64,${userData.imageBase64}`);
        }
        setError(null);
      } catch (err) {
        console.error('Error fetching user data:', err);
        setError('Failed to fetch user data. Please try again later.');
      } finally {
        setLoading(false);
      }
    };

    if (auth?.id) {
      fetchUserData();
    }

    // Fetch countries
    const countryList = Country.getAllCountries().map((country) => country.name);
    setCountries(countryList);
  }, [auth?.id, axiosPrivate]);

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
      // Store the file for later submission
      setTempImageFile(file);
      
      // Create preview for UI
      const reader = new FileReader();
      reader.onloadend = () => setImage(reader.result);
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const formDataObj = new FormData();
      
      // Add recruiter data as JSON
      const recruteurData = {
        ...formData,
        // Only include image if it's a new upload
        imageBase64: tempImageFile ? null : user?.imageBase64
      };
      
      formDataObj.append("recruteur", new Blob([JSON.stringify(recruteurData)], {
        type: "application/json"
      }));
      
      // Add image file if it exists
      if (tempImageFile) {
        formDataObj.append("imageFile", tempImageFile);
      }

      const response = await axiosPrivate.put(
        `/api/recruteur/${auth?.id}`,
        formDataObj,
        {
          headers: {
            'Content-Type': 'multipart/form-data'
          }
        }
      );

      setUser(response.data);
      setTempImageFile(null);
      setIsEditable(false);
      alert('Profile updated successfully!');
    } catch (err) {
      console.error('Error updating profile:', err);
      alert('Failed to update profile. Please try again.');
    }
  };

  const handleEdit = () => {
    setIsEditable(true);
  };

  const cancelEdit = () => {
    // Reset form data to current user data
    setFormData({
      nom: user?.nom || '',
      prenom: user?.prenom || '',
      email: user?.email || '',
      telephone: user?.telephone || '',
      adresse: user?.adresse || '',
      bio: user?.bio || '',
      gender: user?.gender || '',
      entreprise: user?.entreprise || '',
      ville: user?.ville || '',
      pays: user?.pays || '',
      number_employees: user?.number_employees || '',
      site: user?.site || '',
      jobFunction: user?.jobFunction || '',
    });
    
    // Reset temporary image
    setTempImageFile(null);
    setImage(user?.imageBase64 ? `data:image/jpeg;base64,${user.imageBase64}` : null);
    
    setIsEditable(false);
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6 bg-red-100 text-red-700 rounded-lg text-center">
        <p className="font-medium">{error}</p>
        <button
          onClick={() => window.location.reload()}
          className="mt-4 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="container py-5">
      <div className="flex justify-between items-center mb-4">
        <h2>Profil Recruteur</h2>
        {!isEditable && (
          <button 
            onClick={handleEdit} 
            className="px-6 py-3 bg-blue-700 text-white rounded-lg hover:bg-blue-800 flex items-center"
          >
            Modifier le Profil
          </button>
        )}
      </div>
      <div className="card shadow">
        <div className="card-body">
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
              <label 
                htmlFor="profile-image" 
                className={`absolute bottom-0 right-0 ${!isEditable ? 'bg-gray-500' : 'bg-blue-500 hover:bg-blue-600'} p-3 rounded-full ${!isEditable ? 'cursor-default' : 'cursor-pointer'} transition-colors`}
              >
                <FiCamera className="text-white text-xl" />
                <input 
                  type="file" 
                  id="profile-image"
                  className="hidden" 
                  onChange={handleImageChange} 
                  accept="image/*"
                  disabled={!isEditable}
                />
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
              <UserInfo label="Bio" name="bio" value={formData.bio} onChange={handleChange} readOnly={!isEditable} />
              <UserInfo 
                label="Gender" 
                name="gender" 
                type="select" 
                value={formData.gender} 
                onChange={handleChange} 
                options={['MALE', 'FEMALE', 'OTHER']} 
                readOnly={!isEditable} 
              />
            </div>

            {/* Company Info Section */}
            <h3 className="text-xl font-semibold text-gray-800 mt-10">Informations de l'Entreprise</h3>
            <div className="space-y-6">
              <UserInfo label="Nom de l'Entreprise" name="entreprise" value={formData.entreprise} onChange={handleChange} readOnly={!isEditable} />
              <UserInfo label="Fonction" name="jobFunction" value={formData.jobFunction} onChange={handleChange} readOnly={!isEditable} />
              <UserInfo label="Site Web" name="site" value={formData.site} onChange={handleChange} readOnly={!isEditable} />
              <UserInfo label="Nombre d'Employés" name="number_employees" value={formData.number_employees} onChange={handleChange} readOnly={!isEditable} />
              <UserInfo label="Ville" name="ville" value={formData.ville} onChange={handleChange} readOnly={!isEditable} />
              <UserInfo label="Pays" name="pays" value={formData.pays} onChange={handleChange} readOnly={!isEditable} />
            </div>

            {/* Save/Cancel Buttons */}
            {isEditable && (
              <div className="flex justify-end mt-6">
                <button 
                  onClick={cancelEdit} 
                  className="px-6 py-3 bg-gray-500 text-white rounded-lg hover:bg-gray-600 flex items-center mr-4"
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  className="px-6 py-3 bg-blue-700 text-white rounded-lg hover:bg-blue-800 flex items-center"
                >
                  <FiSave className="mr-2 text-lg" />
                  Sauvegarder toutes les informations
                </button>
              </div>
            )}
          </form>
        </div>
      </div>
    </div>
  );
};

export default Profil_Recruteur;
