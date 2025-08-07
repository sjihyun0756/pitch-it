import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import DatePicker from '../../components/common/DatePicker';
import FilledButton from '../../components/common/FilledButton';
import LinedButton from '../../components/common/LinedButton';
import SelectTime from '../../components/common/SelectTime';
import Header from '../../components/layout/header/Header';
import { useNicknameStore } from '../../stores/useNicknameStore';
import { theme } from '../../styles/theme';

const jobs = [
  '경영·사무',
  '마케팅·광고·홍보',
  '무역·유통',
  'IT·인터넷',
  '생산·제조',
  '연구개발·설계',
  '건설',
  '영업·고객상담',
  '금융',
  '미디어',
  '디자인',
  '전문·특수직',
];

const participantOptions = [1, 2, 3, 4, 5];

const RoomReservation: React.FC = () => {
  const [selectedTime, setSelectedTime] = useState('00:00');
  const navigate = useNavigate();
  const { nickname } = useNicknameStore();

  const handleCreate = () => {
    console.log('회의 만들기', { selectedTime });
    navigate('/mypage');
  };

  const handleCancel = () => {
    console.log('취소');
    navigate('/');
  };

  return (
    <div className={`min-h-screen bg-${theme.myBlack} text-${theme.myWhite}`}>
      <Header nickname={nickname} />

      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 sm:py-10">
        <h1 className="text-2xl sm:text-3xl font-bold mb-6">회의 생성하기</h1>

        <div className="relative">
          <input
            type="text"
            placeholder="제목을 입력하세요."
            className={`pl-5 w-full p-3 rounded-3xl border border-${theme.primary} bg-${theme.myBlack} text-${theme.myWhite}
                       focus:outline-none focus:ring-2 focus:ring-${theme.primary} text-base sm:text-lg`}
          />
        </div>

        <div className="mt-10 grid grid-cols-1 md:grid-cols-2 gap-y-8 gap-x-12 justify-between items-start">
          {/* 왼쪽: 달력 */}
          <div className="flex justify-center">
            <div className="w-[400px]">
              <DatePicker />
            </div>
          </div>

          {/* 오른쪽: 시간/드롭다운/버튼 */}
          <div className="w-[400px] h-[390px] flex flex-col items-center justify-between mx-auto">
            {/* 시간 선택 */}
            <SelectTime initialTime={selectedTime} onSelect={setSelectedTime} />

            {/* 직무 선택 */}
            <div className="relative w-[400px]">
              <select
                className={`pl-5 pr-10 w-full py-3 rounded-3xl border border-${theme.primary} bg-${theme.myBlack} text-${theme.myWhite}
                            focus:outline-none focus:ring-2 focus:ring-${theme.primary} text-base appearance-none`}
              >
                <option>직무 선택</option>
                {jobs.map((job) => (
                  <option key={job} value={job}>
                    {job}
                  </option>
                ))}
              </select>
              <span
                className={`absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-${theme.primary}`}
              >
                ▼
              </span>
            </div>

            {/* 최대 참여 인원 선택 */}
            <div className="relative w-[400px]">
              <select
                className={`pl-5 pr-10 w-full py-3 rounded-3xl border border-${theme.primary} bg-${theme.myBlack} text-${theme.myWhite}
                            focus:outline-none focus:ring-2 focus:ring-${theme.primary} text-base appearance-none`}
              >
                <option>최대 참여 인원</option>
                {participantOptions.map((num) => (
                  <option key={num} value={num}>
                    {num}
                  </option>
                ))}
              </select>
              <span
                className={`absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-${theme.primary}`}
              >
                ▼
              </span>
            </div>

            {/* 버튼 영역 */}
            <div className="w-[400px] flex flex-row sm:flex-row justify-between gap-3">
              <LinedButton
                label="취소"
                onClick={handleCancel}
                size="w-[190px] pl-12 pr-12 pt-2 pb-2"
              />
              <FilledButton
                label="만들기"
                onClick={handleCreate}
                size="w-[190px] pl-12 pr-12 pt-2 pb-2"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RoomReservation;
