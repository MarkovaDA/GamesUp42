import { StrictMode, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { Cover, Scene, SpaceMusic } from '@/components/Scene';
import '@/index.css';

function App() {
  const [flightStarted, setFlightStarted] = useState(false);

  return (
    <>
      <Cover onFinished={() => setFlightStarted(true)} />
      <SpaceMusic playing={flightStarted} />
      <Scene />
    </>
  );
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
