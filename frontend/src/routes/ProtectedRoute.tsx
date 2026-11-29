import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { UserRole } from '../types';
import { LoadingState } from '../components/LoadingState';

export const ProtectedRoute: React.FC<{ role: UserRole; children: React.ReactNode }> = ({ role, children }) => {
  const { user, loading } = useAuth();
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#040914] p-6">
        <div className="max-w-xl w-full">
          <LoadingState message="Verifying Session..." subtext="Authenticating your OCTUS workspace" />
        </div>
      </div>
    );
  }
  if (!user) return <Navigate to="/login" replace />;
  if (user.role !== role) {
    return <Navigate to={user.role === 'authority' ? '/authority' : '/household'} replace />;
  }
  return <>{children}</>;
};
