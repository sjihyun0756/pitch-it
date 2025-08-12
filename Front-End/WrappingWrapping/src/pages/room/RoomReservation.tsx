import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import DatePicker from '../../components/common/DatePicker';
import FilledButton from '../../components/common/FilledButton';
import LinedButton from '../../components/common/LinedButton';
import SelectTime from '../../components/common/SelectTime';
import Header from '../../components/layout/header/Header';
import { useNicknameStore } from '../../stores/useNicknameStore';
import { theme } from '../../styles/theme';
import apiController from '../../api/apiController';

const jobs = [
  { label: '경영·사무', value: 'MANAGEMENT' },
  { label: '마케팅·광고·홍보', value: 'MARKETING' },
  { label: '무역·유통', value: 'TRADE' },
  { label: 'IT·인터넷', value: 'DEVELOPER' },
  { label: '생산·제조', value: 'MANUFACTURING' },
  { label: '건설', value: 'CONSTRUCTION' },
  { label: '영업·고객상담', value: 'SALES' },
  { label: '금융', value: 'FINANCE' },
  { label: '미디어', value: 'MEDIA' },
  { label: '디자인', value: 'DESIGN' },
];

const participantOptions = [1, 2, 3, 4, 5];

const RoomReservation: React.FC = () => {
  const [title, setTitle] = useState('');
  const [titleLength, setTitleLength] = useState(0);
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [selectedTime, setSelectedTime] = useState('00:00');
  const [selectedJob, setSelectedJob] = useState('');
  const [maxParticipant, setMaxParticipant] = useState<number | null>(null);

  const navigate = useNavigate();
  const { nickname } = useNicknameStore();

  const pad = (n: number) => String(n).padStart(2, '0');

  const handleCreate = async () => {
    if (title.length > 50) {
      alert(`제목은 50자 이내로 입력해 주세요.`);
      return;
    }

    if (!title) {
      alert('제목을 입력해 주세요.');
      return;
    }

    if (!selectedDate) {
      alert('날짜를 선택해 주세요.');
      return;
    }

    if (!selectedTime) {
      alert('시간을 선택해 주세요.');
      return;
    }

    if (!selectedJob) {
      alert('직무를 선택해 주세요.');
      return;
    }

    if (maxParticipant === null) {
      alert('최대 참여 인원을 선택해 주세요.');
      return;
    }

    const selectedJobLabel =
      jobs.find((job) => job.value === selectedJob)?.label || selectedJob;
      
    const res = confirm(
      `제목: ${title}\n날짜: ${selectedDate.toLocaleDateString()}\n시간: ${selectedTime}\n직무: ${selectedJobLabel}\n최대 참여 인원: ${maxParticipant}명\n\n이대로 예약하시겠습니까?`,
    );

    if (!res) return;

    const [hours, minutes] = selectedTime.split(':').map(Number);
    const combinedDate = new Date(selectedDate);

    combinedDate.setHours(hours);
    combinedDate.setMinutes(minutes);
    combinedDate.setSeconds(0);
    combinedDate.setMilliseconds(0);

    // 지금 시점에서 한시간 이후 예약만 가능
    // 날짜는 캘린더에서 선택 불가능하게 만들어서 시간만 비교하면 됨
    const oneHourLater = new Date(Date.now() + 60 * 60 * 1000);
    if (combinedDate < oneHourLater) {
      alert('예약은 현재 시각으로부터 한 시간 이후부터 가능합니다.');
      return;
    }

    const year = combinedDate.getFullYear();
    const month = pad(combinedDate.getMonth() + 1);
    const day = pad(combinedDate.getDate());
    const hour = pad(combinedDate.getHours());
    const minute = pad(combinedDate.getMinutes());

    const formattedKST = `${year}-${month}-${day}T${hour}:${minute}:00`;

    const requestData = {
      title,
      scheduledTime: formattedKST,
      job: selectedJob,
      mode: 'PT',
      maxParticipant,
    };

    try {
      const res = await apiController.post('/reservations', requestData);

      if (res.data.isSuccess) {
        navigate('/mypage');
      } else {
        // console.error('회의 생성 실패:', res.data.message);
      }
    } catch (err) {
      // console.error('API 오류:', err);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setTitle(e.target.value);
    setTitleLength(e.target.value.length);
  };

  const handleCancel = () => {
    navigate('/main');
  };

  return (
    <div className={`min-h-screen bg-${theme.myBlack} text-${theme.myWhite}`}>
      <Header nickname={nickname} />
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 sm:py-10">
        <h1 className="text-2xl sm:text-3xl font-bold mb-6">회의 생성하기</h1>

        <div className="relative">
          <div
            className={`flex items-center px-5 w-full p-3 rounded-3xl border border-${theme.primary} bg-${theme.myBlack} text-${theme.myWhite}
                      focus:outline-none focus:ring-2 focus:ring-${theme.primary} text-base sm:text-lg
                      ${titleLength > 50 ? 'bg-watermelon bg-opacity-20' : ''}`}
          >
            <input
              type="text"
              placeholder="제목을 입력하세요."
              value={title}
              onChange={handleChange}
              className={`w-full bg-transparent focus:outline-none`}
            />
            <div
              className={`text-sm text-gray-500 ${titleLength > 50 ? 'text-watermelon' : ''}`}
            >
              {titleLength}/50
            </div>
          </div>
        </div>

        <div className="mt-10 grid grid-cols-1 md:grid-cols-2 gap-y-8 gap-x-12 justify-between items-start">
          {/* 왼쪽: 달력 */}
          <div className="flex justify-center">
            <div className="w-[400px]">
              <DatePicker onSelect={setSelectedDate} />
            </div>
          </div>

          {/* 오른쪽 */}
          <div className="w-[400px] h-[390px] flex flex-col items-center justify-between mx-auto">
            <SelectTime initialTime={selectedTime} onSelect={setSelectedTime} />

            {/* 직무 */}
            <div className="relative w-[400px]">
              <select
                value={selectedJob}
                onChange={(e) => setSelectedJob(e.target.value)}
                className={`pl-5 pr-10 w-full py-3 rounded-3xl border border-${theme.primary} bg-${theme.myBlack} text-${theme.myWhite}
                            focus:outline-none focus:ring-2 focus:ring-${theme.primary} text-base appearance-none`}
              >
                <option value="">직무 선택</option>
                {jobs.map((job) => (
                  <option key={job.value} value={job.value}>
                    {job.label}
                  </option>
                ))}
              </select>
              <span
                className={`absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-${theme.primary}`}
              >
                ▼
              </span>
            </div>

            {/* 인원 */}
            <div className="relative w-[400px]">
              <select
                value={maxParticipant ?? ''}
                onChange={(e) => setMaxParticipant(Number(e.target.value))}
                className={`pl-5 pr-10 w-full py-3 rounded-3xl border border-${theme.primary} bg-${theme.myBlack} text-${theme.myWhite}
                            focus:outline-none focus:ring-2 focus:ring-${theme.primary} text-base appearance-none`}
              >
                <option value="">최대 참여 인원</option>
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

            {/* 버튼 */}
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
