import React, { useEffect, useState } from 'react';
import useAuth from '../hooks/useAuth';
import useAxiosPrivate from '../hooks/useAxiosPrivate';
import { useNavigate } from 'react-router-dom';

import StatCard from '../Components/Dashboard_Components/StatCard';
import SkillsChart from '../Components/Dashboard_Components/SkillsChart';
import LatestMessages from '../Components/Dashboard_Components/LatestMessages';

import {
  File, Edit, Clock, CheckCircle, FilePlus
} from 'lucide-react';

const Dashboard = () => {
  const [stats, setStats] = useState({});
  const [skillsData, setSkillsData] = useState([]);
  const [latestMessages, setLatestMessages] = useState([]);

  const { auth } = useAuth();
  const axiosPrivate = useAxiosPrivate();
  const navigate = useNavigate();

  useEffect(() => {
    const fetchStats = async () => {
      const res = await axiosPrivate.get(`/dashboard/beneficiaire/${auth?.id}`);
      setStats({
        totalApplications: res.data.TotalCandidature || 0,
        modifiedToday: res.data.UpdatedCandidature || 0,
        pendingApplications: res.data.PendingCandidature || 0,
        AcceptedCandidature: res.data.AcceptedCandidature || 0,
        offresPublieesAujourdhui: res.data.offresPublieesAujourdhui || 0
      });
    };

    const fetchSkills = async () => {
      const res = await axiosPrivate.get('/dashboard/top-competences', {
        params: { limit: 17 }
      });
      setSkillsData(res.data);
    };

    const fetchMessages = async () => {
      const res = await axiosPrivate.get('/dashboard/latestMessages', {
        params: { beneficiaireId: auth?.id, limit: 5 }
      });
      setLatestMessages(res.data);
    };

    fetchStats();
    fetchSkills();
    fetchMessages();
  }, [auth?.id]);

  const handleMessageClick = async (message) => {
    const { data } = await axiosPrivate.get(`/api/v1/messagesAsMail/${message.id}`);
    if (!message.isSeen) {
      await axiosPrivate.patch(`/api/v1/messagesAsMail/seen/${message.id}`);
    }
    localStorage.setItem('selectedMessage', JSON.stringify(data));
    navigate('/beneficiary/Mail', { state: { messageId: message.id, showDetail: true } });
  };

  return (
    <div className="p-6 min-h-screen">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-800">Bienvenue {auth?.prenom} {auth?.nom} 👋</h1>
        <p className="text-gray-500">Visualisez et gérez vos candidatures professionnelles en un coup d'œil.</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
        <StatCard title="Offres publiées Aujourd'hui" value={stats.offresPublieesAujourdhui} icon={<FilePlus className="text-red-500" size={24} />} color="border-red-500" />
        <StatCard title="Candidatures totales" value={stats.totalApplications} icon={<File className="text-blue-500" size={24} />} color="border-blue-500" />
        <StatCard title="Mises à jour récentes" value={stats.modifiedToday} icon={<Edit className="text-purple-500" size={24} />} color="border-purple-500" />
        <StatCard title="En attente de réponse" value={stats.pendingApplications} icon={<Clock className="text-yellow-500" size={24} />} color="border-yellow-500" />
        <StatCard title="Acceptées" value={stats.AcceptedCandidature} icon={<CheckCircle className="text-green-500" size={24} />} color="border-green-500" />
      </div>

      <LatestMessages messages={latestMessages} onMessageClick={handleMessageClick} />
      <SkillsChart skillsData={skillsData} />
    </div>
  );
};

export default Dashboard;