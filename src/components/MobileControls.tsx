import React from 'react';
import { ChevronLeft, ChevronRight, ChevronUp } from 'lucide-react';

interface MobileControlsProps {
  onMoveLeft: () => void;
  onMoveRight: () => void;
  onJump: () => void;
  isVisible: boolean;
}

export const MobileControls: React.FC<MobileControlsProps> = ({
  onMoveLeft,
  onMoveRight,
  onJump,
  isVisible
}) => {
  if (!isVisible) return null;

  return (
    <div className="fixed bottom-6 left-1/2 transform -translate-x-1/2 z-10 md:hidden">
      <div className="flex items-center gap-4">
        <button
          onTouchStart={onMoveLeft}
          className="bg-black/60 backdrop-blur-sm text-white p-4 rounded-full 
                   active:bg-black/80 transition-all duration-150 shadow-lg
                   border border-white/20"
          aria-label="Move Left"
        >
          <ChevronLeft size={24} />
        </button>
        
        <button
          onTouchStart={onJump}
          className="bg-black/60 backdrop-blur-sm text-white p-4 rounded-full 
                   active:bg-black/80 transition-all duration-150 shadow-lg
                   border border-white/20"
          aria-label="Jump"
        >
          <ChevronUp size={24} />
        </button>
        
        <button
          onTouchStart={onMoveRight}
          className="bg-black/60 backdrop-blur-sm text-white p-4 rounded-full 
                   active:bg-black/80 transition-all duration-150 shadow-lg
                   border border-white/20"
          aria-label="Move Right"
        >
          <ChevronRight size={24} />
        </button>
      </div>
    </div>
  );
};