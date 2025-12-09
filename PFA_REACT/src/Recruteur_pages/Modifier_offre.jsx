import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Form, Button, Container, Row, Col, Card } from 'react-bootstrap';
import useAxiosPrivate from '../hooks/useAxiosPrivate';
import Swal from 'sweetalert2';
import CompetencesSection from '../components/profile/CompetencesSection';
import LanguagesSection from '../components/profile/LanguagesSection';
import MultiSelectAdd from '../Components/Offre_Components/MultiSelectAdd';

const regionOptions = [
  'Tangier_Tetouan_Al_Hoceima', 'L_Oriental', 'Fez_Meknes', 'Rabat_Sale_Kenitra',
  'Beni_Mellal_Khenifra', 'Casablanca_Settat', 'Marrakech_Safi', 'Draa_Tafilalet',
  'Souss_Massa', 'Guelmim_Oued_Noun', 'Laayoune_Sakia_El_Hamra', 'Dakhla_Oued_Ed_Dahab'
];

const contratOptions = ['CDI', 'CDD', 'Freelance'];

const Modifier_offre = () => {
  const { offreId } = useParams();
  const navigate = useNavigate();
  const privateAxios = useAxiosPrivate();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [offerDetails, setOfferDetails] = useState({
    title: '',
    description: '',
    niveauEtudesRequis: '',
    niveauExperience: '',
    contratTypes: [],
    regionNames: [],
    deadline: '',
    ville: ''
  });

  const [competences, setCompetences] = useState([]);
  const [languages, setLanguages] = useState([]);

  useEffect(() => {
    const fetchOfferDetails = async () => {
      try {
        setLoading(true);
        const response = await privateAxios.get(`/api/offres/${offreId}`);
        const data = response.data;

        setOfferDetails({
          title: data.offreDTO.title || '',
          description: data.description || '',
          niveauEtudesRequis: data.offreDTO.niveauEtudesRequis || '',
          niveauExperience: data.offreDTO.niveauExperience || '',
          contratTypes: data.offreDTO.contratTypes || [],
          regionNames: data.offreDTO.regionNames || [],
          deadline: data.offreDTO.deadline ? new Date(data.offreDTO.deadline).toISOString().split('T')[0] : '',
          ville: data.ville || ''
        });

        setCompetences(data.offreDTO.competencesDTO || []);
        setLanguages(data.langueDTOList || []);
        setError(null);
      } catch (err) {
        console.error('Error fetching offer details:', err);
        setError('Impossible de charger les détails de l\'offre.');
      } finally {
        setLoading(false);
      }
    };

    fetchOfferDetails();
  }, [offreId, privateAxios]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setOfferDetails(prev => ({
      ...prev,
      [name]: value
    }));
  };

  // Competences handlers
  const handleAddCompetence = async (competence) => {
    try {
      const response = await privateAxios.post(`/api/offres/add-competence/${offreId}`, competence);
      setCompetences(prev => [...prev, response.data]);
    } catch (err) {
      console.error('Error adding competence:', err);
      Swal.fire({
        title: 'Erreur',
        text: 'Erreur lors de l\'ajout de la compétence.',
        icon: 'error'
      });
    }
  };

  const handleUpdateCompetence = async (competence) => {
    try {
      console.log(competences.map(c =>
        c.skillName === competence.skillName ? competence : c
      ));
      await privateAxios.put(`/api/offres/update-competence/${offreId}`,
        competences.map(c =>
          c.skillName === competence.skillName ? competence : c
        )
      );
      setCompetences(prev => prev.map(c =>
        c.skillName === competence.skillName ? competence : c
      ));
    } catch (err) {
      console.error('Error updating competence:', err);
      Swal.fire({
        title: 'Erreur',
        text: 'Erreur lors de la mise à jour de la compétence.',
        icon: 'error'
      });
    }
  };

  const handleDeleteCompetence = async (competence) => {
    try {
      await privateAxios.put(`/api/offres/delete-competence/${offreId}`, competence);
      setCompetences(prev => prev.filter(c => c.skillName !== competence.skillName));
    } catch (err) {
      console.error('Error deleting competence:', err);
      Swal.fire({
        title: 'Erreur',
        text: 'Erreur lors de la suppression de la compétence.',
        icon: 'error'
      });
    }
  };

  // Language handlers
  const handleAddLanguage = async (language) => {
    try {
      const response = await privateAxios.post(`/api/offres/add-language/${offreId}`, language);
      setLanguages(prev => [...prev, response.data]);
    } catch (err) {
      console.error('Error adding language:', err);
      Swal.fire({
        title: 'Erreur',
        text: 'Erreur lors de l\'ajout de la langue.',
        icon: 'error'
      });
    }
  };

  const handleUpdateLanguage = async (language) => {
    try {
      console.log(language);
      await privateAxios.put(`/api/offres/update-language/${offreId}`, language);
      setLanguages(prev => prev.map(l =>
        l.langueName === language.langueName ? language : l
      ));
    } catch (err) {
      console.error('Error updating language:', err);
      Swal.fire({
        title: 'Erreur',
        text: 'Erreur lors de la mise à jour de la langue.',
        icon: 'error'
      });
    }
  };

  const handleDeleteLanguage = async (language) => {
    try {
      await privateAxios.put(`/api/offres/delete-language/${offreId}`, language);
      setLanguages(prev => prev.filter(l => l.langueName !== language.langueName));
    } catch (err) {
      console.error('Error deleting language:', err);
      Swal.fire({
        title: 'Erreur',
        text: 'Erreur lors de la suppression de la langue.',
        icon: 'error'
      });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const payload = {
        offreDTO: {
          id: offreId,
          title: offerDetails.title,
          niveauEtudesRequis: offerDetails.niveauEtudesRequis,
          niveauExperience: offerDetails.niveauExperience,
          contratTypes: offerDetails.contratTypes,
          regionNames: offerDetails.regionNames,
          deadline: offerDetails.deadline,
          isScraped: false
        },
        description: offerDetails.description,
        ville: offerDetails.ville
      };

      await privateAxios.put(`/api/offres`, payload);

      Swal.fire({
        title: 'Succès !',
        text: 'L\'offre a été modifiée avec succès.',
        icon: 'success',
        confirmButtonText: 'OK'
      }).then(() => {
        //navigate(`/Recruteur/offre-details/${offreId}`);
      });
    } catch (err) {
      console.error('Error updating offer:', err);
      Swal.fire({
        title: 'Erreur',
        text: 'Erreur lors de la mise à jour de l\'offre.',
        icon: 'error'
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading) return <div className="text-center py-5">Chargement...</div>;
  if (error) return <div className="text-center py-5 text-danger">{error}</div>;

  return (
    <div className="container mx-auto px-4 py-8 max-w-5xl">
      <div className="space-y-6">
        {/* Essential Information Section */}
        <div className="bg-white shadow-md rounded-lg p-6">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-semibold text-gray-800">Informations de l'offre</h2>
          </div>

          <Form onSubmit={handleSubmit}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Title */}
              <div>
                <Form.Group>
                  <Form.Label className="block text-sm font-medium text-gray-700 mb-2">
                    Titre de l'offre
                  </Form.Label>
                  <Form.Control
                    type="text"
                    name="title"
                    value={offerDetails.title}
                    onChange={handleInputChange}
                    required
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                  />
                </Form.Group>
              </div>

              {/* City */}
              <div>
                <Form.Group>
                  <Form.Label className="block text-sm font-medium text-gray-700 mb-2">
                    Ville
                  </Form.Label>
                  <Form.Control
                    type="text"
                    name="ville"
                    value={offerDetails.ville}
                    onChange={handleInputChange}
                    required
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                  />
                </Form.Group>
              </div>

              {/* Education Level */}
              <div>
                <Form.Group>
                  <Form.Label className="block text-sm font-medium text-gray-700 mb-2">
                    Niveau d'études requis
                  </Form.Label>
                  <Form.Control
                    type="text"
                    name="niveauEtudesRequis"
                    value={offerDetails.niveauEtudesRequis}
                    onChange={handleInputChange}
                    required
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                  />
                </Form.Group>
              </div>

              {/* Experience Level */}
              <div>
                <Form.Group>
                  <Form.Label className="block text-sm font-medium text-gray-700 mb-2">
                    Niveau d'expérience requis
                  </Form.Label>
                  <Form.Control
                    type="text"
                    name="niveauExperience"
                    value={offerDetails.niveauExperience}
                    onChange={handleInputChange}
                    required
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                  />
                </Form.Group>
              </div>

              {/* Contract Types */}
              <div>
                <MultiSelectAdd
                  label="Types de contrat"
                  options={contratOptions}
                  selected={offerDetails.contratTypes}
                  setSelected={(newSelected) =>
                    setOfferDetails(prev => ({ ...prev, contratTypes: newSelected }))
                  }
                />
              </div>

              {/* Regions */}
              <div>
                <MultiSelectAdd
                  label="Régions"
                  options={regionOptions}
                  selected={offerDetails.regionNames}
                  setSelected={(newSelected) =>
                    setOfferDetails(prev => ({ ...prev, regionNames: newSelected }))
                  }
                />
              </div>

              {/* Deadline */}
              <div>
                <Form.Group>
                  <Form.Label className="block text-sm font-medium text-gray-700 mb-2">
                    Date limite
                  </Form.Label>
                  <Form.Control
                    type="date"
                    name="deadline"
                    value={offerDetails.deadline}
                    onChange={handleInputChange}
                    required
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                  />
                </Form.Group>
              </div>
            </div>

            {/* Description */}
            <div className="mt-6">
              <Form.Group>
                <Form.Label className="block text-sm font-medium text-gray-700 mb-2">
                  Description de l'offre
                </Form.Label>
                <Form.Control
                  as="textarea"
                  name="description"
                  value={offerDetails.description}
                  onChange={handleInputChange}
                  rows={4}
                  required
                  className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                />
              </Form.Group>
            </div>

            {/* Submit Button */}
            <div className="mt-6">
              <Button
                variant="primary"
                type="submit"
                disabled={isSubmitting}
                className="w-full px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50"
              >
                {isSubmitting ? 'Enregistrement...' : 'Enregistrer les modifications'}
              </Button>
            </div>
          </Form>
        </div>

        {/* Competences Section */}
        <CompetencesSection
          competences={competences}
          onAdd={handleAddCompetence}
          onUpdate={handleUpdateCompetence}
          onDelete={handleDeleteCompetence}
        />

        {/* Languages Section */}
        <LanguagesSection
          languages={languages}
          onAdd={handleAddLanguage}
          onUpdate={handleUpdateLanguage}
          onDelete={handleDeleteLanguage}
        />
      </div>
    </div>
  );
};

export default Modifier_offre;