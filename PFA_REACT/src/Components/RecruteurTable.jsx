import React from 'react';
import PropTypes from 'prop-types';

const RecruteurTable = ({ recruteurs, onVoirProfil, onDesactiver }) => (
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
          Entreprise
        </th>
        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
          Statut
        </th>
        <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
          Actions
        </th>
      </tr>
    </thead>
    <tbody className="bg-white divide-y divide-gray-200">
      {recruteurs.length > 0 ? (
        recruteurs.map((recruteur) => {
          const status = recruteur.status?.toUpperCase() || 'UNKNOWN';
          const isActive = status === 'ACTIVATED';
          
          return (
            <tr key={recruteur.id} className="hover:bg-gray-50">
              <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                {recruteur.nom}
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                {recruteur.prenom}
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                {recruteur.email}
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                {recruteur.entreprise}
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
                    onClick={() => onVoirProfil(recruteur)}
                    className="text-blue-600 hover:text-blue-900 bg-blue-50 hover:bg-blue-100 px-3 py-1 rounded transition-colors"
                  >
                    Voir profil
                  </button>
                  <button
    onClick={() => {
        if (!recruteur.id) {
            console.error('Missing recruteur ID');
            return;
        }
        onDesactiver(recruteur);
    }}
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
            Aucun recruteur trouvé.
          </td>
        </tr>
      )}
    </tbody>
  </table>
);

RecruteurTable.propTypes = {
  recruteurs: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.number.isRequired,
      nom: PropTypes.string.isRequired,
      prenom: PropTypes.string.isRequired,
      email: PropTypes.string.isRequired,
      entreprise: PropTypes.string,
      status: PropTypes.string,
    })
  ).isRequired,
  onVoirProfil: PropTypes.func.isRequired,
  onDesactiver: PropTypes.func.isRequired,
};

export default RecruteurTable;