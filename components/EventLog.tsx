import React from 'react';
import { DetectedEvent, IncidentType, IncidentStatus } from '../types';
import { AlertTriangle, Flame, ShieldAlert, Skull, Activity, Clock, CheckCircle, XCircle } from 'lucide-react';

interface EventLogProps {
  events: DetectedEvent[];
  onEventClick: (timestamp: number) => void;
  onStatusUpdate: (id: string, status: IncidentStatus) => void;
}

const getIconForType = (type: IncidentType) => {
  switch (type) {
    case IncidentType.FIRE: return <Flame className="text-orange-500" />;
    case IncidentType.ACCIDENT: return <Activity className="text-red-500" />;
    case IncidentType.WEAPON: return <ShieldAlert className="text-yellow-500" />;
    case IncidentType.UNCONSCIOUS: return <Skull className="text-purple-500" />;
    case IncidentType.ROBBERY: return <AlertTriangle className="text-red-600" />;
    default: return <AlertTriangle className="text-gray-400" />;
  }
};

const getStatusColor = (status: IncidentStatus) => {
  switch (status) {
    case IncidentStatus.NEW: return 'bg-red-500/20 text-red-300 border-red-500/30';
    case IncidentStatus.INVESTIGATING: return 'bg-yellow-500/20 text-yellow-300 border-yellow-500/30';
    case IncidentStatus.RESOLVED: return 'bg-green-500/20 text-green-300 border-green-500/30';
    case IncidentStatus.DISMISSED: return 'bg-gray-500/20 text-gray-400 border-gray-500/30';
  }
};

export const EventLog: React.FC<EventLogProps> = ({ events, onEventClick, onStatusUpdate }) => {
  if (events.length === 0) {
    return (
      <div className="h-full flex flex-col items-center justify-center text-slate-500 p-8 text-center border-l border-slate-800 bg-slate-900/50">
        <CheckCircle className="w-12 h-12 mb-3 opacity-50" />
        <p>No active threats detected in this footage.</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full bg-slate-900 border-l border-slate-800 w-full lg:w-96 overflow-hidden">
      <div className="p-4 border-b border-slate-800 bg-slate-900 z-10">
        <h2 className="text-lg font-bold text-white flex items-center gap-2">
          <AlertTriangle className="w-5 h-5 text-red-500" />
          Detected Incidents
          <span className="ml-auto bg-red-600 text-white text-xs px-2 py-0.5 rounded-full">
            {events.length}
          </span>
        </h2>
      </div>
      
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {events.map((event) => (
          <div 
            key={event.id}
            className={`relative group bg-slate-850 rounded-lg p-4 border border-slate-700 hover:border-primary-500 transition-all cursor-pointer shadow-sm hover:shadow-md ${event.status === IncidentStatus.DISMISSED ? 'opacity-50' : ''}`}
            onClick={() => onEventClick(event.timestamp)}
          >
            <div className="flex justify-between items-start mb-2">
              <div className="flex items-center gap-2">
                {getIconForType(event.type)}
                <span className="font-semibold text-white">{event.type}</span>
              </div>
              <span className="text-xs font-mono text-slate-400 flex items-center gap-1 bg-slate-800 px-2 py-1 rounded">
                <Clock className="w-3 h-3" />
                {new Date(event.timestamp * 1000).toISOString().substr(14, 5)}
              </span>
            </div>
            
            <p className="text-sm text-slate-300 mb-3 line-clamp-2">
              {event.description}
            </p>

            <div className="flex items-center justify-between mt-3 pt-3 border-t border-slate-700/50">
              <span className={`text-xs px-2 py-1 rounded border ${getStatusColor(event.status)}`}>
                {event.status}
              </span>
              
              <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                {event.status !== IncidentStatus.RESOLVED && (
                   <button 
                     onClick={(e) => { e.stopPropagation(); onStatusUpdate(event.id, IncidentStatus.RESOLVED); }}
                     className="p-1 hover:bg-green-500/20 rounded text-green-400"
                     title="Mark Resolved"
                   >
                     <CheckCircle className="w-4 h-4" />
                   </button>
                )}
                {event.status !== IncidentStatus.DISMISSED && (
                  <button 
                    onClick={(e) => { e.stopPropagation(); onStatusUpdate(event.id, IncidentStatus.DISMISSED); }}
                    className="p-1 hover:bg-red-500/20 rounded text-red-400"
                    title="Dismiss"
                  >
                    <XCircle className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
