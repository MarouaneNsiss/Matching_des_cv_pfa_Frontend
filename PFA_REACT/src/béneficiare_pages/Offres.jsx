import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Spinner, Button } from 'react-bootstrap';
import OffreCard from '../Components/Dashboard_Components/OffreCard';
import FormulaireFiltre from '../Components/Offre_Components/Formulaire_filtre';
import useAxiosPrivate from '../hooks/useAxiosPrivate';
import PaginationComponent from '../Components/Pagination';
import useAuth from '../hooks/useAuth';

const Offres = () => {
  const [showFilterForm, setShowFilterForm] = useState(false);
  const [offres, setOffres] = useState([]);
  const [loading, setLoading] = useState(true);
  const axiosPrivate = useAxiosPrivate();
  const {auth} = useAuth();
  const loggedInUser = auth?.id;

  // Pagination state
  const [currentPage, setCurrentPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [pageSize, setPageSize] = useState(10);
  const [totalElements, setTotalElements] = useState(0);

  const [formData, setFormData] = useState({
    title: '',
    entreprise: '',
    site: '',
    niveauEtudesRequis: '',
    niveauExperience: '',
    contratsTypes: [],
    regions: [],
    competancesDTO: [],
    langues: [],
    score: 0
  });

  const fetchOffres = async (page = 0) => {
    setLoading(true);
    try {
      const response = await axiosPrivate.get(`/api/offres/matching/${loggedInUser}`, {
        params: {
          page: page,
          size: pageSize
        }
      });

      setOffres(response.data.content);
      setTotalPages(response.data.totalPages);
      setTotalElements(response.data.totalElements);
      setCurrentPage(response.data.number);
    } catch (error) {
      console.error("Erreur lors du chargement des offres:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOffres(currentPage);
  }, [currentPage, pageSize]);

  // Handle page change
  const handlePageChange = (pageNumber) => {
    setCurrentPage(pageNumber);
  };

  return (
    <Container fluid className="px-4 py-4">
      <h2 className="mb-4">Liste des Offres de la Platforme :</h2>
      <div className="d-flex justify-content-end mb-3">
        <Button variant="outline-primary" className="rounded-pill" onClick={() => setShowFilterForm(!showFilterForm)}>
          {showFilterForm ? 'Fermer ' : 'Filtrer les offres'}
        </Button>
      </div>

      {showFilterForm && (
        <FormulaireFiltre formData={formData} setFormData={setFormData} />
      )}

      {loading ? (
        <div className="text-center">
          <Spinner animation="border" />
        </div>
      ) : (
        <>
          <Row>
            {offres.length === 0 ? (
              <p>Aucune offre trouvée.</p>
            ) : (
              offres.map((offre) => (
                <Col key={offre.id} md={12} className="mb-4">
                  <OffreCard offre={offre} />
                </Col>
              ))
            )}
          </Row>

          {/* Use the reusable pagination component */}
          <PaginationComponent
            currentPage={currentPage}
            totalPages={totalPages}
            totalElements={totalElements}
            itemsPerPage={pageSize}
            onPageChange={handlePageChange}
          />
        </>
      )}
    </Container>
  );
};

export default Offres;