"use client";
import { useState, useEffect, useCallback } from 'react';

const getLocalDateString = (date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
};

export const useCalendarData = () => {
    const [markedDates, setMarkedDates] = useState({});
    
    // Load from localStorage on initial render
    useEffect(() => {
        if (typeof window !== 'undefined') {
            const saved = localStorage.getItem('calendarTasks');
            console.log('Loaded from localStorage:', saved);
            if (saved) {
                try {
                    const parsed = JSON.parse(saved);
                    console.log('Parsed data:', parsed);
                    setMarkedDates(parsed);
                } catch (e) {
                    console.error('Failed to parse saved data:', e);
                }
            }
        }
    }, []);

    // Save to localStorage when markedDates changes
    useEffect(() => {
        if (typeof window !== 'undefined') {
            console.log('Saving to localStorage:', markedDates);
            localStorage.setItem('calendarTasks', JSON.stringify(markedDates));
        }
    }, [markedDates]);

   const addEvent = useCallback((dateString, eventDetails) => {
    console.log('Adding event:', dateString, eventDetails);
    setMarkedDates(prev => {
        const existingEvents = prev[dateString] || [];

        // Prevent duplicates: same title and time
        const isDuplicate = existingEvents.some(e =>
            e.title === eventDetails.title &&
            e.time === eventDetails.time &&
            e.start === eventDetails.start &&
            e.end === eventDetails.end
        );

        if (isDuplicate) {
            console.warn('Duplicate event skipped:', eventDetails);
            return prev; // Don't add again
        }

        const newEvents = {
            ...prev,
            [dateString]: [
                ...existingEvents,
                {
                    id: Date.now().toString(),
                    ...eventDetails
                }
            ]
        };
        console.log('New events state:', newEvents);
        return newEvents;
    });
}, []);


    const removeEvent = useCallback((dateString, eventId) => {
        console.log('Removing event:', dateString, eventId);
        setMarkedDates(prev => {
            const updatedEvents = prev[dateString]?.filter(e => e.id !== eventId) || [];
            const newState = { ...prev };
            
            if (updatedEvents.length > 0) {
                newState[dateString] = updatedEvents;
            } else {
                delete newState[dateString];
            }
            
            console.log('After removal:', newState);
            return newState;
        });
    }, []);

    return {
        markedDates,
        addEvent,
        removeEvent,
        getEventsForDate: useCallback((date) => {
            const dateString = getLocalDateString(date);
            return markedDates[dateString] || [];
        }, [markedDates]),
        getEventsForWeek: useCallback((startDate) => {
            const weekEvents = {};
            for (let i = 0; i < 7; i++) {
                const date = new Date(startDate);
                date.setDate(startDate.getDate() + i);
                const dateString = getLocalDateString(date);
                if (markedDates[dateString]) {
                    weekEvents[dateString] = markedDates[dateString];
                }
            }
            return weekEvents;
        }, [markedDates])
    };
};