import React from 'react';
import { FileText } from 'lucide-react';

const LatestMessages = ({ messages, onMessageClick }) => (
  <div className="bg-white p-6 rounded-xl shadow-md mb-8">
    <h3 className="text-xl font-semibold mb-4 flex items-center text-indigo-700">
      <FileText className="mr-2" size={22} />
      Derniers messages reçus
    </h3>
    {messages.length === 0 ? (
      <p className="text-gray-500">Aucun message récent.</p>
    ) : (
      <ul className="space-y-4">
        {messages.map((msg) => (
          <li key={msg.id} onClick={() => onMessageClick(msg)} className="border border-gray-200 rounded-lg p-4 hover:shadow-md bg-gray-50 hover:bg-white cursor-pointer">
            <div className="flex justify-between">
              <div>
                <div className="text-sm text-gray-500">De : <span className="font-medium">{msg.sender.prenom} {msg.sender.nom}</span></div>
                <div className="text-sm text-gray-500">Sujet : <span className="font-medium">{msg.objet}</span></div>
              </div>
              <div className="text-xs text-gray-400">{new Date(msg.createdDate).toLocaleString()}</div>
            </div>
            <div className="mt-2 text-xs text-indigo-600 font-medium">Cliquez pour voir les détails →</div>
          </li>
        ))}
      </ul>
    )}
  </div>
);

export default LatestMessages;
