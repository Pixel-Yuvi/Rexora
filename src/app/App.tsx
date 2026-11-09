import React from 'react';
import { RouterProvider } from 'react-router-dom';
import { router } from './routes';
import { AppProviders } from './providers';
import { ToastProvider } from '@/components/ui/toast';
import { TooltipProvider } from '@/components/ui/tooltip';

export const App: React.FC = () => {
  return (
    <TooltipProvider delayDuration={150}>
      <AppProviders>
        <ToastProvider>
          <RouterProvider router={router} />
        </ToastProvider>
      </AppProviders>
    </TooltipProvider>
  );
};

export default App;
