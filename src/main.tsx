import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@/index.css';
import Scene from '@/components/Scene';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Scene />
  </StrictMode>,
);
