import React from 'react';

interface Props {
  name: string;
}

const RoomPresentation: React.FC<Props> = ({ name }) => {
  return (
    <div>
      <h1>{name}님의 발표 페이지</h1>
    </div>
  );
};

export default RoomPresentation;
