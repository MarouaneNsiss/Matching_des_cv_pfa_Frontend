import React, { useEffect, useState } from 'react';
import useAuth from '../hooks/useAuth';
import useAxiosPrivate from '../hooks/useAxiosPrivate';
import { useNavigate } from 'react-router-dom';

import StatCard from '../Components/Dashboard_Components/StatCard';
import LatestMessages from '../Components/Dashboard_Components/LatestMessages';
import PerformanceOffresChart from '../Components/Dashboard_Components/PerformanceOffresChart';
import LatestApplications from '../Components/Dashboard_Components/LatestApplications';

import { File, Edit, Clock, CheckCircle, FilePlus, XCircle } from 'lucide-react';

const Dashboard = () => {
  const { auth } = useAuth();
  const axiosPrivate = useAxiosPrivate();
  const navigate = useNavigate();

  const [viewMode, setViewMode] = useState('global'); // 'global' ou 'offres'
  const [stats, setStats] = useState({});
  const [latestMessages, setLatestMessages] = useState([]);
  const [offresStats, setOffresStats] = useState([]);
  const [offres, setOffres] = useState([]);
  const [selectedOffreId, setSelectedOffreId] = useState('');
  const [selectedOffreStats, setSelectedOffreStats] = useState(null);

  useEffect(() => {
    const fetchDashboardStats = async () => {
      try {
        const res = await axiosPrivate.get(`/dashboard/Recruteur/${auth?.id}`);
        const data = res.data;
        setStats({
          totalOffresPubliees: data.totalOffresPubliees || 0,
          totalCandidaturesRecues: data.totalCandidaturesRecues || 0,
          candidaturesEnAttente: data.candidaturesEnAttente || 0,
          tauxReponseMoyen: data.tauxReponseMoyen || 0,
          delaiMoyenTraitement: data.delaiMoyenTraitement || 0
        });
        setOffresStats(data.offres || []);
      } catch (err) {
        console.error('Erreur fetchDashboardStats:', err);
      }
    };

    const fetchLatestMessages = async () => {
      try {
        const res = await axiosPrivate.get('/dashboard/latestMessages', {
          params: { beneficiaireId: auth?.id, limit: 5 }
        });
        setLatestMessages(res.data);
      } catch (err) {
        console.error('Erreur fetchLatestMessages:', err);
      }
    };

    const fetchOffres = async () => {
      try {
        const res = await axiosPrivate.get(`/dashboard/Recruteur/offres/${auth?.id}`);
        setOffres(res.data);
      } catch (err) {
        console.error('Erreur fetchOffres:', err);
      }
    };

    fetchDashboardStats();
    fetchLatestMessages();
    fetchOffres();
  }, [auth?.id, axiosPrivate]);

  useEffect(() => {
    const fetchSelectedOffreStats = async () => {
      if (!selectedOffreId) {
        setSelectedOffreStats(null);
        return;
      }
      try {
        const res = await axiosPrivate.get(`/dashboard/Recruteur/${auth?.id}/${selectedOffreId}`);
        setSelectedOffreStats(res.data);
      } catch (err) {
        console.error('Erreur fetchSelectedOffreStats:', err);
      }
    };

    fetchSelectedOffreStats();
  }, [selectedOffreId, auth?.id, axiosPrivate]);

  const handleMessageClick = async (message) => {
    try {
      const { data } = await axiosPrivate.get(`/api/v1/messagesAsMail/${message.id}`);
      if (!message.isSeen) {
        await axiosPrivate.patch(`/api/v1/messagesAsMail/seen/${message.id}`);
      }
      localStorage.setItem('selectedMessage', JSON.stringify(data));
      navigate('/Recruteur/Mail', { state: { messageId: message.id, showDetail: true } });
    } catch (err) {
      console.error('Erreur handleMessageClick:', err);
    }
  };


  return (
    <div className="p-6 min-h-screen">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-800">
          Bienvenue {auth?.prenom} {auth?.nom} 👋
        </h1>
        <p className="text-gray-500">Visualisez et gérez vos candidatures professionnelles en un coup d'œil.</p>
      </div>

      {/* Boutons de vue */}
      <div className="flex space-x-4 mb-6">
        <button
          className={`px-4 py-2 rounded ${viewMode === 'global' ? 'bg-blue-500 text-white' : 'bg-gray-200 text-gray-700'}`}
          onClick={() => {
            setViewMode('global');
            setSelectedOffreId('');
          }}
        >
          Vue Globale
        </button>
        <button
          className={`px-4 py-2 rounded ${viewMode === 'offres' ? 'bg-blue-500 text-white' : 'bg-gray-200 text-gray-700'}`}
          onClick={() => setViewMode('offres')}
        >
          Vue par Offre
        </button>
      </div>

      {/* Sélection d'offre */}
      {viewMode === 'offres' && (
        <div className="mb-8">
          <select
            value={selectedOffreId}
            onChange={(e) => setSelectedOffreId(e.target.value)}
            className="p-2 border rounded-md w-full"
          >
            <option value="">-- Choisissez une offre --</option>
            {offres.map((offre) => {
              const formattedDateTime = new Date(offre.dateTime).toLocaleDateString('fr-FR', {
                year: 'numeric',
                month: 'long',
                day: 'numeric',
              });
              const formattedDeadline = new Date(offre.deadline).toLocaleDateString('fr-FR', {
                year: 'numeric',
                month: 'long',
                day: 'numeric',
              });
              return (
                <option key={offre.id} value={offre.id}>
                  {offre.title} : {formattedDateTime} - {formattedDeadline}
                </option>
              );
            })}
          </select>
        </div>
      )}

      {/* Vue Globale */}
      {viewMode === 'global' && (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
            <StatCard title="Offres Publiées" value={stats.totalOffresPubliees} icon={<FilePlus className="text-red-500" size={24} />} color="border-red-500" />
            <StatCard title="Candidatures Reçues" value={stats.totalCandidaturesRecues} icon={<File className="text-blue-500" size={24} />} color="border-blue-500" />
            <StatCard title="Candidatures en Attente" value={stats.candidaturesEnAttente} icon={<Edit className="text-purple-500" size={24} />} color="border-purple-500" />
            <StatCard title="Taux de Réponse Moyen" value={stats.tauxReponseMoyen} icon={<Clock className="text-yellow-500" size={24} />} color="border-yellow-500" />
            <StatCard title="Délai Moyen de Traitement" value={stats.delaiMoyenTraitement} icon={<CheckCircle className="text-green-500" size={24} />} color="border-green-500" />
          </div>

          <LatestMessages messages={latestMessages} onMessageClick={handleMessageClick} />
          <LatestApplications />
          <PerformanceOffresChart />
        </>
      )}

      {/* Vue par Offre */}
      {viewMode === 'offres' && selectedOffreStats && (
       <>
       <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <StatCard title="Candidatures Reçues" value={selectedOffreStats.TotalCandidature} icon={<File className="text-blue-500" size={24} />} color="border-blue-500" />
          <StatCard title="Candidatures en Attente" value={selectedOffreStats.PendingCandidature} icon={<Clock className="text-yellow-500" size={24} />} color="border-yellow-500" />
          <StatCard title="Candidatures Acceptées" value={selectedOffreStats.AcceptedCandidature} icon={<CheckCircle className="text-green-500" size={24} />} color="border-green-500" />
          <StatCard title="Candidatures Rejetées" value={selectedOffreStats.RejectedCandidature} icon={<XCircle className="text-red-500" size={24} />} color="border-red-500" />      
        </div>
         <LatestApplications offreId={selectedOffreId} />
  </>
      )}
    </div>
  );
};

export default Dashboard;
