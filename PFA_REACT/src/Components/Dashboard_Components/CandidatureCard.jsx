import React from 'react';
import { Card, Badge, Button, Row, Col } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';

const CandidatureCard = ({ candidature,isModal = false, onClose }) => {
  const navigate = useNavigate();
  if (!candidature) return null;
  const handleConsultClick = () => {
    if (isModal) {
      onClose?.(); // Call the onClose callback to close the modal
    } else {
      navigate(`/beneficiary/offre-details/${candidature.offreId}`);
    }
  };

  return (
    <Card className="shadow-lg border-0 rounded-4 p-4 mb-4" style={{ backgroundColor: 'white' }}>
      <Row>
        {/* Logo de l'entreprise */}
        <Col md={3} className="d-flex justify-content-center align-items-start mb-3 mb-md-0">
          <img
            src={candidature.logo || 'https://dummyimage.com/80x80/cccccc/000000.png&text=CV'}
            alt="Logo entreprise"
            style={{
              width: '80px',
              height: '80px',
              objectFit: 'contain',
              backgroundColor: '#fff',
              padding: '10px',
              borderRadius: '12px',
              border: '1px solid #e0e0e0'
            }}
          />
        </Col>

        {/* Infos principales */}
        <Col md={9}>
          <div className="mb-2">
            <h5 className="fw-bold text-dark mb-1">{candidature.title}</h5>
            <div className="text-primary fw-semibold mb-1">{candidature.entreprise}</div>
          </div>

          {/* Détails */}
          <div className="mb-3 small text-dark">
            {candidature.dateCandidature && (
              <div><strong>📅 Date de candidature :</strong> {new Date(candidature.dateCandidature).toLocaleDateString()}</div>
            )}
            {candidature.dateUpdated && (
              <div><strong>📅  Date de modification :</strong> {candidature.dateUpdated}</div>
            )}
            {candidature.candidatureStatus
              && (
                <div><strong>📌 Statut :</strong>
                  <Badge
                    bg={
                      candidature.candidatureStatus
                        === "ACCEPTED"
                        ? "success"
                        : candidature.candidatureStatus
                          === "PENDING"
                          ? "danger"
                          : "secondary"
                    }
                    className="ms-2"
                  >
                    {candidature.candidatureStatus}
                  </Badge>
                </div>
              )}
          </div>

          {/* Bouton consulter l'offre */}
          <div className="d-flex justify-content-end border-top pt-3">
            <Button
              variant="outline-secondary"
              size="sm"
              className="rounded-pill px-3 me-2"
              onClick={handleConsultClick} // 👈 navigate to offer details
            >
              Consulter l'offre
            </Button>
            {/*button de contact du recruteur  */}

            {/* Button de contact du recruteur */}
            <Button
              variant="outline-secondary"
              size="sm"
              className="rounded-pill px-3"
            >
              Contacter le Recruteur
            </Button>
          </div>
          {/*button de contact du recruteur  */}

        </Col>
      </Row>
    </Card>
  );
};

export default CandidatureCard;
