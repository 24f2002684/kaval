import React from 'react';
import { BrowserRouter } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { IntroSplash } from './components/IntroSplash';
import { AppRoutes } from './routes';

export const App: React.FC = () => {
  return (
    <AuthProvider>
      <IntroSplash />
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </AuthProvider>
  );
};

export default App;
