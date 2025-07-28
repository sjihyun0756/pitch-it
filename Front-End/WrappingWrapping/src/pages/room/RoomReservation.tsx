// src/pages/room/RoomReservation.tsx
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom'; 
import DatePicker from '../../components/common/DatePicker';
import FilledButton from '../../components/common/FilledButton';
import LinedButton from '../../components/common/LinedButton';
import SelectTime from '../../components/common/SelectTime';
import Header from '../../components/layout/header/Header';

interface Props {
  name: string;
}

const RoomReservation: React.FC<Props> = ({ name }) => {
  const [selectedTime, setSelectedTime] = useState<string>('00:00');
  const navigate = useNavigate();  // 네비게이션 훅

  const handleCreate = () => {
    console.log('회의 만들기', { selectedTime });
    navigate('/mypage/');  // 마이 페이지로 이동
  };

  const handleCancel = () => {
    console.log('취소');
    navigate('/');  // 메인 페이지로 이동
  };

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

  return (
    <div className="min-h-screen bg-my-black text-my-white">
      <Header nickname="jindoll2" />
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 sm:py-10">
        {/* 타이틀 */}
        <h1 className="text-2xl sm:text-3xl font-bold mb-6 text-watermelon">
          {name} 회의 생성하기
        </h1>

        {/* 제목 입력 */}
        <input
          type="text"
          placeholder="제목을 입력하세요."
          className="pl-5 w-full p-3 rounded-3xl border border-watermelon bg-my-black text-my-white mb-6 
                     focus:outline-none focus:ring-2 focus:ring-watermelon text-base sm:text-lg"
        />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* 왼쪽: 캘린더 */}
          <div className="flex justify-center md:justify-start">
            <DatePicker />
          </div>

          {/* 오른쪽: 시간/직무/인원 */}
          <div className="space-y-4">
            {/* 시간 선택 */}
            <div>
              <SelectTime
                initialTime={selectedTime || '07:00 PM'}
                onSelect={(time) => setSelectedTime(time)}
              />
            </div>

            {/* 직무 선택 */}
              <div className="relative">
                <select
                  className="pl-5 w-full p-2 rounded-3xl border border-watermelon bg-my-black text-my-white 
                            focus:outline-none text-sm sm:text-base appearance-none"
                >
                  <option>직무 선택</option>
                  {jobs.map((job) => (
                    <option key={job} value={job}>
                      {job}
                    </option>
                  ))}
                </select>
                <span className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-gray-400">
                  ▼
                </span>
              </div>

              {/* 인원 선택 */}
              <div className="relative">
                <select
                  className="pl-5 w-full p-2 rounded-3xl border border-watermelon bg-my-black text-my-white 
                            focus:outline-none text-sm sm:text-base appearance-none"
                >
                  <option>최대 참여 인원</option>
                  {participantOptions.map((num) => (
                    <option key={num} value={num}>
                      {num}
                    </option>
                  ))}
                </select>
                <span className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-gray-400">
                  ▼
                </span>
              </div>


            {/* 버튼 영역 */}
            <div className="mx-10 flex flex-col sm:flex-row justify-between gap-3 sm:gap-5">
              <LinedButton label="취소" onClick={handleCancel} size='pl-12 pr-12 pt-1 pb-1' />
              <FilledButton label="만들기" onClick={handleCreate} size='pl-12 pr-12 pt-1 pb-1' />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RoomReservation;
