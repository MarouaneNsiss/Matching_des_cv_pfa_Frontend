import React, { useState } from 'react';
import { FiCamera, FiFile, FiEdit, FiSave, FiX } from 'react-icons/fi';
import { calculateProfileCompletion } from '../../utils/profileUtils';

const ProfileHeader = ({ user, onImageChange, onCvUpload, updateBeneficiaire }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    nom: user?.nom || '',
    prenom: user?.prenom || '',
    email: user?.email || '',
    telephone: user?.telephone || '',
    ville: user?.ville || '',
    adresse: user?.adresse || '',
    bio: user?.bio || '',
    gender: user?.gender || ''
  });
  // New state to store files during editing
  const [tempImageFile, setTempImageFile] = useState(null);
  const [tempCvFile, setTempCvFile] = useState(null);
  // Preview states
  const [imagePreview, setImagePreview] = useState(user?.imageBase64 ? `data:image/jpeg;base64,${user.imageBase64}` : null);
  const [hasCvUploaded, setHasCvUploaded] = useState(!!user?.cvBase64);
  
  const profileCompletion = calculateProfileCompletion(user);
  
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };
  
  const handleSubmit = async () => {
    try {
      // Create FormData for multipart request
      const formDataObj = new FormData();
      
      // Add beneficiary data as JSON
      const beneficiaireData = {
        nom: formData.nom,
        prenom: formData.prenom,
        email: formData.email,
        telephone: formData.telephone,
        ville: formData.ville,
        adresse: formData.adresse,
        bio: formData.bio,
        gender: formData.gender
      };
      
      formDataObj.append("beneficiaire", new Blob([JSON.stringify(beneficiaireData)], {
        type: "application/json"
      }));
      
      // Add files if they exist
      if (tempImageFile) {
        formDataObj.append("imageFile", tempImageFile);
      }
      
      if (tempCvFile) {
        formDataObj.append("cvFile", tempCvFile);
      }
      
      // Call the update function with formData
      await updateBeneficiaire(formDataObj);
      
      // Clear temporary files
      setTempImageFile(null);
      setTempCvFile(null);
      
      // Exit edit mode
      setIsEditing(false);
    } catch (error) {
      console.error('Error updating profile:', error);
      alert('Failed to update profile. Please try again.');
    }
  };
  
  const cancelEdit = () => {
    // Reset form data to current user data
    setFormData({
      nom: user?.nom || '',
      prenom: user?.prenom || '',
      email: user?.email || '',
      telephone: user?.telephone || '',
      ville: user?.ville || '',
      adresse: user?.adresse || '',
      bio: user?.bio || '',
      gender: user?.gender || ''
    });
    
    // Reset temporary files and previews
    setTempImageFile(null);
    setTempCvFile(null);
    setImagePreview(user?.imageBase64 ? `data:image/jpeg;base64,${user.imageBase64}` : null);
    setHasCvUploaded(!!user?.cvBase64);
    
    setIsEditing(false);
  };

  const handleTempImageChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Store the file for later submission
    setTempImageFile(file);
    
    // Create preview for UI
    const reader = new FileReader();
    reader.onloadend = () => {
      setImagePreview(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleTempCvUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    // Store the file for later submission
    setTempCvFile(file);
    setHasCvUploaded(true);
  };
  
  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <div className="flex justify-end mb-4">
        {!isEditing ? (
          <button 
            onClick={() => setIsEditing(true)} 
            className="flex items-center gap-2 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600"
          >
            <FiEdit /> Edit Profile
          </button>
        ) : (
          <div className="flex gap-2">
            <button 
              onClick={handleSubmit} 
              className="flex items-center gap-2 px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600"
            >
              <FiSave /> Save Changes
            </button>
            <button 
              onClick={cancelEdit} 
              className="flex items-center gap-2 px-4 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600"
            >
              <FiX /> Cancel
            </button>
          </div>
        )}
      </div>
      
      <div className="flex flex-col md:flex-row gap-6">
        {/* Profile Image Section */}
        <div className="flex flex-col items-center">
          <div className="relative">
            <div className="w-32 h-32 rounded-full overflow-hidden flex items-center justify-center bg-gray-200">
              {imagePreview ? (
                <img 
                  src={imagePreview} 
                  alt="Profile" 
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="text-3xl font-bold text-gray-600">
                  {user?.prenom?.[0]}{user?.nom?.[0]}
                </div>
              )}
            </div>
            <label 
              htmlFor="profile-image" 
              className={`absolute bottom-0 right-0 ${!isEditing ? 'bg-gray-500' : 'bg-blue-500 hover:bg-blue-600'} p-2 rounded-full text-white ${!isEditing ? 'cursor-default' : 'cursor-pointer'}`}
            >
              <FiCamera size={16} />
              <input 
                type="file" 
                id="profile-image" 
                className="hidden" 
                accept="image/jpeg,image/png,image/jpg"
                onChange={isEditing ? handleTempImageChange : onImageChange}
                disabled={!isEditing} 
              />
            </label>
          </div>
        </div>

        {/* User Information Section */}
        <div className="flex-1">
          <div className="space-y-4">
            {!isEditing ? (
              <>
                <div>
                  <h1 className="text-2xl font-bold text-gray-800">
                    {user?.prenom} {user?.nom}
                  </h1>
                  <div className="text-sm text-gray-600">
                    Gender: {user?.gender}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-gray-500">Email</p>
                    <p className="text-gray-700">{user?.email}</p>
                  </div>
                  
                  <div>
                    <p className="text-sm text-gray-500">Phone</p>
                    <p className="text-gray-700">{user?.telephone}</p>
                  </div>
                  
                  <div>
                    <p className="text-sm text-gray-500">Location</p>
                    <p className="text-gray-700">{user?.ville}, {user?.adresse}</p>
                  </div>
                </div>

                {user?.bio && (
                  <div>
                    <p className="text-sm text-gray-500">Bio</p>
                    <p className="text-gray-700">{user?.bio}</p>
                  </div>
                )}
              </>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm text-gray-500 mb-1">First Name</label>
                  <input
                    type="text"
                    name="prenom"
                    value={formData.prenom}
                    onChange={handleChange}
                    className="w-full p-2 border border-gray-300 rounded-md"
                  />
                </div>
                
                <div>
                  <label className="block text-sm text-gray-500 mb-1">Last Name</label>
                  <input
                    type="text"
                    name="nom"
                    value={formData.nom}
                    onChange={handleChange}
                    className="w-full p-2 border border-gray-300 rounded-md"
                  />
                </div>
                
                <div>
                  <label className="block text-sm text-gray-500 mb-1">Email</label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    className="w-full p-2 border border-gray-300 rounded-md"
                  />
                </div>
                
                <div>
                  <label className="block text-sm text-gray-500 mb-1">Phone</label>
                  <input
                    type="tel"
                    name="telephone"
                    value={formData.telephone}
                    onChange={handleChange}
                    className="w-full p-2 border border-gray-300 rounded-md"
                  />
                </div>
                
                <div>
                  <label className="block text-sm text-gray-500 mb-1">City</label>
                  <input
                    type="text"
                    name="ville"
                    value={formData.ville}
                    onChange={handleChange}
                    className="w-full p-2 border border-gray-300 rounded-md"
                  />
                </div>
                
                <div>
                  <label className="block text-sm text-gray-500 mb-1">Address</label>
                  <input
                    type="text"
                    name="adresse"
                    value={formData.adresse}
                    onChange={handleChange}
                    className="w-full p-2 border border-gray-300 rounded-md"
                  />
                </div>
                
                <div>
                  <label className="block text-sm text-gray-500 mb-1">Gender</label>
                  <select
                    name="gender"
                    value={formData.gender}
                    onChange={handleChange}
                    className="w-full p-2 border border-gray-300 rounded-md"
                  >
                    <option value="">Select Gender</option>
                    <option value="MALE">Male</option>
                    <option value="FEMALE">Female</option>
                    <option value="OTHER">Other</option>
                  </select>
                </div>
                
                <div className="md:col-span-2">
                  <label className="block text-sm text-gray-500 mb-1">Bio</label>
                  <textarea
                    name="bio"
                    value={formData.bio}
                    onChange={handleChange}
                    className="w-full p-2 border border-gray-300 rounded-md"
                    rows="3"
                  ></textarea>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* CV and Profile Completion Section */}
      <div className="mt-6 flex flex-col sm:flex-row justify-between items-start sm:items-center pt-4 border-t border-gray-200">
        {/* CV Upload/Download */}
        <div className="flex gap-3 mb-4 sm:mb-0">
          <label className={`flex items-center gap-2 px-4 py-2 ${!isEditing ? 'bg-gray-500' : 'bg-blue-500 hover:bg-blue-600'} text-white rounded-lg ${!isEditing ? 'cursor-default' : 'cursor-pointer'}`}>
            <FiFile />
            <span>{isEditing && tempCvFile ? 'CV Selected' : (hasCvUploaded || user?.cvBase64) ? 'Update CV' : 'Upload CV'}</span>
            <input
              type="file"
              className="hidden"
              accept=".pdf,.doc,.docx"
              onChange={isEditing ? handleTempCvUpload : onCvUpload}
              disabled={!isEditing}
            />
          </label>
          
          {user?.cvBase64 && (
            <a
              href={`data:application/pdf;base64,${user.cvBase64}`}
              download={`${user?.prenom}_${user?.nom}_CV.pdf`}
              className="flex items-center gap-2 px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300"
            >
              Download CV
            </a>
          )}
          
          {/* Show filename if a file is selected during edit mode */}
          {isEditing && tempCvFile && (
            <span className="text-sm text-gray-600 self-center">
              {tempCvFile.name}
            </span>
          )}
        </div>

        {/* Profile Completion */}
        <div>
          <p className="text-sm text-gray-500 mb-1">Profile Completion</p>
          <div className="w-48 h-2 bg-gray-200 rounded-full overflow-hidden">
            <div 
              className="h-full bg-blue-500" 
              style={{ width: `${profileCompletion}%` }}
            ></div>
          </div>
          <p className="text-xs text-gray-500 mt-1 text-right">{profileCompletion}% Complete</p>
        </div>
      </div>
    </div>
  );
};

export default ProfileHeader;