import React, { useState } from 'react';
import Calendar from 'react-calendar';
import '../../styles/DatePicker.tw.css';

const DatePicker: React.FC = () => {
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());

  return (
    <div className="flex-shrink-0 rounded-3xl m-0">
      <Calendar
        value={selectedDate}
        onChange={(date) => setSelectedDate(date as Date)}
        formatDay={(_, date) => date.getDate().toString()}
        prev2Label={null}
        next2Label={null}
        maxDetail="month"
        minDetail="month"
      />
    </div>
  );
};

export default DatePicker;
