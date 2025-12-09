import React, { useState } from 'react';
import { Button, Container, Row, Col, Card, Form, ListGroup } from 'react-bootstrap';
import MultiSelectAdd from '../Components/Offre_Components/MultiSelectAdd';
import LanguageLevel from '../Components/Offre_Components/LanguageLevel';
import { useNavigate } from 'react-router-dom';
import { competencesDB } from '../service/beneProfileService';
import useAxiosPrivate from '../hooks/useAxiosPrivate';
import useAuth from '../hooks/useAuth';

// Updated to match the enum values expected by the API
const languageOptions = [
  { language: 'ANGLAIS', levels: ['DÉBUTANT', 'INTERMÉDIAIRE', 'AVANCÉ'] },
  { language: 'FRANÇAIS', levels: ['DÉBUTANT', 'INTERMÉDIAIRE', 'AVANCÉ'] },
  { language: 'ESPAGNOL', levels: ['DÉBUTANT', 'INTERMÉDIAIRE', 'AVANCÉ'] },
  { language: 'ARABE', levels: ['DÉBUTANT', 'INTERMÉDIAIRE', 'AVANCÉ'] },
  { language: 'ALLEMAND', levels: ['DÉBUTANT', 'INTERMÉDIAIRE', 'AVANCÉ'] },
  { language: 'CHINOIS', levels: ['DÉBUTANT', 'INTERMÉDIAIRE', 'AVANCÉ'] },
  { language: 'ITALIEN', levels: ['DÉBUTANT', 'INTERMÉDIAIRE', 'AVANCÉ'] },
  { language: 'PORTUGAIS', levels: ['DÉBUTANT', 'INTERMÉDIAIRE', 'AVANCÉ'] },
];

const regionOptions = [
  'Tangier_Tetouan_Al_Hoceima', 'L_Oriental', 'Fez_Meknes', 'Rabat_Sale_Kenitra',
  'Beni_Mellal_Khenifra', 'Casablanca_Settat', 'Marrakech_Safi', 'Draa_Tafilalet',
  'Souss_Massa', 'Guelmim_Oued_Noun', 'Laayoune_Sakia_El_Hamra', 'Dakhla_Oued_Ed_Dahab'
];

const competenceLevels = ['DÉBUTANT', 'INTERMÉDIAIRE', 'AVANCÉ'];

const experienceOptions = [
  '+1 an', '+2 ans', '+3 ans', '+4 ans', '+5 ans', '+6 ans', '+7 ans', '+8 ans'
];

const Créer_Offre = () => {
  const navigate = useNavigate();
  const privateAxios = useAxiosPrivate();
  const { auth } = useAuth();
  
  const [offerData, setOfferData] = useState({
    title: '',
    niveauEtudesRequis: '',
    niveauExperience: '',
    experienceRequired: '',
    contrats: [],
    regions: [],
    competencesDTO: [],
    description: '',
    ville: '',
    deadline: '',
  });

  const [selectedLanguages, setSelectedLanguages] = useState([]);
  const [competency, setCompetency] = useState('');
  const [competenceLevel, setCompetenceLevel] = useState('DÉBUTANT');
  const [competenceSuggestions, setCompetenceSuggestions] = useState([]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setOfferData((prevData) => ({
      ...prevData,
      [name]: value
    }));
  };

  // Handle competency input change with suggestions
  const handleCompetencyChange = (e) => {
    const value = e.target.value;
    setCompetency(value);
    if (value.trim() !== '') {
      const suggestions = competencesDB.filter(
        comp => comp.toLowerCase().includes(value.toLowerCase()) && 
        !offerData.competencesDTO.some(c => c.skillName === comp)
      );
      setCompetenceSuggestions(suggestions.slice(0, 5)); // Limit to 5 suggestions
    } else {
      setCompetenceSuggestions([]);
    }
  };

  // Handle selecting a competence from suggestions
  const handleSelectCompetency = (selectedComp) => {
    if (!offerData.competencesDTO.some(c => c.skillName === selectedComp)) {
      setOfferData((prevData) => ({
        ...prevData,
        competencesDTO: [...prevData.competencesDTO, { skillName: selectedComp, level: competenceLevel }]
      }));
    }
    setCompetency('');
    setCompetenceSuggestions([]);
  };

  // Handle adding a custom competency
  const handleAddCompetency = () => {
    if (competency && !offerData.competencesDTO.some(c => c.skillName === competency)) {
      setOfferData((prevData) => ({
        ...prevData,
        competencesDTO: [...prevData.competencesDTO, { skillName: competency, level: competenceLevel }]
      }));
      setCompetency('');
      setCompetenceSuggestions([]);
    }
  };

  const handleRemoveCompetency = (competencyToRemove) => {
    setOfferData((prevData) => ({
      ...prevData,
      competencesDTO: prevData.competencesDTO.filter(c => c.skillName !== competencyToRemove)
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Convert contrats to ContratType format
    const contratTypes = offerData.contrats.map(contrat => contrat);
    
    // Convert regions to RegionName format
    const regionNames = offerData.regions.map(region => region);
    
    // Ensure the langueDTOList uses the correct structure
    const formattedLanguages = selectedLanguages.map(lang => ({
      langueName: lang.language, // This should be the uppercase language name enum
      level: lang.level          // This should be one of the level enums
    }));
    
    // Create the payload in the format expected by the API
    const payload = {
      offreDTO: {
        title: offerData.title,
        niveauEtudesRequis: offerData.niveauEtudesRequis,
        niveauExperience: offerData.experienceRequired, // Use the new experienceRequired field
        contratTypes: contratTypes,
        regionNames: regionNames,
        competencesDTO: offerData.competencesDTO,
        deadline: offerData.deadline,
        isScraped: false,
        recruteurId: auth?.id
      },
      description: offerData.description,
      langueDTOList: formattedLanguages, // Use the properly formatted languages
      ville: offerData.ville
    };

    try {
      const response = await privateAxios.post('/api/offres', payload);
      console.log('Offer created:', response.data);
      const offerId = response.data.offreDTO.id;
      navigate(`/Recruteur/offre-details/${offerId}`);
    } catch (error) {
      console.error('Error creating offer:', error.response?.data || error.message);
      alert('Erreur lors de la création de l\'offre. Veuillez réessayer.');
    }
  };

  return (
    <Container className="mt-5">
      <Card className="shadow-lg">
        <Card.Header className="bg-primary text-white">
          <h3>Créer une Offre</h3>
        </Card.Header>
        <Card.Body>
          <Form onSubmit={handleSubmit}>
            <Row className="g-3">
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Titre de l'offre</Form.Label>
                  <Form.Control
                    type="text"
                    name="title"
                    value={offerData.title}
                    onChange={handleChange}
                    required
                    placeholder="Entrez le titre de l'offre"
                  />
                </Form.Group>
              </Col>

              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Niveau d'études requis</Form.Label>
                  <Form.Control
                    type="text"
                    name="niveauEtudesRequis"
                    value={offerData.niveauEtudesRequis}
                    onChange={handleChange}
                    required
                    placeholder="Bac +3"
                  />
                </Form.Group>
              </Col>

              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Expérience requise</Form.Label>
                  <Form.Select
                    name="experienceRequired"
                    value={offerData.experienceRequired}
                    onChange={handleChange}
                    required
                  >
                    <option value="">Sélectionnez l'expérience requise</option>
                    {experienceOptions.map((option, index) => (
                      <option key={index} value={option}>
                        {option}
                      </option>
                    ))}
                  </Form.Select>
                </Form.Group>
              </Col>

              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Ville</Form.Label>
                  <Form.Control
                    type="text"
                    name="ville"
                    value={offerData.ville}
                    onChange={handleChange}
                    required
                    placeholder="Entrez la ville"
                  />
                </Form.Group>
              </Col>

              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Date limite</Form.Label>
                  <Form.Control
                    type="date"
                    name="deadline"
                    value={offerData.deadline}
                    onChange={handleChange}
                    required
                  />
                </Form.Group>
              </Col>

              <Col md={12}>
                <Form.Group className="mb-3">
                  <Form.Label>Description de l'offre</Form.Label>
                  <Form.Control
                    as="textarea"
                    name="description"
                    value={offerData.description}
                    onChange={handleChange}
                    rows={4}
                    placeholder="Description de l'offre"
                  />
                </Form.Group>
              </Col>

              <Col md={6}>
                <MultiSelectAdd
                  label="Contrats"
                  options={['Freelance', 'CDI', 'CDD']}
                  selected={offerData.contrats}
                  setSelected={(newSelected) => setOfferData(prev => ({ ...prev, contrats: newSelected }))}
                />
              </Col>

              <Col md={6}>
                <MultiSelectAdd
                  label="Régions"
                  options={regionOptions}
                  selected={offerData.regions}
                  setSelected={(newSelected) => setOfferData(prev => ({ ...prev, regions: newSelected }))}
                />
              </Col>

              <Col md={6}>
                <LanguageLevel
                  label="Langues et Niveaux"
                  languageOptions={languageOptions}
                  selectedLanguages={selectedLanguages}
                  setSelectedLanguages={setSelectedLanguages}
                />
              </Col>

              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Compétences</Form.Label>
                  <div className="d-flex position-relative">
                    <Form.Control
                      type="text"
                      value={competency}
                      onChange={handleCompetencyChange}
                      placeholder="Ajouter une compétence"
                    />
                    <Form.Select
                      value={competenceLevel}
                      onChange={(e) => setCompetenceLevel(e.target.value)}
                      className="ms-2"
                      style={{ width: '150px' }}
                    >
                      {competenceLevels.map((level) => (
                        <option key={level} value={level}>{level}</option>
                      ))}
                    </Form.Select>
                    <Button
                      variant="outline-success"
                      onClick={handleAddCompetency}
                      className="ms-2"
                    >
                      Ajouter
                    </Button>
                    {competenceSuggestions.length > 0 && (
                      <ListGroup className="position-absolute w-100 mt-5" style={{ zIndex: 1000 }}>
                        {competenceSuggestions.map((suggestion, index) => (
                          <ListGroup.Item
                            key={index}
                            action
                            onClick={() => handleSelectCompetency(suggestion)}
                          >
                            {suggestion}
                          </ListGroup.Item>
                        ))}
                      </ListGroup>
                    )}
                  </div>

                  <div className="mt-2 d-flex flex-wrap gap-2">
                    {offerData.competencesDTO.map((item, index) => (
                      <span key={index} className="badge bg-primary d-flex align-items-center">
                        {item.skillName} ({item.level})
                        <button
                          type="button"
                          className="btn-close btn-close-white ms-1"
                          onClick={() => handleRemoveCompetency(item.skillName)}
                        />
                      </span>
                    ))}
                  </div>
                </Form.Group>
              </Col>

              <Col md={12}>
                <Button variant="primary" type="submit" className="w-100">
                  Publier l'Offre
                </Button>
              </Col>
            </Row>
          </Form>
        </Card.Body>
      </Card>
    </Container>
  );
};

export default Créer_Offre;