import { useEffect, useState } from "react";
import { Pie } from "react-chartjs-2";
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend,
  Title
} from "chart.js";
import useAxiosPrivate from "../../hooks/useAxiosPrivate";
import useAuth from "../../hooks/useAuth";

ChartJS.register(ArcElement, Tooltip, Legend, Title);

const generateDistinctColors = (count) => {
  const step = 360 / count;
  return Array.from({ length: count }, (_, i) =>
    `hsl(${Math.round(i * step)}, 70%, 60%)`
  );
};

const PerformanceOffresChart = () => {
  const [chartData, setChartData] = useState({});
  const axiosPrivate = useAxiosPrivate();
  const { auth } = useAuth();

  useEffect(() => {
    const fetchData = async () => {
      const res = await axiosPrivate.get(`/dashboard/Recruteur/performance-offres/${auth?.id}`);
      const labels = res.data.map(item => `${item.offreTitle}`);
      const data = res.data.map(item => item.total);
      const colors = generateDistinctColors(labels.length);

      setChartData({
        labels,
        datasets: [
          {
            label: "Candidatures",
            data,
            backgroundColor: colors,
            borderWidth: 1,
          },
        ],
      });
    };

    fetchData();
  }, []);

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: "right",
      },
      title: {
        display: true,
        text: "📊 Répartition des Candidatures par Offre",
        font: {
          size: 18
        }
      },
    },
  };

  return (
    <div className="p-4 mt-8 bg-white rounded-2xl shadow-md">
      {chartData?.labels ? (
        <div style={{ height: "300px" }}>
          <Pie data={chartData} options={options} />
        </div>
      ) : (
        <p>Chargement du graphique...</p>
      )}
    </div>
  );
};

export default PerformanceOffresChart;
