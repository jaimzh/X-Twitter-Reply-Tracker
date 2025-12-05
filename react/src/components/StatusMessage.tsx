import React from "react";
import { CheckCircle2 } from "lucide-react";

interface StatusMessageProps {
  todayCount: number;
  DAILY_TARGET: number;
}

const StatusMessage: React.FC<StatusMessageProps> = ({
  todayCount,
  DAILY_TARGET,
}) => (
  <div className="h-14 flex items-center justify-center w-full">
    {todayCount >= DAILY_TARGET ? (
      <div className="flex flex-col items-center animate-in fade-in duration-500">
        <div className="flex items-center gap-2 text-emerald-400 font-bold text-lg bg-emerald-500/10 px-4 py-1.5 rounded-full border border-emerald-500/20">
          <CheckCircle2 size={18} />
          <span>Goal Crushed!</span>
        </div>
      </div>
    ) : (
      <p className="text-sm font-medium text-zinc-400 bg-zinc-900/50 px-4 py-2 rounded-full border border-zinc-800/50">
        {DAILY_TARGET - todayCount} more to go. Keep pushing.
      </p>
    )}
  </div>
);

export default StatusMessage;
