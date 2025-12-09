import { useState } from 'react';
import 'bootstrap/dist/css/bootstrap.min.css';
import React from "react";
import { Form, Button, Container, Card, Spinner } from "react-bootstrap";
import { FaGoogle, FaFacebook, FaEnvelope, FaLock, FaEye, FaEyeSlash } from "react-icons/fa";
import { Link, useNavigate } from 'react-router-dom';
import Swal from 'sweetalert2';
import axios from '../api/axios';
import useAuth from '../hooks/useAuth';

const Login = () => {
  const blueColor = "#1a65ee";
  const orangeColor = "#ff7e20";
  const googleColor = "#DB4437";
  const facebookColor = "#4267B2";

  const [formData, setFormData] = useState({
    grantType: 'password',
    email: '',
    password: '',
    withRefreshToken: true,
    refreshToken: '',
  });
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false); // State to manage password visibility
  const navigate = useNavigate();
  const { setAuth } = useAuth(); 

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true); // Activer le chargement

    try {
      const response = await axios.post(
        "http://localhost:8080/login",
        JSON.stringify(formData),
        {
          headers: { 'Content-Type': 'application/json' },
          withCredentials: true, // Send cookie for refresh token
        }
      );
      console.log(JSON.stringify(response?.data));

      if (response.status === 200) {
        console.log(response?.data); 
        const accessToken = response?.data["access-token"];
        const role = response?.data["role"];
        const id = response?.data["id"];
        const email = response?.data["email"];
        
        setAuth({ id,email,role,accessToken });
        console.log(response?.data);
        console.log("succes bro ");

        //console.log(response.data);
        Swal.fire({
          title: "Succès !",
          text: "Login succeeded!",
          icon: "success",
          confirmButtonText: "OK",
        }).then(() => {
          if(role == 'Benificiare'){
          navigate("/beneficiary/dashboard");
          }else{
            if(role == 'Recruteur'){
                navigate("/Recruteur/dashboard");
            }else 
            if(role=='Respo_Centre'){
              navigate("/Respo_centre/dashboard");

          }else 
          if(role=='Respo_generale'){
            navigate("/Respo_generale/Dashboard_Respo_G");

        }
              //navigate to admin dashboard
            

          }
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
    } finally {
      setIsLoading(false); // Désactiver le chargement après la réponse
    }
  };

  const togglePasswordVisibility = () => {
    setShowPassword(prevState => !prevState);
  };

  return (
    <div className="d-flex justify-content-center align-items-center vh-100" style={{ backgroundColor: "#f8f9fa" }}>
      <Card className="border-0 shadow-sm" style={{ maxWidth: "440px", width: "100%" }}>
        <Card.Body className="p-4">
          <h2 className="text-center mb-2 fw-bold" style={{ color: "#333" }}>Web4Jobs</h2>
          <p className="text-center text-muted mb-4">Connexion à votre compte</p>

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
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                />
              </div>
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label className="text-dark">Mot de passe</Form.Label>
              <div className="input-group">
                <span className="input-group-text bg-light border">
                  <FaLock color="#6c757d" />
                </span>
                <Form.Control
                  type={showPassword ? "text" : "password"} // Toggle type between text and password
                  placeholder="********"
                  className="border-start-0"
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  required
                />
                <span
                  className="input-group-text bg-light border-0 cursor-pointer"
                  onClick={togglePasswordVisibility} // Toggle the password visibility
                >
                  {showPassword ? <FaEyeSlash color="#6c757d" /> : <FaEye color="#6c757d" />}
                </span>
              </div>
            </Form.Group>

            <Link to="/motDePasseOublié">
              <div className="d-flex justify-content-between align-items-center mb-4">
                <Form.Check type="checkbox" label="Se souvenir de moi" />
                <a href="#" style={{ color: blueColor, textDecoration: "none" }}>
                  Mot de passe oublié ?
                </a>
              </div>
            </Link>

            <Button
              className="w-100 mb-3 border-0"
              style={{
                backgroundColor: blueColor,
                fontSize: "16px",
                padding: "10px 0"
              }}
              type="submit"
              disabled={isLoading} // Désactiver le bouton si en cours de chargement
            >
              {isLoading ? <Spinner animation="border" size="sm" /> : "Se connecter"}
            </Button>
          </Form>

          <div className="text-center my-3">
            <small className="text-muted">ou continuer avec</small>
          </div>

          <div className="d-flex justify-content-center gap-3">
            <Button
              variant="outline-light"
              className="d-flex align-items-center justify-content-center"
              style={{
                minWidth: "120px",
                borderColor: "#dee2e6",
                backgroundColor: "white",
                color: "#333"
              }}
            >
              <FaGoogle color={googleColor} className="me-2" /> Google
            </Button>
            <Button
              variant="outline-light"
              className="d-flex align-items-center justify-content-center"
              style={{
                minWidth: "120px",
                borderColor: "#dee2e6",
                backgroundColor: "white",
                color: "#333"
              }}
            >
              <FaFacebook color={facebookColor} className="me-2" /> Facebook
            </Button>
          </div>

          <p className="mt-4 text-center mb-0">
            Pas encore de compte ? <Link to="/inscription" style={{ color: orangeColor, fontWeight: "500" }}>
              Inscrivez-vous
            </Link>
          </p>
        </Card.Body>
      </Card>
    </div>
  );
};

export default Login;