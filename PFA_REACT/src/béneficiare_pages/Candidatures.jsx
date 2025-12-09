import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Spinner } from 'react-bootstrap';
import Sidebar from '../Components/Dashboard_Components/Sidebar';
import NavbarTop from '../Components/Dashboard_Components/NavbarTop';
import CandidatureCard from '../Components/Dashboard_Components/CandidatureCard';
import useAuth from '../hooks/useAuth';
import { useNavigate } from 'react-router-dom';
import useAxiosPrivate from '../hooks/useAxiosPrivate';
import PaginationComponent from '../Components/Pagination';

const Candidatures = () => {
  const [showSidebar, setShowSidebar] = useState(true);
  const [candidatures, setCandidatures] = useState([]);
  const [loading, setLoading] = useState(true);
  const { auth } = useAuth();
  const navigate = useNavigate();
  const privateAxios = useAxiosPrivate();

  // Pagination state
  const [currentPage, setCurrentPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [pageSize, setPageSize] = useState(10);
  const [totalElements, setTotalElements] = useState(0);

  const toggleSidebar = () => setShowSidebar(!showSidebar);
  const mainContentMargin = showSidebar ? '250px' : '60px';
  const mainContentWidth = showSidebar ? 'calc(100% - 250px)' : 'calc(100% - 60px)';

  useEffect(() => {
    let isMounted = true;
    const controller = new AbortController();

    const fetchCandidatures = async (page = 0) => {
      try {
        setLoading(true);
        const response = await privateAxios.get(`/api/candidatures/beneficiaire/${auth?.id}`, {
          signal: controller.signal
          ,
          params: {
            page: page,
            size: pageSize
          }
        });

        if (isMounted) {
          setCandidatures(response.data.content || response.data);
          setTotalPages(response.data.totalPages);
          setTotalElements(response.data.totalElements);
          setCurrentPage(response.data.number);
        }
      } catch (err) {
        if (isMounted) {
          console.log('Erreur lors du chargement des candidatures');
        }
        // Redirect to login if unauthorized
        if (err.response?.status === 401) {
          navigate('/login');
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchCandidatures(currentPage);

    return () => {
      isMounted = false;
      controller.abort(); // clean up request if component unmounts
    };
  }, [auth?.id, navigate, privateAxios, currentPage, pageSize]);

  // Handle page change
  const handlePageChange = (pageNumber) => {
    setCurrentPage(pageNumber);
  };


  return (
    <Container fluid className="px-4 py-4">
      <h2 className="mb-4">Mes Candidatures</h2>

      {loading ? (
        <div className="text-center">
          <Spinner animation="border" />
        </div>
      ) : (
        <>
          <Row>
            {candidatures.length === 0 ? (
              <p>Aucune candidature trouvée.</p>
            ) : (
              candidatures.map((candidature) => (
                <Col key={candidature.id} md={12} className="mb-4">
                  <CandidatureCard candidature={candidature} />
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

export default Candidatures;
