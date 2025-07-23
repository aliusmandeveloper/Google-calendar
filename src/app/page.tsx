"use client";
import React, { useState, useEffect, useCallback } from "react";
import CalendarView from "./components/CalendarView";
import AgendaView from "./components/AgendaView";
import { useCalendarData } from "./hooks/useCalendarData";
import TaskItem from "./components/TaskItem";
import WeeklyGridView from "./components/WeeklyGridView";

const Home = () => {
  // Helper to get today's date at the very start of the day (local time)
  const getTodayStart = () => {
    const d = new Date();
    d.setHours(0, 0, 0, 0); // Set to start of today in local time
    return d;
  };

  const today = getTodayStart(); // Use this consistent 'today'

  // State to manage the start of the currently displayed week in the agenda
  const [currentWeekStart, setCurrentWeekStart] = useState(() => {
    const dayOfWeek = today.getDay(); // 0 for Sunday, 1 for Monday, etc.
    const startOfWeek = new Date(today);
    startOfWeek.setDate(today.getDate() - dayOfWeek); // Set to Sunday of the current week
    startOfWeek.setHours(0, 0, 0, 0); // Ensure it's also at start of day
    return startOfWeek;
  });

  const { markedDates, addEvent, removeEvent, getEventsForDate } =
    useCalendarData(); // Add removeEvent here
  // Helper to get a date string in YYYY-MM-DD format based on local time
  const getLocalDateString = (date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  };

  // Handler for adding/updating tasks from WeeklyGridView (will be called from there)
  const handleAddEventFromGrid = useCallback(
    (date, eventDetails) => {
      const dateString = getLocalDateString(date);
      addEvent(dateString, eventDetails);
    },
    [addEvent]
  );

  // Handler for week navigation in WeeklyGridView
  const handleWeekNavigation = useCallback((newWeekStartDate) => {
    setCurrentWeekStart(newWeekStartDate);
  }, []);

  const handleCalendarDateChange = useCallback(
    (date, eventData) => {
      const dateString = getLocalDateString(date);

      if (eventData?.action === "add") {
        addEvent(dateString, eventData.eventDetails);
      } else if (eventData?.action === "remove") {
        removeEvent(dateString, eventData.eventId);
      } else {
        // Existing week navigation logic
        const dayOfWeek = date.getDay();
        const startOfWeek = new Date(date);
        startOfWeek.setDate(date.getDate() - dayOfWeek);
        startOfWeek.setHours(0, 0, 0, 0);
        setCurrentWeekStart(startOfWeek);
      }
    },
    [addEvent, removeEvent] // Add removeEvent to dependencies
  );
  return (
    <div className="min-h-screen bg-gray-100 p-4 sm:p-6 lg:p-8 flex flex-col items-center">
      <div className="w-full max-w-6xl bg-white rounded-xl shadow-lg p-6 flex flex-col md:flex-row gap-6">
        {/* Left Side: Month Calendar & Upcoming Tasks */}
        <div className="w-full md:w-auto flex flex-col gap-6 p-4 md:p-6 bg-gray-50 rounded-lg shadow-inner">
          <CalendarView
            onDateChange={handleCalendarDateChange}
            markedDates={markedDates} // Still pass markedDates for visual marking
            currentWeekStart={currentWeekStart} // Pass this to highlight week in calendar
          />
          <div className="mt-4  border border-gray-400 rounded-lg p-4 bg-white">
            <h3 className="text-lg font-semibold text-gray-800 mb-3">
              Upcoming Tasks
            </h3>
            <ul className="space-y-2">
              {Object.entries(markedDates)
                .flatMap(([dateString, events]) =>
                  events.map((event) => ({
                    ...event,
                    dateString,
                    dateObj: new Date(dateString + "T00:00:00"),
                  }))
                )
                .sort((a, b) => a.dateObj - b.dateObj)
                .filter(({ dateObj }) => dateObj >= today)
                .map((event) => (
                  <TaskItem
                    key={event.id}
                    title={event.title || event.description}
                    date={event.dateString}
                    time={
                      event.time || `${event.start || ""} - ${event.end || ""}`
                    }
                    onDelete={() => {
                      if (confirm("Delete this task?")) {
                        removeEvent(event.dateString, event.id);
                      }
                    }}
                  />
                ))}

              {/* Show message if no upcoming tasks */}
              {Object.entries(markedDates)
                .flatMap(([_, events]) => events)
                .filter(
                  ({ dateString }) =>
                    new Date(dateString + "T00:00:00") >= today
                ).length === 0 && (
                <li className="text-gray-500 italic">No upcoming tasks.</li>
              )}
            </ul>
          </div>
        </div>

        {/* Right Side: Weekly Grid View (Main Calendar) */}
        <WeeklyGridView
          currentWeekStart={currentWeekStart}
          events={markedDates} // Pass all marked events
          onAddEvent={handleAddEventFromGrid}
          onWeekNavigation={handleWeekNavigation}
        />
      </div>
    </div>
  );
};

export default Home;
