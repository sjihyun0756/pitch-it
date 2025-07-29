import React, { useState } from 'react';
import Calendar from 'react-calendar';
import '../../styles/DatePicker.tw.css';
import { theme } from '../../styles/theme';

const DatePicker: React.FC = () => {
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());

  return (
    <div
      className={`border border-${theme.primary} flex flex-shrink-1 w-full rounded-2xl m-0 justify-center`}
    >
      <Calendar
        value={selectedDate}
        onChange={(date) => setSelectedDate(date as Date)}
        formatDay={(_, date) => date.getDate().toString()}
        prev2Label={null}
        next2Label={null}
        maxDetail="month"
        minDetail="month"
        calendarType="gregory" // 일요일 시작
        showFixedNumberOfWeeks={true}
      />
    </div>
  );
};

export default DatePicker;
