import React, { useEffect, useRef } from 'react';
import { BarChart, Code } from 'lucide-react';

const colors = [
  '#ef4444', '#f97316', '#facc15', '#22c55e', '#3b82f6', '#8b5cf6',
  '#ec4899', '#06b6d4', '#10b981', '#e11d48', '#0ea5e9', '#a855f7'
];

const SkillsChart = ({ skillsData }) => {
  const chartRef = useRef(null);
  const chartInstance = useRef(null);

  const total = skillsData.reduce((acc, s) => acc + s.nombreOffres, 0);
  const formattedSkills = skillsData.map((s, i) => ({
    ...s,
    percentage: total > 0 ? (s.nombreOffres / total) * 100 : 0,
    color: colors[i % colors.length]
  }));

  useEffect(() => {
    const renderChart = async () => {
      if (chartInstance.current) chartInstance.current.destroy();

      const Chart = await import('chart.js/auto');
      chartInstance.current = new Chart.default(chartRef.current.getContext('2d'), {
        type: 'bar',
        data: {
          labels: formattedSkills.map(s => s.nom),
          datasets: [{
            label: 'Demandes',
            data: formattedSkills.map(s => s.percentage),
            backgroundColor: formattedSkills.map(s => s.color)
          }]
        },
        options: {
          responsive: true,
          scales: {
            y: {
              beginAtZero: true,
              ticks: {
                callback: val => val + '%'
              }
            }
          }
        }
      });
    };

    if (formattedSkills.length) renderChart();
    return () => {
      if (chartInstance.current) chartInstance.current.destroy();
    };
  }, [skillsData]);

  return (
    <div className="bg-white p-5 rounded-lg shadow-md mb-8">
      <div className="flex items-center mb-4">
        <BarChart className="text-purple-600 mr-2" size={24} />
        <h3 className="text-xl font-semibold">Compétences les plus demandées</h3>
      </div>
      <div className="h-90">
        <canvas ref={chartRef}></canvas>
      </div>
      <div className="mt-4 flex flex-wrap gap-2">
        {formattedSkills.map(skill => (
          <div key={skill.nom} className="flex items-center px-3 py-1 rounded-full text-sm text-white" style={{ backgroundColor: skill.color }}>
            <Code className="mr-1" size={16} />
            <span>{skill.nom}</span>
            <span className="ml-2 bg-white text-black px-2 py-0.5 rounded-full text-xs">{skill.percentage.toFixed(2)}%</span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default SkillsChart;
