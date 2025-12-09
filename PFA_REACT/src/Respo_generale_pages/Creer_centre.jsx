import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import useAxiosPrivate from '../hooks/useAxiosPrivate';

const Creer_centre = () => {
  const [formData, setFormData] = useState({
    ville: '',
    respoCentre: {
      nom: '',
      prenom: '',
      email: '',
      telephone: '',
      password: '',
      bio: '',
      adresse: ''
    }
  });

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const axiosPrivate = useAxiosPrivate();
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value } = e.target;

    if (name.includes('.')) {
      const [parent, child] = name.split('.');
      setFormData({
        ...formData,
        [parent]: {
          ...formData[parent],
          [child]: value
        }
      });
    } else {
      setFormData({
        ...formData,
        [name]: value
      });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');
    setError('');

    try {
      const response = await axiosPrivate.post('/api/centreinfos', formData);
      setMessage('Centre créé avec succès');
      setFormData({
        ville: '',
        respoCentre: {
          nom: '',
          prenom: '',
          email: '',
          telephone: '',
          password: '',
          bio: '',
          adresse: ''
        }
      });
      // Optionally redirect after successful creation
      // navigate('/centres');
    } catch (err) {
      setError(err.response?.data?.message || 'Erreur lors de la création du centre');
      console.error('Error creating center:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-6 bg-white rounded-lg shadow-md">
      <h1 className="text-2xl font-bold text-center mb-6 text-blue-600">Créer un nouveau centre</h1>

      {message && (
        <div className="mb-4 p-3 bg-green-100 text-green-700 rounded">
          {message}
        </div>
      )}

      {error && (
        <div className="mb-4 p-3 bg-red-100 text-red-700 rounded">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="bg-gray-50 p-4 rounded-md mb-6">
          <h2 className="text-xl font-semibold mb-4 text-gray-700">Informations du centre</h2>
          <div className="mb-4">
            <label htmlFor="ville" className="block text-sm font-medium text-gray-700 mb-1">
              Ville*
            </label>
            <input
              type="text"
              id="ville"
              name="ville"
              value={formData.ville}
              onChange={handleChange}
              required
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Entrez la ville du centre"
            />
          </div>
        </div>

        <div className="bg-gray-50 p-4 rounded-md">
          <h2 className="text-xl font-semibold mb-4 text-gray-700">Informations du responsable</h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="respoCentre.nom" className="block text-sm font-medium text-gray-700 mb-1">
                Nom*
              </label>
              <input
                type="text"
                id="respoCentre.nom"
                name="respoCentre.nom"
                value={formData.respoCentre.nom}
                onChange={handleChange}
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Nom du responsable"
              />
            </div>

            <div>
              <label htmlFor="respoCentre.prenom" className="block text-sm font-medium text-gray-700 mb-1">
                Prénom*
              </label>
              <input
                type="text"
                id="respoCentre.prenom"
                name="respoCentre.prenom"
                value={formData.respoCentre.prenom}
                onChange={handleChange}
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Prénom du responsable"
              />
            </div>

            <div>
              <label htmlFor="respoCentre.email" className="block text-sm font-medium text-gray-700 mb-1">
                Email*
              </label>
              <input
                type="email"
                id="respoCentre.email"
                name="respoCentre.email"
                value={formData.respoCentre.email}
                onChange={handleChange}
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Email du responsable"
              />
            </div>

            <div>
              <label htmlFor="respoCentre.telephone" className="block text-sm font-medium text-gray-700 mb-1">
                Téléphone*
              </label>
              <input
                type="tel"
                id="respoCentre.telephone"
                name="respoCentre.telephone"
                value={formData.respoCentre.telephone}
                onChange={handleChange}
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Téléphone du responsable"
              />
            </div>

            <div>
              <label htmlFor="respoCentre.password" className="block text-sm font-medium text-gray-700 mb-1">
                Mot de passe*
              </label>
              <input
                type="password"
                id="respoCentre.password"
                name="respoCentre.password"
                value={formData.respoCentre.password}
                onChange={handleChange}
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Mot de passe du responsable"
              />
            </div>

            <div>
              <label htmlFor="respoCentre.adresse" className="block text-sm font-medium text-gray-700 mb-1">
                Adresse
              </label>
              <input
                type="text"
                id="respoCentre.adresse"
                name="respoCentre.adresse"
                value={formData.respoCentre.adresse}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Adresse du responsable"
              />
            </div>

            <div className="md:col-span-2">
              <label htmlFor="respoCentre.bio" className="block text-sm font-medium text-gray-700 mb-1">
                Bio
              </label>
              <textarea
                id="respoCentre.bio"
                name="respoCentre.bio"
                value={formData.respoCentre.bio}
                onChange={handleChange}
                rows="3"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Courte biographie du responsable"
              />
            </div>
          </div>
        </div>

        <div className="flex justify-center pt-4">
          <button
            type="submit"
            disabled={loading}
            className="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:bg-blue-300"
          >
            {loading ? 'Création en cours...' : 'Créer le centre'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default Creer_centre;