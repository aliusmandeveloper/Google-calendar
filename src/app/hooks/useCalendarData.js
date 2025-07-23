"use client";import { useState, useEffect, useCallback } from 'react';

// Helper to get a date string in YYYY-MM-DD format based on local time
const getLocalDateString = (date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
};

export const useCalendarData = () => {
    const [markedDates, setMarkedDates] = useState(() => {
        if (typeof window !== 'undefined') {
            const savedTasks = localStorage.getItem('calendarTasks');
            const parsed = savedTasks ? JSON.parse(savedTasks) : {};

            // IMPORTANT FIX: Ensure each event has a unique ID when loaded
            const processedParsed = {};
            for (const dateKey in parsed) {
                let eventsForDate = parsed[dateKey];
                if (!Array.isArray(eventsForDate)) {
                    // Convert old single object to array and ensure it has an ID
                    eventsForDate = [{ id: Date.now().toString() + Math.random().toString(36).substring(7), ...eventsForDate }];
                }
                processedParsed[dateKey] = eventsForDate.map(event => ({
                    id: event.id || Date.now().toString() + Math.random().toString(36).substring(7), // Assign ID if missing
                    ...event
                }));
            }
            return processedParsed;
        }
        return {};
    });

    useEffect(() => {
        if (typeof window !== 'undefined') {
            localStorage.setItem('calendarTasks', JSON.stringify(markedDates));
        }
    }, [markedDates]);

    // Function to add a new event to a specific date
    const addEvent = useCallback((dateString, eventDetails) => {
        setMarkedDates(prev => {
            const currentEvents = prev[dateString] || [];
            return {
                ...prev,
                [dateString]: [...currentEvents, { id: Date.now().toString() + Math.random().toString(36).substring(7), ...eventDetails }] // Add unique ID on creation
            };
        });
    }, []);
// Function to delete an event by ID
const deleteEvent = useCallback((dateString, eventId) => {
    setMarkedDates(prev => {
        const currentEvents = prev[dateString] || [];
        const updatedEvents = currentEvents.filter(event => event.id !== eventId);
        const newMarked = { ...prev, [dateString]: updatedEvents };
        if (updatedEvents.length === 0) {
            delete newMarked[dateString]; // Clean up empty days
        }
        return newMarked;
    });
}, []);
  const removeEvent = useCallback((dateString, eventId) => {
        setMarkedDates(prev => {
            const currentEvents = prev[dateString] || [];
            const updatedEvents = currentEvents.filter(event => event.id !== eventId);
            
            if (updatedEvents.length === 0) {
                // If no events left for this date, remove the date key entirely
                const newMarkedDates = {...prev};
                delete newMarkedDates[dateString];
                return newMarkedDates;
            }
            
            return {
                ...prev,
                [dateString]: updatedEvents
            };
        });
    }, []);

    // Function to get events for a specific date
    const getEventsForDate = useCallback((date) => {
        const dateString = getLocalDateString(date);
        return markedDates[dateString] || [];
    }, [markedDates]);

    // Function to get all events for a given week (for WeeklyGridView)
    const getEventsForWeek = useCallback((startDateOfWeek) => {
        const eventsInWeek = {};
        for (let i = 0; i < 7; i++) {
            const date = new Date(startDateOfWeek);
            date.setDate(startDateOfWeek.getDate() + i);
            date.setHours(0,0,0,0);
            const dateString = getLocalDateString(date);
            if (markedDates[dateString] && markedDates[dateString].length > 0) {
                eventsInWeek[dateString] = markedDates[dateString];
            }
        }
        return eventsInWeek;
    }, [markedDates]);

    return {
       markedDates,
        addEvent,
        removeEvent, // Add this to the returned object
        getEventsForDate,
        getEventsForWeek
    };
};