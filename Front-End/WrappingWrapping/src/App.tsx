import { BrowserRouter, Routes, Route } from 'react-router-dom';
import MyPage from './pages/mypage/MyPage';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="/mypage"
          element={<MyPage nickname="진돌2" email="jindoll2@gmail.com" />}
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
