import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import useAxiosPrivate from '../hooks/useAxiosPrivate';

export default function ResponsableDashboard() {
  const navigate = useNavigate();
  const axiosPrivate = useAxiosPrivate();
  const [selectedCentre, setSelectedCentre] = useState("all");
  const [stats, setStats] = useState({
    centres: 0,
    beneficiaires: 0,
    candidatures: 0,
    recruteurs: 0,
    statuts: { PENDING: 0, ACCEPTED: 0, REJECTED: 0 },
    topCompetences: []
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setError(null);

      // Fetch total counts
      const [centresRes, benifsRes, candidaturesRes, recruteursRes] = await Promise.all([
        axiosPrivate.get('/api/Respos/centres'),
        selectedCentre === 'all'
          ? axiosPrivate.get('/api/Respos/Benifs')
          : axiosPrivate.get('/api/Respos/beneficiaires/centre', { params: { centreId: selectedCentre } }),
        axiosPrivate.get('/api/Respos/Candidatures'),
        axiosPrivate.get('/api/Respos/Recruteurs')
      ]);

      // Fetch candidature statuses
      const statusPromises = ['PENDING', 'ACCEPTED', 'REJECTED'].map(status =>
        selectedCentre === 'all'
          ? axiosPrivate.get('/api/Respos/candidatures-statut', { params: { status } })
          : axiosPrivate.get('/api/Respos/candidatures-centre-statut', {
              params: { status, centreId: selectedCentre }
            })
      );
      const statusResponses = await Promise.all(statusPromises);

      // Fetch top competences
      const topCompetencesRes = await axiosPrivate.get('/api/Respos/top-competences', {
        params: { limit: 5 }
      });

      // Update state
      setStats({
        centres: centresRes.data,
        beneficiaires: benifsRes.data,
        candidatures: candidaturesRes.data,
        recruteurs: recruteursRes.data,
        statuts: {
          PENDING: statusResponses[0].data,
          ACCEPTED: statusResponses[1].data,
          REJECTED: statusResponses[2].data
        },
        topCompetences: topCompetencesRes.data.map(comp => ({
          nom: comp.nom,
          count: comp.count,
          tendance: comp.tendance >= 0 ? `+${comp.tendance}%` : `${comp.tendance}%`
        }))
      });
    } catch (err) {
      const message = err.response?.status === 404
        ? 'One or more API endpoints not found. Please check the server configuration.'
        : err.response?.data?.message || 'Erreur lors du chargement des données';
      setError(message);
      console.error('Fetch error:', err, 'Response:', err.response);
      if (err.response?.status === 401) {
        navigate('/login');
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, [selectedCentre, axiosPrivate, navigate]);

  const handleCentreChange = (e) => {
    setSelectedCentre(e.target.value);
  };

  const getStatusColor = (status) => {
    const colors = {
      PENDING: "bg-yellow-100 text-yellow-800",
      ACCEPTED: "bg-green-100 text-green-800",
      REJECTED: "bg-red-100 text-red-800"
    };
    return colors[status] || "bg-gray-100 text-gray-800";
  };

  const getTendanceIcon = (tendance) => {
    if (tendance.startsWith('+')) {
      return (
        <svg className="w-3 h-3 mr-1 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 10l7-7m0 0l7 7m-7-7v18" />
        </svg>
      );
    } else {
      return (
        <svg className="w-3 h-3 mr-1 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7V3" />
        </svg>
      );
    }
  };

  const prepareCandidaturesStatusData = () => {
    const statusData = stats.statuts;
    const totalCandidatures = Object.values(statusData).reduce((acc, val) => acc + val, 0);

    return Object.entries(statusData).map(([statut, nombre]) => ({
      statut,
      nombre,
      percentage: totalCandidatures > 0 ? Math.round((nombre / totalCandidatures) * 100) : 0
    }));
  };

  const candidaturesStatusData = prepareCandidaturesStatusData();

  return (
    <div className="bg-gray-50 min-h-screen p-6">
      <div className="max-w-7xl mx-auto">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold text-gray-800">Tableau de bord</h1>

          <div className="flex space-x-4">
            <select
              className="bg-white border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
              value={selectedCentre}
              onChange={handleCentreChange}
            >
              <option value="all">Tous les centres</option>
            </select>
          </div>
        </div>

        {error && (
          <div className="mb-4 p-4 bg-red-100 text-red-700 rounded">
            {error}
            <button onClick={() => setError(null)} className="float-right font-bold">×</button>
          </div>
        )}

        {loading ? (
          <div className="text-center py-8">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
            <p className="mt-2 text-gray-500">Chargement des données...</p>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              <div className="bg-white rounded-lg shadow p-6">
                <div className="flex items-center">
                  <div className="p-3 rounded-full bg-blue-100 text-blue-500">
                    <svg className="h-8 w-8" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                    </svg>
                  </div>
                  <div className="ml-4">
                    <p className="text-sm text-gray-500 font-medium">Centres</p>
                    <p className="text-2xl font-semibold text-gray-900">{stats.centres}</p>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-lg shadow p-6">
                <div className="flex items-center">
                  <div className="p-3 rounded-full bg-green-100 text-green-500">
                    <svg className="h-8 w-8" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                    </svg>
                  </div>
                  <div className="ml-4">
                    <p className="text-sm text-gray-500 font-medium">Bénéficiaires</p>
                    <p className="text-2xl font-semibold text-gray-900">{stats.beneficiaires}</p>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-lg shadow p-6">
                <div className="flex items-center">
                  <div className="p-3 rounded-full bg-yellow-100 text-yellow-500">
                    <svg className="h-8 w-8" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                  </div>
                  <div className="ml-4">
                    <p className="text-sm text-gray-500 font-medium">Candidatures</p>
                    <p className="text-2xl font-semibold text-gray-900">{stats.candidatures}</p>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-lg shadow p-6">
                <div className="flex items-center">
                  <div className="p-3 rounded-full bg-purple-100 text-purple-500">
                    <svg className="h-8 w-8" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                    </svg>
                  </div>
                  <div className="ml-4">
                    <p className="text-sm text-gray-500 font-medium">Recruteurs</p>
                    <p className="text-2xl font-semibold text-gray-900">{stats.recruteurs}</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="mb-8">
              <h2 className="text-xl font-semibold text-gray-800 mb-4">
                Statut des candidatures {selectedCentre !== "all" ? '(centre sélectionné)' : '(tous les centres)'}
              </h2>

              <div className="bg-white rounded-lg shadow overflow-hidden">
                {candidaturesStatusData.map((statut, index) => (
                  <div
                    key={statut.statut}
                    className={`flex justify-between items-center p-4 ${index % 2 === 0 ? 'bg-gray-50' : 'bg-white'}`}
                  >
                    <div className="flex items-center">
                      <div className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(statut.statut)}`}>
                        {statut.statut}
                      </div>
                    </div>
                    <div className="font-semibold">
                      {statut.nombre} ({statut.percentage}%)
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="mb-8">
              <h2 className="text-xl font-semibold text-gray-800 mb-4">
                Compétences les plus recherchées
              </h2>
              <div className="bg-white rounded-lg shadow p-4">
                <h3 className="font-semibold text-gray-700 mb-4">Top 5 compétences recherchées</h3>
                <div className="space-y-4">
                  {stats.topCompetences.map((competence, index) => (
                    <div key={index}>
                      <div className="flex justify-between items-center mb-1">
                        <div className="flex items-center">
                          <span className="font-medium text-sm w-20">{competence.nom}</span>
                        </div>
                        <div className="flex items-center">
                          <span className="mr-2 font-medium">{competence.count}</span>
                          <div className="flex items-center text-xs">
                            {getTendanceIcon(competence.tendance)}
                            <span className={competence.tendance.startsWith('+') ? 'text-green-500' : 'text-red-500'}>
                              {competence.tendance}
                            </span>
                          </div>
                        </div>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div
                          className="bg-indigo-500 h-2 rounded-full"
                          style={{ width: `${(competence.count / (stats.topCompetences[0]?.count || 1) * 100)}%` }}
                        ></div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}