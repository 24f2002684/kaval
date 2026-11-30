import { Route } from 'react-router-dom';

import { LandingPage } from '../pages/public/LandingPage';
import { LoginPage } from '../pages/public/LoginPage';
import { RegisterHouseholdPage } from '../pages/public/RegisterHouseholdPage';
import { DocumentUploadPage } from '../pages/public/DocumentUploadPage';
import { VerifyExtractionPage } from '../pages/public/VerifyExtractionPage';
import { HouseDetailsPage } from '../pages/public/HouseDetailsPage';
import { RegistrationConfirmationPage } from '../pages/public/RegistrationConfirmationPage';

// Public & onboarding routes (7)
export const publicRoutes = (
  <>
    <Route path="/" element={<LandingPage />} />
    <Route path="/login" element={<LoginPage defaultTab="login" />} />
    <Route path="/signup" element={<LoginPage defaultTab="signup" />} />
    <Route path="/register" element={<LoginPage defaultTab="signup" />} />
    <Route path="/register/onboarding" element={<RegisterHouseholdPage />} />
    <Route path="/register/document" element={<DocumentUploadPage />} />
    <Route path="/register/verify" element={<VerifyExtractionPage />} />
    <Route path="/register/house-details" element={<HouseDetailsPage />} />
    <Route path="/register/confirm" element={<RegistrationConfirmationPage />} />
  </>
);
