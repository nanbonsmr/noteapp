import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import { registerSW } from 'virtual:pwa-register';
import { toast } from 'sonner';

// Register service worker for PWA
registerSW({ 
  immediate: true,
  onOfflineReady() {
    toast.success('App ready to work offline');
  },
  onNeedRefresh() {
    toast.info('New content available, click to refresh', {
      action: {
        label: 'Refresh',
        onClick: () => window.location.reload()
      }
    });
  }
});

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
