import React from 'react';

interface WithdrawModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title?: string;
  message?: string;
  confirmText?: string;
  cancelText?: string;
}

export default function WithdrawModal({
  isOpen,
  onClose,
  onConfirm,
  title = '확인',
  message = '이 작업을 진행하시겠습니까?',
  confirmText = '예',
  cancelText = '아니오',
}: WithdrawModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-my-black rounded-xl p-6 max-w-sm w-full mx-4">
        <div className="text-center">
          <h3 className="text-my-white text-lg font-semibold mb-4">{title}</h3>
          <p className="text-my-white text-sm mb-6">{message}</p>

          <div className="flex gap-3">
            <button
              onClick={onConfirm}
              className="flex-1 py-2 px-4 bg-watermelon text-my-white rounded-lg hover:bg-watermelon-light transition-colors"
            >
              {confirmText}
            </button>
            <button
              onClick={onClose}
              className="flex-1 py-2 px-4 border border-my-white text-my-white rounded-lg hover:bg-my-white hover:text-my-black transition-colors"
            >
              {cancelText}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
