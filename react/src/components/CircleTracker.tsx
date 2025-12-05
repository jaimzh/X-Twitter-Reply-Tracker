import React from "react";

interface CircleTrackerProps {
  percentage: number;
  radius: number;
  circumference: number;
  strokeDashoffset: number;
  todayCount: number;
  DAILY_TARGET: number;
  isAnimating: boolean;
}

const CircleTracker: React.FC<CircleTrackerProps> = ({
  percentage,
  radius,
  circumference,
  strokeDashoffset,
  todayCount,
  DAILY_TARGET,
  isAnimating,
}) => (
  <div className="relative w-64 h-64 flex items-center justify-center mb-6">
    <svg className="transform -rotate-90 w-full h-full drop-shadow-2xl">
      <circle
        cx="128"
        cy="128"
        r={radius}
        stroke="currentColor"
        strokeWidth="14"
        fill="transparent"
        className="text-zinc-900"
      />
      <circle
        cx="128"
        cy="128"
        r={radius}
        stroke="currentColor"
        strokeWidth="14"
        fill="transparent"
        strokeDasharray={circumference}
        strokeDashoffset={strokeDashoffset}
        strokeLinecap="round"
        className={`transition-all duration-700 ease-out ${
          percentage >= 100 ? "text-emerald-500" : "text-blue-500"
        }`}
      />
    </svg>
    <div className="absolute flex flex-col items-center">
      <span className="text-zinc-400 text-xs uppercase tracking-widest font-bold mb-2">
        Today
      </span>
      <div className="flex items-baseline">
        <span
          className={`text-7xl font-black tracking-tighter transition-all duration-300 ${
            percentage >= 100 ? "text-emerald-400" : "text-white"
          } ${isAnimating ? "scale-110" : "scale-100"}`}
        >
          {todayCount}
        </span>
        <span className="text-2xl text-zinc-600 font-medium ml-1">
          /{DAILY_TARGET}
        </span>
      </div>
    </div>
  </div>
);

export default CircleTracker;
