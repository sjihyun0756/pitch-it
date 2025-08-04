// src\pages\login\AuthCallback.tsx

import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import apiController from '../../api/apiController';

const AuthCallback = () => {
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const handleAuthCallback = async () => {
      setLoading(true);
      setError(null);

      try {
        // URL에서 인증 코드 추출
        const urlParams = new URLSearchParams(window.location.search);
        const code = urlParams.get('code');

        console.log('인증 코드:', code);

        if (!code) {
          console.error('인증 코드가 없습니다.');
          navigate('/login');
          return;
        }

        // 서버에 코드 전송
        const response = await apiController({
          method: 'GET' as const,
          url: '/auth/google/callback',
          params: { code },
        });

        const result = response.data;

        // 로그인 성공
        if (result.isSuccess) {
          navigate('/');
          return;
        }

        // 로그인 실패
        setError(result.message || '로그인에 실패했습니다.');
        navigate('/login');
      } catch (e: any) {
        // 회원가입이 필요한 경우
        if (e.status === 400 && e.data) {
          const errorData = e.data;
          console.log('400:', errorData);

          // 회원가입이 필요한 경우 (400이지만 정상적인 응답)
          if (errorData.code === 'MEMBER4002') {
            navigate('/signup', {
              state: {
                email: errorData.result?.email || errorData.result?.email,
              },
            });
            return;
          }
        }

        console.error('인증 콜백 처리 중 오류 발생:', e);
        setError('인증 처리 실패: ' + (e as Error).message);
        navigate('/login');
      }
    };

    handleAuthCallback();
  }, [navigate]); // 사실 한 번만 실행되긴 함

  if (loading) {
    return <div>loading...</div>;
  }

  // 에러 상태일 때
  if (error) {
    return <div>error...</div>;
  }

  return null;
};

export default AuthCallback;
