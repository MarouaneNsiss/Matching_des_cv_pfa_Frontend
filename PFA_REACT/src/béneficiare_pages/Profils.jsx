import React, { useState, useEffect } from 'react';
import { Card, Button, Col, Row } from 'react-bootstrap';
import { FaEnvelope, FaPhone, FaMapMarkerAlt, FaUserTie } from 'react-icons/fa';
import useAxiosPrivate from '../hooks/useAxiosPrivate';
import PaginationComponent from '../Components/Pagination';
import Swal from 'sweetalert2';
import {useNavigate } from 'react-router-dom';
import useAuth from '../hooks/useAuth';

const Profils = () => {
  const axiosPrivate = useAxiosPrivate();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [currentPage, setCurrentPage] = useState(0); // 0-based index for backend
  const [totalPages, setTotalPages] = useState(1);
  const [totalElements, setTotalElements] = useState(0);
  const itemsPerPage = 5; // Matches backend default size
  const {auth} = useAuth();
  const loggedInUser = auth?.id;
  const navigate = useNavigate();

  // Fetch beneficiaries from the backend
  useEffect(() => {
    const fetchBeneficiaires = async () => {
      try {
        setLoading(true);
        const response = await axiosPrivate.get('/api/beneficiaire/beneficiaires', {
          params: {
            beneficiaireId: loggedInUser,
            page: currentPage,
            size: itemsPerPage,
          },
        });
        const { content, totalPages, totalElements } = response.data; // Spring Page object
        console.log("Fetched beneficiaries:", content);

        setUsers(content);
        setTotalPages(totalPages);
        setTotalElements(totalElements);
        setError(null);
      } catch (err) {
        console.error("Error fetching beneficiaries:", err);
        setError("Impossible de charger les profils. Veuillez réessayer plus tard.");
      } finally {
        setLoading(false);
      }
    };

    fetchBeneficiaires();
  }, [axiosPrivate, currentPage]); // Re-fetch when page changes

  const handleContactClick =async(userId) => {
        if (!userId) return;
        try {
       const   response = await  axiosPrivate.post(`/api/v1/chats?sender-id=${loggedInUser}&receiver-id=${userId}`);      
       console.log("Response from server:", response.data);
       if (response.data) {
        navigate(`/beneficiary/Chat/${response.data}`);
           }
      } catch (err) {
            console.error('Erreur lors de la contact', err);
            Swal.fire({
              title: "Erreur",
              text: "Impossible de contacter ce beneficiaire",
              icon: "error",
              confirmButtonText: "OK",
            });
          }
    
  };

  // Pagination handler
  const handlePageChange = (pageNumber) => {
    setCurrentPage(pageNumber);
  };

  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center min-vh-100">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Chargement...</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="alert alert-danger text-center mt-5">
        <p>{error}</p>
        <Button variant="danger" onClick={() => window.location.reload()}>
          Réessayer
        </Button>
      </div>
    );
  }

  return (
    <div className="container mt-5">
      <h1 className="text-center mb-4">Profils des Bénéficiaires</h1>
      <Row>
        {users.length > 0 ? (
          users.map((user) => (
            <Col key={user.id} md={6} className="mb-4">
              <Card className="shadow-sm">
                <div className="d-flex justify-content-center mt-3">
                  <Card.Img
                    variant="top"
                    src={
                      user.imageBase64
                        ? `data:image/jpeg;base64,${user.imageBase64}`
                        : 'https://placekitten.com/150/150'
                    }
                    alt={`${user.prenom} ${user.nom}`}
                    className="rounded-circle"
                    style={{
                      width: '120px',
                      height: '120px',
                      objectFit: 'cover',
                      border: '4px solid #ddd',
                    }}
                  />
                </div>
                <Card.Body>
                  <Card.Title className="text-center">{user.prenom} {user.nom}</Card.Title>
                  <Card.Text>{user.bio || 'Aucune bio disponible.'}</Card.Text>
                  <ul className="list-unstyled">
                    <li className="d-flex align-items-center mb-2">
                      <FaEnvelope className="me-2" />
                      <strong>Email:</strong> {user.email}
                    </li>
                    <li className="d-flex align-items-center mb-2">
                      <FaPhone className="me-2" />
                      <strong>Téléphone:</strong> {user.telephone || 'Non spécifié'}
                    </li>
                    <li className="d-flex align-items-center mb-2">
                      <FaMapMarkerAlt className="me-2" />
                      <strong>Adresse:</strong> {user.adresse || 'Non spécifiée'}
                    </li>
                    <li className="d-flex align-items-center mb-2">
                      <FaUserTie className="me-2" />
                      <strong>Genre:</strong> {user.gender === 'MALE' ? 'Homme' : user.gender === 'FEMALE' ? 'Femme' : 'Autre'}
                    </li>
                    <li className="d-flex align-items-center mb-2">
                      <strong>Compétences:</strong>
                      <div className="ms-2 d-flex flex-wrap gap-1">
                        {user.competences?.map((competence, index) => (
                          <span key={index} className="badge bg-primary">
                            {competence.skillName} ({competence.level})
                          </span>
                        ))}
                      </div>
                    </li>
                  </ul>
                  <Button
                    variant="primary"
                    className="w-100"
                    onClick={() => handleContactClick(user.id)}
                  >
                    Contacter
                  </Button>
                </Card.Body>
              </Card>
            </Col>
          ))
        ) : (
          <Col>
            <p className="text-center text-muted">Aucun bénéficiaire trouvé.</p>
          </Col>
        )}
      </Row>

      {/* Custom Pagination Component */}
      <PaginationComponent
        currentPage={currentPage}
        totalPages={totalPages}
        totalElements={totalElements}
        itemsPerPage={itemsPerPage}
        onPageChange={handlePageChange}
      />
    </div>
  );
};

export default Profils;