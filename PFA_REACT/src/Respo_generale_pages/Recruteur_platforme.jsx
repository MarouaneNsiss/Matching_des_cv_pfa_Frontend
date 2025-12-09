import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import useAxiosPrivate from '../hooks/useAxiosPrivate';
import ConfirmationModal from '../Components/ConfirmationModal';
import Pagination_respo from '../Components/Pagination_respo';

export default function Recruteur_platforme() {
    const [recruteurs, setRecruteurs] = useState([]);
    const [filteredRecruteurs, setFilteredRecruteurs] = useState([]);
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
    const axiosPrivate = useAxiosPrivate();
    const pageSize = 10;

    // Récupération des recruteurs depuis l'API
    useEffect(() => {
        const fetchRecruteurs = async () => {
            try {
                setLoading(true);
                const response = await axiosPrivate.get('/api/recruteur/recruteurs', {
                    params: {
                        page: currentPage,
                        size: pageSize
                    }
                });

                const data = response.data.content || response.data;
                const normalizedData = data.map(recruteur => ({
                    ...recruteur,
                    status: recruteur.status || recruteur.satuts || 'UNKNOWN'
                }));

                setRecruteurs(normalizedData);
                setFilteredRecruteurs(normalizedData);
                setTotalPages(response.data.totalPages || 1);
                setError(null);
            } catch (err) {
                setError(err.response?.data?.message || 'Erreur lors du chargement des recruteurs');
                console.error('Fetch error:', err);
            } finally {
                setLoading(false);
            }
        };
        
        fetchRecruteurs();
    }, [currentPage, axiosPrivate]);

    // Filtrage des recruteurs
    useEffect(() => {
        const filtered = recruteurs.filter(r => 
            (r.nom?.toLowerCase() || '').includes(searchTerm.toLowerCase()) ||
            (r.prenom?.toLowerCase() || '').includes(searchTerm.toLowerCase()) ||
            (r.email?.toLowerCase() || '').includes(searchTerm.toLowerCase()) ||
            (r.entreprise?.toLowerCase() || '').includes(searchTerm.toLowerCase())
        );
        setFilteredRecruteurs(filtered);
        setCurrentPage(0);
        setTotalPages(Math.ceil(filtered.length / pageSize));
    }, [searchTerm, recruteurs]);

    const handleSearch = (e) => {
        setSearchTerm(e.target.value);
    };

    const handlePageChange = (page) => {
        setCurrentPage(page);
    };

    const handleVoirProfil = (recruteur) => {
        navigate(`/Respo_platforme/profil-recruteur/${recruteur.id}`);
    };

    const handleModifierStatut = (recruteur) => {
        const status = recruteur.status?.toUpperCase() || 'UNKNOWN';
        setSelectedAction({
            type: status === 'ACTIVATED' ? 'desactiver' : 'activer',
            recruteur
        });
        setShowModal(true);
    };

    const confirmAction = async () => {
        try {
            const endpoint = selectedAction.type === 'desactiver' 
                ? `/api/recruteur/${selectedAction.recruteur.id}/deactivate`
                : `/api/recruteur/${selectedAction.recruteur.id}/activate`;
            
            await axiosPrivate.put(endpoint);
            
            // Mise à jour optimiste
            const updatedRecruteurs = recruteurs.map(r => 
                r.id === selectedAction.recruteur.id 
                    ? { 
                        ...r, 
                        status: selectedAction.type === 'desactiver' ? 'DEACTIVATED' : 'ACTIVATED' 
                    } 
                    : r
            );
            
            setRecruteurs(updatedRecruteurs);
            setSuccessMessage(`Recruteur ${selectedAction.type === 'desactiver' ? 'désactivé' : 'activé'} avec succès`);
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
            'ACTIVATED': 'bg-green-100 text-green-800',
            'DEACTIVATED': 'bg-red-100 text-red-800',
        }[statusUpper] || 'bg-gray-100 text-gray-800';
        
        const statusText = {
            'ACTIVATED': 'Actif',
            'DEACTIVATED': 'Inactif',
        }[statusUpper] || 'Inconnu';
        
        return (
            <span className={`px-2 py-1 text-xs font-medium rounded-full ${badgeClasses}`}>
                {statusText}
            </span>
        );
    };

    return (
        <div className="bg-gray-50 min-h-screen p-6">
            <div className="max-w-6xl mx-auto">
                <div className="flex justify-between items-center mb-6">
                    <h1 className="text-2xl font-bold text-gray-800">Recruteurs Partenaires</h1>
                    <div className="text-sm text-gray-600">
                        {filteredRecruteurs.length} recruteur(s) trouvé(s)
                    </div>
                </div>
                
                {/* Barre de recherche */}
                <div className="mb-6">
                    <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                            <svg className="h-5 w-5 text-gray-400" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                                <path fillRule="evenodd" d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z" clipRule="evenodd" />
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

                {/* Messages d'état */}
                {error && (
                    <div className="mb-4 p-4 bg-red-100 text-red-700 rounded">
                        {error}
                        <button onClick={() => setError(null)} className="float-right font-bold">×</button>
                    </div>
                )}
                
                {successMessage && (
                    <div className="mb-4 p-4 bg-green-100 text-green-700 rounded">
                        {successMessage}
                        <button onClick={() => setSuccessMessage('')} className="float-right font-bold">×</button>
                    </div>
                )}

                {loading ? (
                    <div className="text-center py-8">
                        <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
                        <p className="mt-2 text-gray-500">Chargement des recruteurs...</p>
                    </div>
                ) : (
                    <>
                        {/* Tableau des recruteurs */}
                        <div className="bg-white shadow overflow-hidden sm:rounded-lg">
                            <table className="min-w-full divide-y divide-gray-200">
                                <thead className="bg-gray-50">
                                    <tr>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Nom</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Entreprise</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Email</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Statut</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="bg-white divide-y divide-gray-200">
                                    {filteredRecruteurs.slice(currentPage * pageSize, (currentPage + 1) * pageSize).map(recruteur => (
                                        <tr key={recruteur.id}>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="flex items-center">
                                                    <div className="flex-shrink-0 h-10 w-10 bg-blue-100 rounded-full flex items-center justify-center">
                                                        <span className="text-blue-600 font-medium">
                                                            {recruteur.prenom?.[0]}{recruteur.nom?.[0]}
                                                        </span>
                                                    </div>
                                                    <div className="ml-4">
                                                        <div className="text-sm font-medium text-gray-900">
                                                            {recruteur.prenom} {recruteur.nom}
                                                        </div>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                                {recruteur.entreprise || 'N/A'}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                                {recruteur.email}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                {getStatusBadge(recruteur.status)}
                                            </td>
<td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
    <div className="flex space-x-2">
        {/* Bouton Voir profil */}
        <button
            onClick={() => handleVoirProfil(recruteur)}
            className="px-3 py-1 text-sm font-medium rounded-md text-blue-600 bg-blue-50 hover:bg-blue-100 transition-colors"
        >
            Voir profil
        </button>
        
        {/* Bouton Activer/Désactiver */}
        <button
            onClick={() => handleModifierStatut(recruteur)}
            className={`px-3 py-1 text-sm font-medium rounded-md transition-colors ${
                recruteur.status === 'ACTIVATED' 
                    ? 'text-red-600 bg-red-50 hover:bg-red-100' 
                    : 'text-green-600 bg-green-50 hover:bg-green-100'
            }`}
        >
            {recruteur.status === 'ACTIVATED' ? 'Désactiver' : 'Activer'}
        </button>
    </div>
</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        {/* Pagination */}
                        {totalPages > 1 && (
                            <div className="mt-4">
                                <Pagination_respo
                                    currentPage={currentPage}
                                    totalPages={totalPages}
                                    onPageChange={handlePageChange}
                                />
                            </div>
                        )}
                    </>
                )}

                {/* Modal de confirmation */}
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