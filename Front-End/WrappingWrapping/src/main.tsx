import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
// import './index.css';
import './styles/global.css';
import MainPage from './pages/main/MainPage';
import { OverlayScrollbarsComponent } from 'overlayscrollbars-react';
import 'overlayscrollbars/overlayscrollbars.css';

import { BrowserRouter, Routes, Route } from 'react-router-dom';
import RoomReservation from './pages/room/RoomReservation';
import RoomWaiting from './pages/room/RoomWaiting';
import RoomPresentation from './pages/room/RoomPresentation';
import MyPage from './pages/mypage/MyPage';
import Login from './pages/login/Login';
import SignUp from './pages/login/SignUp';
import NotFound from './pages/NotFound';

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
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<MainPage />} />
          <Route path="/room/reservation" element={<RoomReservation />} />
          <Route path="/room/waiting" element={<RoomWaiting />} />
          <Route path="/room/presentation" element={<RoomPresentation />} />
          <Route path="/mypage" element={<MyPage />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<SignUp />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </OverlayScrollbarsComponent>
  </StrictMode>,
);
