import React from 'react';

const StatCard = ({ title, value, icon, color }) => (
  <div className={`bg-white p-6 rounded-xl shadow flex items-center space-x-4 border-l-4 ${color}`}>
    <div className="text-3xl">{icon}</div>
    <div>
      <p className="text-gray-600 text-sm">{title}</p>
      <h3 className="text-xl font-bold">{value}</h3>
    </div>
  </div>
);

export default StatCard;
