import React, { useState, useMemo } from 'react';
import { Button, Form, Col, Row } from 'react-bootstrap';

const LanguageLevel = ({ label, selectedLanguages, setSelectedLanguages, languageOptions }) => {
  const [selectedLanguage, setSelectedLanguage] = useState('');
  const [selectedLevel, setSelectedLevel] = useState('');

  // Memoize the available levels for the selected language to avoid unnecessary recalculations
  const availableLevels = useMemo(() => {
    if (!selectedLanguage) return [];
    const selectedLangOption = languageOptions.find((opt) => opt.language === selectedLanguage);
    return selectedLangOption ? selectedLangOption.levels : [];
  }, [selectedLanguage, languageOptions]);

  const handleAddLanguageLevel = () => {
    if (selectedLanguage && selectedLevel) {
      const newLanguageLevel = { language: selectedLanguage, level: selectedLevel };

      // Check if the language-level pair already exists in selectedLanguages
      const languageExists = selectedLanguages.some(
        (item) => item.language === selectedLanguage && item.level === selectedLevel
      );

      if (!languageExists) {
        setSelectedLanguages((prevLanguages) => [...prevLanguages, newLanguageLevel]);
        setSelectedLanguage('');
        setSelectedLevel('');
      }
    }
  };

  const handleRemoveLanguageLevel = (languageLevel) => {
    setSelectedLanguages((prevLanguages) =>
      prevLanguages.filter((item) => item.language !== languageLevel.language || item.level !== languageLevel.level)
    );
  };

  return (
    <div className="mb-1">
      <label className="form-label">{label}</label>
      <Row className="g-2">
        {/* Language Dropdown */}
        <Col md={6}>
          <Form.Control
            as="select"
            value={selectedLanguage}
            onChange={(e) => setSelectedLanguage(e.target.value)}
          >
            <option value="">-- Sélectionner une langue --</option>
            {languageOptions.map((opt, idx) => (
              <option key={idx} value={opt.language}>
                {opt.language}
              </option>
            ))}
          </Form.Control>
        </Col>

        {/* Level Dropdown, enabled only when a language is selected */}
        <Col md={6}>
          <Form.Control
            as="select"
            value={selectedLevel}
            onChange={(e) => setSelectedLevel(e.target.value)}
            disabled={!selectedLanguage}
          >
            <option value="">-- Sélectionner le niveau --</option>
            {availableLevels.map((level, idx) => (
              <option key={idx} value={level}>
                {level}
              </option>
            ))}
          </Form.Control>
        </Col>
      </Row>

      <Button
        variant="outline-success"
        onClick={handleAddLanguageLevel}
        disabled={!selectedLanguage || !selectedLevel}
      >
        Ajouter
      </Button>

      <div className="d-flex flex-wrap gap-2 mt-3">
        {selectedLanguages.map((item, i) => (
          <span key={i} className="badge bg-primary d-flex align-items-center">
            {item.language} ({item.level})
            <button
              type="button"
              className="btn-close btn-close-white ms-1"
              onClick={() => handleRemoveLanguageLevel(item)}
            />
          </span>
        ))}
      </div>
    </div>
  );
};

export default LanguageLevel;
