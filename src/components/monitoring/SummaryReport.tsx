import React from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useMonitoring } from '@/context/MonitoringContext';
import { 
  TrendingUp, 
  AlertTriangle, 
  Clock, 
  Eye, 
  Camera, 
  Mic,
  Download,
  Shield
} from 'lucide-react';

export function SummaryReport() {
  const { state } = useMonitoring();

  if (!state.currentSession || state.isMonitoring) {
    return null;
  }

  const session = state.currentSession;
  const duration = session.endTime 
    ? session.endTime - session.startTime 
    : Date.now() - session.startTime;

  const formatDuration = (ms: number) => {
    const minutes = Math.floor(ms / 60000);
    const seconds = Math.floor((ms % 60000) / 1000);
    return `${minutes}m ${seconds}s`;
  };

  const criticalFlags = session.flags.filter(f => f.severity === 'critical').length;
  const mediumFlags = session.flags.filter(f => f.severity === 'medium').length;
  const lowFlags = session.flags.filter(f => f.severity === 'low').length;

  const getRiskLevel = () => {
    if (criticalFlags > 0) return { level: 'High Risk', color: 'text-alert-critical' };
    if (mediumFlags > 2) return { level: 'Medium Risk', color: 'text-alert-warning' };
    if (session.flags.length > 5) return { level: 'Low Risk', color: 'text-alert-warning' };
    return { level: 'Low Risk', color: 'text-alert-success' };
  };

  const riskAssessment = getRiskLevel();

  const flagTypes = session.flags.reduce((acc, flag) => {
    acc[flag.type] = (acc[flag.type] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const exportReport = () => {
    const reportData = {
      sessionId: session.sessionId,
      duration: formatDuration(duration),
      totalFlags: session.flags.length,
      riskLevel: riskAssessment.level,
      flagBreakdown: {
        critical: criticalFlags,
        medium: mediumFlags,
        low: lowFlags,
      },
      flagTypes,
      flags: session.flags.map(flag => ({
        type: flag.type,
        severity: flag.severity,
        confidence: flag.confidence,
        evidence: flag.evidence,
        timestamp: flag.timestamp,
      })),
      generatedAt: new Date().toISOString(),
    };

    const blob = new Blob([JSON.stringify(reportData, null, 2)], { 
      type: 'application/json' 
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `senseguard-report-${session.sessionId}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <Card className="p-6 bg-card border-border">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <Shield className="h-6 w-6 text-primary" />
          <h3 className="text-xl font-semibold text-foreground">Session Summary Report</h3>
        </div>
        <Button onClick={exportReport} variant="outline">
          <Download className="h-4 w-4 mr-2" />
          Export Report
        </Button>
      </div>

      {/* Overview Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <div className="text-center p-4 bg-timeline-bg rounded-lg">
          <Clock className="h-8 w-8 mx-auto mb-2 text-primary" />
          <div className="text-2xl font-bold text-foreground">{formatDuration(duration)}</div>
          <div className="text-sm text-muted-foreground">Session Duration</div>
        </div>
        
        <div className="text-center p-4 bg-timeline-bg rounded-lg">
          <AlertTriangle className="h-8 w-8 mx-auto mb-2 text-alert-warning" />
          <div className="text-2xl font-bold text-foreground">{session.flags.length}</div>
          <div className="text-sm text-muted-foreground">Total Flags</div>
        </div>
        
        <div className="text-center p-4 bg-timeline-bg rounded-lg">
          <TrendingUp className="h-8 w-8 mx-auto mb-2 text-alert-info" />
          <div className={`text-2xl font-bold ${riskAssessment.color}`}>
            {riskAssessment.level.split(' ')[0]}
          </div>
          <div className="text-sm text-muted-foreground">Risk Level</div>
        </div>
        
        <div className="text-center p-4 bg-timeline-bg rounded-lg">
          <Eye className="h-8 w-8 mx-auto mb-2 text-monitor-webcam" />
          <div className="text-2xl font-bold text-foreground">
            {Math.round((1 - (session.flags.filter(f => f.type.includes('GAZE') || f.type.includes('FACE')).length / Math.max(duration / 30000, 1))) * 100)}%
          </div>
          <div className="text-sm text-muted-foreground">Focus Score</div>
        </div>
      </div>

      {/* Risk Assessment */}
      <div className="mb-6 p-4 bg-timeline-bg rounded-lg border border-border">
        <h4 className="font-semibold text-foreground mb-3">Risk Assessment</h4>
        <div className="flex items-center justify-between">
          <div>
            <div className={`text-lg font-bold ${riskAssessment.color}`}>
              {riskAssessment.level}
            </div>
            <p className="text-sm text-muted-foreground">
              Based on {session.flags.length} detected flags and behavioral patterns
            </p>
          </div>
          <div className="grid grid-cols-3 gap-4 text-center">
            <div>
              <div className="text-xl font-bold text-alert-critical">{criticalFlags}</div>
              <div className="text-xs text-muted-foreground">Critical</div>
            </div>
            <div>
              <div className="text-xl font-bold text-alert-warning">{mediumFlags}</div>
              <div className="text-xs text-muted-foreground">Medium</div>
            </div>
            <div>
              <div className="text-xl font-bold text-alert-success">{lowFlags}</div>
              <div className="text-xs text-muted-foreground">Low</div>
            </div>
          </div>
        </div>
      </div>

      {/* Flag Type Breakdown */}
      {Object.keys(flagTypes).length > 0 && (
        <div className="mb-6">
          <h4 className="font-semibold text-foreground mb-3">Flag Type Breakdown</h4>
          <div className="space-y-2">
            {Object.entries(flagTypes).map(([type, count]) => (
              <div key={type} className="flex items-center justify-between p-2 bg-timeline-bg rounded">
                <span className="text-sm text-foreground">
                  {type.replace('_', ' ').toLowerCase().replace(/\b\w/g, l => l.toUpperCase())}
                </span>
                <span className="text-sm font-medium text-muted-foreground">{count}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Monitoring Coverage */}
      <div>
        <h4 className="font-semibold text-foreground mb-3">Monitoring Coverage</h4>
        <div className="grid grid-cols-3 gap-4">
          <div className="flex items-center gap-2 p-3 bg-timeline-bg rounded">
            <Camera className="h-5 w-5 text-monitor-webcam" />
            <div>
              <div className="text-sm font-medium text-foreground">Webcam</div>
              <div className="text-xs text-alert-success">Active</div>
            </div>
          </div>
          <div className="flex items-center gap-2 p-3 bg-timeline-bg rounded">
            <Mic className="h-5 w-5 text-monitor-mic" />
            <div>
              <div className="text-sm font-medium text-foreground">Microphone</div>
              <div className="text-xs text-alert-success">Active</div>
            </div>
          </div>
          <div className="flex items-center gap-2 p-3 bg-timeline-bg rounded">
            <AlertTriangle className="h-5 w-5 text-alert-info" />
            <div>
              <div className="text-sm font-medium text-foreground">Behavior</div>
              <div className="text-xs text-alert-success">Monitored</div>
            </div>
          </div>
        </div>
      </div>
    </Card>
  );
}