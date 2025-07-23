"use client";
import React, { useState } from 'react';
import Calendar from 'react-calendar';
import 'react-calendar/dist/Calendar.css'; // Default react-calendar styles

// Helper to get a date string in YYYY-MM-DD format based on local time
const getLocalDateString = (date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
};

const CalendarView = ({ onDateChange, markedDates, currentWeekStart }) => {
    const [value, onChange] = useState(new Date());

    // Function to add a class to tiles that have a marked date
    const tileClassName = ({ date, view }) => {
        if (view === 'month') {
            const dateString = getLocalDateString(date); // Use local date string
            if (markedDates[dateString]) {
                return 'marked-date';
            }
            // Highlight dates within the current selected week in the main view
            if (currentWeekStart) {
                // Ensure currentWeekStart is also at the start of its day for accurate comparison
                const weekStartLocal = new Date(currentWeekStart);
                weekStartLocal.setHours(0,0,0,0);

                const weekEndLocal = new Date(weekStartLocal);
                weekEndLocal.setDate(weekStartLocal.getDate() + 6);
                weekEndLocal.setHours(23,59,59,999); // End of the day for comparison

                // Ensure the tile's date is also at the start of its day for accurate comparison
                const tileDateLocal = new Date(date);
                tileDateLocal.setHours(0,0,0,0);

                if (tileDateLocal >= weekStartLocal && tileDateLocal <= weekEndLocal) {
                    return 'bg-blue-100 text-blue-800'; // Light blue for week selection
                }
            }
        }
        return null;
    };

    // Function to disable past dates
    const tileDisabled = ({ date, view }) => {
        if (view === 'month') {
            const today = new Date();
            today.setHours(0, 0, 0, 0); // Start of today in local time
            const tileDate = new Date(date);
            tileDate.setHours(0, 0, 0, 0); // Start of tile date in local time

            // Disable if the tile date is strictly before today
            return tileDate < today;
        }
        return false;
    };
// In CalendarView.js, update the handleDateClick function:
const handleDateClick = (date) => {
    const dateString = getLocalDateString(date);
    const eventsForDate = markedDates[dateString] || [];
    
    if (eventsForDate.length > 0) {
        // If date has events, confirm deletion
        if (confirm(`Delete all events for ${date.toLocaleDateString()}?`)) {
            // Pass the remove action to parent
            onDateChange(date, { 
                action: 'remove', 
                eventId: eventsForDate[0].id // Or loop through all events if you want to remove all
            });
        }
    } else {
        // If no events, prompt to add one
        const title = prompt(`Enter event title for ${date.toLocaleDateString()}:`);
        if (title) {
            const time = prompt('Enter time (e.g., 9:00 AM - 10:00 AM):');
            onDateChange(date, { 
                action: 'add', 
                eventDetails: { title, time } 
            });
        }
    }
};

    return (
        <div className="w-full md:w-auto flex justify-center items-center">
            <Calendar
                onChange={handleDateClick} // Changed from onChange to onClickDay
                onClickDay={handleDateClick}
                value={value}
                locale="en-US"
                className="react-calendar" // Apply Tailwind and custom styles via globals.css
                tileClassName={tileClassName}
                tileDisabled={tileDisabled} // <-- Naya prop yahan add karein
                // Optional: disable navigation to year/decade views if only month view is desired
                maxDetail="month"
            />
        </div>
    );
};

export default CalendarView;