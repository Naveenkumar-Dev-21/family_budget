import React from 'react';

const MonthYearPicker = ({ month, setMonth, year, setYear }) => {
  const months = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  const handleMonthChange = (e) => {
    setMonth(parseInt(e.target.value));
  };

  const handleYearChange = (e) => {
    setYear(parseInt(e.target.value));
  };

  const navigateToPreviousMonth = () => {
    if (month === 0) {
      setMonth(11);
      setYear(year - 1);
    } else {
      setMonth(month - 1);
    }
  };

  const navigateToNextMonth = () => {
    if (month === 11) {
      setMonth(0);
      setYear(year + 1);
    } else {
      setMonth(month + 1);
    }
  };

  // Generate years for select (5 years back, current year, 5 years ahead)
  const currentYear = new Date().getFullYear();
  const years = Array.from({ length: 11 }, (_, i) => currentYear - 5 + i);

  return (
    <div className="month-year-picker">
      <button 
        className="month-nav-btn"
        onClick={navigateToPreviousMonth}
      >
        ◀
      </button>
      
      <div className="select-container">
        <select 
          className="month-select" 
          value={month} 
          onChange={handleMonthChange}
        >
          {months.map((monthName, index) => (
            <option key={monthName} value={index}>
              {monthName}
            </option>
          ))}
        </select>

        <select 
          className="year-select" 
          value={year} 
          onChange={handleYearChange}
        >
          {years.map((yearValue) => (
            <option key={yearValue} value={yearValue}>
              {yearValue}
            </option>
          ))}
        </select>
      </div>

      <button 
        className="month-nav-btn"
        onClick={navigateToNextMonth}
      >
        ▶
      </button>
    </div>
  );
};

export default MonthYearPicker; 