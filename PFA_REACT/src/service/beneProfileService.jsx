import { useMemo } from "react";

// Constants
export const competencesDB = [
  "JavaScript", "React", "Angular", "Vue.js", "Node.js", "Express",
  "PHP", "Laravel", "Django", "Python", "Java", "Spring Boot",
  "HTML", "CSS", "Sass", "Bootstrap", "Tailwind CSS", "SQL",
  "MongoDB", "Firebase", "AWS", "Docker", "Git", "Agile"
];

// Initial state for new experience
export const initialExperienceState = {
  titre: "",
  entreprise: "",
  dateDebut: "",
  dateFin: "",
  taches: [],
  description: "",
};

// Initial state for form data
export const initialFormData = {
  nom: "",
  prenom: "",
  email: "",
  telephone: "",
  adresse: "",
  gender: "",
};

// Fetch user data
export const fetchUserData = async (axiosPrivate, beneficiaireId, setUser, setFormData, setExperiences, setCompetences, setImage, setCv, setLoading, setError) => {
  try {
    setLoading(true);
    const response = await axiosPrivate.get(`/api/beneficiaire/${beneficiaireId}`);
    const userData = response.data;
    console.log("Fetched user data:", userData);

    setUser(userData);
    setFormData({
      nom: userData.nom || "",
      prenom: userData.prenom || "",
      email: userData.email || "",
      telephone: userData.telephone || "",
      adresse: userData.adresse || "",
      gender: userData.gender || "",
    });

    if (userData.experiences?.length > 0) {
      setExperiences(userData.experiences);
    }

    if (userData.competences?.length > 0) {
      setCompetences(userData.competences);
    }

    if (userData.imageBase64) {
      setImage(`data:image/jpeg;base64,${userData.imageBase64}`);
    }

    if (userData.cvBase64) {
      setCv({
        name: userData.prenom + "_" + userData.nom + "CV",
        base64: `data:application/pdf;base64,${userData.cvBase64}`,
      });
    }

    setError(null);
  } catch (err) {
    console.error("Error fetching user data:", err);
    setError("Impossible de récupérer les données utilisateur. Veuillez réessayer plus tard.");
  } finally {
    setLoading(false);
  }
};

// Handle form input change
export const handleChange = (e, setFormData, formData) => {
  setFormData({ ...formData, [e.target.name]: e.target.value });
};

// Handle profile submission
export const handleSubmit = async (e, axiosPrivate, beneficiaireId, formData, experiences, competences, imageFile, cv, setSaveLoading) => {
  e.preventDefault();
  try {
    setSaveLoading(true);
    const formDataToSend = new FormData();

    const beneficiaireData = {
      ...formData,
      experiences,
      competences,
    };
    formDataToSend.append("beneficiaire", new Blob([JSON.stringify(beneficiaireData)], { type: "application/json" }));

    if (imageFile) {
      formDataToSend.append("imageFile", imageFile);
    }
    if (cv?.file) {
      formDataToSend.append("cvFile", cv.file);
    }

    console.log("Sending beneficiaireData:", beneficiaireData);

    await axiosPrivate.put(`/api/beneficiaire/${beneficiaireId}`, formDataToSend);

    alert("Profil mis à jour avec succès!");
  } catch (err) {
    console.error("Error updating profile:", err);
    console.log("Response data:", err.response?.data);
    alert("Erreur lors de la mise à jour du profil. Veuillez réessayer.");
  } finally {
    setSaveLoading(false);
  }
};

// Handle image change
export const handleImageChange = (e, setImageFile, setImage) => {
  const file = e.target.files[0];
  if (file) {
    setImageFile(file);
    const reader = new FileReader();
    reader.onloadend = () => setImage(reader.result);
    reader.readAsDataURL(file);
  }
};

// Handle CV upload
export const handleCvUpload = (e, setCv) => {
  const file = e.target.files[0];
  if (file) {
    const reader = new FileReader();
    reader.onloadend = () => {
      setCv({
        name: file.name,
        base64: reader.result,
        file: file,
      });
    };
    reader.readAsDataURL(file);
    alert(`CV '${file.name}' téléchargé avec succès!`);
  }
};

// Handle CV download
export const handleCvDownload = (cv) => {
  if (!cv?.base64) {
    alert("Aucun CV disponible à télécharger.");
    return;
  }
  try {
    const link = document.createElement("a");
    link.href = cv.base64;
    link.download = cv.name;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  } catch (err) {
    console.error("Error downloading CV:", err);
    alert("Erreur lors du téléchargement du CV.");
  }
};

// Handle experience input change
export const handleExperienceChange = (e, setNewExperience, newExperience) => {
  setNewExperience({ ...newExperience, [e.target.name]: e.target.value });
};

// Handle task input change
export const handleTaskChange = (e, setNewTask) => {
  setNewTask(e.target.value);
};

// Add task to experience
export const addTask = (newTask, setNewExperience, newExperience, setNewTask) => {
  if (newTask.trim() !== "") {
    setNewExperience({
      ...newExperience,
      taches: [...newExperience.taches, newTask],
    });
    setNewTask("");
  }
};

// Remove task from experience
export const removeTask = (taskIndex, setNewExperience, newExperience) => {
  setNewExperience({
    ...newExperience,
    taches: newExperience.taches.filter((_, index) => index !== taskIndex),
  });
};

// Add or update experience
export const addExperience = (e, newExperience, setExperiences, experiences, setNewExperience, setNewTask, setShowExperienceForm) => {
  e.preventDefault();
  const experienceToAdd = { ...newExperience };
  if (newExperience.id) {
    setExperiences(experiences.map(exp => exp.id === newExperience.id ? newExperience : exp));
  } else {
    setExperiences([...experiences, experienceToAdd]);
  }
  setNewExperience(initialExperienceState);
  setNewTask("");
  setShowExperienceForm(false);
};

// Delete experience
export const deleteExperience = (id, setExperiences, experiences) => {
  setExperiences(experiences.filter((exp) => exp.id !== id));
};

// Handle competence input change
export const handleCompetenceChange = (e, setNouvelleCompetence, setCompetenceSuggestions, competences) => {
  const value = e.target.value;
  setNouvelleCompetence(value);
  if (value.trim() !== "") {
    const suggestions = competencesDB.filter(
      comp => comp.toLowerCase().includes(value.toLowerCase()) && !competences.includes(comp)
    );
    setCompetenceSuggestions(suggestions);
  } else {
    setCompetenceSuggestions([]);
  }
};

// Add competence
export const addCompetence = (nouvelleCompetence, setCompetences, competences, setNouvelleCompetence, setCompetenceSuggestions) => {
  if (nouvelleCompetence.trim() !== "" && !competences.includes(nouvelleCompetence)) {
    setCompetences([...competences, nouvelleCompetence]);
    setNouvelleCompetence("");
    setCompetenceSuggestions([]);
  }
};

// Select competence from suggestions
export const selectCompetence = (comp, setCompetences, competences, setNouvelleCompetence, setCompetenceSuggestions) => {
  if (!competences.includes(comp)) {
    setCompetences([...competences, comp]);
    setNouvelleCompetence("");
    setCompetenceSuggestions([]);
  }
};

// Remove competence
export const removeCompetence = (comp, setCompetences, competences) => {
  setCompetences(competences.filter(c => c !== comp));
};

// Get user initials
export const getInitials = (user) => {
  return useMemo(() => {
    return user ? `${user.nom?.[0] || ""}${user.prenom?.[0] || ""}`.toUpperCase() : "?";
  }, [user]);
};