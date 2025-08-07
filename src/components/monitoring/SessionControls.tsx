import React from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { useMonitoring } from '@/context/MonitoringContext';
import { Play, Square, Shield, Clock } from 'lucide-react';

export function SessionControls() {
  const { state, startSession, endSession } = useMonitoring();

  const formatDuration = (startTime: number) => {
    const duration = Math.floor((Date.now() - startTime) / 1000);
    const minutes = Math.floor(duration / 60);
    const seconds = duration % 60;
    return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  };

  return (
    <Card className="p-6 bg-card border-border">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <Shield className="h-6 w-6 text-primary" />
            <h2 className="text-xl font-semibold text-foreground">SenseGuard Monitor</h2>
          </div>
          {state.currentSession && (
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Clock className="h-4 w-4" />
              <span className="font-mono">
                {formatDuration(state.currentSession.startTime)}
              </span>
            </div>
          )}
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <div className={`h-2 w-2 rounded-full ${
              state.isMonitoring ? 'bg-alert-success' : 'bg-muted'
            }`} />
            <span className="text-sm text-muted-foreground">
              {state.isMonitoring ? 'Active' : 'Inactive'}
            </span>
          </div>

          {!state.isMonitoring ? (
            <Button 
              onClick={startSession}
              className="bg-gradient-success hover:opacity-90 text-white"
            >
              <Play className="h-4 w-4 mr-2" />
              Start Session
            </Button>
          ) : (
            <Button 
              onClick={endSession}
              variant="destructive"
            >
              <Square className="h-4 w-4 mr-2" />
              End Session
            </Button>
          )}
        </div>
      </div>

      {state.currentSession && (
        <div className="mt-4 pt-4 border-t border-border">
          <div className="grid grid-cols-4 gap-4 text-center">
            <div>
              <div className="text-2xl font-bold text-foreground">
                {state.currentSession.flags.length}
              </div>
              <div className="text-sm text-muted-foreground">Total Flags</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-alert-critical">
                {state.currentSession.flags.filter(f => f.severity === 'critical').length}
              </div>
              <div className="text-sm text-muted-foreground">Critical</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-alert-warning">
                {state.currentSession.flags.filter(f => f.severity === 'medium').length}
              </div>
              <div className="text-sm text-muted-foreground">Warning</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-alert-success">
                {state.currentSession.flags.filter(f => f.severity === 'low').length}
              </div>
              <div className="text-sm text-muted-foreground">Low Risk</div>
            </div>
          </div>
        </div>
      )}
    </Card>
  );
}