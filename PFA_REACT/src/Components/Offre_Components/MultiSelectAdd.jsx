import React, { useState } from 'react';
import { Button } from 'react-bootstrap';

const MultiSelectAdd = ({
  label,
  options = [],
  selected = [],
  setSelected,
}) => {
  const [selectedItem, setSelectedItem] = useState('');  // Étape 1 : Utilisation de l'état local pour selectedItem

  const handleAdd = () => {
    if (selectedItem && !selected.includes(selectedItem)) {
      // Si l'élément n'est pas déjà dans la liste
      setSelected([...selected, selectedItem]);  // Ajout dans la liste sélectionnée
      setSelectedItem('');  // Réinitialiser le champ de sélection après ajout
    }
  };

  const handleRemove = (item) => {
    // Enlever l'élément sélectionné de la liste
    setSelected(selected.filter((i) => i !== item));
  };

  return (
    <div className="mb-1">
      <label className="form-label">{label}</label>
      <div className="d-flex gap-2 mb-1">
        <select
          className="form-select"
          value={selectedItem}
          onChange={(e) => setSelectedItem(e.target.value)}  // Mise à jour de selectedItem
        >
          <option value="">-- Choisir --</option>
          {options.map((opt, idx) => (
            <option key={idx} value={opt}>{opt}</option>
          ))}
        </select>
        <Button variant="outline-success" onClick={handleAdd}>Ajouter</Button>
      </div>

      <div className="d-flex flex-wrap gap-2">
        {selected.map((item, i) => (
          <span key={i} className="badge bg-primary d-flex align-items-center">
            {item}
            <button
              type="button"
              className="btn-close btn-close-white ms-1"
              onClick={() => handleRemove(item)}  // Gestion du bouton de suppression
            />
          </span>
        ))}
      </div>
    </div>
  );
};

export default MultiSelectAdd;
