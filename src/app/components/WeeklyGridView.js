// src/components/WeeklyGridView.js
"use client";

import React from "react";

// Helper to get a date string in YYYY-MM-DD format based on local time
const getLocalDateString = (date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

const WeeklyGridView = ({
  currentWeekStart,
  events,
  onAddEvent, // This will now be openAddTaskModal from Home.js
  onWeekNavigation,
  onDeleteEvent, // For deleting events directly from the grid
  selectedDate, // To highlight the selected date's column
  onDateSelect, // Callback for when a day header is clicked
}) => {
  const displayHours = Array.from({ length: 11 }, (_, i) => i + 7); // 7 AM to 5 PM

  const days = [];
  for (let i = 0; i < 7; i++) {
    const date = new Date(currentWeekStart);
    date.setDate(currentWeekStart.getDate() + i);
    date.setHours(0, 0, 0, 0);
    days.push(date);
  }

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const handleTimeSlotClick = (date, hour) => {
    const clickedDate = new Date(date);
    clickedDate.setHours(0,0,0,0);

    if (clickedDate < today) {
        alert("Cannot add events to past dates.");
        return;
    }

    // Call the onAddEvent prop, which is openAddTaskModal in Home.js
    // It will receive the date and will then open the modal
    onAddEvent(date); // Just pass the date, modal will handle specific time suggestion if needed
  };

  const handleDeleteClick = (e, dateString, eventId) => {
    e.stopPropagation(); // Prevent time slot click
    if (confirm("Are you sure you want to delete this event?")) {
        onDeleteEvent(dateString, eventId);
    }
  };


  return (
    <div className="flex-1 p-4 md:p-6 bg-white rounded-lg shadow-md overflow-hidden flex flex-col">
      {/* Header for week navigation and Day/Week/Month buttons */}
      <div className="flex justify-between items-center mb-4">
        <div className="flex items-center space-x-2">
          <button
            onClick={() => {
              const newDate = new Date(currentWeekStart);
              newDate.setDate(newDate.getDate() - 7);
              newDate.setHours(0, 0, 0, 0);
              onWeekNavigation(newDate);
            }}
            className="p-2 rounded-full hover:bg-gray-100 transition-colors"
          >
            &lt;
          </button>
          <button
            onClick={() => {
              const newDate = new Date(); // Go to today's week
              newDate.setHours(0, 0, 0, 0);
              const dayOfWeek = newDate.getDay();
              newDate.setDate(newDate.getDate() - dayOfWeek);
              onWeekNavigation(newDate);
            }}
            className="px-4 py-2 rounded-md border border-gray-300 hover:bg-gray-100 transition-colors text-sm"
          >
            Today
          </button>
          <button
            onClick={() => {
              const newDate = new Date(currentWeekStart);
              newDate.setDate(newDate.getDate() + 7);
              newDate.setHours(0, 0, 0, 0);
              onWeekNavigation(newDate);
            }}
            className="p-2 rounded-full hover:bg-gray-100 transition-colors"
          >
            &gt;
          </button>
        </div>
        <div className="flex space-x-2">
          <button className="px-4 py-2 rounded-md text-gray-700 bg-gray-100 cursor-not-allowed text-sm">
            Day
          </button>
          <button className="px-4 py-2 rounded-md bg-red-500 text-white shadow-md text-sm">
            Week
          </button>
          <button className="px-4 py-2 rounded-md text-gray-700 bg-gray-100 cursor-not-allowed text-sm">
            Month
          </button>
        </div>
      </div>

      {/* Weekday Headers */}
      <div className="grid grid-cols-[50px_repeat(7,1fr)] gap-px bg-gray-200 border-b border-gray-200">
        <div className="col-span-1 p-2 text-xs text-gray-500 text-right"></div>
        {days.map((date) => (
          <div
            key={getLocalDateString(date)}
            className={`p-2 text-center text-sm font-semibold cursor-pointer hover:bg-gray-100 ${
              getLocalDateString(date) === getLocalDateString(today) ? "text-blue-600" : "text-gray-700"
            } ${
              selectedDate && getLocalDateString(date) === getLocalDateString(selectedDate)
                ? "bg-gray-200" // Highlight selected date column
                : ""
            }`}
            onClick={() => onDateSelect(date)} // Call onDateSelect when day header is clicked
          >
            <div className="text-xs">{date.toLocaleDateString("en-US", { weekday: "short" })}</div>
            <div
              className={`text-xl ${
                getLocalDateString(date) === getLocalDateString(today)
                  ? "bg-blue-100 rounded-full  w-8 h-8 flex items-center justify-center"
                  : ""
              }`}
            >
              {date.getDate()}
            </div>
          </div>
        ))}
      </div>

      {/* Main Calendar Grid */}
      <div className="flex-1 overflow-y-auto relative">
        <div className="grid grid-cols-[50px_repeat(7,1fr)] min-h-full">
          {/* Time Axis */}
          <div className="col-span-1 flex flex-col border-r border-gray-200">
            {displayHours.map((hour) => (
              <div
                key={hour}
                className="h-[60px] flex items-start justify-end pr-2 text-xs text-gray-500 border-b border-gray-200 relative"
              >
                {hour > 12 ? `${hour - 12} PM` : hour === 12 ? "12 PM" : `${hour} AM`}
                <div className="absolute left-0 right-0 top-0 h-px bg-gray-200"></div>
              </div>
            ))}
            <div className="h-[60px] flex items-start justify-end pr-2 text-xs text-gray-500 relative">
              <div className="absolute left-0 right-0 top-0 h-px bg-gray-200"></div>
            </div>
          </div>

          {/* Daily Columns with Time Slots */}
          {days.map((date) => {
            const dateString = getLocalDateString(date);
            const dailyEvents = events[dateString] || [];
            const isTodayColumn = dateString === getLocalDateString(today);
            const isSelectedColumn = selectedDate && dateString === getLocalDateString(selectedDate);

            return (
              <div
                key={dateString}
                className={`relative border-r border-gray-200 ${isTodayColumn ? "bg-blue-50" : ""} ${
                  isSelectedColumn ? "bg-gray-100" : "" // Distinct highlight for selected column
                }`}
              >
                {/* Clickable Time Slots */}
                {displayHours.map((hour) => (
                  <div
                    key={`${dateString}-${hour}`}
                    className="h-[60px] border-b border-gray-200 cursor-pointer hover:bg-gray-100 transition-colors relative"
                    onClick={() => handleTimeSlotClick(date, hour)} // Opens modal
                  >
                    {isTodayColumn && hour === today.getHours() && (
                      <div className="absolute top-1/2 left-0 right-0 h-0.5 bg-red-500 z-10">
                        <div className="absolute -left-1 -top-1 w-3 h-3 bg-red-500 rounded-full"></div>
                      </div>
                    )}
                  </div>
                ))}

                {/* Render Events */}
                {dailyEvents.map((event) => {
                  const eventStart = event.start || "00:00"; // Default
                  const eventEnd = event.end || "00:00";   // Default

                  if (!eventStart.includes(":") || !eventEnd.includes(":")) {
                    console.warn(`Invalid time format for event ID ${event.id}: start=${event.start}, end=${event.end}`);
                    return null;
                  }

                  const [startHourStr, startMinuteStr] = eventStart.split(":");
                  const [endHourStr, endMinuteStr] = eventEnd.split(":");

                  const startHour = parseInt(startHourStr);
                  const startMinute = parseInt(startMinuteStr);
                  const endHour = parseInt(endHourStr);
                  const endMinute = parseInt(endMinuteStr);

                  if (isNaN(startHour) || isNaN(startMinute) || isNaN(endHour) || isNaN(endMinute)) {
                    console.warn(`Time parsing failed for event ID ${event.id}. Check start/end values.`);
                    return null;
                  }

                  const gridStartHour = displayHours[0];
                  const topOffset = ((startHour - gridStartHour) * 60) + (startMinute / 60) * 60;

                  const durationHours = (endHour + endMinute / 60) - (startHour + startMinute / 60);
                  const height = durationHours * 60;

                  if (startHour < gridStartHour || startHour >= displayHours[displayHours.length - 1] + 1) {
                      return null; // Don't render events fully outside the visible time range
                  }


                  return (
                    <div
                      key={event.id}
                      className="absolute left-1 right-1 bg-red-400 text-white rounded-md p-1 text-xs overflow-hidden z-20 shadow-sm group"
                      style={{
                        top: `${topOffset}px`,
                        height: `${height}px`,
                        minHeight: '20px'
                      }}
                    >
                      <div className="font-semibold">{event.title}</div>
                      <div>{event.start} - {event.end}</div>
                      {/* Delete button on hover for events */}
                      <button
                        onClick={(e) => handleDeleteClick(e, dateString, event.id)}
                        className="absolute top-1 right-1 text-white opacity-0 group-hover:opacity-100 transition-opacity"
                        aria-label="Delete event"
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-trash-2"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/><line x1="10" x2="10" y1="11" y2="17"/><line x1="14" x2="14" y1="11" y2="17"/></svg>
                      </button>
                    </div>
                  );
                })}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default WeeklyGridView;