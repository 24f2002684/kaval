import { Outlet, Route } from 'react-router-dom';
import { ProtectedRoute } from './ProtectedRoute';
import { HouseholdLayout } from '../layouts/HouseholdLayout';

import { HouseholdOverviewPage } from '../pages/household/HouseholdOverviewPage';
import { HouseholdProfilePage } from '../pages/household/HouseholdProfilePage';
import { GeographicalAssessmentPage } from '../pages/household/GeographicalAssessmentPage';
import { HistoricalDisasterPage } from '../pages/household/HistoricalDisasterPage';
import { LiveMonitoringPage } from '../pages/household/LiveMonitoringPage';
import { AlertCenterPage } from '../pages/household/AlertCenterPage';
import { AlertHistoryPage } from '../pages/household/AlertHistoryPage';
import { SmsAssistantPage } from '../pages/household/SmsAssistantPage';
import { EvacuationCenterPage } from '../pages/household/EvacuationCenterPage';
import { ShelterSuitabilityPage } from '../pages/household/ShelterSuitabilityPage';
import { EvacuationDirectionsPage } from '../pages/household/EvacuationDirectionsPage';
import { EmergencySosPage } from '../pages/household/EmergencySosPage';
import { SafetyMonitoringPage } from '../pages/household/SafetyMonitoringPage';
import { HouseholdSettingsPage } from '../pages/household/HouseholdSettingsPage';

// Household application routes (14) — guarded by role and wrapped in HouseholdLayout
export const householdRoutes = (
  <Route
    path="/household"
    element={
      <ProtectedRoute role="household">
        <HouseholdLayout>
          <Outlet />
        </HouseholdLayout>
      </ProtectedRoute>
    }
  >
    <Route index element={<HouseholdOverviewPage />} />
    <Route path="profile" element={<HouseholdProfilePage />} />
    <Route path="geography" element={<GeographicalAssessmentPage />} />
    <Route path="history" element={<HistoricalDisasterPage />} />
    <Route path="monitoring" element={<LiveMonitoringPage />} />
    <Route path="alerts" element={<AlertCenterPage />} />
    <Route path="alerts/history" element={<AlertHistoryPage />} />
    <Route path="sms" element={<SmsAssistantPage />} />
    <Route path="evacuation" element={<EvacuationCenterPage />} />
    <Route path="shelters" element={<ShelterSuitabilityPage />} />
    <Route path="directions" element={<EvacuationDirectionsPage />} />
    <Route path="sos" element={<EmergencySosPage />} />
    <Route path="safety" element={<SafetyMonitoringPage />} />
    <Route path="settings" element={<HouseholdSettingsPage />} />
  </Route>
);
