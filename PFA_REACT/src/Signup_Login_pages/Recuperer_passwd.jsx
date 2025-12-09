import React from "react";
import { useState } from "react";
import { Container, Card, Form, Button } from "react-bootstrap";
import { FaEnvelope } from "react-icons/fa";
import { Link } from "react-router-dom";
import Swal from 'sweetalert2';
import axios from 'axios';
import { Spinner } from 'react-bootstrap'; // Ajout de l'import manquant

const RecupererPasswd = () => {
  const [email, setEmail] = useState("");
const [isLoading, setIsLoading]=useState(false);
  const handleSubmit = async (e) => {
    e.preventDefault();
   setIsLoading(true);
    try {
      const response = await axios.post("http://localhost:8080/motDePasseOublié?email="+email);
      
      if (response.status === 200) {
        Swal.fire({
          title: "Succès !",
          text: "veuillez vérifier votre email !",
          icon: "success",
          confirmButtonText: "OK",
        });
      }
    } catch (error) {
      let errorMessage = "Une erreur est survenue, veuillez réessayer.";
      if (error.response && error.response.data) {
        errorMessage = error.response.data.errorMessage || error.response.data;
      } else if (error.request) {
        errorMessage = "Impossible de contacter le serveur. Vérifiez votre connexion.";
      }
    
      Swal.fire({
        title: "Erreur",
        text: errorMessage,
        icon: "error",
        confirmButtonText: "OK",
      });
    }finally{
      setIsLoading(false);
    }
    
  };

  return (
    <div className="d-flex justify-content-center align-items-center vh-100" style={{ backgroundColor: "#f8f9fa" }}>
      <Card className="border-0 shadow-sm" style={{ maxWidth: "380px", width: "100%" }}>
        <Card.Body className="p-4">
          <h2 className="text-center mb-2 fw-bold" style={{ color: "#333" }}>Mot de passe oublié</h2>
          <p className="text-center text-muted mb-4">Entrez votre adresse e-mail pour réinitialiser votre mot de passe.</p>

          <Form onSubmit={handleSubmit}>
            <Form.Group className="mb-3">
              <Form.Label className="text-dark">Adresse e-mail</Form.Label>
              <div className="input-group">
                <span className="input-group-text bg-light border">
                  <FaEnvelope color="#6c757d" />
                </span>
                <Form.Control 
                  type="email" 
                  placeholder="exemple@email.com" 
                  className="border-start-0"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
            </Form.Group>

            <Button 
              type="submit"
              className="w-100 border-0"
              style={{ 
                backgroundColor: "#1a65ee",
                fontSize: "16px",
                padding: "10px 0"
              }}

            disabled={isLoading} // Désactiver le bouton si en cours de chargement
            >
              {isLoading ? <Spinner animation="border" size="sm" /> : "Envoyer un e-mail"}
              
            </Button>
          </Form>

          <p className="mt-4 text-center mb-0">
            <Link to="/login" style={{ color: "#ff7e20", fontWeight: "500" }}>
              Retour à la connexion
            </Link>
          </p>
        </Card.Body>
      </Card>
    </div>
  );
};

export default RecupererPasswd;
