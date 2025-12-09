import React, { useState, useEffect } from 'react';
import { FaEdit, FaTrash, FaPlus, FaTags } from 'react-icons/fa';

const ExperienceForm = ({ isOpen, onClose, onSave, initialData = null }) => {
  const [experience, setExperience] = useState(initialData || {
    titre: '',
    nomEntreprise: '',
    dateDebut: '',
    dateFin: '',
    description: '',
    taches: [],
    competences: []
  });
  const [newTask, setNewTask] = useState('');
  const [newCompetence, setNewCompetence] = useState('');

  // Initialize the form data when initialData changes
  useEffect(() => {
    if (initialData) {
      setExperience(initialData);
    } else {
      setExperience({
        titre: '',
        nomEntreprise: '',
        dateDebut: '',
        dateFin: '',
        description: '',
        taches: [],
        competences: []
      });
    }
  }, [initialData]);

  if (!isOpen) return null;

  const handleAddTask = () => {
    if (newTask.trim()) {
      setExperience({
        ...experience,
        taches: [...experience.taches, { description: newTask.trim() }]
      });
      setNewTask('');
    }
  };

  const handleRemoveTask = (index) => {
    setExperience({
      ...experience,
      taches: experience.taches.filter((_, i) => i !== index)
    });
  };

  const handleAddCompetence = () => {
    if (newCompetence.trim() && !experience.competences.includes(newCompetence.trim())) {
      setExperience({
        ...experience,
        competences: [...experience.competences, newCompetence.trim()]
      });
      setNewCompetence('');
    }
  };

  const handleRemoveCompetence = (index) => {
    setExperience({
      ...experience,
      competences: experience.competences.filter((_, i) => i !== index)
    });
  };

  const validateDates = () => {
    if (!experience.dateDebut || !experience.dateFin) return true;
    return new Date(experience.dateDebut) <= new Date(experience.dateFin);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center overflow-y-auto">
      <div className="bg-white p-6 rounded-lg w-[600px] m-4">
        <h3 className="text-lg font-semibold mb-4">
          {initialData ? 'Edit Experience' : 'Add New Experience'}
        </h3>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700">Title</label>
            <input
              type="text"
              value={experience.titre}
              onChange={(e) => setExperience({ ...experience, titre: e.target.value })}
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Company</label>
            <input
              type="text"
              value={experience.nomEntreprise}
              onChange={(e) => setExperience({ ...experience, nomEntreprise: e.target.value })}
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700">Start Date</label>
              <input
                type="date"
                value={experience.dateDebut}
                onChange={(e) => setExperience({ ...experience, dateDebut: e.target.value })}
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">End Date</label>
              <input
                type="date"
                value={experience.dateFin}
                onChange={(e) => setExperience({ ...experience, dateFin: e.target.value })}
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Description</label>
            <textarea
              value={experience.description}
              onChange={(e) => setExperience({ ...experience, description: e.target.value })}
              rows="3"
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Tasks</label>
            <div className="mt-1 flex">
              <input
                type="text"
                value={newTask}
                onChange={(e) => setNewTask(e.target.value)}
                placeholder="Add a task..."
                className="flex-1 rounded-l-md border-gray-300 focus:border-blue-500 focus:ring-blue-500"
              />
              <button
                onClick={handleAddTask}
                className="px-4 py-2 bg-blue-600 text-white rounded-r-md hover:bg-blue-700"
              >
                Add
              </button>
            </div>
            <ul className="mt-2 space-y-2">
              {experience.taches.map((task, index) => (
                <li key={index} className="flex items-center justify-between bg-gray-50 p-2 rounded">
                  <span>{task.description}</span>
                  <button
                    onClick={() => handleRemoveTask(index)}
                    className="text-red-600 hover:text-red-800"
                  >
                    <FaTrash size={14} />
                  </button>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Competences</label>
            <div className="mt-1 flex">
              <input
                type="text"
                value={newCompetence}
                onChange={(e) => setNewCompetence(e.target.value)}
                placeholder="Add a competence..."
                className="flex-1 rounded-l-md border-gray-300 focus:border-blue-500 focus:ring-blue-500"
              />
              <button
                onClick={handleAddCompetence}
                className="px-4 py-2 bg-blue-600 text-white rounded-r-md hover:bg-blue-700"
              >
                Add
              </button>
            </div>
            <div className="mt-2 flex flex-wrap gap-2">
              {experience.competences.map((competence, index) => (
                <div 
                  key={index} 
                  className="flex items-center bg-blue-100 text-blue-800 px-3 py-1 rounded-full"
                >
                  <span>{competence}</span>
                  <button
                    onClick={() => handleRemoveCompetence(index)}
                    className="ml-2 text-blue-600 hover:text-blue-800"
                  >
                    <FaTrash size={12} />
                  </button>
                </div>
              ))}
            </div>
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
              if (validateDates()) {
                onSave(experience);
                onClose();
              } else {
                alert('End date must be after start date');
              }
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

const ExperienceSection = ({ experiences, onAdd, onUpdate, onDelete }) => {
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingExperience, setEditingExperience] = useState(null);

  const handleEdit = (experience) => {
    setEditingExperience(experience);
    setIsFormOpen(true);
  };

  const handleSave = (experience) => {
    if (editingExperience) {
      onUpdate(experience);
    } else {
      onAdd(experience);
    }
    setEditingExperience(null);
  };

  // Format date to locale string or return 'Present' if empty
  const formatDate = (dateString) => {
    if (!dateString) return 'Present';
    try {
      return new Date(dateString).toLocaleDateString();
    } catch (e) {
      return dateString;
    }
  };

  return (
    <div className="bg-white shadow-md rounded-lg p-6">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-semibold text-gray-800">Professional Experience</h2>
        <button
          onClick={() => {
            setEditingExperience(null);
            setIsFormOpen(true);
          }}
          className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
        >
          <FaPlus className="mr-2" />
          Add Experience
        </button>
      </div>

      <div className="space-y-6">
        {experiences && experiences.length > 0 ? (
          experiences.map((experience, index) => (
            <div key={experience.id || index} className="relative pl-8 pb-6 border-l-2 border-gray-200">
              <div className="absolute left-[-9px] top-0 w-4 h-4 bg-blue-600 rounded-full"></div>
              <div className="bg-gray-50 rounded-lg p-4">
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="text-lg font-medium text-gray-900">{experience.titre}</h3>
                    <p className="text-gray-600">{experience.nomEntreprise}</p>
                    <p className="text-sm text-gray-500">
                      {formatDate(experience.dateDebut)} - {formatDate(experience.dateFin)}
                    </p>
                  </div>
                  <div className="flex space-x-2">
                    <button
                      onClick={() => handleEdit(experience)}
                      className="text-blue-600 hover:text-blue-800"
                    >
                      <FaEdit />
                    </button>
                    <button
                      onClick={() => onDelete(experience)}
                      className="text-red-600 hover:text-red-800"
                    >
                      <FaTrash />
                    </button>
                  </div>
                </div>
                <p className="mt-2 text-gray-700">{experience.description}</p>
                
                {/* Competences */}
                {experience.competences && experience.competences.length > 0 && (
                  <div className="mt-3">
                    <div className="flex items-center text-sm text-gray-600 mb-2">
                      <FaTags className="mr-1" /> 
                      <span>Competences:</span>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {experience.competences.map((competence, compIndex) => (
                        <span 
                          key={compIndex} 
                          className="bg-blue-100 text-blue-800 px-2 py-1 rounded-full text-xs"
                        >
                          {competence}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
                
                {/* Tasks */}
                {experience.taches && experience.taches.length > 0 && (
                  <div className="mt-3">
                    <p className="text-sm text-gray-600 mb-1">Tasks:</p>
                    <ul className="list-disc list-inside space-y-1">
                      {experience.taches.map((task, taskIndex) => (
                        <li key={task.id || taskIndex} className="text-gray-600">
                          {task.description}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </div>
          ))
        ) : (
          <p className="text-gray-500 text-center">No experience added yet.</p>
        )}
      </div>

      <ExperienceForm
        isOpen={isFormOpen}
        onClose={() => {
          setIsFormOpen(false);
          setEditingExperience(null);
        }}
        onSave={handleSave}
        initialData={editingExperience}
      />
    </div>
  );
};

export default ExperienceSection;