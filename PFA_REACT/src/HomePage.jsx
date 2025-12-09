import React, { useEffect } from 'react';
import { Search, Plus, User, Linkedin, Twitter, Facebook } from 'lucide-react';
import 'bootstrap/dist/css/bootstrap.min.css';


import { Link } from 'react-router-dom'; // Import nécessaire pour Link

import AOS from 'aos';
import 'aos/dist/aos.css'; // Import AOS styles

function HomePage() {
  useEffect(() => {
    AOS.init();
  }, []);

  return (
    <div className="bg-white">
      {/* Navbar */}
      <nav class="bg-blue-600 fixed top-0 left-0 w-full shadow-lg z-50">
  <div class="max-w-7xl mx-auto px-4 py-2 sm:px-6 lg:px-8">
    <div class="flex justify-between items-center">
      <a href="#" class="text-white text-2xl font-semibold">Web4Jobs</a>
      <div class="lg:hidden">
        <button class="text-white focus:outline-none">
          <svg class="w-6 h-6" fill="none" stroke="currentColor" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" aria-hidden="true" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 6h16M4 12h16M4 18h16"></path></svg>
        </button>
      </div>
      <div className="hidden lg:flex space-x-8">
  {/* Emplois */}
  <a href="#" className="text-white text-decoration-none" style={{ transition: 'color 0.2s', color: 'white' }} onMouseOver={(e) => e.currentTarget.style.color = '#fde047'} onMouseOut={(e) => e.currentTarget.style.color = 'white'}>
    Emplois
  </a>

  {/* Entreprises */}
  <a href="#" className="text-white text-decoration-none" style={{ transition: 'color 0.2s', color: 'white' }} onMouseOver={(e) => e.currentTarget.style.color = '#fde047'} onMouseOut={(e) => e.currentTarget.style.color = 'white'}>
    Entreprises
  </a>

  {/* Candidats */}
  <a href="#" className="text-white text-decoration-none" style={{ transition: 'color 0.2s', color: 'white' }} onMouseOver={(e) => e.currentTarget.style.color = '#fde047'} onMouseOut={(e) => e.currentTarget.style.color = 'white'}>
    Candidats
  </a>

  {/* Contact */}
  <a href="#" className="text-white text-decoration-none" style={{ transition: 'color 0.2s', color: 'white' }} onMouseOver={(e) => e.currentTarget.style.color = '#fde047'} onMouseOut={(e) => e.currentTarget.style.color = 'white'}>
    Contact
  </a>
</div>
<div className="hidden lg:flex gap-4">
  {/* Connexion Button */}
  <Link to ="/Login"
    className="btn text-white rounded-md"
    style={{
      backgroundColor: '#facc15', // yellow-400
      padding: '0.5rem 1rem', // px-4 py-2
      transition: 'background-color 0.2s', // Smooth transition
    }}
    onMouseOver={(e) => (e.currentTarget.style.backgroundColor = '#eab308')} // yellow-500
    onMouseOut={(e) => (e.currentTarget.style.backgroundColor = '#facc15')} // yellow-400
  >
    Connexion
  </Link>

  {/* Inscription Button */}
  <Link to="/inscription"
    className="btn rounded-md"
    style={{
      backgroundColor: 'white', // bg-white
      color: '#2563eb', // text-blue-600
      padding: '0.5rem 1rem', // px-4 py-2
      transition: 'background-color 0.2s', // Smooth transition
    }}
    onMouseOver={(e) => (e.currentTarget.style.backgroundColor = '#f3f4f6')} // gray-100
    onMouseOut={(e) => (e.currentTarget.style.backgroundColor = 'white')} // bg-white
  >
    Inscription
  </Link>
</div>
    </div>
  </div>
</nav>



      {/* Hero Section */}
      <header
  className="bg-primary text-white text-center py-5 mt-5"
  style={{ minHeight: "450px", paddingTop: "80px" }}
  data-aos="fade-up"
>
  <div className="container">
    <h2 className="display-4 fw-bold">
      Trouvez votre prochain emploi dans le web
    </h2>
    <p className="lead mb-4">
      La plateforme qui connecte les talents du web avec les meilleures opportunités professionnelles
    </p>

    <div className="d-flex justify-content-center gap-3 flex-column flex-sm-row">
      <Link to="/login" className="btn btn-warning btn-lg mb-3 mb-sm-0" data-aos="zoom-in">
        <Search className="me-2" /> Chercher un emploi
      </Link>
      <Link to ="/login" className="btn btn-outline-light btn-lg" data-aos="zoom-in">
        <Plus className="me-2" /> Publier une offre
      </Link>
    </div>

    <div className="mt-5 d-flex justify-content-center gap-5">
      {[
        { number: "1000+", text: "Offres d'emploi", delay: 200 },
        { number: "50+", text: "Entreprises", delay: 400 },
        { number: "50+", text: "Bénéficiaires", delay: 600 }
      ].map(({ number, text, delay }, index) => (
        <div key={index} className="text-center" data-aos="fade-up" data-aos-delay={delay}>
          <h3 className="display-4 fw-bold text-warning">{number}</h3>
          <p className="text-light">{text}</p>
        </div>
      ))}
    </div>
  </div>
</header>

      {/* Features Section */}
      <section className="container py-5">
        <div className="row text-center">
          <div className="col-lg-4 col-md-6 mb-4" data-aos="fade-up">
            <div className="card shadow border-0 h-100">
              <div className="card-body">
                <div className="rounded-circle bg-light p-4 mb-4 mx-auto" style={{width: "90px", height: "90px", display: "flex", alignItems: "center", justifyContent: "center"}}>
                  <span className="fs-2">🔍</span>
                </div>
                <h3 className="card-title fw-bold">Recherche intelligente</h3>
                <p className="card-text">Trouvez les offres qui correspondent exactement à vos compétences et aspirations.</p>
              </div>
            </div>
          </div>
          <div className="col-lg-4 col-md-6 mb-4" data-aos="fade-up" data-aos-delay="200">
            <div className="card shadow border-0 h-100">
              <div className="card-body">
                <div className="rounded-circle bg-light p-4 mb-4 mx-auto" style={{width: "90px", height: "90px", display: "flex", alignItems: "center", justifyContent: "center"}}>
                  <span className="fs-2">🤝</span>
                </div>
                <h3 className="card-title fw-bold">Réseau professionnel</h3>
                <p className="card-text">Connectez-vous avec les meilleurs talents et entreprises du secteur.</p>
              </div>
            </div>
          </div>
          <div className="col-lg-4 col-md-6 mb-4" data-aos="fade-up" data-aos-delay="400">
            <div className="card shadow border-0 h-100">
              <div className="card-body">
                <div className="rounded-circle bg-light p-4 mb-4 mx-auto" style={{width: "90px", height: "90px", display: "flex", alignItems: "center", justifyContent: "center"}}>
                  <span className="fs-2">🏢</span>
                </div>
                <h3 className="card-title fw-bold">Entreprises de premier plan</h3>
                <p className="card-text">Accédez aux offres des entreprises les plus innovantes du web.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Call to Action */}
      <section className="bg-primary text-white text-center py-5" style={{minHeight: "300px", display: "flex", alignItems: "center"}} data-aos="fade-up">
        <div className="container">
          <h2 className="display-4 fw-bold">Prêt à booster votre carrière ?</h2>
          <p className="lead mb-4">Rejoignez Web4Jobs aujourd'hui et découvrez les meilleures opportunités du secteur</p>
          <Link to="/Login" className="btn btn-warning btn-lg px-4" >
      <User className="me-2" /> Créer un compte gratuitement
    </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-16 px-10">
        <div className="max-w-7xl mx-auto row">
          <div className="col-md-3 mb-4">
            <h3 className="text-2xl font-bold" style={{ background: 'linear-gradient(to right, white, #60a5fa)', WebkitBackgroundClip: 'text', color: 'transparent' }}>
              Web4Jobs
            </h3>
            <p className="text-gray-400 mt-4 leading-relaxed">
              La référence de l'emploi dans le secteur du web.
            </p>
          </div>
          <div className="col-md-3 mb-4">
            <h3 className="text-xl font-bold">Navigation</h3>
            <ul className="mt-4 text-gray-400 list-unstyled">
              <li className="mb-2">
                <a href="#" className="text-decoration-none text-gray-400 hover:text-white d-flex align-items-center">
                  <svg className="w-4 h-4 me-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
                  </svg>
                  Accueil
                </a>
              </li>
              <li className="mb-2">
                <a href="#" className="text-decoration-none text-gray-400 hover:text-white d-flex align-items-center">
                  <svg className="w-4 h-4 me-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                  </svg>
                  Emplois
                </a>
              </li>
              <li className="mb-2">
                <a href="#" className="text-decoration-none text-gray-400 hover:text-white d-flex align-items-center">
                  <svg className="w-4 h-4 me-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                  </svg>
                  Entreprises
                </a>
              </li>
              <li className="mb-2">
                <a href="#" className="text-decoration-none text-gray-400 hover:text-white d-flex align-items-center">
                  <svg className="w-4 h-4 me-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                  </svg>
                  Contact
                </a>
              </li>
            </ul>
          </div>
          <div className="col-md-3 mb-4">
            <h3 className="text-xl font-bold">Légal</h3>
            <ul className="mt-4 text-gray-400 list-unstyled">
              <li className="mb-2">
                <a href="#" className="text-decoration-none text-gray-400 hover:text-white">
                  Conditions d'utilisation
                </a>
              </li>
              <li className="mb-2">
                <a href="#" className="text-decoration-none text-gray-400 hover:text-white">
                  Politique de confidentialité
                </a>
              </li>
              <li className="mb-2">
                <a href="#" className="text-decoration-none text-gray-400 hover:text-white">
                  Mentions légales
                </a>
              </li>
            </ul>
          </div>
          <div className="col-md-3 mb-4">
            <h3 className="text-xl font-bold">Suivez-nous</h3>
            <ul className="mt-4 text-gray-400 list-unstyled">
              <li className="mb-2">
                <a href="#" className="text-decoration-none text-gray-400 hover:text-white d-flex align-items-center">
                  <Linkedin className="w-5 h-5 me-2" />
                  LinkedIn
                </a>
              </li>
              <li className="mb-2">
                <a href="#" className="text-decoration-none text-gray-400 hover:text-white d-flex align-items-center">
                  <Twitter className="w-5 h-5 me-2" />
                  Twitter
                </a>
              </li>
              <li className="mb-2">
                <a href="#" className="text-decoration-none text-gray-400 hover:text-white d-flex align-items-center">
                  <Facebook className="w-5 h-5 me-2" />
                  Facebook
                </a>
              </li>
            </ul>
          </div>
        </div>
        <div className="border-top border-gray-800 mt-12 pt-8">
          <p className="text-center text-gray-500">© 2024 Web4Jobs. Tous droits réservés.</p>
        </div>
      </footer>
      
      {/* Scroll to Top Button */}
      <button className="btn btn-warning position-fixed bottom-0 end-0 m-4 rounded-circle" style={{width: "45px", height: "45px", display: "flex", alignItems: "center", justifyContent: "center"}} onClick={() => window.scrollTo({top: 0, behavior: 'smooth'})}>
        <span className="fw-bold">↑</span>
      </button>
    </div>
  );
}

export default HomePage;