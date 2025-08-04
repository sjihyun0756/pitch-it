// src/pages/login/SignUp.tsx

import React from 'react';
import Input from '../../components/common/Input';
import FilledButton from '../../components/common/FilledButton';
import { useNavigate, useLocation } from 'react-router-dom';

interface LocationState {
  email: string;
}

const SignUp = () => {
  const navigate = useNavigate();
  const location = useLocation();

  // navigate를 통해 전달된 이메일 가져오기
  const email = (location.state as LocationState)?.email || '';

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    // 폼 데이터 가져오기
    const formData = new FormData(e.currentTarget);
    const data = {
      name: formData.get('name') as string,
      nickname: formData.get('nickname') as string,
      email: formData.get('email') as string,
    };

    console.log('Sign up data:', data);

    // TODO: API

    alert('회원가입이 완료되었습니다!');
  };

  return (
    <div className={`flex items-center justify-center h-full`}>
      <div className={`flex bg-black/20 w-full py-24 px-16 justify-center`}>
        <div className="flex flex-col gap-4 items-center justify-center w-[300px]">
          {/* Logo */}
          <img
            src="/src/assets/images/logo_text.png"
            alt="Logo"
            className="w-[180px] mb-8 hover:cursor-pointer"
            onClick={() => navigate('/')}
          />

          {/* Sign Up Form */}
          <form onSubmit={handleSubmit} className="w-full flex flex-col gap-4">
            {/* 이름 */}
            <Input
              icon={
                <img
                  src="/src/assets/icons/profile.svg"
                  alt="Profile Icon"
                  className="w-[24px]"
                />
              }
              placeholder="이름"
              className="w-full"
              name="name"
              id="name"
              required
            />

            {/* 닉네임 */}
            <Input
              icon={
                <img
                  src="/src/assets/icons/profile.svg"
                  alt="Nickname Icon"
                  className="w-[24px]"
                />
              }
              placeholder="닉네임"
              className="w-full"
              name="nickname"
              id="nickname"
              required
            />

            {/* 이메일 */}
            <Input
              icon={
                <img
                  src="/src/assets/icons/email.svg"
                  alt="Email Icon"
                  className="w-[24px]"
                />
              }
              placeholder="이메일"
              className="w-full"
              name="email"
              id="email"
              type="email"
              value={email}
              disabled
            />

            {/* Submit Button */}
            <FilledButton
              label="회원가입"
              type="submit"
              size="w-full h-12 px-4 mt-4"
            />
          </form>
        </div>
      </div>
    </div>
  );
};

export default SignUp;
