import React, { useRef, useEffect } from 'react';
import { useGame } from '../hooks/useGame';
import { GameUI } from './GameUI';
import { MobileControls } from './MobileControls';

export const Game: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const {
    gameState,
    initGame,
    resetGame,
    handleKeyDown,
    handleTouchStart,
    handleTouchEnd,
    jump,
    moveLeft,
    moveRight
  } = useGame();

  useEffect(() => {
    if (canvasRef.current) {
      const cleanup = initGame(canvasRef.current);
      return cleanup;
    }
  }, [initGame]);

  useEffect(() => {
    const handleKeyDownEvent = (event: KeyboardEvent) => {
      event.preventDefault();
      handleKeyDown(event);
    };

    window.addEventListener('keydown', handleKeyDownEvent);
    return () => window.removeEventListener('keydown', handleKeyDownEvent);
  }, [handleKeyDown]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const handleTouchStartEvent = (event: TouchEvent) => {
      event.preventDefault();
      handleTouchStart(event);
    };

    const handleTouchEndEvent = (event: TouchEvent) => {
      event.preventDefault();
      handleTouchEnd(event);
    };

    canvas.addEventListener('touchstart', handleTouchStartEvent, { passive: false });
    canvas.addEventListener('touchend', handleTouchEndEvent, { passive: false });

    return () => {
      canvas.removeEventListener('touchstart', handleTouchStartEvent);
      canvas.removeEventListener('touchend', handleTouchEndEvent);
    };
  }, [handleTouchStart, handleTouchEnd]);

  return (
    <div className="relative w-full h-screen bg-gradient-to-b from-slate-900 to-slate-800 overflow-hidden">
      <canvas
        ref={canvasRef}
        className="block w-full h-full"
        style={{ touchAction: 'none' }}
      />
      
      <GameUI gameState={gameState} onRestart={resetGame} />
      
      <MobileControls
        onMoveLeft={moveLeft}
        onMoveRight={moveRight}
        onJump={jump}
        isVisible={gameState.isPlaying && !gameState.isGameOver}
      />
    </div>
  );
};