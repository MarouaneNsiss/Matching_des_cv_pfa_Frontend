import { useEffect, useState } from "react";
import useAxiosPrivate from "../../hooks/useAxiosPrivate";
import useAuth from "../../hooks/useAuth";
import { useNavigate } from "react-router-dom";
import { BadgeCheck, Clock, XCircle } from "lucide-react";
import { Badge } from 'react-bootstrap';

const LatestApplications = ({ offreId = null }) => {  // <--- accepte offreId en props
  const [applications, setApplications] = useState([]);
  const axiosPrivate = useAxiosPrivate();
  const { auth } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const fetchApplications = async () => {
      try {
        let res;
        console.log("offreId dans LatestApplications:", offreId);
        if (offreId) {
          // Si une offre est sélectionnée => récupérer les candidatures de CETTE offre
          res = await axiosPrivate.get(`/dashboard/Recruteur/Offre/last-applications/${auth?.id}/${offreId}`, {
            params: { limit: 5 }
          });
        } else {
          // Sinon => récupérer les dernières toutes offres confondues
          res = await axiosPrivate.get(`/dashboard/Recruteur/last-applications/${auth?.id}`, {
            params: { limit: 5 }
          });
        }
        setApplications(res.data);
      } catch (error) {
        console.error("Erreur lors du chargement des candidatures:", error);
      }
    };

    fetchApplications();
  }, [offreId]);  // <-- important : écouter offreId dans le useEffect

  return (
    <div className="p-4 mt-8 bg-white rounded-2xl shadow-md">
      <h2 className="text-xl font-bold mb-4 text-gray-800">📑 Dernières candidatures reçues</h2>
      <div className="overflow-x-auto">
        <table className="w-full table-auto border-collapse">
          <thead>
            <tr className="bg-gray-100 text-left text-sm text-gray-600">
              <th className="px-4 py-2">Candidat</th>
              <th className="px-4 py-2">Poste</th>
              <th className="px-4 py-2">Date</th>
              <th className="px-4 py-2">Statut</th>
              <th className="px-4 py-2">Action</th>
            </tr>
          </thead>
          <tbody>
            {applications.map((app, index) => (
              <tr key={index} className="border-b text-sm">
                <td className="px-4 py-2 font-medium text-gray-800">{app.candidatNom}</td>
                <td className="px-4 py-2 text-gray-700">{app.poste}</td>
                <td className="px-4 py-2 text-gray-600">{new Date(app.date).toLocaleDateString()}</td>
                <td className="px-4 py-2">
                  <Badge
                    bg={
                      app.statut === "ACCEPTED"
                        ? "success"
                        : app.statut === "PENDING"
                          ? "secondary"
                          : "danger"
                    }
                    className="ms-2"
                  >
                    {app.statut}
                  </Badge>
                </td>
                <td className="px-4 py-2">
                  <button
                    onClick={() => navigate(`/Recruteur/candidate/${app.candidatid}`)}
                    className="bg-indigo-500 hover:bg-indigo-600 text-white px-2 py-1 rounded text-xs"
                  >
                    Voir profil
                  </button>
                </td>
              </tr>
            ))}
            {applications.length === 0 && (
              <tr>
                <td colSpan="5" className="text-center text-gray-500 py-4">Aucune candidature récente.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default LatestApplications;
