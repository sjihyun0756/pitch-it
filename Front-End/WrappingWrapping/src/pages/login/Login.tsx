// pages/login/Login.tsx (간단해진 버전)
import GoogleLoginButton from './GoogleLoginButton';
import { useNavigate } from 'react-router-dom';

const Login = () => {
  const navigate = useNavigate();

  return (
    <div className={`flex items-center justify-center h-full`}>
      <div
        className={`flex flex-col gap-12 items-center justify-center bg-black/20 w-full p-28`}
      >
        <div
          className="flex flex-col items-center gap-4 hover:cursor-pointer"
          onClick={() => navigate('/')}
        >
          <img
            src="/src/assets/images/logo_peach.png"
            alt="Pitch:It Logo"
            className="w-[120px]"
          />
          <img
            src="/src/assets/images/logo_text.png"
            alt="Pitch:It Logo Text"
            className="w-[150px]"
          />
        </div>

        <GoogleLoginButton />
      </div>
    </div>
  );
};

export default Login;
