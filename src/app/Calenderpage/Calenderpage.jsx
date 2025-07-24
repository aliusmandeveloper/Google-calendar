"use client";

import React, { useState, useCallback } from "react";
import CalendarView from "../components/CalendarView";
import WeeklyGridView from "../components/WeeklyGridView";
import TaskItem from "../components/TaskItem";
import AddTaskModal from "../components/AddTaskModal";
import { useCalendarData } from "../hooks/useCalendarData";

const getLocalDateString = (date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

const Calenderpage = () => {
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
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalDate, setModalDate] = useState(null);

  const {
    markedDates,
    addEvent,
    removeEvent,
    getEventsForDate,
  } = useCalendarData();

  const selectedDateEvents = getEventsForDate(selectedDate);

  const openAddTaskModal = useCallback((date) => {
    setModalDate(date);
    setIsModalOpen(true);
  }, []);

  const closeAddTaskModal = useCallback(() => {
    setIsModalOpen(false);
    setModalDate(null);
  }, []);

  const handleSaveEvent = useCallback((eventDetails) => {
    if (modalDate) {
      const dateString = getLocalDateString(modalDate);
      addEvent(dateString, eventDetails);
    }
    closeAddTaskModal();
  }, [modalDate, addEvent, closeAddTaskModal]);

  const handleAddEventFromGrid = useCallback(
    (date, eventDetails) => {
      const dateString = getLocalDateString(date);
      addEvent(dateString, eventDetails);
    },
    [addEvent]
  );

  const handleWeekNavigation = useCallback((newWeekStartDate) => {
    setCurrentWeekStart(newWeekStartDate);
  }, []);

  const handleCalendarDateChange = useCallback(
    (date) => {
      setSelectedDate(date);
      const startOfWeek = new Date(date);
      startOfWeek.setDate(date.getDate() - date.getDay());
      startOfWeek.setHours(0, 0, 0, 0);
      setCurrentWeekStart(startOfWeek);

      const todayStart = getTodayStart();
      const clickedDateStart = new Date(date);
      clickedDateStart.setHours(0, 0, 0, 0);

      if (clickedDateStart >= todayStart) {
        openAddTaskModal(date);
      } else {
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
            onDateChange={handleCalendarDateChange}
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
                    time={`${event.start || ""} - ${event.end || ""}`}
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
                    sortDate: new Date(`${dateString}T${event.start || "00:00"}:00`),
                  }))
                )
                .sort((a, b) => a.sortDate - b.sortDate)
                .filter(({ sortDate }) => sortDate >= today)
                .slice(0, 5)
                .map((event) => (
                  <TaskItem
                    key={event.id}
                    title={event.title}
                    date={event.dateString}
                    time={`${event.start || ""} - ${event.end || ""}`}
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
                    sortDate: new Date(`${dateString}T${event.start || "00:00"}:00`),
                  }))
                )
                .filter(({ sortDate }) => sortDate >= today).length === 0 && (
                <li className="text-gray-500 italic">No upcoming tasks</li>
              )}
            </ul>
          </div>
        </div>

        {/* Right Panel */}
        <div className="w-full md:w-2/3">
          <WeeklyGridView
            currentWeekStart={currentWeekStart}
            events={markedDates}
            onAddEvent={openAddTaskModal}
            onWeekNavigation={handleWeekNavigation}
            onDeleteEvent={removeEvent}
            selectedDate={selectedDate}
            onDateSelect={(date) => {
              setSelectedDate(date);
            }}
          />
        </div>
      </div>

      {/* Add Task Modal */}
      {modalDate && (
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

export default Calenderpage;
