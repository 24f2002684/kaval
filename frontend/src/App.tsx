import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { HouseholdLayout } from './layouts/HouseholdLayout';
import { AuthorityLayout } from './layouts/AuthorityLayout';
import { UserRole } from './types';

// Public & Registration (6)
import { LandingPage } from './pages/public/LandingPage';
import { LoginPage } from './pages/public/LoginPage';
import { RegisterHouseholdPage } from './pages/public/RegisterHouseholdPage';
import { DocumentUploadPage } from './pages/public/DocumentUploadPage';
import { VerifyExtractionPage } from './pages/public/VerifyExtractionPage';
import { RegistrationConfirmationPage } from './pages/public/RegistrationConfirmationPage';

// Household Application (14)
import { HouseholdOverviewPage } from './pages/household/HouseholdOverviewPage';
import { HouseholdProfilePage } from './pages/household/HouseholdProfilePage';
import { GeographicalAssessmentPage } from './pages/household/GeographicalAssessmentPage';
import { HistoricalDisasterPage } from './pages/household/HistoricalDisasterPage';
import { LiveMonitoringPage } from './pages/household/LiveMonitoringPage';
import { AlertCenterPage } from './pages/household/AlertCenterPage';
import { AlertHistoryPage } from './pages/household/AlertHistoryPage';
import { SmsAssistantPage } from './pages/household/SmsAssistantPage';
import { EvacuationCenterPage } from './pages/household/EvacuationCenterPage';
import { ShelterSuitabilityPage } from './pages/household/ShelterSuitabilityPage';
import { EvacuationDirectionsPage } from './pages/household/EvacuationDirectionsPage';
import { EmergencySosPage } from './pages/household/EmergencySosPage';
import { SafetyMonitoringPage } from './pages/household/SafetyMonitoringPage';
import { HouseholdSettingsPage } from './pages/household/HouseholdSettingsPage';

// Authority Application (8)
import { AuthorityOverviewPage } from './pages/authority/AuthorityOverviewPage';
import { RegionalMonitoringPage } from './pages/authority/RegionalMonitoringPage';
import { RegisteredHouseholdsPage } from './pages/authority/RegisteredHouseholdsPage';
import { AffectedHouseholdsPage } from './pages/authority/AffectedHouseholdsPage';
import { SosManagementPage } from './pages/authority/SosManagementPage';
import { SosDetailPage } from './pages/authority/SosDetailPage';
import { ShelterMonitoringPage } from './pages/authority/ShelterMonitoringPage';
import { EvacuationMonitoringPage } from './pages/authority/EvacuationMonitoringPage';

const ProtectedRoute: React.FC<{ role: UserRole; children: React.ReactNode }> = ({ role, children }) => {
  const { user, loading } = useAuth();
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 text-sm text-slate-500">
        Loading session...
      </div>
    );
  }
  if (!user) return <Navigate to="/login" replace />;
  if (user.role !== role) {
    return <Navigate to={user.role === 'authority' ? '/authority' : '/household'} replace />;
  }
  return <>{children}</>;
};

export const App: React.FC = () => {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Public & Onboarding */}
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterHouseholdPage />} />
          <Route path="/register/document" element={<DocumentUploadPage />} />
          <Route path="/register/verify" element={<VerifyExtractionPage />} />
          <Route path="/register/confirm" element={<RegistrationConfirmationPage />} />

          {/* Household Application */}
          <Route path="/household" element={<ProtectedRoute role="household"><HouseholdLayout><HouseholdOverviewPage /></HouseholdLayout></ProtectedRoute>} />
          <Route path="/household/profile" element={<ProtectedRoute role="household"><HouseholdLayout><HouseholdProfilePage /></HouseholdLayout></ProtectedRoute>} />
          <Route path="/household/geography" element={<ProtectedRoute role="household"><HouseholdLayout><GeographicalAssessmentPage /></HouseholdLayout></ProtectedRoute>} />
          <Route path="/household/history" element={<ProtectedRoute role="household"><HouseholdLayout><HistoricalDisasterPage /></HouseholdLayout></ProtectedRoute>} />
          <Route path="/household/monitoring" element={<ProtectedRoute role="household"><HouseholdLayout><LiveMonitoringPage /></HouseholdLayout></ProtectedRoute>} />
          <Route path="/household/alerts" element={<ProtectedRoute role="household"><HouseholdLayout><AlertCenterPage /></HouseholdLayout></ProtectedRoute>} />
          <Route path="/household/alerts/history" element={<ProtectedRoute role="household"><HouseholdLayout><AlertHistoryPage /></HouseholdLayout></ProtectedRoute>} />
          <Route path="/household/sms" element={<ProtectedRoute role="household"><HouseholdLayout><SmsAssistantPage /></HouseholdLayout></ProtectedRoute>} />
          <Route path="/household/evacuation" element={<ProtectedRoute role="household"><HouseholdLayout><EvacuationCenterPage /></HouseholdLayout></ProtectedRoute>} />
          <Route path="/household/shelters" element={<ProtectedRoute role="household"><HouseholdLayout><ShelterSuitabilityPage /></HouseholdLayout></ProtectedRoute>} />
          <Route path="/household/directions" element={<ProtectedRoute role="household"><HouseholdLayout><EvacuationDirectionsPage /></HouseholdLayout></ProtectedRoute>} />
          <Route path="/household/sos" element={<ProtectedRoute role="household"><HouseholdLayout><EmergencySosPage /></HouseholdLayout></ProtectedRoute>} />
          <Route path="/household/safety" element={<ProtectedRoute role="household"><HouseholdLayout><SafetyMonitoringPage /></HouseholdLayout></ProtectedRoute>} />
          <Route path="/household/settings" element={<ProtectedRoute role="household"><HouseholdLayout><HouseholdSettingsPage /></HouseholdLayout></ProtectedRoute>} />

          {/* Authority Application */}
          <Route path="/authority" element={<ProtectedRoute role="authority"><AuthorityLayout><AuthorityOverviewPage /></AuthorityLayout></ProtectedRoute>} />
          <Route path="/authority/monitoring" element={<ProtectedRoute role="authority"><AuthorityLayout><RegionalMonitoringPage /></AuthorityLayout></ProtectedRoute>} />
          <Route path="/authority/households" element={<ProtectedRoute role="authority"><AuthorityLayout><RegisteredHouseholdsPage /></AuthorityLayout></ProtectedRoute>} />
          <Route path="/authority/affected" element={<ProtectedRoute role="authority"><AuthorityLayout><AffectedHouseholdsPage /></AuthorityLayout></ProtectedRoute>} />
          <Route path="/authority/sos" element={<ProtectedRoute role="authority"><AuthorityLayout><SosManagementPage /></AuthorityLayout></ProtectedRoute>} />
          <Route path="/authority/sos/:id" element={<ProtectedRoute role="authority"><AuthorityLayout><SosDetailPage /></AuthorityLayout></ProtectedRoute>} />
          <Route path="/authority/shelters" element={<ProtectedRoute role="authority"><AuthorityLayout><ShelterMonitoringPage /></AuthorityLayout></ProtectedRoute>} />
          <Route path="/authority/evacuations" element={<ProtectedRoute role="authority"><AuthorityLayout><EvacuationMonitoringPage /></AuthorityLayout></ProtectedRoute>} />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
};

export default App;
