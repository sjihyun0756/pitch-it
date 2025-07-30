import { FC } from 'react';
import Header from '../../components/layout/header/Header';
import Banner from './Banner';
import Filters from './Filters';
import RoomLists from './RoomLists';

const MainPage: FC = () => {
  return (
    <div>
      <Header nickname="jindoll2" />
      <div>
        <Banner />
      </div>
      <div
        className="mt-6 p-8 grid gap-8 grid-cols-1 lg:grid-cols-[360px_1fr]
        mx-8 mb-8 lg:mx-10 lg:gap-16
      "
      >
        <div className="flex justify-center">
          <Filters />
        </div>
        <div className="">
          <RoomLists />
        </div>
      </div>
    </div>
  );
};
export default MainPage;
