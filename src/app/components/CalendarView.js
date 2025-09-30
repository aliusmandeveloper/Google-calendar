// src/components/CalendarView.js
"use client"; // Make sure to keep this if it's a client component

import React, { useState,useEffect  } from "react";
import Calendar from "react-calendar";

import "react-calendar/dist/Calendar.css"; // Default react-calendar styles
import { isSameDay } from "date-fns";

// Helper to get a date string in YYYY-MM-DD format based on local time
const getLocalDateString = (date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

const CalendarView = ({
  onDateChange, // This will now be the handler to open the modal
  markedDates,
  currentWeekStart,
  selectedDate, // This prop helps highlight the currently selected date
}) => {
  const [value, onChange] = useState(selectedDate || new Date()); // Initialize with selectedDate or current date

  // Update internal calendar value if selectedDate prop changes
  useEffect(() => {
    if (selectedDate && !isSameDay(value, selectedDate)) {
      onChange(selectedDate);
    }
  }, [selectedDate, value]);

  const tileClassName = ({ date, view }) => {
    if (view === "month") {
      const dateString = getLocalDateString(date);
      const classes = [];

      // Marked dates
      if (markedDates[dateString] && markedDates[dateString].length > 0) {
        classes.push("marked-date");
      }

      // Current week highlight
      if (currentWeekStart) {
        const weekStartLocal = new Date(currentWeekStart);
        weekStartLocal.setHours(0, 0, 0, 0);

        const weekEndLocal = new Date(weekStartLocal);
        weekEndLocal.setDate(weekStartLocal.getDate() + 6);
        weekEndLocal.setHours(23, 59, 59, 999);

        const tileDateLocal = new Date(date);
        tileDateLocal.setHours(0, 0, 0, 0);

        if (tileDateLocal >= weekStartLocal && tileDateLocal <= weekEndLocal) {
          classes.push("bg-blue-100 text-blue-800");
        }
      }

      // Selected date highlight
      if (selectedDate && isSameDay(date, selectedDate)) {
        classes.push("selected-date-highlight"); // Custom class for distinct highlight
      }

      return classes.join(" ") || null;
    }
    return null;
  };

  const tileDisabled = ({ date, view }) => {
    if (view === "month") {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const tileDate = new Date(date);
      tileDate.setHours(0, 0, 0, 0);
      return tileDate < today;
    }
    return false;
  };

  const handleDateClick = (date) => {
    onChange(date); // Update react-calendar's internal state
    onDateChange(date); // Pass the clicked date to parent (Home.js)
  };

  return (
    <div className="w-full md:w-auto flex justify-center items-center">
      <Calendar
        onClickDay={handleDateClick} // Use this to trigger date change and modal
        value={value}
        onChange={onChange} // This handles month/year navigation internally
        locale="en-US"
        className="react-calendar"
        tileClassName={tileClassName}
        tileDisabled={tileDisabled}
        maxDetail="month"
      />
    </div>
  );
};

export default CalendarView;