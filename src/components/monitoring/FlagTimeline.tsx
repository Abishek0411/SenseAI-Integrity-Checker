import React, { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useMonitoring } from '@/context/MonitoringContext';
import { Flag } from '@/types/monitoring';
import { 
  AlertTriangle, 
  Eye, 
  Users, 
  Copy, 
  Volume2, 
  MessageSquare, 
  Keyboard,
  Clock,
  ChevronDown
} from 'lucide-react';

interface FlagDetailProps {
  flag: Flag;
  onReflectionRequest: (flagId: string) => void;
}

function FlagDetail({ flag, onReflectionRequest }: FlagDetailProps) {
  const [isExpanded, setIsExpanded] = useState(false);

  const getIcon = () => {
    switch (flag.type) {
      case 'PASTE_BURST': return <Copy className="h-4 w-4" />;
      case 'GAZE_DRIFT': return <Eye className="h-4 w-4" />;
      case 'FACE_ABSENT': return <AlertTriangle className="h-4 w-4" />;
      case 'MULTIPLE_FACES': return <Users className="h-4 w-4" />;
      case 'NOISE_SPIKE': return <Volume2 className="h-4 w-4" />;
      case 'VOICE_DETECTED': return <MessageSquare className="h-4 w-4" />;
      case 'TYPING_PATTERN': return <Keyboard className="h-4 w-4" />;
      default: return <AlertTriangle className="h-4 w-4" />;
    }
  };

  const getSeverityColor = () => {
    switch (flag.severity) {
      case 'critical': return 'bg-timeline-flag-critical border-timeline-flag-critical text-white';
      case 'medium': return 'bg-timeline-flag-warning border-timeline-flag-warning text-black';
      case 'low': return 'bg-timeline-flag-low border-timeline-flag-low text-white';
      default: return 'bg-muted border-border text-foreground';
    }
  };

  const formatTime = (timestamp: number) => {
    const minutes = Math.floor(timestamp / 60000);
    const seconds = Math.floor((timestamp % 60000) / 1000);
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  return (
    <div className={`border-l-4 pl-4 py-3 ${getSeverityColor().replace('bg-', 'border-')}`}>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className={`p-2 rounded ${getSeverityColor()}`}>
            {getIcon()}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h4 className="font-medium text-foreground">
                {flag.type.replace('_', ' ').toLowerCase().replace(/\b\w/g, l => l.toUpperCase())}
              </h4>
              <Badge variant="outline" className="text-xs">
                {Math.round(flag.confidence * 100)}% confidence
              </Badge>
            </div>
            <p className="text-sm text-muted-foreground">{flag.evidence}</p>
          </div>
        </div>
        
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1 text-xs text-muted-foreground">
            <Clock className="h-3 w-3" />
            {formatTime(flag.timestamp)}
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setIsExpanded(!isExpanded)}
          >
            <ChevronDown className={`h-4 w-4 transition-transform ${isExpanded ? 'rotate-180' : ''}`} />
          </Button>
        </div>
      </div>

      {isExpanded && (
        <div className="mt-4 p-4 bg-timeline-bg rounded border border-border">
          <div className="grid grid-cols-2 gap-4 mb-4">
            <div>
              <span className="text-sm font-medium text-foreground">Timestamp:</span>
              <p className="text-sm text-muted-foreground">{formatTime(flag.timestamp)}</p>
            </div>
            <div>
              <span className="text-sm font-medium text-foreground">Severity:</span>
              <p className="text-sm text-muted-foreground capitalize">{flag.severity}</p>
            </div>
          </div>
          
          {flag.audioTranscript && (
            <div className="mb-4">
              <span className="text-sm font-medium text-foreground">Audio Transcript:</span>
              <p className="text-sm text-muted-foreground mt-1 p-2 bg-card rounded">
                {flag.audioTranscript}
              </p>
            </div>
          )}

          <div className="flex gap-2">
            <Button
              size="sm"
              variant="outline"
              onClick={() => onReflectionRequest(flag.id)}
            >
              Request Reflection
            </Button>
            <Button size="sm" variant="ghost">
              Mark as Reviewed
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}

export function FlagTimeline() {
  const { state, openReflectionModal } = useMonitoring();

  if (!state.currentSession) {
    return (
      <Card className="p-6 bg-card border-border">
        <div className="text-center text-muted-foreground">
          <AlertTriangle className="h-12 w-12 mx-auto mb-4 text-muted" />
          <h3 className="text-lg font-semibold mb-2">No Active Session</h3>
          <p>Start a monitoring session to view the flag timeline.</p>
        </div>
      </Card>
    );
  }

  const sortedFlags = [...state.currentSession.flags].sort((a, b) => b.timestamp - a.timestamp);
  const sessionDuration = state.currentSession.endTime 
    ? state.currentSession.endTime - state.currentSession.startTime
    : Date.now() - state.currentSession.startTime;

  return (
    <Card className="p-6 bg-card border-border">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-semibold text-foreground">Flag Timeline</h3>
        <div className="text-sm text-muted-foreground">
          {sortedFlags.length} flags detected
        </div>
      </div>

      {/* Timeline visualization */}
      <div className="mb-6">
        <div className="relative bg-timeline-track h-4 rounded-full overflow-hidden">
          {sortedFlags.map((flag) => {
            const position = (flag.timestamp / sessionDuration) * 100;
            return (
              <div
                key={flag.id}
                className={`absolute top-0 w-2 h-full ${
                  flag.severity === 'critical' ? 'bg-timeline-flag-critical' :
                  flag.severity === 'medium' ? 'bg-timeline-flag-warning' :
                  'bg-timeline-flag-low'
                }`}
                style={{ left: `${position}%` }}
                title={`${flag.type} - ${Math.round(flag.confidence * 100)}% confidence`}
              />
            );
          })}
        </div>
        <div className="flex justify-between text-xs text-muted-foreground mt-2">
          <span>Start</span>
          <span>Current Time</span>
        </div>
      </div>

      {/* Flag details */}
      <div className="space-y-4 max-h-96 overflow-y-auto">
        {sortedFlags.length === 0 ? (
          <div className="text-center text-muted-foreground py-8">
            <h4 className="font-medium mb-2">No flags detected</h4>
            <p className="text-sm">Great! No suspicious activity has been flagged.</p>
          </div>
        ) : (
          sortedFlags.map((flag) => (
            <FlagDetail
              key={flag.id}
              flag={flag}
              onReflectionRequest={openReflectionModal}
            />
          ))
        )}
      </div>
    </Card>
  );
}