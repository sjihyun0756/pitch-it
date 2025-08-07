// MyPage.tsx
import { useState } from 'react';
import Header from '../../components/layout/header/Header';
import NicknameBox from './NickNameBox';
import ReservationList from './ReservationList';
import ReportList from './ReportList';
import WithdrawModal from '../../components/common/WithdrawModal';
import { AuthUtils } from '../../utils/authUtils';

export default function MyPage() {
  const user = AuthUtils.getUserData();
  const [nickname, setNickname] = useState(user?.nickname || 'jindoll2');
  const [isWithdrawModalOpen, setIsWithdrawModalOpen] = useState(false);
  const email = user?.email || 'jindoll2@gmail.com';

  const handleSetNickname = (newNickname: string) => {
    setNickname(newNickname);
    // localStorage 업데이트 로직이 필요하다면 여기에 추가
  };

  const handleWithdraw = () => {
    setIsWithdrawModalOpen(true);
  };

  const handleConfirmWithdraw = () => {
    // 사용자 탈퇴 처리
    AuthUtils.clearAuth(); // 인증 정보 삭제
    // 로그인 페이지로 리다이렉트
    window.location.href = '/login';
  };

  const handleCloseWithdrawModal = () => {
    setIsWithdrawModalOpen(false);
  };

  return (
    <>
      <Header nickname={nickname} />
      <div className="bg-my-black min-h-screen p-8 text-my-white">
        <div className="max-w-6xl mx-auto">
          <NicknameBox
            nickname={nickname}
            setNickname={handleSetNickname}
            email={email}
            onWithdraw={handleWithdraw}
          />
          <div className="flex flex-col md:flex-row gap-8 w-full h-full">
            <div className="w-full md:max-w-[300px] flex flex-col h-full">
              <ReservationList />
            </div>
            <div className="flex-1 flex flex-col h-full">
              <ReportList nickname={nickname} />
            </div>
          </div>
        </div>
      </div>

      <WithdrawModal
        isOpen={isWithdrawModalOpen}
        onClose={handleCloseWithdrawModal}
        onConfirm={handleConfirmWithdraw}
        title="탈퇴하시겠습니까?"
        message="이 작업은 되돌릴 수 없습니다."
        confirmText="예"
        cancelText="아니오"
      />
    </>
  );
}
