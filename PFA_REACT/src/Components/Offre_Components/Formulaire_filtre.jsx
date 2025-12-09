import React from 'react';
import { Row, Col, Form } from 'react-bootstrap';
import MultiSelectAdd from '../Offre_Components/MultiSelectAdd';

const FormulaireFiltre = ({
  formData,
  setFormData,
  contratOptions,
  selectedContrat,
  setSelectedContrat,
  regionOptions,
  selectedRegion,
  setSelectedRegion,
  competenceOptions,
  selectedCompetence,
  setSelectedCompetence,
  langueOptions,
  selectedLangue,
  setSelectedLangue
}) => {
  return (
    <div className="p-3 border rounded bg-light">
      <Row className="g-3">
        {/* Première ligne : champs de texte */}
        <Col xs={12}>
          <Row className="g-2">
            <Col lg={3} md={6} className="mb-2">
              <Form.Group>
                <Form.Label className="small fw-medium mb-1">Titre du poste</Form.Label>
                <Form.Control
                  size="sm"
                  type="text"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder="Développeur"
                />
              </Form.Group>
            </Col>

            <Col lg={3} md={6} className="mb-2">
              <Form.Group>
                <Form.Label className="small fw-medium mb-1">Entreprise</Form.Label>
                <Form.Control
                  size="sm"
                  type="text"
                  value={formData.nom_entreprise}
                  onChange={(e) => setFormData({ ...formData, nom_entreprise: e.target.value })}
                  placeholder="Nom d'Entreprise"
                />
              </Form.Group>
            </Col>

            <Col lg={3} md={6} className="mb-2">
              <Form.Group>
                <Form.Label className="small fw-medium mb-1">Niveau d'études</Form.Label>
                <Form.Control
                  size="sm"
                  type="text"
                  value={formData.Niveau_etudes_requis}
                  onChange={(e) => setFormData({ ...formData, Niveau_etudes_requis: e.target.value })}
                  placeholder="Bac +3"
                />
              </Form.Group>
            </Col>

            <Col lg={3} md={6} className="mb-2">
              <Form.Group>
                <Form.Label className="small fw-medium mb-1">Expérience</Form.Label>
                <Form.Control
                  size="sm"
                  type="text"
                  value={formData.niveau_experience}
                  onChange={(e) => setFormData({ ...formData, niveau_experience: e.target.value })}
                  placeholder="2 ans"
                />
              </Form.Group>
            </Col>
          </Row>
        </Col>

        {/* Deuxième ligne : champs de sélection */}
        <Col xs={12}>
          <Row className="g-2">
            <Col lg={3} className="mb-2">
              <MultiSelectAdd
                label="Régions"
                options={regionOptions}
                selected={formData.regions}
                setSelected={(value) => setFormData({ ...formData, regions: value })}
                selectedItem={selectedRegion}
                setSelectedItem={setSelectedRegion}
              />
            </Col>

            <Col lg={3} className="mb-2">
              <MultiSelectAdd
                label="Compétences"
                options={competenceOptions}
                selected={formData.competances}
                setSelected={(value) => setFormData({ ...formData, competances: value })}
                selectedItem={selectedCompetence}
                setSelectedItem={setSelectedCompetence}
              />
            </Col>

            <Col lg={3} className="mb-2">
              <MultiSelectAdd
                label="Contrats"
                options={contratOptions}
                selected={formData.contrats}
                setSelected={(value) => setFormData({ ...formData, contrats: value })}
                selectedItem={selectedContrat}
                setSelectedItem={setSelectedContrat}
              />
            </Col>

            <Col lg={3} className="mb-2">
              <MultiSelectAdd
                label="Langues"
                options={langueOptions}
                selected={formData.langues}
                setSelected={(value) => setFormData({ ...formData, langues: value })}
                selectedItem={selectedLangue}
                setSelectedItem={setSelectedLangue}
              />
            </Col>
          </Row>
        </Col>

        {/* Troisième ligne : dates */}
        <Col xs={12}>
          <Row className="g-2">
            <Col lg={6} md={6} className="mb-2">
              <Form.Group>
                <Form.Label className="small fw-medium mb-1">Date de début</Form.Label>
                <Form.Control
                  size="sm"
                  type="date"
                  value={formData.dateDebut || ''}
                  onChange={(e) => setFormData({ ...formData, dateDebut: e.target.value })}
                />
              </Form.Group>
            </Col>
            <Col lg={6} md={6} className="mb-2">
              <Form.Group>
                <Form.Label className="small fw-medium mb-1">Date de fin</Form.Label>
                <Form.Control
                  size="sm"
                  type="date"
                  value={formData.dateFin || ''}
                  onChange={(e) => setFormData({ ...formData, dateFin: e.target.value })}
                />
              </Form.Group>
            </Col>
          </Row>
        </Col>

        {/* Bouton Rechercher */}
        <Col xs={12} className="text-end">
          <button
            className="btn btn-sm btn-primary rounded-pill px-4"
            onClick={() => {
              console.log('🔍 Recherche avec :', formData);
            }}
          >
            Rechercher
          </button>
        </Col>
      </Row>
    </div>
  );
};

export default FormulaireFiltre;