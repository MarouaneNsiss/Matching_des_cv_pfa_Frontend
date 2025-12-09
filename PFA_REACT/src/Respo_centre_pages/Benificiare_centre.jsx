
import { useEffect, useState, useMemo } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import ConfirmationModal from '../Components/ConfirmationModal';
import Pagination_respo from '../Components/Pagination_respo';
import useAxiosPrivate from '../hooks/useAxiosPrivate';
import useAuth from '../hooks/useAuth';

export default function Beneficiaire_centre() {
  const navigate = useNavigate();
  const { centreId: urlCentreId } = useParams();
  const axiosPrivate = useAxiosPrivate();
  const { auth } = useAuth();
  const [beneficiaires, setBeneficiaires] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [selectedAction, setSelectedAction] = useState({ type: '', beneficiaire: null });
  const [currentPage, setCurrentPage] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [successMessage, setSuccessMessage] = useState('');
  const pageSize = 20;

  // Helper function to decode JWT token
  const decodeJWT = (token) => {
    try {
      const base64Url = token.split('.')[1];
      const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
      const jsonPayload = decodeURIComponent(
        atob(base64)
          .split('')
          .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
          .join('')
      );
      return JSON.parse(jsonPayload);
    } catch (err) {
      console.error('JWT decode error:', err);
      return {};
    }
  };

  useEffect(() => {
    const fetchBeneficiaires = async (centreId) => {
      try {
        setLoading(true);
        console.log('Using Centre ID:', centreId);

        if (!centreId) {
          throw new Error('ID du centre non disponible');
        }

        const response = await axiosPrivate.get(`/api/beneficiaire/centre/${centreId}`, {
          params: { page: currentPage, size: pageSize },
        });

        console.log('API Response:', response.data);
        const data = response.data.content || response.data || [];
        setBeneficiaires(data);
        setTotalPages(response.data.totalPages || 1);
        setError(null);
      } catch (err) {
        console.error('Fetch error:', {
          message: err.message,
          status: err.response?.status,
          data: err.response?.data,
        });
        setError(
          err.response?.status === 401
            ? 'Session non autorisée. Veuillez vous reconnecter.'
            : err.response?.status === 403
            ? "Accès interdit. Vous n'avez pas les permissions nécessaires."
            : err.response?.data?.message || err.message || 'Erreur de chargement des bénéficiaires'
        );
      } finally {
        console.log('Setting loading to false');
        setLoading(false);
      }
    };

    const initialize = async () => {
      let centreId = urlCentreId || auth?.centreId;
      console.log('Auth object:', auth);
      console.log('URL Centre ID:', urlCentreId);
      console.log('Auth Centre ID:', auth?.centreId);

      // Extract centreId from JWT if not in auth or URL
      if (!centreId && auth?.accessToken) {
        const decodedToken = decodeJWT(auth.accessToken);
        console.log('Decoded JWT:', decodedToken);
        centreId = decodedToken.centreId || decodedToken.centreid;
      }

      if (centreId) {
        fetchBeneficiaires(centreId);
      } else {
        console.warn('Centre ID is missing, skipping API call');
        setError('ID du centre non disponible. Veuillez vous reconnecter ou contacter l\'administrateur.');
        setLoading(false);
      }
    };

    initialize();
  }, [auth?.centreId, auth?.accessToken, urlCentreId, axiosPrivate, currentPage]);

  const filteredBeneficiaires = useMemo(() => {
    return beneficiaires.filter(
      (b) =>
        `${b.prenom || ''} ${b.nom || ''}`.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (b.email?.toLowerCase() || '').includes(searchTerm.toLowerCase())
    );
  }, [beneficiaires, searchTerm]);

  const handleSearch = (e) => {
    setSearchTerm(e.target.value);
    setCurrentPage(0);
  };

  const handlePageChange = (page) => {
    setCurrentPage(page);
  };

  const handleVoirProfil = (beneficiaire) => {
    navigate(`/Respo_generale/profil/${beneficiaire.id}`);
  };

  const handleModifierStatut = (beneficiaire) => {
    setSelectedAction({
      type: beneficiaire.status === 'ACTIVATED' ? 'desactiver' : 'activer',
      beneficiaire,
    });
    setShowModal(true);
  };

  const confirmAction = async () => {
    try {
      const endpoint =
        selectedAction.type === 'desactiver'
          ? `/api/beneficiaire/${selectedAction.beneficiaire.id}/deactivate_Benif`
          : `/api/beneficiaire/${selectedAction.beneficiaire.id}/activate_Benif`;

      await axiosPrivate.put(endpoint);

      const updatedBeneficiaires = beneficiaires.map((b) =>
        b.id === selectedAction.beneficiaire.id
          ? { ...b, status: selectedAction.type === 'desactiver' ? 'DEACTIVATED' : 'ACTIVATED' }
          : b
      );

      setBeneficiaires(updatedBeneficiaires);
      setSuccessMessage(
        `Bénéficiaire ${selectedAction.type === 'desactiver' ? 'désactivé' : 'activé'} avec succès`
      );
      setTimeout(() => setSuccessMessage(''), 5000);
    } catch (err) {
      setError(err.response?.data?.message || 'Erreur lors de la modification du statut');
    } finally {
      setShowModal(false);
    }
  };

  const getStatusBadge = (status) => {
    const statusUpper = status?.toUpperCase();
    const badgeClasses = {
      ACTIVATED: 'bg-green-100 text-green-800',
      DEACTIVATED: 'bg-red-100 text-red-800',
    }[statusUpper] || 'bg-gray-100 text-gray-800';

    const statusText = {
      ACTIVATED: 'Actif',
      DEACTIVATED: 'Inactif',
    }[statusUpper] || 'Inconnu';

    return <span className={`px-2 py-1 text-xs font-medium rounded-full ${badgeClasses}`}>{statusText}</span>;
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-6xl mx-auto p-6">
        <div className="bg-red-100 text-red-700 p-4 rounded">
          {error}
          <div className="float-right">
            <button onClick={() => setError(null)} className="font-bold mr-2">×</button>
            <button
              onClick={() => {
                setError(null);
                setLoading(true);
                initialize();
              }}
              className="text-blue-500 hover:underline"
            >
              Réessayer
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-gray-50 min-h-screen p-6">
      <div className="max-w-6xl mx-auto">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold text-gray-800">
            {(urlCentreId || auth?.centreId)
              ? `Bénéficiaires du Centre (${urlCentreId || auth?.centreId})`
              : 'Bénéficiaires'}
          </h1>
          <div className="text-sm text-gray-600">{filteredBeneficiaires.length} bénéficiaire(s) trouvé(s)</div>
        </div>

        <div className="mb-6">
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <svg
                className="h-5 w-5 text-gray-400"
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 20 20"
                fill="currentColor"
              >
                <path
                  fillRule="evenodd"
                  d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z"
                  clipRule="evenodd"
                />
              </svg>
            </div>
            <input
              type="text"
              className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md leading-5 bg-white placeholder-gray-500 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
              placeholder="Rechercher un bénéficiaire..."
              value={searchTerm}
              onChange={handleSearch}
            />
          </div>
        </div>

        {successMessage && (
          <div className="mb-4 p-4 bg-green-100 text-green-700 rounded">
            {successMessage}
            <button onClick={() => setSuccessMessage('')} className="float-right font-bold">
              ×
            </button>
          </div>
        )}

        <div className="bg-white shadow overflow-hidden sm:rounded-lg">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Nom
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Email
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Statut
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredBeneficiaires.length > 0 ? (
                filteredBeneficiaires.map((beneficiaire) => (
                  <tr key={beneficiaire.id}>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="flex-shrink-0 h-10 w-10 bg-blue-100 rounded-full flex items-center justify-center">
                          <span className="text-blue-600 font-medium">
                            {beneficiaire.prenom?.[0]}{beneficiaire.nom?.[0]}
                          </span>
                        </div>
                        <div className="ml-4">
                          <div className="text-sm font-medium text-gray-900">
                            {beneficiaire.prenom} {beneficiaire.nom}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {beneficiaire.email}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">{getStatusBadge(beneficiaire.status)}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <div className="flex space-x-2">
                        <button
                          onClick={() => handleVoirProfil(beneficiaire)}
                          className="px-3 py-1 text-sm font-medium rounded-md text-blue-600 bg-blue-50 hover:bg-blue-100 transition-colors"
                        >
                          Voir profil
                        </button>
                        <button
                          onClick={() => handleModifierStatut(beneficiaire)}
                          className={`px-3 py-1 text-sm font-medium rounded-md transition-colors ${
                            beneficiaire.status === 'ACTIVATED'
                              ? 'text-red-600 bg-red-50 hover:bg-red-100'
                              : 'text-green-600 bg-green-50 hover:bg-green-100'
                          }`}
                        >
                          {beneficiaire.status === 'ACTIVATED' ? 'Désactiver' : 'Activer'}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="4" className="px-6 py-4 text-center text-sm text-gray-500">
                    Aucun bénéficiaire trouvé
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {totalPages > 1 && (
          <div className="mt-4">
            <Pagination_respo
              currentPage={currentPage}
              totalPages={totalPages}
              onPageChange={handlePageChange}
            />
          </div>
        )}

        {showModal && (
          <ConfirmationModal
            selectedAction={selectedAction}
            onConfirm={confirmAction}
            onCancel={() => setShowModal(false)}
          />
        )}
      </div>
    </div>
  );
}
