import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Button, Badge } from 'react-bootstrap';
import { BsCircle } from 'react-icons/bs';
import { useParams, useNavigate } from 'react-router-dom';
import useAxiosPrivate from '../hooks/useAxiosPrivate';
import PaginationComponent from '../Components/Pagination';
import Swal from 'sweetalert2';

const Candidat = () => {
  const { offreId } = useParams();
  const navigate = useNavigate();
  const privateAxios = useAxiosPrivate();
  const [candidates, setCandidates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [currentPage, setCurrentPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [totalElements, setTotalElements] = useState(0);
  const pageSize = 10;

  useEffect(() => {
    const fetchCandidates = async () => {
      try {
        setLoading(true);
        const response = await privateAxios.get(`/api/candidatures/offre/${offreId}?page=${currentPage}&size=${pageSize}`);
        console.log('Raw API response:', response.data.content);
        const candidatesData = response.data.content.map(candidate => ({
          offreCandidatureId: candidate.offreCandidatureId, // Use offreCandidatureId
          beneficiaireId: candidate.beneficiaireId,
          nom: candidate.nom,
          prenom: candidate.prenom,
          email: candidate.email,
          gender: candidate.gender,
          bio: candidate.bio,
          competences: candidate.competances || [], // Match DTO field name
          candidatureStatus: candidate.candidatureStatus,
          dateCandidature: candidate.dateCandidature ? candidate.dateCandidature.split('T')[0] : 'N/A',
          dateUpdated: candidate.dateUpdated ? candidate.dateUpdated.split('T')[0] : 'N/A',
          matchingScore: candidate.matchingScore || 0 // Default if not present
        }));
        setCandidates(candidatesData);
        setTotalPages(response.data.totalPages);
        setTotalElements(response.data.totalElements);
        setError(null);
      } catch (err) {
        console.error('Error fetching candidates:', err);
        setError('Impossible de charger les candidats.');
      } finally {
        setLoading(false);
      }
    };

    fetchCandidates();
  }, [offreId, currentPage, privateAxios]);

  const handleSortByMatchingScore = () => {
    const sortedCandidates = [...candidates].sort((a, b) => b.matchingScore - a.matchingScore);
    setCandidates(sortedCandidates);
  };

  const handleStatusChange = async (offreCandidatureId, newStatus) => {
    if (!offreCandidatureId) {
      console.error('Invalid offreCandidatureId:', offreCandidatureId);
      Swal.fire({
        title: 'Erreur',
        text: 'ID de candidature invalide.',
        icon: 'error',
        confirmButtonText: 'OK'
      });
      return;
    }
    const updatedDate = new Date().toLocaleDateString('fr-FR');
    try {
      const response = await privateAxios.put(
        `/api/candidatures/status/${offreCandidatureId}`,
        {},
        {
          params: { status: newStatus.toUpperCase() },
        }
      );
      console.log('Updated candidature:', response.data);
      setCandidates(prevState =>
        prevState.map(candidate =>
          candidate.offreCandidatureId === offreCandidatureId
            ? { ...candidate, candidatureStatus: newStatus, dateUpdated: updatedDate }
            : candidate
        )
      );
      Swal.fire({
        title: 'Succès !',
        text: `Statut mis à jour à "${newStatus}".`,
        icon: 'success',
        confirmButtonText: 'OK'
      });
    } catch (err) {
      console.error('Error updating status:', err);
      Swal.fire({
        title: 'Erreur',
        text: 'Erreur lors de la mise à jour du statut.',
        icon: 'error',
        confirmButtonText: 'OK'
      });
    }
  };

  const handleViewProfile = (beneficiaireId) => {
    navigate(`/Recruteur/candidate/${beneficiaireId}`);
  };

  const handlePageChange = (page) => {
    setCurrentPage(page);
  };

  if (loading) return <div className="text-center py-5">Chargement...</div>;
  if (error) return <div className="text-center py-5 text-danger">{error}</div>;

  return (
    <Container className="mt-5">
      <h3 className="mb-4 text-center">Candidats pour l'Offre #{offreId}</h3>
      <div className="text-center mb-4">
        <Button variant="primary" onClick={handleSortByMatchingScore}>
          Trier par Score de Matching
        </Button>
      </div>
      <Row className="justify-content-center">
        {candidates.length === 0 ? (
          <Col>
            <p className="text-center text-muted">Aucun candidat trouvé pour cette offre.</p>
          </Col>
        ) : (
          candidates.map(candidate => (
            <Col xs={12} md={6} lg={4} key={candidate.offreCandidatureId} className="mb-4">
              <Card className="shadow-lg border-light rounded-3 p-4" style={{ maxWidth: '340px', margin: 'auto', backgroundColor: '#f8f9fa' }}>
                <Card.Body className="d-flex flex-column">
                  <div className="d-flex justify-content-between align-items-center">
                    <h5 className="fw-bold mb-2">{candidate.nom} {candidate.prenom}</h5>
                    <Badge bg={candidate.candidatureStatus === 'Accepted' ? 'success' : candidate.candidatureStatus === 'Rejected' ? 'danger' : 'warning'}>
                      {candidate.candidatureStatus}
                    </Badge>
                  </div>
                  <div className="d-flex flex-column justify-content-center align-items-center my-3">
                    <div>
                      <span>Score de Matching</span>
                    </div>
                    <div className="position-relative mt-2">
                      <BsCircle
                        size={70}
                        color={candidate.matchingScore >= 75 ? 'green' : candidate.matchingScore >= 50 ? 'yellow' : 'red'}
                      />
                      <div
                        style={{
                          position: 'absolute',
                          top: '50%',
                          left: '50%',
                          transform: 'translate(-50%, -50%)',
                          fontSize: '16px',
                          fontWeight: 'bold',
                          color: 'black'
                        }}
                      >
                        {candidate.matchingScore}%
                      </div>
                    </div>
                  </div>
                  <p><strong>Email:</strong> {candidate.email}</p>
                  <p><strong>Gender:</strong> {candidate.gender}</p>
                  <p><strong>Bio:</strong> {candidate.bio}</p>
                  <p><strong>Compétences:</strong> {candidate.competences.join(', ')}</p>
                  <p><strong>Date de candidature:</strong> {candidate.dateCandidature}</p>
                  <p><strong>Date mise à jour:</strong> {candidate.dateUpdated}</p>
                  <Row className="mt-3">
                    <Col>
                      <Button
                        variant="primary"
                        size="sm"
                        className="w-100 mb-2"
                        onClick={() => handleViewProfile(candidate.beneficiaireId)}
                      >
                        Voir le Profil
                      </Button>
                      <Button
                        variant="outline-success"
                        size="sm"
                        className="w-100 mb-2"
                        onClick={() => handleStatusChange(candidate.offreCandidatureId, 'Accepted')}
                      >
                        Accepter
                      </Button>
                      <Button
                        variant="outline-danger"
                        size="sm"
                        className="w-100 mb-2"
                        onClick={() => handleStatusChange(candidate.offreCandidatureId, 'Rejected')}
                      >
                        Refuser
                      </Button>
                      <Button
                        variant="outline-secondary"
                        size="sm"
                        className="w-100"
                        onClick={() => handleStatusChange(candidate.offreCandidatureId, 'Pending')}
                      >
                        Mettre en attente
                      </Button>
                    </Col>
                  </Row>
                </Card.Body>
              </Card>
            </Col>
          ))
        )}
      </Row>
      {totalPages > 1 && (
        <div className="mt-4">
          <PaginationComponent
            currentPage={currentPage}
            totalPages={totalPages}
            totalElements={totalElements}
            itemsPerPage={pageSize}
            onPageChange={handlePageChange}
          />
        </div>
      )}
    </Container>
  );
};

export default Candidat;