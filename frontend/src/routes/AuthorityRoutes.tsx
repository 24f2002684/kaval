import { Outlet, Route } from 'react-router-dom';
import { ProtectedRoute } from './ProtectedRoute';
import { AuthorityLayout } from '../layouts/AuthorityLayout';

import { AuthorityOverviewPage } from '../pages/authority/AuthorityOverviewPage';
import { RegionalMonitoringPage } from '../pages/authority/RegionalMonitoringPage';
import { RegisteredHouseholdsPage } from '../pages/authority/RegisteredHouseholdsPage';
import { AffectedHouseholdsPage } from '../pages/authority/AffectedHouseholdsPage';
import { SosManagementPage } from '../pages/authority/SosManagementPage';
import { SosDetailPage } from '../pages/authority/SosDetailPage';
import { ShelterMonitoringPage } from '../pages/authority/ShelterMonitoringPage';
import { EvacuationMonitoringPage } from '../pages/authority/EvacuationMonitoringPage';

// Authority application routes (8) — guarded by role and wrapped in AuthorityLayout
export const authorityRoutes = (
  <Route
    path="/authority"
    element={
      <ProtectedRoute role="authority">
        <AuthorityLayout>
          <Outlet />
        </AuthorityLayout>
      </ProtectedRoute>
    }
  >
    <Route index element={<AuthorityOverviewPage />} />
    <Route path="monitoring" element={<RegionalMonitoringPage />} />
    <Route path="households" element={<RegisteredHouseholdsPage />} />
    <Route path="affected" element={<AffectedHouseholdsPage />} />
    <Route path="sos" element={<SosManagementPage />} />
    <Route path="sos/:id" element={<SosDetailPage />} />
    <Route path="shelters" element={<ShelterMonitoringPage />} />
    <Route path="evacuations" element={<EvacuationMonitoringPage />} />
  </Route>
);
