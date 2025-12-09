import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import OffreCard from '../Components/Dashboard_Component_Recr/OffreCard';
import useAxiosPrivate from '../hooks/useAxiosPrivate';
import useAuth from '../hooks/useAuth';
import PaginationComponent from '../Components/Pagination';

const OffresPubliees = () => {
  const [offres, setOffres] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [currentPage, setCurrentPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [totalElements, setTotalElements] = useState(0);
  const pageSize = 10;
  const privateAxios = useAxiosPrivate();
  const { auth } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const fetchOffres = async () => {
      if (!auth?.id || auth?.role !== 'Recruteur') {
        setError('Utilisateur non autorisé ou non connecté.');
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        const response = await privateAxios.get(
          `/api/offres/recruteur/${auth.id}?page=${currentPage}&size=${pageSize}`
        );
        console.log('Fetched offers:', response.data);
        
        // Map the response data to match the DTO structure
        const formattedOffres = response.data.content.map(offre => ({
          id: offre.id,
          title: offre.title,
          entreprise: offre.entreprise,
          logoBase64: offre.logoBase64,
          logoBase64URL: offre.logoBase64URL,
          site: offre.site,
          niveauEtudesRequis: offre.niveauEtudesRequis,
          niveauExperience: offre.niveauExperience,
          contratTypes: offre.contratTypes,
          regionNames: offre.regionNames,
          competencesDTO: offre.competencesDTO,
          dateTime: offre.dateTime,
          deadline: offre.deadline,
          isScraped: offre.isScraped,
          recruteurId: offre.recruteurId,
          linkToDetails: `/Recruteur/offre-details/${offre.id}`
        }));

        setOffres(formattedOffres);
        setTotalPages(response.data.totalPages);
        setTotalElements(response.data.totalElements);
        setError(null);
      } catch (err) {
        console.error('Error fetching offers:', err);
        setError('Impossible de charger vos offres publiées.');
      } finally {
        setLoading(false);
      }
    };

    fetchOffres();
  }, [auth, privateAxios, currentPage]);

  const handlePageChange = (page) => {
    setCurrentPage(page);
  };

  return (
    <div className="container my-4">
      <h2 className="mb-4">Mes Offres Publiées</h2>
      {loading ? (
        <div className="text-center py-5">
          <p className="text-muted">Chargement des offres...</p>
        </div>
      ) : error ? (
        <div className="text-center py-5 text-danger">
          <p>{error}</p>
        </div>
      ) : offres.length === 0 ? (
        <div className="text-center py-5">
          <p className="text-muted">Aucune offre publiée trouvée.</p>
        </div>
      ) : (
        <>
          <div className="row">
            {offres.map((offre) => (
              <div key={offre.id} className="col-12 mb-4">
                <OffreCard offre={offre} />
              </div>
            ))}
          </div>
          <PaginationComponent
            currentPage={currentPage}
            totalPages={totalPages}
            totalElements={totalElements}
            itemsPerPage={pageSize}
            onPageChange={handlePageChange}
          />
        </>
      )}
    </div>
  );
};

export default OffresPubliees;