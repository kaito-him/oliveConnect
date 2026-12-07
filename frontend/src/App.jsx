import React from 'react';
import { ToastProvider } from './views/components/ui/Toast.jsx';
import { AuthProvider } from './controllers/AuthController.jsx';
import AppRoutes from './routes/AppRoutes.jsx';

export default function App() {
  return (
    <ToastProvider>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </ToastProvider>
  );
}
