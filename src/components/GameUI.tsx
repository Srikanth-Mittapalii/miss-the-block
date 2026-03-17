import React from 'react';
import { GameState } from '../types/game';

interface GameUIProps {
  gameState: GameState;
  onRestart: () => void;
}

export const GameUI: React.FC<GameUIProps> = ({ gameState, onRestart }) => {
  return (
    <>
      {/* Score Display */}
      <div className="absolute top-4 left-4 z-10">
        <div className="bg-black/60 backdrop-blur-sm px-6 py-3 rounded-xl">
          <div className="text-2xl font-bold text-emerald-400">
            Score: {Math.floor(gameState.score)}
          </div>
        </div>
      </div>

      {/* Game Over Modal */}
      {gameState.isGameOver && (
        <div className="absolute inset-0 flex items-center justify-center z-50 bg-black/50 backdrop-blur-sm">
          <div className="bg-slate-800/95 backdrop-blur-md p-8 rounded-2xl shadow-2xl border border-slate-600/50 max-w-md w-full mx-4">
            <div className="text-center">
              <div className="text-3xl font-bold text-white mb-2">
                Game Over!
              </div>
              <div className="text-xl text-emerald-400 mb-6">
                Final Score: {Math.floor(gameState.score)}
              </div>
              <button
                onClick={onRestart}
                className="bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 
                         text-white font-bold py-3 px-8 rounded-xl transition-all duration-200 
                         transform hover:scale-105 active:scale-95 shadow-lg hover:shadow-xl"
              >
                Play Again
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Start Screen */}
      {!gameState.isPlaying && !gameState.isGameOver && (
        <div className="absolute inset-0 flex items-center justify-center z-50 bg-black/50 backdrop-blur-sm">
          <div className="bg-slate-800/95 backdrop-blur-md p-8 rounded-2xl shadow-2xl border border-slate-600/50 max-w-md w-full mx-4">
            <div className="text-center">
              <div className="text-4xl font-bold text-white mb-4">
                Temple Run 3D
              </div>
              <div className="text-lg text-slate-300 mb-6">
                Use arrow keys or WASD to move and jump.<br/>
                On mobile, swipe to control!
              </div>
              <button
                onClick={onRestart}
                className="bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 
                         text-white font-bold py-3 px-8 rounded-xl transition-all duration-200 
                         transform hover:scale-105 active:scale-95 shadow-lg hover:shadow-xl"
              >
                Start Game
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};