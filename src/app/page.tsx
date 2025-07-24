// src/pages/index.js
"use client";

import React, { useState, useCallback } from "react";
import CalendarView from "./components/CalendarView";
import WeeklyGridView from "./components/WeeklyGridView";
import TaskItem from "./components/TaskItem";
import AddTaskModal from "./components/AddTaskModal"; // Import the new modal component
import { useCalendarData } from "./hooks/useCalendarData";

// Local type definition (used only internally)
const getLocalDateString = (date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

const Home = () => {
  const getTodayStart = () => {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    return d;
  };

  const today = getTodayStart();

  const [currentWeekStart, setCurrentWeekStart] = useState(() => {
    const start = new Date(today);
    const day = start.getDay();
    start.setDate(start.getDate() - day);
    start.setHours(0, 0, 0, 0);
    return start;
  });

  const [selectedDate, setSelectedDate] = useState(today);
  const [isModalOpen, setIsModalOpen] = useState(false); // State for modal visibility
  const [modalDate, setModalDate] = useState(null); // Date for which modal is opened

  const {
    markedDates,
    addEvent,
    removeEvent,
    getEventsForDate,
  } = useCalendarData();

  const selectedDateEvents = getEventsForDate(selectedDate);

  // Function to open the modal for a specific date
  const openAddTaskModal = useCallback((date) => {
    setModalDate(date);
    setIsModalOpen(true);
  }, []);

  // Function to close the modal
  const closeAddTaskModal = useCallback(() => {
    setIsModalOpen(false);
    setModalDate(null);
  }, []);

  // Function to save event from modal
  const handleSaveEvent = useCallback((eventDetails) => {
    if (modalDate) {
      const dateString = getLocalDateString(modalDate);
      addEvent(dateString, eventDetails);
    }
    closeAddTaskModal();
  }, [modalDate, addEvent, closeAddTaskModal]);


  const handleAddEventFromGrid = useCallback(
    (date, eventDetails) => {
      // This handler is now simplified as it just receives eventDetails directly
      const dateString = getLocalDateString(date);
      addEvent(dateString, eventDetails);
    },
    [addEvent]
  );

  const handleWeekNavigation = useCallback((newWeekStartDate) => {
    setCurrentWeekStart(newWeekStartDate);
  }, []);

  // Updated handleCalendarDateChange to open modal instead of prompt
  const handleCalendarDateChange = useCallback(
    (date) => {
      setSelectedDate(date); // Always set selected date on click
      // Automatically shift week in WeeklyGridView
      const startOfWeek = new Date(date);
      startOfWeek.setDate(date.getDate() - date.getDay());
      startOfWeek.setHours(0, 0, 0, 0);
      setCurrentWeekStart(startOfWeek);

      // Open modal if clicked date is today or future, and not disabled
      const todayStart = getTodayStart();
      const clickedDateStart = new Date(date);
      clickedDateStart.setHours(0,0,0,0);

      if (clickedDateStart >= todayStart) { // Only allow adding to today/future
          openAddTaskModal(date);
      } else {
          // You might want to show a read-only view of past events here
          alert("You can't add tasks to past dates from the calendar.");
      }
    },
    [openAddTaskModal]
  );

  const confirmDelete = () => confirm("Delete this task?");

  return (
    <div className="min-h-screen bg-gray-100 p-4 sm:p-6 lg:p-8 flex flex-col items-center">
      <div className="w-full max-w-6xl bg-white rounded-xl shadow-lg p-6 flex flex-col md:flex-row gap-6">
        {/* Left Panel */}
        <div className="w-full md:w-1/3 flex flex-col gap-6 p-4 md:p-6 bg-gray-50 rounded-lg shadow-inner">
          <CalendarView
            onDateChange={handleCalendarDateChange} // This now opens the modal
            markedDates={markedDates}
            currentWeekStart={currentWeekStart}
            selectedDate={selectedDate}
          />

          {/* Events for Selected Date */}
          <div className="border border-gray-300 rounded-lg p-4 bg-white">
            <h3 className="text-lg font-semibold text-gray-800 mb-3">
              {selectedDate.toLocaleDateString("en-US", {
                weekday: "long",
                month: "long",
                day: "numeric",
              })}
            </h3>
            <ul className="space-y-2">
              {selectedDateEvents.length > 0 ? (
                selectedDateEvents.map((event) => (
                  <TaskItem
                    key={event.id}
                    title={event.title}
                    date={getLocalDateString(selectedDate)}
                    time={`${event.start || ''} - ${event.end || ''}`} // Use start/end for time
                    onDelete={() => {
                      if (confirmDelete()) {
                        removeEvent(getLocalDateString(selectedDate), event.id);
                      }
                    }}
                  />
                ))
              ) : (
                <li className="text-gray-500 italic">No events for this date</li>
              )}
            </ul>
          </div>

          {/* Upcoming Tasks */}
          <div className="border border-gray-300 rounded-lg p-4 bg-white">
            <h3 className="text-lg font-semibold text-gray-800 mb-3">Upcoming Tasks</h3>
            <ul className="space-y-2">
              {Object.entries(markedDates)
                .flatMap(([dateString, events]) =>
                  events.map((event) => ({
                    ...event,
                    dateString,
                    // Use event.start and event.end for sorting date comparison
                    // Provide a default if start/end are missing
                    sortDate: new Date(`${dateString}T${event.start || '00:00'}:00`),
                  }))
                )
                .sort((a, b) => a.sortDate.getTime() - b.sortDate.getTime())
                .filter(({ sortDate }) => sortDate >= today)
                .slice(0, 5) // Display top 5 upcoming tasks
                .map((event) => (
                  <TaskItem
                    key={event.id}
                    title={event.title}
                    date={event.dateString}
                    time={`${event.start || ''} - ${event.end || ''}`} // Use start/end for time
                    onDelete={() => {
                      if (confirmDelete()) {
                        removeEvent(event.dateString, event.id);
                      }
                    }}
                  />
                ))}

              {Object.entries(markedDates)
                .flatMap(([dateString, events]) =>
                  events.map((event) => ({
                    ...event,
                    sortDate: new Date(`${dateString}T${event.start || '00:00'}:00`),
                  }))
                )
                .filter(({ sortDate }) => sortDate >= today).length === 0 && (
                <li className="text-gray-500 italic">No upcoming tasks</li>
              )}
            </ul>
          </div>
        </div>

        {/* Right Panel (Weekly Grid View) */}
        <div className="w-full md:w-2/3">
          <WeeklyGridView
            currentWeekStart={currentWeekStart}
            events={markedDates}
            onAddEvent={openAddTaskModal} // WeeklyGridView will now also open the modal
            onWeekNavigation={handleWeekNavigation}
            onDeleteEvent={removeEvent} // Pass removeEvent to grid for potential delete
            selectedDate={selectedDate} // Pass selected date to highlight column
            onDateSelect={(date) => { // This callback is from WeeklyGridView when a date column is clicked
              setSelectedDate(date);
              // We might not want to open modal on every column click, but rather on time slot click
              // For now, let's just set selected date
            }}
          />
        </div>
      </div>

      {/* Add Task Modal */}
      {modalDate && ( // Only render if modalDate is set
        <AddTaskModal
          isOpen={isModalOpen}
          onClose={closeAddTaskModal}
          onSave={handleSaveEvent}
          selectedDate={modalDate}
        />
      )}
    </div>
  );
};

export default Home;