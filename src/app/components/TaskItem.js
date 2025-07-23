import React from "react";

const TaskItem = ({ date, title, time }) => {
  const dateObj = new Date(date + "T00:00:00");

  const formattedDay = dateObj.toLocaleDateString("en-US", {
    weekday: "long",
  });
  const formattedDate = dateObj.toLocaleDateString("en-US", {
    day: "2-digit",
    month: "short",
  });

  return (
    <div className="bg-red-100 text-red-800 p-4 rounded-lg shadow-sm">
      <div className="flex justify-between items-center mb-1">
        <span className="text-lg font-bold">{formattedDate}</span>
        <span className="text-sm font-semibold">{formattedDay}</span>
      </div>
      <div className="text-base text-black font-medium">{title}</div>
      {time && <div className="text-sm text-gray-700 mt-1">{time}</div>}
    </div>
  );
};

export default TaskItem;
