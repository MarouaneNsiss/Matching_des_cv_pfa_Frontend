import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import useAxiosPrivate from '../hooks/useAxiosPrivate';
import ConfirmationModal from '../Components/ConfirmationModal';
import Pagination_respo from '../Components/Pagination_respo';

export default function Recruteur() {
    const [recruteurs, setRecruteurs] = useState([]);
    const [filteredRecruteurs, setFilteredRecruteurs] = useState([]);
    const [displayedRecruteurs, setDisplayedRecruteurs] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [showModal, setShowModal] = useState(false);
    const [selectedAction, setSelectedAction] = useState({
        type: '',
        recruteur: null
    });
    const [currentPage, setCurrentPage] = useState(0);
    const [totalPages, setTotalPages] = useState(0);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [successMessage, setSuccessMessage] = useState('');
    const navigate = useNavigate();
    const pageSize = 10;
    const axiosPrivate = useAxiosPrivate();

    // Récupération des recruteurs depuis l'API
    useEffect(() => {
        const getRecruteurs = async () => {
            try {
                setLoading(true);
                const response = await axiosPrivate.get('/api/recruteur/recruteurs', {
                    params: {
                        page: currentPage,
                        size: pageSize
                    }
                });
                
                const data = response.data;
                console.log('Données reçues:', data); // Debug
                
                // Normalisation des données pour utiliser 'status' au lieu de 'satuts'
                const normalizedData = (data.content || data).map(recruteur => ({
                    ...recruteur,
                    status: recruteur.satuts // Correction ici
                }));
                
                setRecruteurs(normalizedData);
                setFilteredRecruteurs(normalizedData);
                setDisplayedRecruteurs(normalizedData);
                
                if (data.totalPages !== undefined) {
                    setTotalPages(data.totalPages);
                } else {
                    setTotalPages(Math.ceil(normalizedData.length / pageSize));
                }
                
                setError(null);
            } catch (err) {
                console.error('Erreur lors du chargement:', err);
                setError(err.response?.data?.message || 'Erreur lors du chargement des recruteurs');
            } finally {
                setLoading(false);
            }
        };

        getRecruteurs();
    }, [currentPage, axiosPrivate]);

    // Gestion de la recherche côté client
    useEffect(() => {
        if (searchTerm.trim() === '') {
            setFilteredRecruteurs(recruteurs);
        } else {
            const filtered = recruteurs.filter(
                (r) =>
                    (r.nom?.toLowerCase() || '').includes(searchTerm.toLowerCase()) ||
                    (r.prenom?.toLowerCase() || '').includes(searchTerm.toLowerCase()) ||
                    (r.email?.toLowerCase() || '').includes(searchTerm.toLowerCase()) ||
                    (r.entreprise?.toLowerCase() || '').includes(searchTerm.toLowerCase())
            );
            setFilteredRecruteurs(filtered);
        }
        setCurrentPage(0);
    }, [searchTerm, recruteurs]);

    // Pagination des résultats filtrés
    useEffect(() => {
        const startIndex = currentPage * pageSize;
        const endIndex = startIndex + pageSize;
        setDisplayedRecruteurs(filteredRecruteurs.slice(startIndex, endIndex));
        setTotalPages(Math.ceil(filteredRecruteurs.length / pageSize));
    }, [filteredRecruteurs, currentPage]);

    const handleSearch = (e) => {
        setSearchTerm(e.target.value);
    };

    const handlePageChange = (page) => {
        setCurrentPage(page);
    };

    const handleVoirProfil = (recruteur) => {
        if (!recruteur?.id) {
            setError('ID recruteur invalide');
            return;
        }
        navigate(`/Respo_generale/profil-recruteur/${recruteur.id}`);
    };

    const handleModifierStatut = (recruteur) => {
        if (!recruteur?.id) {
            setError('Données recruteur invalides');
            return;
        }

        console.log('Recruteur sélectionné:', recruteur); // Debug
        
        const status = recruteur.status?.toUpperCase() || 'UNKNOWN';
        const actionType = status === 'ACTIVATED' ? 'desactiver' : 'activer';
        
        setSelectedAction({
            type: actionType,
            recruteur: recruteur
        });
        setShowModal(true);
    };

    const confirmAction = async () => {
        try {
            if (!selectedAction.recruteur || !selectedAction.recruteur.id) {
                throw new Error('Données recruteur invalides');
            }

            const endpoint = selectedAction.type === 'desactiver' 
                ? `/api/recruteur/${selectedAction.recruteur.id}/deactivate`
                : `/api/recruteur/${selectedAction.recruteur.id}/activate`;

            console.log('Appel API:', endpoint); // Debug

            const response = await axiosPrivate.put(endpoint);
            console.log('Réponse API:', response.data); // Debug

            // Mise à jour optimiste de l'état local
            const newStatus = selectedAction.type === 'desactiver' ? 'DEACTIVATED' : 'ACTIVATED';
            
            const updateRecruteur = (recruteur) => 
                recruteur.id === selectedAction.recruteur.id 
                    ? { ...recruteur, status: newStatus } 
                    : recruteur;
            
            setRecruteurs(prev => prev.map(updateRecruteur));
            setFilteredRecruteurs(prev => prev.map(updateRecruteur));

            // Afficher un message de succès
            setError(null);
            setSuccessMessage(response.data.message || 
                `Recruteur ${selectedAction.type === 'desactiver' ? 'désactivé' : 'activé'} avec succès`);
            
            // Faire disparaître le message après 5 secondes
            setTimeout(() => setSuccessMessage(''), 5000);

        } catch (err) {
            console.error('Erreur lors de la modification du statut:', err);
            setError(err.response?.data?.message || 'Échec de la modification du statut');
        } finally {
            setShowModal(false);
        }
    };

    const getStatusBadge = (status) => {
        const statusUpper = status?.toUpperCase() || 'UNKNOWN';
        const badgeClasses = statusUpper === 'ACTIVATED' 
            ? 'bg-green-100 text-green-800' 
            : statusUpper === 'DEACTIVATED'
                ? 'bg-red-100 text-red-800'
                : 'bg-gray-100 text-gray-800';
        
        const statusText = statusUpper === 'ACTIVATED' 
            ? 'Actif' 
            : statusUpper === 'DEACTIVATED' 
                ? 'Inactif' 
                : 'Inconnu';
        
        return (
            <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${badgeClasses}`}>
                {statusText}
            </span>
        );
    };

    const getActionButton = (recruteur) => {
        const status = recruteur.status?.toUpperCase() || 'UNKNOWN';
        const isActive = status === 'ACTIVATED';
        
        return (
            <button
                onClick={() => handleModifierStatut(recruteur)}
                className={`px-3 py-1 text-sm font-medium rounded-md transition-colors ${
                    isActive 
                        ? 'bg-red-100 text-red-700 hover:bg-red-200' 
                        : 'bg-green-100 text-green-700 hover:bg-green-200'
                }`}
                title={isActive ? 'Désactiver le recruteur' : 'Activer le recruteur'}
            >
                {isActive ? 'Désactiver' : 'Activer'}
            </button>
        );
    };

    return (
        <div className="bg-gray-50 min-h-screen p-6">
            <div className="max-w-6xl mx-auto">
                <div className="flex justify-between items-center mb-6">
                    <h1 className="text-2xl font-bold text-gray-800">
                        Gestion des Recruteurs
                    </h1>
                    <div className="text-sm text-gray-600">
                        Total: {filteredRecruteurs.length} recruteur(s)
                    </div>
                </div>

                {/* Barre de recherche */}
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
                            placeholder="Rechercher un recruteur ou une entreprise..."
                            value={searchTerm}
                            onChange={handleSearch}
                        />
                    </div>
                </div>

                {/* Messages d'erreur et de succès */}
                {error && (
                    <div className="mb-4 p-4 bg-red-100 border border-red-400 text-red-700 rounded">
                        {error}
                        <button
                            onClick={() => setError(null)}
                            className="float-right font-bold text-red-500 hover:text-red-700"
                        >
                            ×
                        </button>
                    </div>
                )}

                {successMessage && (
                    <div className="mb-4 p-4 bg-green-100 border border-green-400 text-green-700 rounded">
                        {successMessage}
                        <button
                            onClick={() => setSuccessMessage('')}
                            className="float-right font-bold text-green-500 hover:text-green-700"
                        >
                            ×
                        </button>
                    </div>
                )}

                {loading && (
                    <div className="text-center py-8">
                        <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
                        <p className="mt-2 text-gray-500">Chargement des recruteurs...</p>
                    </div>
                )}

                {/* Tableau des recruteurs */}
                {!loading && (
                    <div className="bg-white shadow overflow-hidden sm:rounded-lg">
                        <div className="overflow-x-auto">
                            <table className="min-w-full divide-y divide-gray-200">
                                <thead className="bg-gray-50">
                                    <tr>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                            Recruteur
                                        </th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                            Entreprise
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
                                    {displayedRecruteurs.map((recruteur) => (
                                        <tr key={recruteur.id} className="hover:bg-gray-50">
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="flex items-center">
                                                    <div className="flex-shrink-0 h-10 w-10">
                                                        <div className="h-10 w-10 rounded-full bg-blue-100 flex items-center justify-center">
                                                            <span className="text-blue-500 font-medium">
                                                                {(recruteur.prenom?.[0] || '').toUpperCase()}
                                                                {(recruteur.nom?.[0] || '').toUpperCase()}
                                                            </span>
                                                        </div>
                                                    </div>
                                                    <div className="ml-4">
                                                        <div className="text-sm font-medium text-gray-900">
                                                            {recruteur.prenom} {recruteur.nom}
                                                        </div>
                                                        <div className="text-sm text-gray-500">
                                                            ID: {recruteur.id}
                                                        </div>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="text-sm text-gray-900">
                                                    {recruteur.entreprise || 'N/A'}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="text-sm text-gray-900">
                                                    {recruteur.email || 'N/A'}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                {getStatusBadge(recruteur.status)}
                                                <div className="text-xs text-gray-400 mt-1">
                                                    Debug: {recruteur.status || 'null'}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                                                <div className="flex space-x-2">
                                                    <button
                                                        onClick={() => handleVoirProfil(recruteur)}
                                                        className="text-blue-600 hover:text-blue-900 px-3 py-1 bg-blue-50 rounded-md hover:bg-blue-100 transition-colors"
                                                    >
                                                        Voir Profil
                                                    </button>
                                                    {getActionButton(recruteur)}
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}

                {/* Affichage quand aucun recruteur n'est trouvé */}
                {!loading && displayedRecruteurs.length === 0 && (
                    <div className="text-center py-8">
                        <div className="text-gray-500">
                            {searchTerm ? 'Aucun recruteur trouvé pour cette recherche.' : 'Aucun recruteur disponible.'}
                        </div>
                    </div>
                )}

                {/* Pagination */}
                {!loading && totalPages > 1 && (
                    <div className="mt-6">
                        <Pagination_respo
                            currentPage={currentPage}
                            totalPages={totalPages}
                            onPageChange={handlePageChange}
                        />
                    </div>
                )}

                {/* Modal de confirmation */}
                {showModal && (
                    <ConfirmationModal
                        selectedAction={{
                            type: selectedAction.type,
                            beneficiaire: selectedAction.recruteur
                        }}
                        onConfirm={confirmAction}
                        onCancel={() => setShowModal(false)}
                    />
                )}
            </div>
        </div>
    );
}