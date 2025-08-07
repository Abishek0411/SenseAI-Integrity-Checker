import React, { useState, useCallback, useRef, useEffect } from 'react';
import { Card } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { useMonitoring } from '@/context/MonitoringContext';
import { AlertTriangle, Copy, Keyboard } from 'lucide-react';

export function AnswerBox() {
  const { state, addFlag, addAnswerSnapshot } = useMonitoring();
  const [answer, setAnswer] = useState('');
  const [typingSpeed, setTypingSpeed] = useState(0);
  const lastKeystroke = useRef<number>(0);
  const lastLength = useRef<number>(0);
  const pasteDetected = useRef<boolean>(false);

  const detectSuspiciousActivity = useCallback((newContent: string, timeDelta: number) => {
    const lengthDiff = newContent.length - lastLength.current;
    
    // Detect paste burst
    if (lengthDiff > 100 && timeDelta < 2000 && !pasteDetected.current) {
      addFlag({
        type: 'PASTE_BURST',
        confidence: 0.9,
        evidence: `Answer jumped ${lengthDiff} characters in ${(timeDelta / 1000).toFixed(1)}s`,
        timestamp: Date.now() - (state.currentSession?.startTime || 0),
        severity: lengthDiff > 300 ? 'critical' : 'medium',
      });
    }

    // Detect unusual typing patterns
    const currentTypingSpeed = lengthDiff / (timeDelta / 1000);
    if (currentTypingSpeed > 10 && timeDelta > 500) {
      addFlag({
        type: 'TYPING_PATTERN',
        confidence: 0.7,
        evidence: `Unusual typing speed: ${currentTypingSpeed.toFixed(1)} chars/sec`,
        timestamp: Date.now() - (state.currentSession?.startTime || 0),
        severity: 'low',
      });
    }

    setTypingSpeed(currentTypingSpeed);
    lastLength.current = newContent.length;
    pasteDetected.current = false;
  }, [addFlag, state.currentSession?.startTime]);

  const handleContentChange = useCallback((newContent: string) => {
    if (!state.isMonitoring) return;

    const now = Date.now();
    const timeDelta = now - lastKeystroke.current;
    
    if (lastKeystroke.current > 0) {
      detectSuspiciousActivity(newContent, timeDelta);
    }

    // Add answer snapshot
    addAnswerSnapshot({
      timestamp: now - (state.currentSession?.startTime || 0),
      content: newContent,
      length: newContent.length,
      typingSpeed,
    });

    lastKeystroke.current = now;
    setAnswer(newContent);
  }, [state.isMonitoring, state.currentSession?.startTime, detectSuspiciousActivity, addAnswerSnapshot, typingSpeed]);

  const handlePaste = useCallback((e: React.ClipboardEvent) => {
    if (!state.isMonitoring) return;
    
    pasteDetected.current = true;
    const pastedText = e.clipboardData.getData('text');
    
    if (pastedText.length > 50) {
      addFlag({
        type: 'PASTE_BURST',
        confidence: 0.95,
        evidence: `Large paste operation detected: ${pastedText.length} characters`,
        timestamp: Date.now() - (state.currentSession?.startTime || 0),
        severity: pastedText.length > 200 ? 'critical' : 'medium',
      });
    }
  }, [state.isMonitoring, state.currentSession?.startTime, addFlag]);

  const getTypingStatus = () => {
    if (typingSpeed === 0) return { color: 'text-muted-foreground', status: 'Ready' };
    if (typingSpeed < 3) return { color: 'text-monitor-typing-normal', status: 'Normal' };
    if (typingSpeed < 8) return { color: 'text-alert-warning', status: 'Fast' };
    return { color: 'text-monitor-typing-suspicious', status: 'Suspicious' };
  };

  const typingStatus = getTypingStatus();

  return (
    <Card className="p-6 bg-card border-border">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-foreground">Assessment Answer</h3>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 text-sm">
            <Keyboard className="h-4 w-4" />
            <span className="text-muted-foreground">Typing Speed:</span>
            <span className={typingStatus.color}>
              {typingSpeed.toFixed(1)} cps - {typingStatus.status}
            </span>
          </div>
          {answer.length > 0 && (
            <div className="text-sm text-muted-foreground">
              {answer.length} characters
            </div>
          )}
        </div>
      </div>

      <div className="relative">
        <Textarea
          value={answer}
          onChange={(e) => handleContentChange(e.target.value)}
          onPaste={handlePaste}
          placeholder={
            state.isMonitoring
              ? "Begin typing your answer here. Your activity is being monitored for academic integrity..."
              : "Start a monitoring session to begin answering."
          }
          disabled={!state.isMonitoring}
          className="min-h-[300px] resize-none bg-input border-border text-foreground placeholder:text-muted-foreground"
        />
        
        {state.isMonitoring && (
          <div className="absolute top-2 right-2">
            <div className="flex items-center gap-1 px-2 py-1 bg-background/80 rounded text-xs">
              <div className="h-2 w-2 bg-alert-critical rounded-full animate-pulse" />
              <span className="text-muted-foreground">MONITORED</span>
            </div>
          </div>
        )}
      </div>

      {pasteDetected.current && (
        <div className="mt-2 flex items-center gap-2 text-sm text-alert-warning">
          <Copy className="h-4 w-4" />
          <span>Paste operation detected</span>
        </div>
      )}
    </Card>
  );
}