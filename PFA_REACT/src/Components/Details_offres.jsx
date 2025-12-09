import React, { useEffect, useState } from 'react';
import { Container, Row, Col, Badge, Spinner, Button, Modal } from 'react-bootstrap';
import { Briefcase, MapPin, Calendar, Globe, Mail, Layers, FileText, Building } from 'lucide-react';
import { useParams } from 'react-router-dom';
import useAxiosPrivate from '../hooks/useAxiosPrivate';
import useAuth from '../hooks/useAuth';
import Swal from 'sweetalert2';
import CandidatureCard from '../Components/Dashboard_Components/CandidatureCard';

const OffreDetails = () => {
  const { offreId } = useParams();
  const [offre, setOffre] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showSidebar, setShowSidebar] = useState(true);
  const privateAxios = useAxiosPrivate();
  const { auth } = useAuth();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showCandidatureModal, setShowCandidatureModal] = useState(false);
  const [candidature, setCandidature] = useState(null);
  const userRole = auth?.role;
  const isBeneficiary = userRole === 'Benificiare';

  useEffect(() => {
    const fetchOffreDetails = async () => {
      try {
        setLoading(true);
        const response = await privateAxios.get(`/api/offres/${offreId}`);
        console.log(response.data);
        setOffre(response.data);
        setError(null);
      } catch (err) {
        console.error('Error fetching offer details:', err);
        setError('Impossible de charger les détails de cette offre.');
      } finally {
        setLoading(false);
      }
    };

    fetchOffreDetails();
  }, [offreId, privateAxios]);

  const handleSubmit = async () => {
    try {
      setIsSubmitting(true);
      const response = await privateAxios.post(
        `/api/candidatures/apply/${auth?.id}/${offreId}`
      );
      setCandidature(response.data);
      Swal.fire({
        title: 'Succès !',
        text: 'Votre candidature a été soumise avec succès.',
        icon: 'success',
        confirmButtonText: 'OK'
      }).then((result) => {
        if (result.isConfirmed) {
          setShowCandidatureModal(true);
        }
      });
    } catch (err) {
      console.error('Error submitting application:', err);
      let errorMessage = 'Une erreur est survenue lors de la soumission de votre candidature.';
      if (err.response) {
        errorMessage = err.response.data || 'Erreur serveur. Veuillez réessayer.';
      } else if (err.request) {
        errorMessage = 'Impossible de contacter le serveur. Vérifiez votre connexion.';
      }
      Swal.fire({
        title: 'Erreur',
        text: errorMessage,
        icon: 'error',
        confirmButtonText: 'OK',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="text-center py-5">
        <Spinner animation="border" variant="primary" />
        <p className="text-muted mt-2">Chargement de l'offre...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-5 text-danger">
        <p>{error}</p>
      </div>
    );
  }

  if (!offre) {
    return (
      <div className="text-center py-5">
        <p className="text-muted">Aucune donnée disponible pour cette offre.</p>
      </div>
    );
  }

  return (
    <div className="bg-light min-vh-100 py-4">
      <Container>
        <div className="bg-white rounded-4 shadow-sm p-4">
          {/* Header Section with Logo and Title */}
          <div className="d-flex align-items-start gap-4 mb-4">
            <div className="position-relative" style={{ width: '120px', height: '120px' }}>
              <img
                src={`data:image/png;base64,${offre.offreDTO.logoBase64}`}
                alt="Logo entreprise"
                className="img-fluid rounded"
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
            </div>
            <div className="flex-grow-1">
              <h2 className="h3 mb-2">{offre.offreDTO.title}</h2>
              <div className="d-flex flex-column gap-2">
                <p className="text-muted mb-0">
                  <Building className="me-2" size={18} />
                  {offre.offreDTO.entreprise}
                </p>
                <p className="text-muted mb-0">
                  <MapPin className="me-2" size={18} />
                  {offre.ville}
                </p>
                <p className="text-muted mb-0">
                  <Globe className="me-2" size={18} />
                  <a href={offre.offreDTO.site} target="_blank" rel="noopener noreferrer" className="text-decoration-none">
                    {offre.offreDTO.site}
                  </a>
                </p>
              </div>
            </div>
          </div>

          {/* Key Information Grid */}
          <div className="row g-4 mb-4">
            <div className="col-md-6">
              <div className="d-flex align-items-center mb-3">
                <Calendar className="me-2" size={18} />
                <div>
                  <strong>Date de publication : </strong>
                  <span>{new Date(offre.offreDTO.dateTime).toLocaleDateString()}</span>
                </div>
              </div>
              <div className="d-flex align-items-center mb-3">
                <Calendar className="me-2" size={18} />
                <div>
                  <strong>Date limite : </strong>
                  <span>{new Date(offre.offreDTO.deadline).toLocaleDateString()}</span>
                </div>
              </div>
              <div className="d-flex align-items-center">
                <FileText className="me-2" size={18} />
                <div>
                  <strong>Niveau d'études : </strong>
                  <span>{offre.offreDTO.niveauEtudesRequis}</span>
                </div>
              </div>
            </div>
            <div className="col-md-6">
              <div className="d-flex align-items-center mb-3">
                <Briefcase className="me-2" size={18} />
                <div>
                  <strong>Type de contrat : </strong>
                  <span>{offre.offreDTO.contratTypes?.join(', ')}</span>
                </div>
              </div>
              <div className="d-flex align-items-center mb-3">
                <MapPin className="me-2" size={18} />
                <div>
                  <strong>Régions : </strong>
                  <span>{offre.offreDTO.regionNames?.join(', ')}</span>
                </div>
              </div>
              <div className="d-flex align-items-center">
                <Layers className="me-2" size={18} />
                <div>
                  <strong>Expérience : </strong>
                  <span>{offre.offreDTO.niveauExperience}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Languages Section */}
          <div className="mb-4">
            <h5 className="mb-3">
              🌐 Langues requises
            </h5>
            <div className="d-flex flex-wrap gap-2">
              {offre.langueDTOList?.map((lang, idx) => (
                <Badge 
                  key={idx} 
                  bg="light" 
                  text="dark" 
                  className="px-3 py-2 rounded-pill border"
                >
                  {lang.langueName} ({lang.level})
                </Badge>
              ))}
            </div>
          </div>

          {/* Skills Section */}
          <div className="mb-4">
            <h5 className="mb-3">
              💡 Compétences requises
            </h5>
            <div className="d-flex flex-wrap gap-2">
              {offre.offreDTO.competencesDTO?.map((comp, idx) => (
                <Badge 
                  key={idx} 
                  bg="light" 
                  text="dark" 
                  className="px-3 py-2 rounded-pill border"
                >
                  {comp.skillName} ({comp.level})
                </Badge>
              ))}
            </div>
          </div>

          {/* Description Section */}
          <div className="mb-4">
            <h5 className="mb-3">📝 Description de l'offre</h5>
            <p className="text-muted">{offre.description}</p>
          </div>

          {/* Apply Button */}
          {isBeneficiary && (
            <div className="text-end mt-4">
              <Button
                variant="primary"
                size="lg"
                className="rounded-pill px-4"
                onClick={handleSubmit}
                disabled={isSubmitting}
              >
                {isSubmitting ? (
                  <Spinner animation="border" size="sm" />
                ) : (
                  'Postuler à cette offre'
                )}
              </Button>
            </div>
          )}
        </div>
      </Container>

      {/* Candidature Modal */}
      <Modal 
        show={showCandidatureModal} 
        onHide={() => setShowCandidatureModal(false)}
        centered
        size="lg"
      >
        <Modal.Header closeButton>
          <Modal.Title>Détails de votre candidature</Modal.Title>
        </Modal.Header>
        <Modal.Body className="p-4">
          {candidature && (
            <>
              <p className="text-success mb-4">
                <strong>Votre candidature a été envoyée avec succès !</strong>
              </p>
              <CandidatureCard 
                candidature={candidature} 
                isModal={true} 
                onClose={() => setShowCandidatureModal(false)} 
              />
              <p className="text-muted mt-3">
                <small>
                  Vous pouvez suivre l'état de votre candidature dans votre espace personnel.
                  Le recruteur examinera votre profil et vous contactera si votre candidature est retenue.
                </small>
              </p>
            </>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowCandidatureModal(false)}>
            Fermer
          </Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
};

export default OffreDetails;