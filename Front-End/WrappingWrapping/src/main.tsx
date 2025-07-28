import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
// import './index.css';
import './styles/global.css';
import MainPage from './pages/main/MainPage';
import { OverlayScrollbarsComponent } from 'overlayscrollbars-react';
import 'overlayscrollbars/overlayscrollbars.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <OverlayScrollbarsComponent
      element="div"
      options={{
        scrollbars: {
          theme: 'os-theme-dark',
          autoHide: 'scroll',
        },
      }}
      defer
      style={{ height: '100vh', width: '100vw', overflow: 'hidden' }}
    >
      <MainPage />
    </OverlayScrollbarsComponent>
  </StrictMode>,
);
