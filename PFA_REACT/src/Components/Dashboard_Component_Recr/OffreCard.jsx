import React from 'react';
import { Card, Badge, Button, Row, Col } from 'react-bootstrap';
import { Link, useNavigate } from 'react-router-dom';

const OffreCard = ({ offre }) => {
  if (!offre) return null;

  const navigate = useNavigate();

  const handleViewCandidates = () => {
    navigate(`/Recruteur/offer/${offre.id}/candidats`);
  };

  const handleEditOffer = () => {
    navigate(`/Recruteur/modifier-offre/${offre.id}`);
  };

  // Function to get the logo source based on whether it's scraped or not
  const getLogoSource = () => {
    if (offre.isScraped && offre.logoBase64URL) {
      return offre.logoBase64URL;
    } else if (offre.logoBase64) {
      return `data:image/png;base64,${offre.logoBase64}`;
    }
    return 'https://dummyimage.com/80x80/cccccc/000000.png&text=Logo';
  };

  return (
    <Card className="shadow-lg border-0 rounded-4 p-4 mb-4" style={{ backgroundColor: 'white' }}>
      <Row>
        {/* Logo Column */}
        <Col
          md={3}
          className="d-flex align-items-center justify-content-center mb-3 mb-md-0"
          style={{ height: '100%' }}
        >
          <div
            style={{
              width: '100%',
              height: '100%',
              minHeight: '120px',
              borderRadius: '12px',
              overflow: 'hidden',
              border: '1px solid #e0e0e0',
              backgroundColor: '#fff',
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
            }}
          >
            <img
              src={getLogoSource()}
              alt="Logo entreprise"
              onError={(e) => {
                e.target.onerror = null;
                e.target.src = 'https://dummyimage.com/80x80/cccccc/000000.png&text=Logo';
              }}
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'contain',
              }}
            />
          </div>
        </Col>

        {/* Information Column */}
        <Col md={9}>
          {/* Header */}
          <div className="mb-2">
            <h5 className="fw-bold text-dark mb-1">{offre.title}</h5>
            <div className="text-primary fw-semibold mb-1">{offre.entreprise}</div>
            {offre.site && (
              <a
                href={offre.site}
                target="_blank"
                rel="noopener noreferrer"
                className="text-decoration-none text-muted small"
              >
                {offre.site}
              </a>
            )}
          </div>

          {/* Details */}
          <div className="mb-3 small text-dark">
            {offre.niveauEtudesRequis && (
              <div><strong>🎓 Niveau :</strong> {offre.niveauEtudesRequis}</div>
            )}
            {offre.niveauExperience && (
              <div><strong>💼 Expérience :</strong> {offre.niveauExperience}</div>
            )}
            {offre.contratTypes && offre.contratTypes.length > 0 && (
              <div><strong>📄 Contrat :</strong> {offre.contratTypes.join(', ')}</div>
            )}
            {offre.regionNames && offre.regionNames.length > 0 && (
              <div><strong>📍 Régions :</strong> {offre.regionNames.join(', ')}</div>
            )}
            <div><strong>📅 Date limite :</strong> {new Date(offre.deadline).toLocaleDateString()}</div>
          </div>

          {/* Skills */}
          {offre.competencesDTO && offre.competencesDTO.length > 0 && (
            <div className="mb-3">
              <strong className="d-block mb-2 text-dark small">🛠 Compétences :</strong>
              <div className="d-flex flex-wrap gap-2">
                {offre.competencesDTO.map((comp, index) => (
                  <Badge key={index} bg="light" text="dark" className="border rounded-pill px-3 py-2">
                    {comp.skillName} ({comp.level})
                  </Badge>
                ))}
              </div>
            </div>
          )}

          {/* Footer */}
          <div className="d-flex justify-content-between align-items-center border-top pt-3">
            <Button
              variant="outline-primary"
              size="sm"
              className="rounded-pill px-3 me-2"
              onClick={handleViewCandidates}
            >
              Voir candidats
            </Button>

            {!offre.isScraped && (
              <Button
                variant="outline-warning"
                size="sm"
                className="rounded-pill px-3"
                onClick={handleEditOffer}
              >
                Modifier
              </Button>
            )}
          </div>
        </Col>
      </Row>
    </Card>
  );
};

export default OffreCard;
