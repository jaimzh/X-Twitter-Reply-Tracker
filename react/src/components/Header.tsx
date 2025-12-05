import React from "react";

const Header: React.FC = () => (
  <header className="flex justify-between items-center px-8 py-6 z-10">
    <div className="flex items-center gap-3">
      <div className="w-8 h-8 bg-blue-500 rounded-lg flex items-center justify-center shadow-lg shadow-blue-500/20 text-white font-bold">
        <span className="select-none">RG</span>
      </div>
      <span className="font-bold text-base tracking-wide text-zinc-100">
        ReplyGrind
      </span>
    </div>
  </header>
);

export default Header;
