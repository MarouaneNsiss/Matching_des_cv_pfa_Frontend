import React from 'react';
import { Routes, Route } from 'react-router-dom';
import BenificiarePage from '../Signup_Login_pages/BenificiarePage';
import LogIn from '../Signup_Login_pages/Login';
import RoleSelectionPage from '../Signup_Login_pages/RoleSelectionPage';
import PageRecruteur from '../Signup_Login_pages/PageRecruteur';
import HomePage from '../HomePage';
import Recuperer_passwd from '../Signup_Login_pages/Recuperer_passwd';
import Dashboard from '../béneficiare_pages/Dashboard';
import Benificiare_profil from '../béneficiare_pages/Benificiare_profil';
import Offres from '../béneficiare_pages/Offres';
import Candidatures from '../béneficiare_pages/Candidatures';
import Benif_layout from '../Layouts/Benif_layout'; // Import layout for Beneficiary
import Details_offres from '../Components/Details_offres';
import Recruteur_Layout from '../Layouts/Recruteur_Layout';
import Créer_Offre from '../Recruteur_pages/Créer_Offre';
import Profil_Recruteur from '../Recruteur_pages/Profil_Recruteur';
import Offres_pub from '../Recruteur_pages/Offres_publieé';
import Dashboard_rec from '../Recruteur_pages/Dashboard_rec';
import Modifier_offre from '../Recruteur_pages/Modifier_offre';
import Candidat from '../Recruteur_pages/Candidat';
import CandidateProfileView from '../Recruteur_pages/CandidateProfileView';
import Porfils from '../béneficiare_pages/Profils';
import RequireAuth from '../Components/RequireAuth';
import Unauthorized from '../Components/Unauthorized';
import CandidatureCard from '../Components/Dashboard_Components/CandidatureCard';
import Chat from '../Components/Chat/chat';
import MessageAsMail1 from '../Components/Email/MessageAsMail';
import Respo_Layout from '../Layouts/Respo_Layout';
import Dashboard_Respo_centre from '../Respo_centre_pages/Dashboard_Respo_centre';
import Benificiare_centre from '../Respo_centre_pages/Benificiare_centre';
import Recruteur from '../Respo_centre_pages/Recruteur';
import Respo_generale_layout  from '../Layouts/Respo_generale_layout';
import Recruteur_platforme from'../Respo_generale_pages/Recruteur_platforme';
import Benificiaire_platforme from'../Respo_generale_pages/Benificiaire_platforme';
import Dashboard_Respo_G from '../Respo_generale_pages/Dashboard_Respo_G';
import Creer_centre from '../Respo_generale_pages/Creer_centre';
const AppRoutes = () => {
  return (
    <Routes>
      {/* Route principale */}
      <Route path="/" element={<HomePage />} />

      {/* Routes de connexion */}
      <Route path="/login" element={<LogIn />} />

      {/* Routes de sélection de rôle */}
      <Route path="/inscription" element={<RoleSelectionPage />} />
      <Route path="/inscription/beneficiaire/register" element={<BenificiarePage />} />
      <Route path="/inscription/recruteur/register" element={<PageRecruteur />} />

      {/* Routes pour récupérer mot de passe */}
      <Route path="/motDePasseOublié" element={<Recuperer_passwd />} />

      <Route path="unauthorized" element={<Unauthorized />} />
      <Route path="candidatureCardBene" element={<CandidatureCard/>}></Route>
      <Route path="Details_offres/:offreId" element={<Details_offres />} />


      {/* Layout for Beneficiary pages */}
      <Route element={<RequireAuth allowedRole="Benificiare" />}>
        <Route path="/beneficiary" element={<Benif_layout />}>
          <Route index element={<Dashboard />} />
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="offre-details/:offreId" element={<Details_offres />} />
          <Route path="profil" element={<Benificiare_profil />} />
          <Route path="offres" element={<Offres />} />
          <Route path="candidatures" element={<Candidatures />} />
          <Route path="profils" element={<Porfils />} />
          <Route path="Chat" element={<Chat />} />
          <Route path="Chat/:chatId" element={<Chat />} />
          <Route path="Mail" element={<MessageAsMail1 />} />
        </Route>
       </Route>


      {/* Layout for Recruiter pages */}
    <Route element={<RequireAuth allowedRole="Recruteur" />}>
        <Route path="/Recruteur" element={<Recruteur_Layout />}>
          <Route path="dashboard" element={<Dashboard_rec />} />
          <Route path="profil" element={<Profil_Recruteur />} />
          <Route path="offre-details/:offreId" element={<Details_offres />} />
          <Route path="offres_publiés" element={<Offres_pub />} />
          <Route path="candidate/:beneficiaryId" element={<CandidateProfileView />} />
          <Route path="offres" element={<Créer_Offre />} />
          {/* Nested route for modifying an offer */}
          <Route path="modifier-offre/:offreId" element={<Modifier_offre />} />
          <Route path="/Recruteur/offer/:offreId/candidats" element={<Candidat />} />
          <Route path="Mail" element={<MessageAsMail1 />} />
        </Route>
     </Route >

            {/*responsable de centre routes : */}
            <Route element={<RequireAuth allowedRole="Respo_centre" />}>
    <Route path="/Respo_centre" element={<Respo_Layout />}>
        <Route index element={<Dashboard_Respo_centre />} />
        <Route path="dashboard" element={<Dashboard_Respo_centre />} />
        <Route path="Benificiare_centre" element={<Benificiare_centre />} /> {/* Add :centreId */}
        <Route path="Recruteur" element={<Recruteur />} />
        <Route path="profil/:beneficiaryId" element={<Benificiare_profil />} />
        <Route path="profil/recruteur/:recruteurId" element={<Profil_Recruteur />} />
    </Route>
    </Route>



            <Route element={<RequireAuth allowedRole="Respo_generale" />}> 
            <Route path="/Respo_generale" element={<Respo_generale_layout />}>           

                 <Route path="Recruteur_platforme" element={<Recruteur_platforme />} />
                 <Route path="Benificiaire_platforme" element={<Benificiaire_platforme />} />
                 <Route path="Dashboard_respo_G" element={<Dashboard_Respo_G/>} />
                 <Route path="profil/:beneficiaryId" element={<Benificiare_profil />} /> {/* New profile route */}
                 <Route path="profil/recruteur/:recruteurId" element={<Profil_Recruteur />} />
                 <Route path="Creer_centre" element={<Creer_centre/>} />
              </Route>
             
             </Route>
             




    </Routes>
  );
};
export default AppRoutes;