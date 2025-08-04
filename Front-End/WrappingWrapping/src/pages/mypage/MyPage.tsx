// MyPage.tsx
import { useState } from 'react';
import Header from '../../components/layout/header/Header';
import NicknameBox from './NickNameBox';
import ReservationList from './ReservationList';
import ReportList from './ReportList';
import { AuthUtils } from '../../utils/authUtils';

export default function MyPage() {
  const user = AuthUtils.getUserData();
  const [nickname, setNickname] = useState(user?.nickname || 'jindoll2');
  const email = user?.email || 'jindoll2@gmail.com';

  const handleSetNickname = (newNickname: string) => {
    setNickname(newNickname);
    // localStorage 업데이트 로직이 필요하다면 여기에 추가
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
    </>
  );
}
