import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
// import './index.css';
import './styles/global.css';
import MainPage from './pages/main/MainPage';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <MainPage />
  </StrictMode>,
);
