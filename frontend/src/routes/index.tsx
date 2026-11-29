import React from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { publicRoutes } from './PublicRoutes';
import { householdRoutes } from './HouseholdRoutes';
import { authorityRoutes } from './AuthorityRoutes';

export { ProtectedRoute } from './ProtectedRoute';

export const AppRoutes: React.FC = () => (
  <Routes>
    {publicRoutes}
    {householdRoutes}
    {authorityRoutes}
    <Route path="*" element={<Navigate to="/" replace />} />
  </Routes>
);
