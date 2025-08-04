import { AuthUtils } from '../../utils/authUtils';

const RoomPresentation = () => {
  const name = AuthUtils.getUser()?.name || '사용자';

  return (
    <div>
      <h1>{name}님의 발표 페이지</h1>
    </div>
  );
};

export default RoomPresentation;
