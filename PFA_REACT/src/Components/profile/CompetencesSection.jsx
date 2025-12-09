import React, { useState } from 'react';
import { FaEdit, FaTrash, FaPlus, FaInfoCircle } from 'react-icons/fa';

const CompetenceSuggestions = [
  'Java', 'Python', 'JavaScript', 'React', 'Angular', 'Vue.js',
  'Spring Boot', 'Node.js', 'SQL', 'MongoDB', 'Docker', 'Kubernetes',
  'AWS', 'Azure', 'Git', 'CI/CD', 'REST API', 'GraphQL',
  'HTML', 'CSS', 'TypeScript', 'PHP', 'C#', 'C++',
  'Machine Learning', 'Data Science', 'DevOps', 'UI/UX Design',
  'Project Management', 'Agile', 'Scrum', 'Linux', 'Windows Server',
  'Network Security', 'Cloud Computing', 'Big Data', 'Artificial Intelligence'
];

const CompetenceModal = ({ isOpen, onClose, onSave, initialData = null }) => {
  const [competence, setCompetence] = useState(initialData || { skillName: '', level: 'DÉBUTANT' });
  const [searchTerm, setSearchTerm] = useState('');
  const [showSuggestions, setShowSuggestions] = useState(false);
  
  // Filter suggestions based on search term
  const filteredSuggestions = CompetenceSuggestions.filter(skill =>
    skill.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // This useEffect ensures the form updates when initialData changes
  React.useEffect(() => {
    if (initialData) {
      setCompetence(initialData);
    } else {
      setCompetence({ skillName: '', level: 'DÉBUTANT' });
    }
  }, [initialData]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center">
      <div className="bg-white p-6 rounded-lg w-96">
        <h3 className="text-lg font-semibold mb-4">
          {initialData ? 'Edit Competence Level' : 'Add New Competence'}
        </h3>
        <div className="space-y-4">
          {!initialData && (
            <div className="relative">
              <label className="block text-sm font-medium text-gray-700">Competence Name</label>
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  setShowSuggestions(true);
                }}
                onFocus={() => setShowSuggestions(true)}
                onBlur={() => setTimeout(() => setShowSuggestions(false), 200)}
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                placeholder="Search or type a competence"
              />
              {showSuggestions && searchTerm && (
                <div className="absolute z-10 w-full mt-1 bg-white rounded-md shadow-lg max-h-60 overflow-auto">
                  {filteredSuggestions.map((suggestion, index) => (
                    <div
                      key={index}
                      className="px-4 py-2 hover:bg-gray-100 cursor-pointer"
                      onClick={() => {
                        setCompetence({ ...competence, skillName: suggestion });
                        setSearchTerm(suggestion);
                        setShowSuggestions(false);
                      }}
                    >
                      {suggestion}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
          {initialData && (
            <div>
              <label className="block text-sm font-medium text-gray-700">Competence Name</label>
              <input
                type="text"
                value={competence.skillName}
                disabled
                className="mt-1 block w-full rounded-md border-gray-300 bg-gray-100"
              />
            </div>
          )}
          <div>
            <label className="block text-sm font-medium text-gray-700">Level</label>
            <select
              value={competence.level}
              onChange={(e) => setCompetence({ ...competence, level: e.target.value })}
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
              onSave(competence);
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

const CompetencesSection = ({ competences, onAdd, onUpdate, onDelete }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCompetence, setEditingCompetence] = useState(null);
  const [showLegend, setShowLegend] = useState(false);

  const handleEdit = (competence) => {
    setEditingCompetence(competence);
    setIsModalOpen(true);
  };

  const handleSave = (competence) => {
    if (editingCompetence) {
      // Since there's no ID, we use the original skillName to identify which competence to update
      onUpdate(competence, editingCompetence.skillName);
    } else {
      onAdd(competence);
    }
    setEditingCompetence(null);
  };

  const handleDelete = async (competence) => {
    try {
      await onDelete(competence);
    } catch (error) {
      console.error('Error deleting competence:', error);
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

  const getLevelLabel = (level) => {
    switch (level) {
      case 'DÉBUTANT': return 'DÉBUTANT';
      case 'INTERMÉDIAIRE': return 'INTERMÉDIAIRE';
      case 'AVANCÉ': return 'AVANCÉ';
      default: return level;
    }
  };

  return (
    <div className="bg-white shadow-md rounded-lg p-6">
      <div className="flex justify-between items-center mb-6">
        <div className="flex items-center">
          <h2 className="text-xl font-semibold text-gray-800">Competences</h2>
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
            setEditingCompetence(null);
            setIsModalOpen(true);
          }}
          className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
        >
          <FaPlus className="mr-2" />
          Add Competence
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
        {competences && competences.length > 0 ? (
          competences.map((competence, index) => (
            <div
              key={`${competence.skillName}-${index}`}
              className={`flex items-center px-3 py-1 rounded-full ${getLevelColor(competence.level)}`}
            >
              <span>{competence.skillName}</span>
              <div className="ml-2 flex items-center space-x-1">
                <button
                  onClick={() => handleEdit(competence)}
                  className="p-1 hover:text-blue-600"
                >
                  <FaEdit size={12} />
                </button>
                <button
                  onClick={() => handleDelete(competence)}
                  className="p-1 hover:text-red-600"
                >
                  <FaTrash size={12} />
                </button>
              </div>
            </div>
          ))
        ) : (
          <p className="text-gray-500">No competences added yet.</p>
        )}
      </div>

      <CompetenceModal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setEditingCompetence(null);
        }}
        onSave={handleSave}
        initialData={editingCompetence}
      />
    </div>
  );
};

export default CompetencesSection;