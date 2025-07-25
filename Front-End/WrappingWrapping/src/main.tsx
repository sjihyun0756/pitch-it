import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
// import './index.css';
import './styles/global.css';
import App from './App.tsx';
import Header from './components/layout/Header.tsx';

const nickname = 'ㅇㅇㅇㅇddddddddddddddㅇㅇㅇㅇㅇㅇㅇㅇㅇㅇㅇㅇㅇㅇㅇㅇㅇ';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Header nickname={nickname} />
    <App />
  </StrictMode>,
);
