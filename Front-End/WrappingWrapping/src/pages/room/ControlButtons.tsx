// src/pages/room/ControlButtons.tsx

import FilledButton from '../../components/common/FilledButton';
import LinedButton from '../../components/common/LinedButton';

interface ControlButtonsProps {
  camLabel: string;
  micLabel: string;
  isCameraOn: boolean;
  isMicOn: boolean;
  toggleCamera: () => void;
  toggleMic: () => void;
}

const ControlButtons = ({
  camLabel,
  micLabel,
  isCameraOn,
  isMicOn,
  toggleCamera,
  toggleMic,
}: ControlButtonsProps) => {
  return (
    <div className="flex w-full justify-between items-center gap-4">
      {isCameraOn ? (
        <FilledButton
          label={camLabel}
          onClick={() => {
            toggleCamera();
          }}
          size="w-full h-8"
        />
      ) : (
        <LinedButton
          label={camLabel}
          onClick={() => {
            toggleCamera();
          }}
          size="w-full h-8"
        />
      )}

      {isMicOn ? (
        <FilledButton
          label={micLabel}
          onClick={() => {
            toggleMic();
          }}
          size="w-full h-8"
        />
      ) : (
        <LinedButton
          label={micLabel}
          onClick={() => {
            toggleMic();
          }}
          size="w-full h-8"
        />
      )}
    </div>
  );
};

export default ControlButtons;
