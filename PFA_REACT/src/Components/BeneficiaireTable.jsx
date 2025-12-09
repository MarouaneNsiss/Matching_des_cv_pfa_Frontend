import React from 'react';
import PropTypes from 'prop-types';

const BeneficiaireTable = ({ beneficiaires, onVoirProfil, onDesactiver, onSupprimer }) => (
  <table className="min-w-full divide-y divide-gray-200">
    <thead className="bg-gray-50">
      <tr>
        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
          Nom
        </th>
        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
          Prénom
        </th>
        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
          Email
        </th>
        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
          Ville
        </th>
        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
          Statut
        </th>
        <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider text-center">
          Actions
        </th>
      </tr>
    </thead>
    <tbody className="bg-white divide-y divide-gray-200">
      {beneficiaires.length > 0 ? (
        beneficiaires.map((beneficiaire) => {
          const status = beneficiaire.status?.toUpperCase() || 'UNKNOWN';
          const isActive = status === 'ACTIVATED';
          
          return (
            <tr key={beneficiaire.id} className="hover:bg-gray-50">
              <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                {beneficiaire.nom}
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                {beneficiaire.prenom}
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                {beneficiaire.email}
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                {beneficiaire.ville || 'Non spécifiée'}
              </td>
              <td className="px-6 py-4 whitespace-nowrap">
                <span
                  className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                    isActive ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                  }`}
                >
                  {isActive ? 'Actif' : 'Inactif'}
                </span>
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                <div className="flex justify-end space-x-2">
                  <button
                    onClick={() => onVoirProfil(beneficiaire)}
                    className="text-blue-600 hover:text-blue-900 bg-blue-50 hover:bg-blue-100 px-3 py-1 rounded transition-colors"
                  >
                    Voir profil
                  </button>
                  <button
                    onClick={() => onDesactiver(beneficiaire)}
                    className={`${
                      isActive
                        ? 'text-yellow-600 hover:text-yellow-900 bg-yellow-50 hover:bg-yellow-100'
                        : 'text-green-600 hover:text-green-900 bg-green-50 hover:bg-green-100'
                    } px-3 py-1 rounded transition-colors`}
                  >
                    {isActive ? 'Désactiver' : 'Activer'}
                  </button>
                 
                </div>
              </td>
            </tr>
          );
        })
      ) : (
        <tr>
          <td colSpan="6" className="px-6 py-4 text-center text-sm text-gray-500">
            Aucun bénéficiaire trouvé.
          </td>
        </tr>
      )}
    </tbody>
  </table>
);

BeneficiaireTable.propTypes = {
  beneficiaires: PropTypes.arrayOf(
      PropTypes.shape({
          id: PropTypes.number.isRequired,
          nom: PropTypes.string.isRequired,
          prenom: PropTypes.string.isRequired,
          email: PropTypes.string.isRequired,
          ville: PropTypes.string,
          status: PropTypes.string,
      })
  ).isRequired,
  onVoirProfil: PropTypes.func.isRequired,
  onDesactiver: PropTypes.func.isRequired,
  // Retirez onSupprimer des PropTypes
};

export default BeneficiaireTable;