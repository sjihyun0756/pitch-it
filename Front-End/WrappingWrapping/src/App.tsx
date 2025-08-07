// App.tsx
import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { OverlayScrollbarsComponent } from 'overlayscrollbars-react';
import 'overlayscrollbars/overlayscrollbars.css';

import LandingPage from './pages/landing/LandingPage';
import MainPage from './pages/main/MainPage';
import RoomReservation from './pages/room/RoomReservation';
import RoomWaiting2 from './pages/room/RoomWaiting2';
import RoomPresentation from './pages/room/RoomPresentation';
import MyPage from './pages/mypage/MyPage';
import Login from './pages/login/Login';
import SignUp from './pages/login/SignUp';
import NotFound from './pages/NotFound';
import NavigationProvider from './components/layout/NavigationProvider';
import AuthCallback from './pages/login/AuthCallback';
import PrivateRoute from './components/layout/PrivateRoute';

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
            {/* 공개 페이지 (로그인 불필요) */}
            <Route path="/" element={<LandingPage />} />
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<SignUp />} />
            <Route path="/auth/callback" element={<AuthCallback />} />

            {/* 보호된 페이지 (로그인 필요) */}
            <Route
              path="/main"
              element={
                <PrivateRoute>
                  <MainPage />
                </PrivateRoute>
              }
            />
            <Route
              path="/room/reservation"
              element={
                <PrivateRoute>
                  <RoomReservation />
                </PrivateRoute>
              }
            />
            <Route
              path="/room/waiting/:roomId"
              element={
                <PrivateRoute>
                  <RoomWaiting2 />
                </PrivateRoute>
              }
            />
            <Route
              path="/room/presentation"
              element={
                <PrivateRoute>
                  <RoomPresentation />
                </PrivateRoute>
              }
            />
            <Route
              path="/mypage"
              element={
                <PrivateRoute>
                  <MyPage />
                </PrivateRoute>
              }
            />

            {/* 404 Not Found */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </NavigationProvider>
      </BrowserRouter>
    </OverlayScrollbarsComponent>
  );
};

export default App;
