// App.tsx
import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { OverlayScrollbarsComponent } from 'overlayscrollbars-react';
import 'overlayscrollbars/overlayscrollbars.css';

import LandingPage from './pages/landing/LandingPage';
import MainPage from './pages/main/MainPage';
import RoomReservation from './pages/room/RoomReservation';
import RoomWaiting from './pages/room/RoomWaiting';
import RoomPresentation from './pages/room/RoomPresentation';
import MyPage from './pages/mypage/MyPage';
import Login from './pages/login/Login';
import SignUp from './pages/login/SignUp';
import NotFound from './pages/NotFound';
import NavigationProvider from './components/layout/NavigationProvider';
import AuthCallback from './pages/login/AuthCallback';

const App: React.FC = () => {
  return (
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
        <NavigationProvider>
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/main" element={<MainPage />} />
            <Route path="/room/reservation" element={<RoomReservation />} />
            <Route path="/room/waiting" element={<RoomWaiting />} />
            <Route path="/room/presentation" element={<RoomPresentation />} />
            <Route path="/mypage" element={<MyPage />} />
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<SignUp />} />
            <Route path="/auth/callback" element={<AuthCallback />} />
            {/* 404 Not Found */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </NavigationProvider>
      </BrowserRouter>
    </OverlayScrollbarsComponent>
  );
};

export default App;
