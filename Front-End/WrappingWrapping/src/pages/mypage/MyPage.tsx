import Header from '../../components/layout/header/Header';
import NicknameBox from './NickNameBox';
import ReservationList from './ReservationList';
import ReportList from './ReportList';
import { AuthUtils } from '../../utils/authUtils';

export default function MyPage() {
  const user = AuthUtils.getUser();
  const nickname = user?.nickname || '사용자';
  const email = user?.email || '';

  return (
    <>
      <Header nickname="jindoll2" />
      <div className="bg-my-black min-h-screen p-8 text-my-white">
        <div className="max-w-6xl mx-auto">
          <NicknameBox nickname={nickname} email={email} />

          <div className="flex flex-col md:flex-row gap-8 w-full h-full">
            {/* 내 예약 */}
            <div className="w-full md:max-w-[300px] flex flex-col h-full">
              <ReservationList />
            </div>

            {/* 내 리포트 */}
            <div className="flex-1 flex flex-col h-full">
              <ReportList />
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
