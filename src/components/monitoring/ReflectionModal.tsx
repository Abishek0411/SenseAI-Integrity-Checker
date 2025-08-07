import React, { useState, useRef } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { useMonitoring } from '@/context/MonitoringContext';
import { Mic, MicOff, Play, Square, Send, MessageSquare } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

export function ReflectionModal() {
  const { state, closeReflectionModal } = useMonitoring();
  const { toast } = useToast();
  const [isRecording, setIsRecording] = useState(false);
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const [transcript, setTranscript] = useState('');
  const [writtenResponse, setWrittenResponse] = useState('');
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        audioChunksRef.current.push(event.data);
      };

      mediaRecorder.onstop = () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/wav' });
        setAudioBlob(audioBlob);
        
        // Simulate transcription
        setTimeout(() => {
          setTranscript('Simulated transcript: I was solving this problem step by step and needed to think carefully about the approach.');
        }, 1000);

        stream.getTracks().forEach(track => track.stop());
      };

      mediaRecorder.start();
      setIsRecording(true);
      
      toast({
        title: "Recording started",
        description: "Speak clearly to explain your approach to this question.",
      });
    } catch (error) {
      console.error('Error starting recording:', error);
      toast({
        title: "Recording failed",
        description: "Could not access microphone. Please check permissions.",
        variant: "destructive",
      });
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      
      toast({
        title: "Recording stopped",
        description: "Processing audio and generating transcript...",
      });
    }
  };

  const playRecording = () => {
    if (audioBlob) {
      const audioUrl = URL.createObjectURL(audioBlob);
      const audio = new Audio(audioUrl);
      audio.play();
    }
  };

  const submitReflection = () => {
    if (!writtenResponse.trim() && !audioBlob) {
      toast({
        title: "Response required",
        description: "Please provide either a written or audio response.",
        variant: "destructive",
      });
      return;
    }

    // Submit reflection response
    toast({
      title: "Reflection submitted",
      description: "Your response has been recorded for review.",
    });

    closeReflectionModal();
    
    // Reset form
    setAudioBlob(null);
    setTranscript('');
    setWrittenResponse('');
  };

  const currentFlag = state.currentSession?.flags.find(
    flag => flag.id === state.reflectionModal.flagId
  );

  return (
    <Dialog open={state.reflectionModal.isOpen} onOpenChange={closeReflectionModal}>
      <DialogContent className="max-w-2xl bg-card border-border">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-foreground">
            <MessageSquare className="h-5 w-5 text-primary" />
            Reflection Required
          </DialogTitle>
        </DialogHeader>

        {currentFlag && (
          <div className="mb-6 p-4 bg-timeline-bg rounded border border-border">
            <h4 className="font-medium text-foreground mb-2">Flagged Activity</h4>
            <p className="text-sm text-muted-foreground mb-1">
              <strong>Type:</strong> {currentFlag.type.replace('_', ' ')}
            </p>
            <p className="text-sm text-muted-foreground">
              <strong>Evidence:</strong> {currentFlag.evidence}
            </p>
          </div>
        )}

        <div className="space-y-6">
          <div>
            <h4 className="font-medium text-foreground mb-2">
              Please explain your approach to this question
            </h4>
            <p className="text-sm text-muted-foreground mb-4">
              Provide a detailed explanation of how you solved or approached this problem. 
              This helps verify your understanding and academic integrity.
            </p>
          </div>

          {/* Audio Recording Section */}
          <div className="border border-border rounded-lg p-4">
            <h5 className="font-medium text-foreground mb-3">Audio Response (Recommended)</h5>
            
            <div className="flex items-center gap-3 mb-4">
              {!isRecording ? (
                <Button 
                  onClick={startRecording}
                  className="bg-gradient-primary hover:opacity-90 text-white"
                  disabled={!!audioBlob}
                >
                  <Mic className="h-4 w-4 mr-2" />
                  Start Recording
                </Button>
              ) : (
                <Button 
                  onClick={stopRecording}
                  variant="destructive"
                >
                  <Square className="h-4 w-4 mr-2" />
                  Stop Recording
                </Button>
              )}

              {audioBlob && (
                <Button 
                  onClick={playRecording}
                  variant="outline"
                >
                  <Play className="h-4 w-4 mr-2" />
                  Play Recording
                </Button>
              )}
            </div>

            {isRecording && (
              <div className="flex items-center gap-2 text-sm text-alert-critical">
                <div className="h-2 w-2 bg-alert-critical rounded-full animate-pulse" />
                Recording in progress...
              </div>
            )}

            {transcript && (
              <div className="mt-4 p-3 bg-card rounded border border-border">
                <h6 className="text-sm font-medium text-foreground mb-2">Transcript:</h6>
                <p className="text-sm text-muted-foreground">{transcript}</p>
              </div>
            )}
          </div>

          {/* Written Response Section */}
          <div>
            <h5 className="font-medium text-foreground mb-3">Written Response (Alternative)</h5>
            <Textarea
              value={writtenResponse}
              onChange={(e) => setWrittenResponse(e.target.value)}
              placeholder="Describe your problem-solving approach, reasoning, and any resources you used..."
              className="min-h-[120px] bg-input border-border text-foreground"
            />
          </div>

          {/* Action Buttons */}
          <div className="flex justify-end gap-3 pt-4 border-t border-border">
            <Button 
              variant="outline" 
              onClick={closeReflectionModal}
            >
              Cancel
            </Button>
            <Button 
              onClick={submitReflection}
              className="bg-gradient-primary hover:opacity-90 text-white"
            >
              <Send className="h-4 w-4 mr-2" />
              Submit Reflection
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}