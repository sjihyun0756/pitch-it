// src/components/DebugPanel.tsx

import React, { useState } from 'react';
import { ChevronUp, ChevronDown, Bug } from 'lucide-react';

interface DebugPanelProps {
  debugInfo: string[];
  connectionStatus: string;
  participants: string[];
  myKey: string;
  remoteStreamsCount: number;
  order: number[];
  currentSpeakerIndex?: number;
  countdown?: number;
  isPresentationActive?: boolean;
  meetingCompleted?: boolean;
}

export const DebugPanel: React.FC<DebugPanelProps> = ({
  debugInfo,
  connectionStatus,
  participants,
  myKey,
  remoteStreamsCount,
  order,
  currentSpeakerIndex = 0,
  countdown = 0,
  isPresentationActive = false,
  meetingCompleted = false,
}) => {
  const [isOpen, setIsOpen] = useState(true);
  const [filter, setFilter] = useState<'all' | 'errors' | 'connections'>('all');

  const filteredLogs = debugInfo.filter((log) => {
    if (filter === 'all') return true;
    if (filter === 'errors') return log.includes('ERROR');
    if (filter === 'connections')
      return (
        log.includes('connect') ||
        log.includes('offer') ||
        log.includes('answer')
      );
    return true;
  });

  return (
    <div className="fixed bottom-0 right-0 w-96 bg-gray-900 text-white text-xs rounded-tl-lg shadow-lg z-50">
      <div
        className="flex items-center justify-between px-3 py-2 bg-gray-800 cursor-pointer rounded-tl-lg"
        onClick={() => setIsOpen(!isOpen)}
      >
        <div className="flex items-center gap-2">
          <Bug className="w-4 h-4" />
          <span className="font-semibold">Debug Panel</span>
        </div>
        {isOpen ? (
          <ChevronDown className="w-4 h-4" />
        ) : (
          <ChevronUp className="w-4 h-4" />
        )}
      </div>

      {isOpen && (
        <>
          {/* 상태 요약 */}
          <div className="px-3 py-2 bg-gray-850 border-b border-gray-700">
            <div className="grid grid-cols-2 gap-2">
              <div>
                <span className="text-gray-400">Status:</span>{' '}
                <span
                  className={`font-semibold ${
                    connectionStatus === 'connected'
                      ? 'text-green-400'
                      : connectionStatus === 'connecting'
                        ? 'text-yellow-400'
                        : 'text-red-400'
                  }`}
                >
                  {connectionStatus}
                </span>
              </div>
              <div>
                <span className="text-gray-400">My ID:</span>{' '}
                <span className="font-mono">{myKey || 'N/A'}</span>
              </div>
              <div>
                <span className="text-gray-400">Participants:</span>{' '}
                <span>{participants.length}</span>
              </div>
              <div>
                <span className="text-gray-400">Remote Streams:</span>{' '}
                <span>{remoteStreamsCount}</span>
              </div>
              <div>
                <span className="text-gray-400">Order:</span>{' '}
                <span className="font-mono">{order.length > 0 ? order.join(', ') : 'N/A'}</span>
              </div>
              <div>
                <span className="text-gray-400">Presentation:</span>{' '}
                <span className={`font-semibold ${
                  meetingCompleted ? 'text-green-400' : 
                  isPresentationActive ? 'text-blue-400' : 'text-gray-400'
                }`}>
                  {meetingCompleted ? 'Completed' : 
                   isPresentationActive ? 'Active' : 'Waiting'}
                </span>
              </div>
              {isPresentationActive && (
                <>
                  <div>
                    <span className="text-gray-400">Current Speaker:</span>{' '}
                    <span className="font-mono">{order[currentSpeakerIndex] || 'N/A'}</span>
                  </div>
                  <div>
                    <span className="text-gray-400">Speaker Time:</span>{' '}
                    <span className="font-mono">{Math.floor(countdown / 60)}:{(countdown % 60).toString().padStart(2, '0')}</span>
                  </div>
                </>
              )}
            </div>
          </div>

          {/* 필터 버튼 */}
          <div className="px-3 py-2 flex gap-2 border-b border-gray-700">
            <button
              onClick={() => setFilter('all')}
              className={`px-2 py-1 rounded ${filter === 'all' ? 'bg-blue-600' : 'bg-gray-700'}`}
            >
              All
            </button>
            <button
              onClick={() => setFilter('errors')}
              className={`px-2 py-1 rounded ${filter === 'errors' ? 'bg-red-600' : 'bg-gray-700'}`}
            >
              Errors
            </button>
            <button
              onClick={() => setFilter('connections')}
              className={`px-2 py-1 rounded ${filter === 'connections' ? 'bg-green-600' : 'bg-gray-700'}`}
            >
              Connections
            </button>
          </div>

          {/* 로그 */}
          <div className="h-64 overflow-y-auto p-3 font-mono">
            {filteredLogs.length === 0 ? (
              <div className="text-gray-500">No logs to display</div>
            ) : (
              filteredLogs.map((log, index) => (
                <div
                  key={index}
                  className={`mb-1 ${
                    log.includes('ERROR')
                      ? 'text-red-400'
                      : log.includes('SUCCESS') || log.includes('connected')
                        ? 'text-green-400'
                        : log.includes('WARNING')
                          ? 'text-yellow-400'
                          : 'text-gray-300'
                  }`}
                >
                  {log}
                </div>
              ))
            )}
          </div>
        </>
      )}
    </div>
  );
};
