import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import useAxiosPrivate from '../hooks/useAxiosPrivate';
import { 
  FaArrowLeft, FaEnvelope, FaPhone, FaMapMarkerAlt, FaUser, 
  FaDownload, FaCalendarAlt, FaBriefcase, FaChevronDown, FaChevronRight 
} from 'react-icons/fa';

const CandidateProfileView = () => {
  const { beneficiaryId } = useParams();
  const navigate = useNavigate();
  const axiosPrivate = useAxiosPrivate();
  const [candidate, setCandidate] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [expandedSection, setExpandedSection] = useState({
    experience: true,
    education: true,
    skills: true,
    languages: true
  });

  useEffect(() => {
    const fetchCandidateData = async () => {
      try {
        setLoading(true);
        const response = await axiosPrivate.get(`/api/beneficiaire/${beneficiaryId}`);
        setCandidate(response.data);
        setError(null);
      } catch (err) {
        console.error('Error fetching candidate data:', err);
        setError('Failed to load candidate profile. Please try again later.');
      } finally {
        setLoading(false);
      }
    };

    if (beneficiaryId) {
      fetchCandidateData();
    }
  }, [beneficiaryId, axiosPrivate]);

  const handleBack = () => {
    navigate(-1);
  };

  const toggleSection = (section) => {
    setExpandedSection(prev => ({
      ...prev,
      [section]: !prev[section]
    }));
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen bg-gray-50">
        <div className="flex flex-col items-center gap-4">
          <div className="animate-spin rounded-full h-12 w-12 border-t-4 border-b-4 border-blue-600"></div>
          <p className="text-blue-600 font-medium">Loading profile...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex justify-center items-center p-4">
        <div className="bg-white p-8 rounded-xl shadow-lg max-w-md w-full text-center">
          <div className="inline-flex h-14 w-14 rounded-full bg-red-100 items-center justify-center mb-6">
            <svg className="h-8 w-8 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <h2 className="text-xl font-bold text-gray-900 mb-2">Error Loading Profile</h2>
          <p className="text-gray-600 mb-6">{error}</p>
          <button
            onClick={handleBack}
            className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
          >
            Go Back
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-gray-50 min-h-screen pb-12">
      {/* Header with navigation */}
      <div className="bg-white shadow-sm sticky top-0 z-10">
        <div className="container mx-auto px-4 py-4 max-w-5xl">
          <button
            onClick={handleBack}
            className="flex items-center gap-2 text-blue-600 hover:text-blue-800 font-medium transition-colors"
          >
            <FaArrowLeft className="text-sm" /> Back to Candidates
          </button>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8 max-w-5xl">
        {/* Profile Header Card */}
        <div className="bg-white rounded-xl shadow-md overflow-hidden mb-6">
          <div className="bg-gradient-to-r from-blue-600 to-indigo-700 px-6 py-8 sm:px-8 relative">
            <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6">
              <div className="w-32 h-32 rounded-full bg-white p-1 flex-shrink-0 shadow-lg">
                {candidate?.imageBase64 ? (
                  <img
                    src={`data:image/jpeg;base64,${candidate.imageBase64}`}
                    alt={`${candidate.prenom} ${candidate.nom}`}
                    className="w-full h-full rounded-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full rounded-full bg-gray-100 flex items-center justify-center">
                    <FaUser className="text-5xl text-blue-300" />
                  </div>
                )}
              </div>
              <div className="text-center sm:text-left">
                <h1 className="text-3xl font-bold text-white">{candidate?.prenom} {candidate?.nom}</h1>
                <p className="text-blue-100 mt-2 max-w-2xl">{candidate?.bio}</p>
                
                {/* CV Button - Only on mobile */}
                {candidate?.cvBase64 && (
                  <div className="sm:hidden mt-4">
                    <a
                      href={`data:application/pdf;base64,${candidate.cvBase64}`}
                      download={`${candidate.prenom}_${candidate.nom}_CV.pdf`}
                      className="inline-flex items-center gap-2 px-4 py-2 bg-white text-blue-700 rounded-lg hover:bg-blue-50 transition-colors shadow-sm font-medium text-sm"
                    >
                      <FaDownload /> Download CV
                    </a>
                  </div>
                )}
              </div>
              
              {/* CV Button - Desktop position */}
              {candidate?.cvBase64 && (
                <div className="hidden sm:block absolute top-8 right-8">
                  <a
                    href={`data:application/pdf;base64,${candidate.cvBase64}`}
                    download={`${candidate.prenom}_${candidate.nom}_CV.pdf`}
                    className="inline-flex items-center gap-2 px-4 py-2 bg-white text-blue-700 rounded-lg hover:bg-blue-50 transition-colors shadow-sm font-medium"
                  >
                    <FaDownload /> Download CV
                  </a>
                </div>
              )}
            </div>
          </div>

          {/* Contact Information */}
          <div className="p-6 sm:p-8 border-b border-gray-100">
            <h2 className="text-lg font-semibold text-gray-800 mb-4">Contact Information</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-y-4 gap-x-8">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0">
                  <FaEnvelope className="text-blue-600" />
                </div>
                <div>
                  <p className="text-sm text-gray-500">Email</p>
                  <a href={`mailto:${candidate?.email}`} className="text-gray-800 hover:text-blue-600">
                    {candidate?.email}
                  </a>
                </div>
              </div>
              
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0">
                  <FaPhone className="text-blue-600" />
                </div>
                <div>
                  <p className="text-sm text-gray-500">Phone</p>
                  <a href={`tel:${candidate?.telephone}`} className="text-gray-800 hover:text-blue-600">
                    {candidate?.telephone}
                  </a>
                </div>
              </div>
              
              <div className="flex items-center gap-3 md:col-span-2">
                <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0">
                  <FaMapMarkerAlt className="text-blue-600" />
                </div>
                <div>
                  <p className="text-sm text-gray-500">Location</p>
                  <span className="text-gray-800">{candidate?.ville}, {candidate?.adresse}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Skills Section */}
        <div className="bg-white rounded-xl shadow-md overflow-hidden mb-6">
          <button 
            className="w-full flex justify-between items-center p-6 text-left"
            onClick={() => toggleSection('skills')}
          >
            <h2 className="text-xl font-semibold text-gray-800">Skills</h2>
            {expandedSection.skills ? 
              <FaChevronDown className="text-gray-400" /> : 
              <FaChevronRight className="text-gray-400" />
            }
          </button>
          
          {expandedSection.skills && (
            <div className="px-6 pb-6">
              <div className="flex flex-wrap gap-2">
                {candidate?.competences?.length > 0 ? (
                  candidate.competences.map((competence, index) => (
                    <div 
                      key={index}
                      className="px-4 py-2 bg-blue-50 text-blue-700 rounded-lg flex items-center gap-2 border border-blue-100"
                    >
                      <span>{competence.skillName}</span>
                      <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                        {competence.level}
                      </span>
                    </div>
                  ))
                ) : (
                  <p className="text-gray-500 italic">No skills listed</p>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Experience Section */}
        <div className="bg-white rounded-xl shadow-md overflow-hidden mb-6">
          <button 
            className="w-full flex justify-between items-center p-6 text-left"
            onClick={() => toggleSection('experience')}
          >
            <h2 className="text-xl font-semibold text-gray-800">Professional Experience</h2>
            {expandedSection.experience ? 
              <FaChevronDown className="text-gray-400" /> : 
              <FaChevronRight className="text-gray-400" />
            }
          </button>
          
          {expandedSection.experience && (
            <div className="px-6 pb-6">
              {candidate?.experiences?.length > 0 ? (
                <div className="space-y-8">
                  {candidate.experiences.map((experience, index) => (
                    <div key={index} className="relative">
                      {/* Timeline connector */}
                      {index < candidate.experiences.length - 1 && (
                        <div className="absolute left-4 top-14 bottom-0 w-0.5 bg-blue-100"></div>
                      )}
                      
                      <div className="flex gap-4">
                        <div className="flex-shrink-0">
                          <div className="w-8 h-8 rounded-full bg-blue-500 flex items-center justify-center text-white">
                            <FaBriefcase size={14} />
                          </div>
                        </div>
                        
                        <div className="flex-grow">
                          <div className="bg-gray-50 rounded-lg p-5 border border-gray-100 hover:shadow-md transition-shadow">
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
                              <h3 className="text-lg font-medium text-gray-900">{experience.titre}</h3>
                              <div className="flex items-center gap-2 text-sm text-gray-500">
                                <FaCalendarAlt size={12} />
                                <span>
                                  {new Date(experience.dateDebut).toLocaleDateString(undefined, { 
                                    year: 'numeric', 
                                    month: 'short' 
                                  })} - {' '}
                                  {experience.dateFin 
                                    ? new Date(experience.dateFin).toLocaleDateString(undefined, { 
                                        year: 'numeric', 
                                        month: 'short' 
                                      }) 
                                    : 'Present'
                                  }
                                </span>
                              </div>
                            </div>
                            
                            <p className="text-blue-600 font-medium mb-3">{experience.nomEntreprise}</p>
                            <p className="text-gray-700 mb-4">{experience.description}</p>
                            
                            {experience.taches && experience.taches.length > 0 && (
                              <div>
                                <p className="font-medium text-gray-800 mb-2">Tasks:</p>
                                <ul className="space-y-2">
                                  {experience.taches.map((task, taskIndex) => (
                                    <li key={taskIndex} className="flex items-start gap-2">
                                      <span className="inline-block w-1.5 h-1.5 rounded-full bg-blue-500 mt-2"></span>
                                      <span className="text-gray-600">{task.description}</span>
                                    </li>
                                  ))}
                                </ul>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-gray-500 italic">No professional experience listed</p>
              )}
            </div>
          )}
        </div>

        {/* Languages Section */}
        <div className="bg-white rounded-xl shadow-md overflow-hidden">
          <button 
            className="w-full flex justify-between items-center p-6 text-left"
            onClick={() => toggleSection('languages')}
          >
            <h2 className="text-xl font-semibold text-gray-800">Languages</h2>
            {expandedSection.languages ? 
              <FaChevronDown className="text-gray-400" /> : 
              <FaChevronRight className="text-gray-400" />
            }
          </button>
          
          {expandedSection.languages && (
            <div className="px-6 pb-6">
              {candidate?.languages?.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                  {candidate.languages.map((language, index) => (
                    <div 
                      key={index}
                      className="bg-green-50 border border-green-100 rounded-lg p-4 flex flex-col"
                    >
                      <span className="text-green-800 font-medium">{language.langueName}</span>
                      <div className="mt-2">
                        <div className="bg-green-100 rounded-full h-2 w-full">
                          <div 
                            className="bg-green-500 h-2 rounded-full" 
                            style={{ 
                              width: 
                                     language.level === 'AVANCÉ' ? '100%' :
                                     language.level === 'INTERMÉDIAIRE' ? '50%' :
                                     language.level === 'DÉBUTANT' ? '30%' : '15%'
                            }}
                          ></div>
                        </div>
                        <span className="text-xs text-green-700 mt-1 block">{language.level}</span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-gray-500 italic">No languages listed</p>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CandidateProfileView;