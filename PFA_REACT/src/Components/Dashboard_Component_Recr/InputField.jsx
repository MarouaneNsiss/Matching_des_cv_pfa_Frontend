import React from 'react';
import { Form, Col } from 'react-bootstrap';

const InputField = ({ label, type, value, onChange, placeholder, required, name }) => {
  return (
    <Form.Group as={Col} md="6" className="mb-3">
      <Form.Label>{label}</Form.Label>
      <Form.Control
        type={type}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        required={required}
        name={name}
      />
    </Form.Group>
  );
};

export default InputField;
