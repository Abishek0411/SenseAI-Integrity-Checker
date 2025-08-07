import React from 'react';
import { MonitoringProvider } from '@/context/MonitoringContext';
import { SessionControls } from '@/components/monitoring/SessionControls';
import { AnswerBox } from '@/components/monitoring/AnswerBox';
import { WebcamMonitor } from '@/components/monitoring/WebcamMonitor';
import { MicrophoneMonitor } from '@/components/monitoring/MicrophoneMonitor';
import { FlagTimeline } from '@/components/monitoring/FlagTimeline';
import { ReflectionModal } from '@/components/monitoring/ReflectionModal';
import { SummaryReport } from '@/components/monitoring/SummaryReport';

const Index = () => {
  return (
    <MonitoringProvider>
      <div className="min-h-screen bg-background p-6">
        <div className="max-w-7xl mx-auto space-y-6">
          {/* Header */}
          <SessionControls />

          {/* Main content grid */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left column - Answer input */}
            <div className="lg:col-span-2">
              <AnswerBox />
            </div>

            {/* Right column - Monitoring tools */}
            <div className="space-y-6">
              <WebcamMonitor />
              <MicrophoneMonitor />
            </div>
          </div>

          {/* Timeline and summary */}
          <div className="space-y-6">
            <FlagTimeline />
            <SummaryReport />
          </div>

          {/* Modals */}
          <ReflectionModal />
        </div>
      </div>
    </MonitoringProvider>
  );
};

export default Index;
