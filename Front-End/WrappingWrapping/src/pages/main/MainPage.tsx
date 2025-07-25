import { FC } from 'react';
import React, { useEffect } from 'react';
import Header from '../../components/layout/header/Header';
import Banner from './Banner';
import Filters from './Filters';

interface MainPageProps {
  // Define any props that MainPage might need
  // For example: title?: string;
}

const MainPage: FC<MainPageProps> = ({ children }) => {
  return (
    <div>
      <Header nickname="minjinki" />
      <div>
        <Banner />
      </div>
      <div
        className="mt-6 p-8 grid gap-4 grid-cols-1 lg:grid-cols-[360px_1fr]
        sm:mx-8 lg:mx-12
      "
      >
        <div className="datetimepicker">
          <Filters />
        </div>
        <div className="bg-rose-400 mainContents">test2</div>
      </div>
    </div>
  );
};
export default MainPage;
