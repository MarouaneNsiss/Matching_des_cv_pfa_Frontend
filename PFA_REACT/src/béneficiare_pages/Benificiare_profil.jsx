import React, { useState, useEffect } from "react";
import { FaEdit, FaTrash, FaPlus, FaBriefcase, FaUserCircle, FaUniversity, FaTags } from "react-icons/fa";
import { FiCamera, FiFile, FiSave } from "react-icons/fi";
import useAxiosPrivate from "../hooks/useAxiosPrivate";
import useAuth from "../hooks/useAuth";
import * as profileService from "../service/beneProfileService";
import { useParams } from "react-router-dom";
import ProfileHeader from "../components/profile/ProfileHeader";
import CompetencesSection from "../components/profile/CompetencesSection";
import ExperienceSection from "../components/profile/ExperienceSection";
import LanguagesSection from "../components/profile/LanguagesSection";
import { fileToBase64, validateFileSize, validateFileType } from "../utils/profileUtils";

const Benificiaire_profil = () => {
  const axiosPrivate = useAxiosPrivate();
  const { auth } = useAuth();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saveLoading, setSaveLoading] = useState(false);
  const [error, setError] = useState(null);
  const [image, setImage] = useState(null);
  const [cv, setCv] = useState(null);
  const [experiences, setExperiences] = useState([]);
  const [competences, setCompetences] = useState([]);
  const [formData, setFormData] = useState(profileService.initialFormData);
  const params = useParams();
  const beneficiaireId = params?.beneficiaryId ?? auth?.id;

  useEffect(() => {
    if (beneficiaireId) {
      profileService.fetchUserData(
        axiosPrivate, beneficiaireId, setUser, setFormData, setExperiences, setCompetences,
        setImage, setCv, setLoading, setError
      );
    }
  }, [beneficiaireId, axiosPrivate]);

  // Function to update basic profile info with optional files
  const updateBeneficiaire = async (formData) => {
    setSaveLoading(true);
    try {
      const response = await axiosPrivate.put(
        `/api/beneficiaire/${beneficiaireId}`, 
        formData,
        {
          headers: {
            'Content-Type': 'multipart/form-data'
          }
        }
      );
      
      // Update local state with the response
      setUser(response.data);
      
      // Show success message
      alert('Profile updated successfully!');
      return response.data;
    } catch (err) {
      console.error('Error updating profile:', err);
      throw new Error('Failed to update profile. Please try again.');
    } finally {
      setSaveLoading(false);
    }
  };

  // Individual file upload handlers
  const handleImageChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!validateFileType(file, ['image/jpeg', 'image/png', 'image/jpg'])) {
      alert('Please upload a valid image file (JPEG, PNG)');
      return;
    }

    if (!validateFileSize(file, 5)) { // 5MB max
      alert('Image size should be less than 5MB');
      return;
    }

    // Create form data for multipart request
    const formData = new FormData();
    formData.append("beneficiaire", new Blob([JSON.stringify(user)], {
      type: "application/json"
    }));
    formData.append("imageFile", file);

    try {
      const response = await axiosPrivate.put(
        `/api/beneficiaire/${beneficiaireId}`, 
        formData,
        {
          headers: {
            'Content-Type': 'multipart/form-data'
          }
        }
      );
      setUser(response.data);
      alert('Profile image updated successfully!');
    } catch (err) {
      console.error('Error updating profile image:', err);
      alert('Failed to update profile image. Please try again.');
    }
  };

  const handleCvUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!validateFileType(file, ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'])) {
      alert('Please upload a valid document (PDF, DOC, DOCX)');
      return;
    }

    if (!validateFileSize(file, 10)) { // 10MB max
      alert('Document size should be less than 10MB');
      return;
    }

    // Create form data for multipart request
    const formData = new FormData();
    formData.append("beneficiaire", new Blob([JSON.stringify(user)], {
      type: "application/json"
    }));
    formData.append("cvFile", file);

    try {
      const response = await axiosPrivate.put(
        `/api/beneficiaire/${beneficiaireId}`, 
        formData,
        {
          headers: {
            'Content-Type': 'multipart/form-data'
          }
        }
      );
      setUser(response.data);
      alert('CV updated successfully!');
    } catch (err) {
      console.error('Error updating CV:', err);
      alert('Failed to update CV. Please try again.');
    }
  };

  // Competence handlers (separate API endpoints)
  const handleAddCompetence = async (competence) => {
    try {
      console.log(competence);
      const response = await axiosPrivate.post(`/api/beneficiaire/add-competence/${beneficiaireId}`, competence);

      // Use the returned competence if available, otherwise use the original
      const newCompetence = response.data || competence;

      // Update both states
      setUser(prev => ({
        ...prev,
        competences: [...(prev.competences || []), newCompetence]
      }));
      setCompetences(prev => [...prev, newCompetence]);
    } catch (err) {
      console.error('Error adding competence:', err);
      alert('Failed to add competence. Please try again.');
    }
  };

  const handleUpdateCompetence = async (competence, originalSkillName) => {
    try {
      console.log(competence);

      // Send update request with both the updated competence and the original skill name for identification
      await axiosPrivate.put(`/api/beneficiaire/update-competence/${beneficiaireId}`, {
        ...competence,
        originalSkillName: originalSkillName
      });

      // Update both states
      setUser(prev => ({
        ...prev,
        competences: prev.competences.map(c =>
          c.skillName === originalSkillName ? competence : c
        )
      }));

      setCompetences(prev => prev.map(c =>
        c.skillName === originalSkillName ? competence : c
      ));
    } catch (err) {
      console.error('Error updating competence:', err);
      alert('Failed to update competence. Please try again.');
    }
  };

  const handleDeleteCompetence = async (competence) => {
    try {
      console.log(competence);
      await axiosPrivate.put(`/api/beneficiaire/delete-competence/${beneficiaireId}`, competence);

      // Filter out the deleted competence based on skillName
      setUser(prev => ({
        ...prev,
        competences: prev.competences.filter(c => c.skillName !== competence.skillName)
      }));

      setCompetences(prev => prev.filter(c => c.skillName !== competence.skillName));
    } catch (err) {
      console.error('Error deleting competence:', err);
      alert('Failed to delete competence. Please try again.');
    }
  };

  // Experience handlers (separate API endpoints)
  const handleAddExperience = async (experience) => {
    try {
      // Ensure taches have the right format for API
      const formattedExperience = {
        ...experience,
        beneficiaireId: beneficiaireId,
        // Make sure taches have the right format expected by the API
        taches: experience.taches.map(task => {
          // If task is already in the right format, return as is
          if (typeof task === 'object' && task.description) {
            return task;
          }
          // Otherwise convert to the right format
          return { description: task };
        })
      };
      
      const response = await axiosPrivate.post(`/api/beneficiaire/add-experience/${beneficiaireId}`, formattedExperience);
      
      setUser(prev => ({
        ...prev,
        experiences: [...(prev.experiences || []), response.data]
      }));
      setExperiences(prev => [...prev, response.data]);
    } catch (err) {
      console.error('Error adding experience:', err);
      alert('Failed to add experience. Please try again.');
    }
  };

  const handleUpdateExperience = async (experience) => {
    try {
      // Format the experience for the API
      const formattedExperience = {
        ...experience,
        // Make sure taches have the right format
        taches: experience.taches.map(task => {
          if (typeof task === 'object' && task.description) {
            return task;
          }
          return { description: task };
        })
      };
      
      const response = await axiosPrivate.put(`/api/beneficiaire/update-experience/${beneficiaireId}/${experience.id}`, formattedExperience);
      
      setUser(prev => ({
        ...prev,
        experiences: prev.experiences.map(e => 
          e.id === experience.id ? response.data : e
        )
      }));
      setExperiences(prev => prev.map(e => 
        e.id === experience.id ? response.data : e
      ));
    } catch (err) {
      console.error('Error updating experience:', err);
      alert('Failed to update experience. Please try again.');
    }
  };

  const handleDeleteExperience = async (experience) => {
    try {
      await axiosPrivate.delete(`/api/beneficiaire/delete-experience/${beneficiaireId}/${experience.id}`);
      
      setUser(prev => ({
        ...prev,
        experiences: prev.experiences.filter(e => e.id !== experience.id)
      }));
      setExperiences(prev => prev.filter(e => e.id !== experience.id));
    } catch (err) {
      console.error('Error deleting experience:', err);
      alert('Failed to delete experience. Please try again.');
    }
  };

  // Language handlers (separate API endpoints)
  const handleAddLanguage = async (language) => {
    try {
      console.log(language);
      const response = await axiosPrivate.post(`/api/beneficiaire/add-language/${beneficiaireId}`, language);
      setUser(prev => ({
        ...prev,
        languages: [...(prev.languages || []), response.data]
      }));
    } catch (err) {
      console.error('Error adding language:', err);
      alert('Failed to add language. Please try again.');
    }
  };

  const handleUpdateLanguage = async (language, originalName) => {
    try {
      await axiosPrivate.put(`/api/beneficiaire/update-language/${beneficiaireId}`, {
        ...language,
        originalName: originalName
      });
      setUser(prev => ({
        ...prev,
        languages: prev.languages.map(l => 
          l.name === originalName ? language : l
        )
      }));
    } catch (err) {
      console.error('Error updating language:', err);
      alert('Failed to update language. Please try again.');
    }
  };

  const handleDeleteLanguage = async (language) => {
    try {
      console.log(language);
      await axiosPrivate.put(`/api/beneficiaire/delete-language/${beneficiaireId}`, language);
      setUser(prev => ({
        ...prev,
        languages: prev.languages.filter(l => l.langueName !== language.langueName)
      }));
    } catch (err) {
      console.error('Error deleting language:', err);
      alert('Failed to delete language. Please try again.');
    }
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
    <div className="container mx-auto px-4 py-8 max-w-5xl">
      <div className="space-y-6">
        <ProfileHeader
          user={user}
          onImageChange={handleImageChange}
          onCvUpload={handleCvUpload}
          updateBeneficiaire={updateBeneficiaire}
        />

        <CompetencesSection
          competences={competences}
          onAdd={handleAddCompetence}
          onUpdate={handleUpdateCompetence}
          onDelete={handleDeleteCompetence}
        />

        <ExperienceSection
          experiences={experiences}
          onAdd={handleAddExperience}
          onUpdate={handleUpdateExperience}
          onDelete={handleDeleteExperience}
        />

        <LanguagesSection
          languages={user?.languages || []}
          onAdd={handleAddLanguage}
          onUpdate={handleUpdateLanguage}
          onDelete={handleDeleteLanguage}
        />
      </div>
    </div>
  );
};

export default Benificiaire_profil;