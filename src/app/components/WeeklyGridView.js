"use client";
import React, { useState, useEffect } from "react";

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
  onAddEvent,
  onWeekNavigation,
}) => {
  // 7 AM to 5 PM (11 hourly slots)
  const displayHours = Array.from({ length: 11 }, (_, i) => i + 7);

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
    // Ensure that clicking a past slot doesn't allow adding events unless specifically desired
    if (date < today) {
      alert("Cannot add events to past dates.");
      return;
    }

    const title = prompt(
      `Enter event title for ${date.toLocaleDateString()} at ${String(
        hour
      ).padStart(2, "0")}:00:`
    );
    if (title) {
      const defaultStartTime = `${String(hour).padStart(2, "0")}:00`;
      const defaultEndTime = `${String(hour + 1).padStart(2, "0")}:00`; // Suggest next hour

      const startTime = prompt(
        `Enter start time (e.g., ${defaultStartTime}):`,
        defaultStartTime
      );
      const endTime = prompt(
        `Enter end time (e.g., ${defaultEndTime}):`,
        defaultEndTime
      );

      // Basic validation for prompts - check if user provided *some* value
      if (startTime && endTime) {
        onAddEvent(date, { title, start: startTime, end: endTime });
      } else {
        alert("Both start and end times are required to create an event.");
      }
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
          {/* Day/Week/Month buttons - currently only Week is implemented */}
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
        <div className="col-span-1 p-2 text-xs text-gray-500 text-right"></div>{" "}
        {/* Empty corner for time axis */}
        {days.map((date) => (
          <div
            key={getLocalDateString(date)}
            className={`p-2 text-center text-sm font-semibold ${
              getLocalDateString(date) === getLocalDateString(today)
                ? "text-blue-600"
                : "text-gray-700"
            }`}
          >
            <div className="text-xs">
              {date.toLocaleDateString("en-US", { weekday: "short" })}
            </div>
            <div
              className={`text-xl ${
                getLocalDateString(date) === getLocalDateString(today)
                  ? "bg-blue-100 rounded-full w-8 h-8 flex items-center justify-center"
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
                {hour > 12
                  ? `${hour - 12} PM`
                  : hour === 12
                  ? "12 PM"
                  : `${hour} AM`}
                {/* Horizontal grid lines */}
                <div className="absolute left-0 right-0 top-0 h-px bg-gray-200"></div>
              </div>
            ))}
            {/* Last hour line for the bottom */}
            <div className="h-[60px] flex items-start justify-end pr-2 text-xs text-gray-500 relative">
              {/* This is for the line at the end of the last hour slot */}
              <div className="absolute left-0 right-0 top-0 h-px bg-gray-200"></div>
            </div>
          </div>

          {/* Daily Columns with Time Slots */}
          {days.map((date) => {
            const dateString = getLocalDateString(date);
            const dailyEvents = events[dateString] || [];
            const isTodayColumn = dateString === getLocalDateString(today);

            return (
              <div
                key={dateString}
                className={`relative border-r border-gray-200 ${
                  isTodayColumn ? "bg-blue-50" : ""
                }`}
              >
                {/* Clickable Time Slots */}
                {displayHours.map((hour) => (
                  <div
                    key={`${dateString}-${hour}`}
                    className="h-[60px] border-b border-gray-200 cursor-pointer hover:bg-gray-100 transition-colors relative"
                    onClick={() => handleTimeSlotClick(date, hour)}
                  >
                    {/* Optional: Current time indicator */}
                    {isTodayColumn && hour === today.getHours() && (
                      <div className="absolute top-1/2 left-0 right-0 h-0.5 bg-red-500 z-10">
                        <div className="absolute -left-1 -top-1 w-3 h-3 bg-red-500 rounded-full"></div>
                      </div>
                    )}
                  </div>
                ))}

                {/* Render Events */}
                {dailyEvents.map((event) => {
                  // Provide default empty string for start/end if they are undefined/null
                  const eventStart = event.start || "";
                  const eventEnd = event.end || "";

                  // Check if split is safe
                  if (!eventStart.includes(":") || !eventEnd.includes(":")) {
                    console.warn(
                      `Invalid time format for event ID ${event.id}: start=${eventStart}, end=${eventEnd}`
                    );
                    return null; // Don't render event if times are malformed
                  }

                  const [startHourStr, startMinuteStr] = eventStart.split(":");
                  const [endHourStr, endMinuteStr] = eventEnd.split(":");

                  const startHour = parseInt(startHourStr);
                  const startMinute = parseInt(startMinuteStr);
                  const endHour = parseInt(endHourStr);
                  const endMinute = parseInt(endMinuteStr);

                  // Calculate position and height
                  const gridStartHour = displayHours[0]; // e.g., 7 AM
                  const topOffset =
                    (startHour - gridStartHour) * 60 + (startMinute / 60) * 60;

                  const durationHours =
                    endHour + endMinute / 60 - (startHour + startMinute / 60);
                  const height = durationHours * 60;

                  // Basic validation for events outside display hours
                  if (
                    startHour < gridStartHour ||
                    startHour > displayHours[displayHours.length - 1] + 1
                  ) {
                    return null; // Don't render events outside the visible time range
                  }
                  if (
                    isNaN(startHour) ||
                    isNaN(startMinute) ||
                    isNaN(endHour) ||
                    isNaN(endMinute)
                  ) {
                    console.warn(
                      `Time parsing failed for event ID ${event.id}. Check start/end values.`
                    );
                    return null;
                  }

                  return (
                    <div
                      key={event.id}
                      className="absolute left-1 right-1 bg-red-400 text-white rounded-md p-1 text-xs overflow-hidden z-20 shadow-sm"
                      style={{
                        top: `${topOffset}px`,
                        height: `${height}px`,
                        minHeight: "20px", // Minimum height for very short events
                      }}
                    >
                      <div className="font-semibold">{event.title}</div>
                      <div>
                        {event.start} - {event.end}
                      </div>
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
