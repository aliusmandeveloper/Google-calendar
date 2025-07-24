// src/components/TaskItem.js
"use client"; // If it's used as a client component

import React from "react";
import { Trash2 } from "lucide-react"; // Import Trash2 icon

const TaskItem = ({ date, title, time, onDelete }) => {
  const dateObj = new Date(date + "T00:00:00");

  const formattedDay = dateObj.toLocaleDateString("en-US", {
    weekday: "short", // Changed to 'short' for conciseness as in new image
  });
  const formattedDate = dateObj.toLocaleDateString("en-US", {
    day: "2-digit",
    month: "short",
  });

  return (
    <div
      className="bg-red-100 text-red-800 p-3 rounded-lg shadow-sm relative group cursor-pointer" // Adjusted padding and color for a softer look
    >
      {/* Delete Icon (visible on hover) */}
      {onDelete && (
        <button
          onClick={onDelete}
          className="absolute top-2 right-2 text-red-500 hover:text-red-700 opacity-0 group-hover:opacity-100 transition"
          aria-label="Delete task"
        >
          <Trash2 size={16} />
        </button>
      )}

      <div className="flex justify-between items-center mt-3 mb-1">
        <span className="text-base font-semibold">{formattedDate}</span> {/* Smaller font */}
        <span className="text-sm font-medium">{formattedDay}</span> {/* Smaller font */}
      </div>
      <div className="text-base text-gray-900 font-medium">{title}</div> {/* Changed text-black to text-gray-900 */}
      {time && <div className="text-sm text-gray-600 mt-1">{time}</div>} {/* Darker gray for time */}
    </div>
  );
};

export default TaskItem;