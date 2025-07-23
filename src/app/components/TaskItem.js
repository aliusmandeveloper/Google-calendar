import React from "react";
import { Trash2 } from "lucide-react"; // or use Heroicons if you prefer

const TaskItem = ({ date, title, time, onDelete }) => {
  const dateObj = new Date(date + "T00:00:00");

  const formattedDay = dateObj.toLocaleDateString("en-US", {
    weekday: "long",
  });
  const formattedDate = dateObj.toLocaleDateString("en-US", {
    day: "2-digit",
    month: "short",
  });

  return (
    <div
      className="bg-red-100 text-red-800 p-4  rounded-lg shadow-sm relative group cursor-pointer"
      onMouseEnter={() => {}}
      onMouseLeave={() => {}}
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

      <div className="flex justify-between mt-2 items-center mb-1">
        <span className="text-lg font-bold">{formattedDate}</span>
        <span className="text-sm font-semibold">{formattedDay}</span>
      </div>
      <div className="text-base text-black font-medium">{title}</div>
      {time && <div className="text-sm text-gray-700 mt-1">{time}</div>}
    </div>
  );
};

export default TaskItem;
