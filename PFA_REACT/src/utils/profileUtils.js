// Calculate profile completion percentage
export const calculateProfileCompletion = (user) => {
  if (!user) return 0;
  
  const fields = [
    user.nom,
    user.prenom,
    user.email,
    user.telephone,
    user.adresse,
    user.ville,
    user.gender,
    user.bio,
    user.imageBase64,
    user.cvBase64,
    user.competences?.length > 0,
    user.experiences?.length > 0,
    user.languages?.length > 0
  ];

  const completedFields = fields.filter(field => {
    if (typeof field === 'boolean') return field;
    return field && field.trim() !== '';
  });

  return Math.round((completedFields.length / fields.length) * 100);
};

// Format date for display
export const formatDate = (dateString) => {
  if (!dateString) return '';
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long'
  });
};

// Validate experience dates
export const validateExperienceDates = (startDate, endDate) => {
  if (!startDate || !endDate) return true;
  return new Date(startDate) <= new Date(endDate);
};

// Sort experiences by date
export const sortExperiences = (experiences) => {
  return [...experiences].sort((a, b) => {
    const dateA = new Date(a.dateDebut);
    const dateB = new Date(b.dateDebut);
    return dateB - dateA; // Sort in descending order (most recent first)
  });
};

// Group competences by level
export const groupCompetencesByLevel = (competences) => {
  return competences.reduce((acc, comp) => {
    if (!acc[comp.level]) {
      acc[comp.level] = [];
    }
    acc[comp.level].push(comp);
    return acc;
  }, {});
};

// Format file size
export const formatFileSize = (bytes) => {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};

// Validate file type
export const validateFileType = (file, allowedTypes) => {
  return allowedTypes.includes(file.type);
};

// Validate file size
export const validateFileSize = (file, maxSizeInMB) => {
  const maxSizeInBytes = maxSizeInMB * 1024 * 1024;
  return file.size <= maxSizeInBytes;
};

// Convert file to base64
export const fileToBase64 = (file) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result.split(',')[1]);
    reader.onerror = error => reject(error);
  });
}; 