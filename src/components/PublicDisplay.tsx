import React, { useMemo, useEffect, useState } from 'react';
import { useCompetitionStore } from '../store';
import { calculateTeamTotals, calculateStationRankings, getStationProgress } from '../calculations';

interface PublicDisplayProps {
  onBack: () => void;
}

export const PublicDisplay: React.FC<PublicDisplayProps> = ({ onBack }) => {
  const store = useCompetitionStore();
  const [autoRefresh, setAutoRefresh] = useState(true);

  const teamTotals = useMemo(
    () => calculateTeamTotals(store.teams, store.stations, store.results),
    [store.teams, store.stations, store.results]
  );

  const stationProgress = useMemo(
    () =>
      store.stations.map((station) =>
        getStationProgress(station.id, store.teams, store.results)
      ),
    [store.stations, store.teams, store.results]
  );

  // Auto-refresh every 2 seconds
  useEffect(() => {
    if (!autoRefresh) return;
    const interval = setInterval(() => {
      // Component will re-render due to store changes
    }, 2000);
    return () => clearInterval(interval);
  }, [autoRefresh]);

  return (
    <div className="min-h-screen bg-gradient-to-b from-amber-900 via-amber-800 to-amber-900 p-4 text-white">
      {/* Board Game Styled Background */}
      <div className="absolute inset-0 opacity-5 pointer-events-none">
        <div className="absolute inset-0" style={{
          backgroundImage: 'repeating-linear-gradient(45deg, transparent, transparent 10px, rgba(255,255,255,.1) 10px, rgba(255,255,255,.1) 20px)'
        }} />
      </div>

      <div className="max-w-7xl mx-auto relative z-10">
        {/* Header */}
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-5xl font-black drop-shadow-lg" style={{ textShadow: '4px 4px 0 rgba(0,0,0,0.5)' }}>
            🎲 COMPETITION SCOREBOARD 🎲
          </h1>
          <button
            onClick={onBack}
            className="px-4 py-2 bg-red-600 text-white rounded-lg font-bold hover:bg-red-700 text-sm"
          >
            Exit
          </button>
        </div>

        {/* Live Leaderboard - Large Display */}
        <div className="bg-gradient-to-r from-yellow-300 via-orange-300 to-yellow-300 rounded-2xl shadow-2xl p-6 border-8 border-yellow-500 mb-6">
          <h2 className="text-4xl font-black text-amber-900 mb-4 drop-shadow-md">
            🏆 LIVE LEADERBOARD 🏆
          </h2>

          <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
            {teamTotals.slice(0, 4).map((team, idx) => {
              const medalEmoji = ['🥇', '🥈', '🥉', '🎖️'][idx];
              const bgColor = [
                'bg-yellow-100',
                'bg-gray-100',
                'bg-orange-100',
                'bg-blue-100',
              ][idx];

              return (
                <div
                  key={team.teamId}
                  className={`${bgColor} rounded-xl p-4 border-4 border-amber-800 text-amber-900 text-center transform hover:scale-105 transition`}
                >
                  <div className="text-5xl mb-2">{medalEmoji}</div>
                  <h3 className="text-2xl font-black mb-2">{team.teamName}</h3>
                  <p className="text-4xl font-black text-orange-600">{team.totalPoints}</p>
                  <p className="text-sm font-semibold mt-2">POINTS</p>
                </div>
              );
            })}
          </div>

          {/* Extended Rankings */}
          {teamTotals.length > 4 && (
            <div className="mt-4 grid grid-cols-2 md:grid-cols-4 gap-2">
              {teamTotals.slice(4).map((team) => (
                <div
                  key={team.teamId}
                  className="bg-white rounded p-3 border-2 border-amber-800 text-amber-900 text-center"
                >
                  <p className="font-bold text-lg">#{team.overallRank}</p>
                  <p className="text-sm font-semibold">{team.teamName}</p>
                  <p className="font-bold text-orange-600">{team.totalPoints} pts</p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Station Progress Grid */}
        <div className="mb-6">
          <h2 className="text-3xl font-black text-yellow-300 mb-4 drop-shadow-md" style={{ textShadow: '2px 2px 0 rgba(0,0,0,0.5)' }}>
            📍 STATION PROGRESS 📍
          </h2>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {store.stations.map((station, idx) => {
              const progress = stationProgress[idx];
              const isComplete = progress.complete;
              const percentage = (progress.entered / progress.total) * 100;

              return (
                <div
                  key={station.id}
                  className={`rounded-lg p-4 border-4 transform transition ${
                    isComplete
                      ? 'bg-green-400 border-green-600 scale-105'
                      : 'bg-orange-300 border-orange-600'
                  }`}
                >
                  <h3 className="font-black text-lg mb-2 text-amber-900">{station.name}</h3>
                  <div className="w-full bg-amber-900 rounded-full h-4 mb-2 overflow-hidden">
                    <div
                      className={`h-full transition-all ${
                        isComplete ? 'bg-green-600' : 'bg-blue-500'
                      }`}
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                  <p className="text-sm font-bold text-amber-900 text-center">
                    {progress.entered}/{progress.total}
                  </p>
                  {isComplete && (
                    <p className="text-lg text-center font-black text-green-700 mt-1">✓</p>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Legend and Info */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
          <div className="bg-amber-700 rounded-lg p-4 border-4 border-yellow-400">
            <h3 className="font-black text-lg mb-2 text-yellow-300">LEGEND</h3>
            <div className="space-y-1 text-yellow-100">
              <p>🏠 House = 2x Points at that station</p>
              <p>🏨 Hotel = 3x Points at that station</p>
              <p>🥇 1st Place = 7 Points</p>
              <p>🥈 2nd Place = 6 Points</p>
              <p>📊 Points calculated live as results enter</p>
            </div>
          </div>

          <div className="bg-amber-700 rounded-lg p-4 border-4 border-yellow-400">
            <h3 className="font-black text-lg mb-2 text-yellow-300">AUTO-REFRESH</h3>
            <label className="flex items-center gap-2 text-yellow-100 cursor-pointer">
              <input
                type="checkbox"
                checked={autoRefresh}
                onChange={(e) => setAutoRefresh(e.target.checked)}
                className="w-5 h-5"
              />
              <span className="font-semibold">Refresh every 2 seconds</span>
            </label>
            <p className="mt-2 text-xs text-yellow-200">
              Last update: {new Date().toLocaleTimeString()}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};