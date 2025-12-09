import React from 'react';
import { Card, Badge, Button, Row, Col } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { CircularProgressbar, buildStyles } from 'react-circular-progressbar';
import 'react-circular-progressbar/dist/styles.css';

const OffreCard = ({ offre }) => {
  // 🔒 Sécurité : si aucune offre n'est passée
  if (!offre) return null;

  return (
    <Card className="shadow-lg border-0 rounded-4 p-4 mb-4" style={{ backgroundColor: 'white' }}>
      <Row>
        {/* Cercle de score en haut à droite */}
        <Col md={12} className="d-flex justify-content-end mb-3 align-items-center justify-content-end">
          <strong className="d-block  mr-2 text-dark align-items-center">Matching Score :  </strong>
          {offre.score !== undefined && (
            <div style={{ width: 60, height: 60 }}>
              <CircularProgressbar
                value={offre.score}
                maxValue={100}
                text={`${Math.round(offre.score)}%`}
                styles={buildStyles({
                  textColor: '#333',
                  textSize: '28px',
                  pathColor:
                    offre.score >= 75 ? '#28a745' : offre.score >= 50 ? '#ffc107' : '#dc3545', // vert / orange / rouge
                  trailColor: '#e6e6e6',
                })}
              />
            </div>
          )}
        </Col>

        {/* Colonne Logo */}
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
              src={
                offre.offreDTO.logoBase64URL
                  ? offre.offreDTO.logoBase64URL
                  : offre.offreDTO.logoBase64
                    ? `data:image/jpeg;base64,${offre.offreDTO.logoBase64}`
                    : 'https://dummyimage.com/80x80/cccccc/000000.png&text=Logo'
              }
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

        {/* Colonne Informations */}
        <Col md={9}>
          {/* En-tête */}
          <div className="mb-2">
            <h5 className="fw-bold text-dark mb-1">{offre.offreDTO.title}</h5>
            <div className="text-primary fw-semibold mb-1">{offre.offreDTO.entreprise}</div>
            {offre.offreDTO.site && (
              <a
                href={offre.offreDTO.site}
                target="_blank"
                rel="noopener noreferrer"
                className="text-decoration-none text-muted small"
              >
                {offre.offreDTO.site}
              </a>
            )}
          </div>

          {/* Détails */}
          <div className="mb-3 small text-dark">
            {offre.offreDTO.niveauEtudesRequis && (
              <div><strong>🎓 Niveau :</strong> {offre.offreDTO.niveauEtudesRequis}</div>
            )}
            {offre.offreDTO.niveauExperience && (
              <div><strong>💼 Expérience :</strong> {offre.offreDTO.niveauExperience}</div>
            )}
            {offre.offreDTO.contratTypes && (
              <div><strong>📄 Contrat :</strong> {offre.offreDTO.contratTypes.join(', ')}</div>
            )}
            {offre.offreDTO.regionNames && (
              <div><strong>📍 Régions :</strong> {offre.offreDTO.regionNames.join(', ')}</div>
            )}
          </div>

          {offre.offreDTO.competencesDTO && offre.offreDTO.competencesDTO.length > 0 && (
  <div className="mb-3">
    <strong className="d-block mb-2 text-dark small">🛠 Compétences :</strong>
    <div className="d-flex flex-wrap gap-2">
      {offre.offreDTO.competencesDTO.map((comp, index) => (
        <Badge key={index} bg="light" text="dark" className="border rounded-pill px-3 py-2">
          {comp.skillName} ({comp.level})
        </Badge>
      ))}
    </div>
  </div>
)}

          {/* Footer */}
          <div className="d-flex justify-content-between align-items-center border-top pt-3">
            <small className="text-muted">
              <i className="bi bi-calendar3 me-1"></i>
              {offre.offreDTO.dateTime ? new Date(offre.offreDTO.dateTime).toLocaleDateString() : 'Date inconnue'}
            </small>
            <small className="text-muted">
              <i className="bi bi-calendar3 me-1"></i>
              {offre.offreDTO.deadline ? new Date(offre.offreDTO.deadline).toLocaleDateString() : 'Date inconnue'}
            </small>
            {offre.offreDTO.isScraped ? (
              <a
                href={offre.offreDTO.linkToDetails}
                target="_blank"
                rel="noopener noreferrer"
              >
                <Button variant="outline-primary" size="sm" className="rounded-pill px-3">
                  Voir Détails
                </Button>
              </a>
            ) : (
              <Link to={`/beneficiary/offre-details/${offre.offreDTO.id}`}>
                <Button variant="outline-primary" size="sm" className="rounded-pill px-3">
                  Voir Détails
                </Button>
              </Link>
            )}
          </div>
        </Col>
      </Row>
    </Card>
  );
};

export default OffreCard;
