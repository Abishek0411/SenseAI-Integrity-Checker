import React, { useRef, useEffect, useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useMonitoring } from '@/context/MonitoringContext';
import { Camera, CameraOff, Eye, Users, AlertTriangle } from 'lucide-react';

export function WebcamMonitor() {
  const { state, setWebcamStatus, addFlag } = useMonitoring();
  const videoRef = useRef<HTMLVideoElement>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [faceStatus, setFaceStatus] = useState<'none' | 'single' | 'multiple'>('none');
  const [gazeStatus, setGazeStatus] = useState<'centered' | 'drifted'>('centered');

  // Simulate face detection and gaze tracking
  useEffect(() => {
    if (!state.webcamActive || !state.isMonitoring) return;

    const interval = setInterval(() => {
      // Simulate face detection results
      const faceDetection = Math.random();
      let newFaceStatus: 'none' | 'single' | 'multiple' = 'single';
      
      if (faceDetection < 0.1) {
        newFaceStatus = 'none';
        addFlag({
          type: 'FACE_ABSENT',
          confidence: 0.8,
          evidence: 'No face detected in webcam feed',
          timestamp: Date.now() - (state.currentSession?.startTime || 0),
          severity: 'medium',
        });
      } else if (faceDetection > 0.95) {
        newFaceStatus = 'multiple';
        addFlag({
          type: 'MULTIPLE_FACES',
          confidence: 0.9,
          evidence: 'Multiple faces detected in webcam feed',
          timestamp: Date.now() - (state.currentSession?.startTime || 0),
          severity: 'critical',
        });
      }

      // Simulate gaze tracking
      const gazeDetection = Math.random();
      let newGazeStatus: 'centered' | 'drifted' = 'centered';
      
      if (gazeDetection < 0.15) {
        newGazeStatus = 'drifted';
        addFlag({
          type: 'GAZE_DRIFT',
          confidence: 0.7,
          evidence: 'Student looking away from screen',
          timestamp: Date.now() - (state.currentSession?.startTime || 0),
          severity: 'low',
        });
      }

      setFaceStatus(newFaceStatus);
      setGazeStatus(newGazeStatus);
    }, 3000);

    return () => clearInterval(interval);
  }, [state.webcamActive, state.isMonitoring, state.currentSession?.startTime, addFlag]);

  const startWebcam = async () => {
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({ 
        video: { width: 640, height: 480 },
        audio: false 
      });
      
      setStream(mediaStream);
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
      }
      setWebcamStatus(true);
    } catch (error) {
      console.error('Error accessing webcam:', error);
    }
  };

  const stopWebcam = () => {
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
      setStream(null);
    }
    setWebcamStatus(false);
  };

  const getFaceStatusIcon = () => {
    switch (faceStatus) {
      case 'none':
        return <AlertTriangle className="h-4 w-4 text-alert-warning" />;
      case 'single':
        return <Camera className="h-4 w-4 text-monitor-webcam" />;
      case 'multiple':
        return <Users className="h-4 w-4 text-alert-critical" />;
    }
  };

  const getGazeStatusColor = () => {
    return gazeStatus === 'centered' ? 'text-monitor-webcam' : 'text-alert-warning';
  };

  return (
    <Card className="p-6 bg-card border-border">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-foreground">Webcam Monitor</h3>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 text-sm">
            {getFaceStatusIcon()}
            <span className="text-muted-foreground">Face:</span>
            <span className={faceStatus === 'single' ? 'text-monitor-webcam' : 'text-alert-warning'}>
              {faceStatus === 'none' ? 'Not detected' : faceStatus === 'single' ? 'Detected' : 'Multiple'}
            </span>
          </div>
          <div className="flex items-center gap-2 text-sm">
            <Eye className="h-4 w-4" />
            <span className="text-muted-foreground">Gaze:</span>
            <span className={getGazeStatusColor()}>
              {gazeStatus === 'centered' ? 'Focused' : 'Drifted'}
            </span>
          </div>
        </div>
      </div>

      <div className="relative bg-timeline-bg rounded-lg overflow-hidden h-64">
        {state.webcamActive ? (
          <video
            ref={videoRef}
            autoPlay
            muted
            playsInline
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="flex items-center justify-center h-full text-muted-foreground">
            <div className="text-center">
              <CameraOff className="h-12 w-12 mx-auto mb-2 text-muted" />
              <p>Webcam not active</p>
              <p className="text-sm">Enable to monitor face and gaze</p>
            </div>
          </div>
        )}

        {state.webcamActive && state.isMonitoring && (
          <div className="absolute top-2 left-2">
            <div className="flex items-center gap-1 px-2 py-1 bg-alert-critical/80 rounded text-xs text-white">
              <div className="h-2 w-2 bg-white rounded-full animate-pulse" />
              <span>RECORDING</span>
            </div>
          </div>
        )}
      </div>

      <div className="mt-4 flex justify-center">
        {!state.webcamActive ? (
          <Button onClick={startWebcam} className="bg-gradient-primary hover:opacity-90 text-white">
            <Camera className="h-4 w-4 mr-2" />
            Enable Webcam
          </Button>
        ) : (
          <Button onClick={stopWebcam} variant="secondary">
            <CameraOff className="h-4 w-4 mr-2" />
            Disable Webcam
          </Button>
        )}
      </div>
    </Card>
  );
}