import React from 'react';
import TaskItem from './TaskItem';

// Helper to get a date string in YYYY-MM-DD format based on local time
const getLocalDateString = (date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
};

const AgendaView = ({ currentWeekStart, markedDates, onAddTask }) => {
    const days = [];
    for (let i = 0; i < 7; i++) {
        const date = new Date(currentWeekStart);
        date.setDate(currentWeekStart.getDate() + i);
        date.setHours(0,0,0,0); // Ensure it's at start of day for consistency
        days.push(date);
    }

    return (
        <div className="flex-1 p-4 md:p-6 bg-white rounded-lg shadow-md max-h-[calc(100vh-200px)] overflow-y-auto">
            {/* Header for week navigation */}
            <div className="flex justify-between items-center mb-4">
                <button
                    onClick={() => {
                        const newDate = new Date(currentWeekStart);
                        newDate.setDate(newDate.getDate() - 7);
                        newDate.setHours(0,0,0,0); // Ensure start of day
                        onAddTask(newDate); // Re-use onAddTask to navigate week
                    }}
                    className="p-2 rounded-full hover:bg-gray-100 transition-colors"
                >
                    &lt;
                </button>
                <h2 className="text-xl font-semibold text-gray-800">
                    {currentWeekStart.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                    {' - '}
                    {new Date(currentWeekStart.getFullYear(), currentWeekStart.getMonth(), currentWeekStart.getDate() + 6).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                </h2>
                <button
                    onClick={() => {
                        const newDate = new Date(currentWeekStart);
                        newDate.setDate(newDate.getDate() + 7);
                        newDate.setHours(0,0,0,0); // Ensure start of day
                        onAddTask(newDate); // Re-use onAddTask to navigate week
                    }}
                    className="p-2 rounded-full hover:bg-gray-100 transition-colors"
                >
                    &gt;
                </button>
            </div>

            {/* Daily agenda slots */}
            <div className="grid grid-cols-1 gap-4">
                {days.map(date => {
                    const dateString = getLocalDateString(date); // Use local date string
                    const task = markedDates[dateString];

                    // Check if it's today's date for highlighting
                    const today = new Date();
                    today.setHours(0,0,0,0);
                    const isToday = date.getTime() === today.getTime();


                    return (
                        <div key={dateString} className="border-b border-gray-200 pb-2">
                             <h3 className={`agenda-day-header ${isToday ? 'text-green-600' : ''}`}> {/* Highlight today */}
                                {date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}
                            </h3>
                            {task ? (
                               <TaskItem date={dateString} title={task.title || task.description} time={`${task.start || ''} - ${task.end || task.time || ''}`} />

                            ) : (
                                <div
                                    className="p-4 bg-gray-50 rounded-md text-gray-500 italic text-sm cursor-pointer hover:bg-gray-100"
                                    onClick={() => {
                                        // Prompt for a new task for this specific day
                                        const description = prompt(`Enter task for ${date.toLocaleDateString()}:`);
                                        if (description) {
                                            const time = prompt('Enter time (e.g., 9:00 AM - 10:00 AM):');
                                            onAddTask(date, { description, time }); // Add task through parent handler
                                        }
                                    }}
                                >
                                    + Add New Task
                                </div>
                            )}
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

export default AgendaView;