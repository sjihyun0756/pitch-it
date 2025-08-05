// NicknameBox.tsx
import { useState, useEffect, useRef } from 'react';
import { PencilSquareIcon, CheckCircleIcon } from '@heroicons/react/24/outline';

interface NicknameBoxProps {
  nickname: string;
  setNickname: (nickname: string) => void;
  email: string;
}

export default function NicknameBox({
  nickname,
  setNickname,
  email,
}: NicknameBoxProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [newNickname, setNewNickname] = useState(nickname);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setNewNickname(nickname);
  }, [nickname]);

  const handleSave = () => {
    setNickname(newNickname.trim() || nickname); // 빈 문자열 방지
    setIsEditing(false);
  };

  const handleEdit = () => {
    setIsEditing(true);
    // 다음 렌더링 후에 포커스
    setTimeout(() => {
      inputRef.current?.focus();
    }, 0);
  };

  return (
    <div className="bg-black bg-opacity-15 rounded-xl p-6 flex justify-between items-center mb-10 min-h-[100px]">
      <div className="flex flex-col gap-1 justify-center">
        {isEditing ? (
          <div className="flex items-center gap-4">
            <label className="text-watermelon font-semibold">닉네임</label>
            <input
              ref={inputRef}
              type="text"
              value={newNickname}
              onChange={(e) => setNewNickname(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  handleSave();
                }
              }}
              className="border border-my-white rounded-full px-4 py-1 text-center text-my-white bg-transparent"
            />
          </div>
        ) : (
          <>
            <h1 className="text-xl font-bold">
              <span className="text-watermelon">{nickname}</span>
              <span className="text-my-white">님 환영합니다!</span>
            </h1>
            <p className="text-my-white text-sm">{email}</p>
          </>
        )}
      </div>

      <button
        onClick={isEditing ? handleSave : handleEdit}
        className="text-my-white"
      >
        {isEditing ? (
          <CheckCircleIcon className="w-6 h-6 text-white" />
        ) : (
          <PencilSquareIcon className="w-6 h-6 text-white" />
        )}
      </button>
    </div>
  );
}
