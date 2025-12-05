import React from "react";

const BottomStatusBar: React.FC = () => (
  <div className="px-8 py-4 bg-zinc-950 border-t border-zinc-900 flex justify-between items-center text-[10px] text-zinc-600 font-medium">
    <div className="flex items-center gap-2">
      <div className="relative flex h-2 w-2">
        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
        <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
      </div>
      <span className="tracking-wide">SYSTEM ACTIVE</span>
    </div>
    <span className="opacity-50">v1.0.0</span>
  </div>
);

export default BottomStatusBar;
