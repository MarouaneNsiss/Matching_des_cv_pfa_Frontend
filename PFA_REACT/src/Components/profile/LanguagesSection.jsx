import React, { useState } from 'react';
import { FaEdit, FaTrash, FaPlus, FaInfoCircle } from 'react-icons/fa';

const LangueName = {
  ANGLAIS: 'Anglais',
  FRANÇAIS: 'Français',
  ESPAGNOL: 'Espagnol',
  ALLEMAND: 'Allemand',
  ARABE: 'Arabe',
  CHINOIS: 'Chinois',
  ITALIEN: 'Italien',
  PORTUGAIS: 'Portugais'
};

const LanguageModal = ({ isOpen, onClose, onSave, initialData = null }) => {
  const [language, setLanguage] = useState(initialData || { langueName: '', level: 'DÉBUTANT' });

  // This useEffect ensures the form updates when initialData changes
  React.useEffect(() => {
    if (initialData) {
      setLanguage(initialData);
    } else {
      setLanguage({ langueName: '', level: 'DÉBUTANT' });
    }
  }, [initialData]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center">
      <div className="bg-white p-6 rounded-lg w-96">
        <h3 className="text-lg font-semibold mb-4">
          {initialData ? 'Edit Language Level' : 'Add New Language'}
        </h3>
        <div className="space-y-4">
          {!initialData && (
            <div>
              <label className="block text-sm font-medium text-gray-700">Language Name</label>
              <select
                value={language.langueName}
                onChange={(e) => setLanguage({ ...language, langueName: e.target.value })}
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
              >
                <option value="">Select a language</option>
                {Object.entries(LangueName).map(([key, value]) => (
                  <option key={key} value={key}>{value}</option>
                ))}
              </select>
            </div>
          )}
          {initialData && (
            <div>
              <label className="block text-sm font-medium text-gray-700">Language Name</label>
              <input
                type="text"
                value={LangueName[language.langueName] || language.langueName}
                disabled
                className="mt-1 block w-full rounded-md border-gray-300 bg-gray-100"
              />
            </div>
          )}
          <div>
            <label className="block text-sm font-medium text-gray-700">Level</label>
            <select
              value={language.level}
              onChange={(e) => setLanguage({ ...language, level: e.target.value })}
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
            >
              <option value="DÉBUTANT">DÉBUTANT</option>
              <option value="INTERMÉDIAIRE">INTERMÉDIAIRE</option>
              <option value="AVANCÉ">AVANCÉ</option>
            </select>
          </div>
        </div>
        <div className="mt-6 flex justify-end space-x-3">
          <button
            onClick={onClose}
            className="px-4 py-2 border rounded-md hover:bg-gray-50"
          >
            Cancel
          </button>
          <button
            onClick={() => {
              onSave(language);
              onClose();
            }}
            className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
          >
            Save
          </button>
        </div>
      </div>
    </div>
  );
};

const LanguagesSection = ({ languages, onAdd, onUpdate, onDelete }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingLanguage, setEditingLanguage] = useState(null);
  const [showLegend, setShowLegend] = useState(false);

  const handleEdit = (language) => {
    setEditingLanguage(language);
    setIsModalOpen(true);
  };

  const handleSave = (language) => {
    if (editingLanguage) {
      // Since there's no ID, we use the original langueName to identify which language to update
      onUpdate(language, editingLanguage.langueName);
    } else {
      onAdd(language);
    }
    setEditingLanguage(null);
  };

  const handleDelete = async (language) => {
    try {
      await onDelete(language);
    } catch (error) {
      console.error('Error deleting language:', error);
    }
  };

  const getLevelColor = (level) => {
    switch (level) {
      case 'DÉBUTANT': return 'bg-green-100 text-green-800';
      case 'INTERMÉDIAIRE': return 'bg-blue-100 text-blue-800';
      case 'AVANCÉ': return 'bg-purple-100 text-purple-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="bg-white shadow-md rounded-lg p-6">
      <div className="flex justify-between items-center mb-6">
        <div className="flex items-center">
          <h2 className="text-xl font-semibold text-gray-800">Languages</h2>
          <button 
            className="ml-2 text-gray-500 hover:text-gray-700"
            onClick={() => setShowLegend(!showLegend)}
            title="Show color legend"
          >
            <FaInfoCircle />
          </button>
        </div>
        <button
          onClick={() => {
            setEditingLanguage(null);
            setIsModalOpen(true);
          }}
          className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
        >
          <FaPlus className="mr-2" />
          Add Language
        </button>
      </div>

      {/* Color Legend */}
      {showLegend && (
        <div className="mb-4 p-3 bg-gray-50 rounded-lg">
          <h3 className="text-sm font-medium text-gray-700 mb-2">Color Legend:</h3>
          <div className="flex flex-wrap gap-2">
            <div className={`px-3 py-1 rounded-full ${getLevelColor('DÉBUTANT')}`}>
              DÉBUTANT
            </div>
            <div className={`px-3 py-1 rounded-full ${getLevelColor('INTERMÉDIAIRE')}`}>
              INTERMÉDIAIRE
            </div>
            <div className={`px-3 py-1 rounded-full ${getLevelColor('AVANCÉ')}`}>
              AVANCÉ
            </div>
          </div>
        </div>
      )}

      <div className="flex flex-wrap gap-3">
        {languages && languages.length > 0 ? (
          languages.map((language, index) => (
            <div
              key={`${language.langueName}-${index}`}
              className={`flex items-center px-3 py-1 rounded-full ${getLevelColor(language.level)}`}
            >
              <span>{language.langueName}</span>
              <div className="ml-2 flex items-center space-x-1">
                <button
                  onClick={() => handleEdit(language)}
                  className="p-1 hover:text-blue-600"
                >
                  <FaEdit size={12} />
                </button>
                <button
                  onClick={() => handleDelete(language)}
                  className="p-1 hover:text-red-600"
                >
                  <FaTrash size={12} />
                </button>
              </div>
            </div>
          ))
        ) : (
          <p className="text-gray-500">No languages added yet.</p>
        )}
      </div>

      <LanguageModal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setEditingLanguage(null);
        }}
        onSave={handleSave}
        initialData={editingLanguage}
      />
    </div>
  );
};

export default LanguagesSection;