import React, { useRef, useEffect, useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useMonitoring } from '@/context/MonitoringContext';
import { Mic, MicOff, Volume2, MessageSquare } from 'lucide-react';

export function MicrophoneMonitor() {
  const { state, setMicStatus, addFlag } = useMonitoring();
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [volume, setVolume] = useState(0);
  const [isListening, setIsListening] = useState(false);
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const animationFrameRef = useRef<number>();

  const analyzeAudio = () => {
    if (!analyserRef.current) return;

    const bufferLength = analyserRef.current.frequencyBinCount;
    const dataArray = new Uint8Array(bufferLength);
    analyserRef.current.getByteFrequencyData(dataArray);

    // Calculate volume level
    const sum = dataArray.reduce((acc, value) => acc + value, 0);
    const avgVolume = sum / bufferLength;
    const normalizedVolume = avgVolume / 255;

    setVolume(normalizedVolume);

    // Detect noise spikes
    if (normalizedVolume > 0.3 && state.isMonitoring) {
      addFlag({
        type: 'NOISE_SPIKE',
        confidence: Math.min(normalizedVolume, 1),
        evidence: `Background noise detected: ${(normalizedVolume * 100).toFixed(1)}% volume`,
        timestamp: Date.now() - (state.currentSession?.startTime || 0),
        severity: normalizedVolume > 0.6 ? 'medium' : 'low',
      });
    }

    // Simulate voice detection
    if (normalizedVolume > 0.2 && Math.random() < 0.1 && state.isMonitoring) {
      addFlag({
        type: 'VOICE_DETECTED',
        confidence: 0.8,
        evidence: 'Human voice detected in background audio',
        timestamp: Date.now() - (state.currentSession?.startTime || 0),
        severity: 'medium',
        audioTranscript: 'Simulated transcript: "Can you help me with this question?"',
      });
    }

    animationFrameRef.current = requestAnimationFrame(analyzeAudio);
  };

  const startMicrophone = async () => {
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({ audio: true });
      setStream(mediaStream);

      // Set up audio analysis
      audioContextRef.current = new AudioContext();
      const source = audioContextRef.current.createMediaStreamSource(mediaStream);
      analyserRef.current = audioContextRef.current.createAnalyser();
      analyserRef.current.fftSize = 256;
      
      source.connect(analyserRef.current);
      
      setMicStatus(true);
      setIsListening(true);
      analyzeAudio();
    } catch (error) {
      console.error('Error accessing microphone:', error);
    }
  };

  const stopMicrophone = () => {
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
      setStream(null);
    }
    
    if (audioContextRef.current) {
      audioContextRef.current.close();
      audioContextRef.current = null;
    }
    
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
    }
    
    analyserRef.current = null;
    setMicStatus(false);
    setIsListening(false);
    setVolume(0);
  };

  useEffect(() => {
    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, []);

  const getVolumeColor = () => {
    if (volume < 0.1) return 'bg-muted';
    if (volume < 0.3) return 'bg-monitor-mic';
    if (volume < 0.6) return 'bg-alert-warning';
    return 'bg-alert-critical';
  };

  const getStatusText = () => {
    if (!state.micActive) return 'Inactive';
    if (volume < 0.1) return 'Silent';
    if (volume < 0.3) return 'Low noise';
    if (volume < 0.6) return 'Moderate noise';
    return 'High noise';
  };

  return (
    <Card className="p-6 bg-card border-border">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-foreground">Microphone Monitor</h3>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 text-sm">
            <Volume2 className="h-4 w-4" />
            <span className="text-muted-foreground">Status:</span>
            <span className={volume > 0.3 ? 'text-alert-warning' : 'text-monitor-mic'}>
              {getStatusText()}
            </span>
          </div>
          <div className="flex items-center gap-2 text-sm">
            <MessageSquare className="h-4 w-4" />
            <span className="text-muted-foreground">Level:</span>
            <span className="font-mono">{(volume * 100).toFixed(0)}%</span>
          </div>
        </div>
      </div>

      {/* Volume Visualization */}
      <div className="mb-6">
        <div className="flex items-center gap-2 mb-2">
          <span className="text-sm text-muted-foreground">Audio Level</span>
          {state.micActive && state.isMonitoring && (
            <div className="flex items-center gap-1 px-2 py-1 bg-alert-info/20 rounded text-xs text-alert-info">
              <div className="h-2 w-2 bg-alert-info rounded-full animate-pulse" />
              <span>LISTENING</span>
            </div>
          )}
        </div>
        
        <div className="relative bg-timeline-track rounded-full h-4 overflow-hidden">
          <div 
            className={`h-full transition-all duration-75 ${getVolumeColor()}`}
            style={{ width: `${volume * 100}%` }}
          />
          
          {/* Threshold markers */}
          <div className="absolute top-0 left-1/4 w-px h-full bg-border" />
          <div className="absolute top-0 left-1/2 w-px h-full bg-border" />
          <div className="absolute top-0 left-3/4 w-px h-full bg-border" />
        </div>
        
        <div className="flex justify-between text-xs text-muted-foreground mt-1">
          <span>Silent</span>
          <span>Low</span>
          <span>Medium</span>
          <span>High</span>
        </div>
      </div>

      {/* Waveform Simulation */}
      <div className="mb-6">
        <div className="text-sm text-muted-foreground mb-2">Audio Waveform</div>
        <div className="flex items-end justify-center gap-1 h-16 bg-timeline-bg rounded">
          {Array.from({ length: 40 }, (_, i) => (
            <div
              key={i}
              className={`w-1 transition-all duration-100 ${getVolumeColor()}`}
              style={{
                height: `${Math.max(4, (volume + Math.sin(Date.now() / 100 + i)) * 60)}px`,
                opacity: isListening ? 0.7 + (volume * 0.3) : 0.3,
              }}
            />
          ))}
        </div>
      </div>

      <div className="flex justify-center">
        {!state.micActive ? (
          <Button onClick={startMicrophone} className="bg-gradient-primary hover:opacity-90 text-white">
            <Mic className="h-4 w-4 mr-2" />
            Enable Microphone
          </Button>
        ) : (
          <Button onClick={stopMicrophone} variant="secondary">
            <MicOff className="h-4 w-4 mr-2" />
            Disable Microphone
          </Button>
        )}
      </div>
    </Card>
  );
}