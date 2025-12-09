import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import useAxiosPrivate from '../hooks/useAxiosPrivate';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';
import { Users, FileCheck, Building2, Briefcase, Filter, Calendar, ChevronDown, ArrowUpRight, ArrowDownRight } from 'lucide-react';

export default function DashboardRespo() {
  const [periodeFiltre, setPeriodeFiltre] = useState('6mois');
  const [annee, setAnnee] = useState(new Date().getFullYear());
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const axiosPrivate = useAxiosPrivate();
  const navigate = useNavigate();
  
  const [data, setData] = useState({
    beneficiaires: { total: 0, tendance: '+0%' },
    candidatures: { 
      total: 0, 
      tendance: '+0%',
      statuts: [
        { statut: 'PENDING', nombre: 0, color: '#ecc94b' },
        { statut: 'ACCEPTED', nombre: 0, color: '#48bb78' },
        { statut: 'REJECTED', nombre: 0, color: '#e53e3e' }
      ]
    },
    centres: { total: 0 },
    recruteurs: { total: 0 },
    topCompetences: []
  });

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        setError(null);

        // Fetch all data in parallel
        const [
          centresRes, 
          benifsRes, 
          candidaturesRes, 
          recruteursRes,
          pendingRes,
          acceptedRes,
          rejectedRes,
          competencesRes
        ] = await Promise.all([
          axiosPrivate.get('/api/Respos/centres'),
          axiosPrivate.get('/api/Respos/Benifs'),
          axiosPrivate.get('/api/Respos/Candidatures'),
          axiosPrivate.get('/api/Respos/Recruteurs'),
          axiosPrivate.get('/api/Respos/candidatures-statut?status=PENDING'),
          axiosPrivate.get('/api/Respos/candidatures-statut?status=ACCEPTED'),
          axiosPrivate.get('/api/Respos/candidatures-statut?status=REJECTED'),
          axiosPrivate.get('/api/Respos/top-competences?limit=5')
        ]);

        setData({
          beneficiaires: {
            total: benifsRes.data,
            tendance: '+0%' // Vous devrez implémenter cette logique côté backend si nécessaire
          },
          candidatures: {
            total: candidaturesRes.data,
            tendance: '+0%', // Vous devrez implémenter cette logique côté backend si nécessaire
            statuts: [
              { statut: 'PENDING', nombre: pendingRes.data, color: '#ecc94b' },
              { statut: 'ACCEPTED', nombre: acceptedRes.data, color: '#48bb78' },
              { statut: 'REJECTED', nombre: rejectedRes.data, color: '#e53e3e' }
            ]
          },
          centres: { total: centresRes.data },
          recruteurs: { total: recruteursRes.data },
          topCompetences: competencesRes.data.map(comp => ({
            nom: comp.nom,
            frequence: comp.count,
            tendance: comp.tendance >= 0 ? `+${comp.tendance}%` : `${comp.tendance}%`
          }))
        });

      } catch (err) {
        setError(err.response?.data?.message || 'Erreur lors du chargement des données');
        console.error('Fetch error:', err);
        if (err.response?.status === 401) {
          navigate('/login');
        }
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [periodeFiltre, annee, axiosPrivate, navigate]);

  // Préparation des données pour les graphiques
  const candidaturesStatusData = data.candidatures.statuts;
  const totalCandidatures = candidaturesStatusData.reduce((acc, curr) => acc + curr.nombre, 0);
  
  const getTendanceIcon = (tendance) => {
    if (tendance.startsWith('+')) {
      return <ArrowUpRight className="text-green-500" size={16} />;
    } else {
      return <ArrowDownRight className="text-red-500" size={16} />;
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-100 text-red-700 p-4 rounded">
        {error}
      </div>
    );
  }

  return (
    <div className="bg-gray-50 min-h-screen p-4 md:p-6">
      {/* En-tête */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Dashboard - Responsable Centre</h1>
          <p className="text-gray-500">Analyse des activités et performances du centre</p>
        </div>
        
        <div className="flex flex-col md:flex-row gap-3 mt-3 md:mt-0">
          <div className="flex items-center border rounded bg-white px-3 py-1">
            <Calendar size={16} className="text-gray-500 mr-2" />
            <select 
              className="bg-transparent outline-none" 
              value={periodeFiltre} 
              onChange={(e) => setPeriodeFiltre(e.target.value)}
            >
              <option value="1mois">Dernier mois</option>
              <option value="3mois">3 derniers mois</option>
              <option value="6mois">6 derniers mois</option>
              <option value="1an">Dernière année</option>
            </select>
          </div>
          
          <div className="flex items-center border rounded bg-white px-3 py-1">
            <Filter size={16} className="text-gray-500 mr-2" />
            <select 
              className="bg-transparent outline-none" 
              value={annee} 
              onChange={(e) => setAnnee(parseInt(e.target.value))}
            >
              <option value={new Date().getFullYear() - 1}>{new Date().getFullYear() - 1}</option>
              <option value={new Date().getFullYear()}>{new Date().getFullYear()}</option>
            </select>
          </div>
        </div>
      </div>
      
      {/* Cartes KPI principales */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {/* Bénéficiaires */}
        <div className="bg-white rounded-lg shadow p-4">
          <div className="flex justify-between">
            <div className="flex items-center gap-2">
              <Users className="text-blue-500" size={20} />
              <h3 className="text-gray-600 text-sm font-medium">Bénéficiaires Centre</h3>
            </div>
          </div>
          <div className="text-3xl font-bold text-gray-800 mt-2">{data.beneficiaires.total}</div>
        </div>
        
        {/* Candidatures totales */}
        <div className="bg-white rounded-lg shadow p-4">
          <div className="flex justify-between">
            <div className="flex items-center gap-2">
              <FileCheck className="text-green-500" size={20} />
              <h3 className="text-gray-600 text-sm font-medium">Candidatures centres</h3>
            </div>
          </div>
          <div className="text-3xl font-bold text-gray-800 mt-2">{data.candidatures.total}</div>
          <div className="text-sm text-gray-500 mt-2">
            <span className="font-medium text-green-500">{data.candidatures.statuts[1].nombre}</span> acceptées
          </div>
        </div>
        
        {/* Centres */}
        <div className="bg-white rounded-lg shadow p-4">
          <div className="flex items-center gap-2">
            <Building2 className="text-purple-500" size={20} />
            <h3 className="text-gray-600 text-sm font-medium">Centres actifs</h3>
          </div>
          <div className="text-3xl font-bold text-gray-800 mt-2">{data.centres.total}</div>
          <div className="text-sm text-gray-500 mt-2">
            Répartis sur tout le Maroc
          </div>
        </div>
        
        {/* Recruteurs */}
        <div className="bg-white rounded-lg shadow p-4">
          <div className="flex items-center gap-2">
            <Briefcase className="text-orange-500" size={20} />
            <h3 className="text-gray-600 text-sm font-medium">Recruteurs partenaires</h3>
          </div>
          <div className="text-3xl font-bold text-gray-800 mt-2">{data.recruteurs.total}</div>
          <div className="text-sm text-gray-500 mt-2">
            Entreprises collaboratrices
          </div>
        </div>
      </div>
      
      {/* Graphique statut des candidatures */}
      <div className="bg-white rounded-lg shadow p-4 mb-6">
        <h3 className="font-semibold text-gray-700 mb-4">Statut des candidatures</h3>
        <div className="h-64 flex flex-col md:flex-row">
          <div className="md:w-1/2">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={candidaturesStatusData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="nombre"
                  nameKey="statut"
                >
                  {candidaturesStatusData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Legend />
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="md:w-1/2 mt-4 md:mt-0">
            {candidaturesStatusData.map((statut, index) => (
              <div key={index} className="mb-3">
                <div className="flex justify-between items-center">
                  <div className="flex items-center">
                    <div className="w-3 h-3 rounded-full mr-2" style={{ backgroundColor: statut.color }}></div>
                    <span className="text-sm">
                      {statut.statut === 'PENDING' ? 'En attente' : 
                       statut.statut === 'ACCEPTED' ? 'Acceptées' : 'Refusées'}
                    </span>
                  </div>
                  <span className="font-medium text-sm">
                    {statut.nombre} ({Math.round((statut.nombre/totalCandidatures)*100)}%)
                  </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-1 mt-1">
                  <div 
                    className="h-1 rounded-full" 
                    style={{ 
                      backgroundColor: statut.color, 
                      width: `${(statut.nombre/totalCandidatures*100)}%` 
                    }}
                  ></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
      
      {/* Top compétences */}
      <div className="bg-white rounded-lg shadow p-4">
        <h3 className="font-semibold text-gray-700 mb-4">Top 5 compétences recherchées</h3>
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
          {data.topCompetences.map((competence, index) => (
            <div key={index} className="bg-gray-50 rounded-lg p-3">
              <div className="flex justify-between items-center mb-2">
                <span className="font-medium">{competence.nom}</span>
                <div className="flex items-center text-xs">
                  {getTendanceIcon(competence.tendance)}
                  <span className={competence.tendance.startsWith('+') ? 'text-green-500' : 'text-red-500'}>
                    {competence.tendance}
                  </span>
                </div>
              </div>
              <div className="flex items-end gap-2">
                <span className="text-2xl font-bold">{competence.frequence}</span>
                <span className="text-gray-500 text-xs">offres</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2 mt-2">
                <div 
                  className="bg-indigo-500 h-2 rounded-full" 
                  style={{ width: `${(competence.frequence/data.topCompetences[0]?.frequence*100 || 100)}%` }}
                ></div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}