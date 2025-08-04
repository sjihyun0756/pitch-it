import { FC } from 'react';

interface UserStoryCardProps {
  message: string;
  position: string;
  imageUrl: string;
  direction: 'left' | 'right';
}

const ProfileImage: FC<{ imageUrl: string}> = ({ imageUrl}) => (
  <div className="flex-shrink-0">
    <div className="w-32 h-32 bg-watermelon bg-opacity-50 rounded-full flex items-center justify-center">
      <img
        src={imageUrl}
        alt={`사용자`}
        className="w-48 h-48 rounded-full object-cover"
      />
    </div>
  </div>
);

const SpeechBubble: FC<{ 
  message: string; 
  position: string; 
  direction: 'left' | 'right' 
}> = ({ message,position, direction }) => {
  return (
    <div className="relative max-w-3xl">
      <div className={`
        relative bg-my-white text-my-black p-8 rounded-3xl
        ${direction === 'left' 
          ? 'before:absolute before:left-0 before:top-1/2 before:w-0 before:h-0 before:border-t-[20px] before:border-b-[20px] before:border-r-[30px] before:border-t-transparent before:border-b-transparent before:border-r-my-white before:-translate-x-full before:-translate-y-1/2'
          : 'before:absolute before:right-0 before:top-1/2 before:w-0 before:h-0 before:border-t-[20px] before:border-b-[20px] before:border-l-[30px] before:border-t-transparent before:border-b-transparent before:border-l-my-white before:translate-x-full before:-translate-y-1/2'
        }
      `}>
        <p className="text-xl font-bold leading-relaxed mb-4">
          {message}
        </p>
        <div className="text-sm text-my-light-grey">
          {position}
        </div>
      </div>
    </div>
  );
};

const UserStoryCard: FC<UserStoryCardProps> = ({
  message,
  position,
  imageUrl,
  direction
}) => {
  return (
    <div className={`flex items-center gap-12 ${direction === 'left' ? '' : 'flex-row-reverse'} mb-16`}>
      <ProfileImage imageUrl={imageUrl}/>
      <SpeechBubble 
        message={message} 
        position={position} 
        direction={direction} 
      />
    </div>
  );
};

export default UserStoryCard;