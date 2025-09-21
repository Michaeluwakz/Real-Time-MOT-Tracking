import React, { useState, useEffect, useRef } from 'react';
import styled from 'styled-components';
import { motion } from 'framer-motion';
import { 
  Play, 
  Square, 
  Volume2, 
  VolumeX, 
  Maximize, 
  Settings,
  Camera,
  Monitor
} from 'lucide-react';

import { useTracking } from '../context/TrackingContext';

const VideoContainer = styled.div`
  display: flex;
  flex-direction: column;
  height: 100%;
  gap: 1.5rem;
`;

const VideoSection = styled(motion.div)`
  flex: 1;
  background: white;
  border-radius: 1rem;
  padding: 1.5rem;
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
  border: 1px solid rgba(0, 0, 0, 0.05);
  display: flex;
  flex-direction: column;
`;

const VideoHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 1rem;
`;

const VideoTitle = styled.h2`
  font-size: 1.25rem;
  font-weight: 600;
  color: #374151;
  margin: 0;
  display: flex;
  align-items: center;
  gap: 0.5rem;
`;

const VideoControls = styled.div`
  display: flex;
  gap: 0.5rem;
`;

const ControlButton = styled(motion.button)`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.5rem 1rem;
  border: none;
  border-radius: 0.5rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s ease;
  
  ${props => {
    switch (props.variant) {
      case 'primary':
        return `
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          color: white;
          &:hover {
            transform: translateY(-2px);
            box-shadow: 0 5px 15px rgba(102, 126, 234, 0.4);
          }
        `;
      case 'secondary':
        return `
          background: rgba(156, 163, 175, 0.1);
          color: #6b7280;
          &:hover {
            background: rgba(156, 163, 175, 0.2);
          }
        `;
      default:
        return `
          background: white;
          color: #374151;
          border: 1px solid #e5e7eb;
          &:hover {
            background: #f9fafb;
          }
        `;
    }
  }}
`;

const VideoDisplay = styled.div`
  flex: 1;
  background: #000;
  border-radius: 0.75rem;
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
  overflow: hidden;
  min-height: 400px;
`;

const VideoFrame = styled.img`
  max-width: 100%;
  max-height: 100%;
  object-fit: contain;
`;

const PlaceholderContent = styled.div`
  text-align: center;
  color: #9ca3af;
`;

const PlaceholderIcon = styled.div`
  width: 4rem;
  height: 4rem;
  background: rgba(156, 163, 175, 0.1);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto 1rem;
  color: #9ca3af;
`;

const VideoOverlay = styled.div`
  position: absolute;
  top: 1rem;
  left: 1rem;
  right: 1rem;
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
`;

const StatusIndicator = styled.div`
  background: rgba(0, 0, 0, 0.7);
  color: white;
  padding: 0.5rem 1rem;
  border-radius: 0.5rem;
  font-size: 0.875rem;
  font-weight: 500;
`;

const VideoInfo = styled.div`
  background: rgba(0, 0, 0, 0.7);
  color: white;
  padding: 0.5rem 1rem;
  border-radius: 0.5rem;
  font-size: 0.875rem;
`;

const SettingsPanel = styled(motion.div)`
  background: white;
  border-radius: 1rem;
  padding: 1.5rem;
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
  border: 1px solid rgba(0, 0, 0, 0.05);
`;

const SettingsTitle = styled.h3`
  font-size: 1.125rem;
  font-weight: 600;
  color: #374151;
  margin: 0 0 1rem 0;
  display: flex;
  align-items: center;
  gap: 0.5rem;
`;

const SettingGroup = styled.div`
  margin-bottom: 1.5rem;
`;

const SettingLabel = styled.label`
  display: block;
  font-size: 0.875rem;
  font-weight: 500;
  color: #374151;
  margin-bottom: 0.5rem;
`;

const SettingInput = styled.select`
  width: 100%;
  padding: 0.5rem 0.75rem;
  border: 1px solid #d1d5db;
  border-radius: 0.5rem;
  background: white;
  font-size: 0.875rem;
  
  &:focus {
    outline: none;
    border-color: #667eea;
    box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
  }
`;

const VideoPlayer = () => {
  const { currentFrame, isProcessing, startTracking, stopTracking } = useTracking();
  const [videoSource, setVideoSource] = useState(0);
  const [showSettings, setShowSettings] = useState(false);
  const [isMuted, setIsMuted] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const handleStartTracking = async () => {
    try {
      await startTracking({ video_source: videoSource });
    } catch (error) {
      console.error('Failed to start tracking:', error);
    }
  };

  const handleStopTracking = async () => {
    try {
      await stopTracking();
    } catch (error) {
      console.error('Failed to stop tracking:', error);
    }
  };

  return (
    <VideoContainer>
      <VideoSection
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <VideoHeader>
          <VideoTitle>
            <Camera size={20} />
            Live Video Stream
          </VideoTitle>
          
          <VideoControls>
            <ControlButton
              variant={isProcessing ? 'secondary' : 'primary'}
              onClick={isProcessing ? handleStopTracking : handleStartTracking}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              {isProcessing ? <Square size={16} /> : <Play size={16} />}
              {isProcessing ? 'Stop' : 'Start'}
            </ControlButton>

            <ControlButton
              variant="secondary"
              onClick={() => setIsMuted(!isMuted)}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              {isMuted ? <VolumeX size={16} /> : <Volume2 size={16} />}
            </ControlButton>

            <ControlButton
              variant="secondary"
              onClick={() => setShowSettings(!showSettings)}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <Settings size={16} />
              Settings
            </ControlButton>

            <ControlButton
              variant="secondary"
              onClick={() => setIsFullscreen(!isFullscreen)}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <Maximize size={16} />
            </ControlButton>
          </VideoControls>
        </VideoHeader>

        <VideoDisplay>
          {currentFrame ? (
            <>
              <VideoFrame src={`data:image/jpeg;base64,${currentFrame}`} alt="Live Video" />
              
              <VideoOverlay>
                <StatusIndicator>
                  {isProcessing ? '🔴 LIVE' : '⏸️ PAUSED'}
                </StatusIndicator>
                
                <VideoInfo>
                  <Monitor size={14} />
                  Source: {videoSource === 0 ? 'Webcam' : `Video ${videoSource}`}
                </VideoInfo>
              </VideoOverlay>
            </>
          ) : (
            <PlaceholderContent>
              <PlaceholderIcon>
                <Camera size={32} />
              </PlaceholderIcon>
              <h3 style={{ margin: '0 0 0.5rem 0', fontSize: '1.125rem' }}>
                No Video Stream
              </h3>
              <p style={{ margin: 0, fontSize: '0.875rem' }}>
                {isProcessing ? 'Starting video stream...' : 'Click Start to begin tracking'}
              </p>
            </PlaceholderContent>
          )}
        </VideoDisplay>
      </VideoSection>

      {showSettings && (
        <SettingsPanel
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          exit={{ opacity: 0, height: 0 }}
          transition={{ duration: 0.3 }}
        >
          <SettingsTitle>
            <Settings size={20} />
            Video Settings
          </SettingsTitle>

          <SettingGroup>
            <SettingLabel>Video Source</SettingLabel>
            <SettingInput
              value={videoSource}
              onChange={(e) => setVideoSource(parseInt(e.target.value))}
            >
              <option value={0}>Webcam (Default)</option>
              <option value={1}>Video Source 1</option>
              <option value={2}>Video Source 2</option>
              <option value={3}>Video Source 3</option>
            </SettingInput>
          </SettingGroup>

          <SettingGroup>
            <SettingLabel>Display Mode</SettingLabel>
            <SettingInput>
              <option value="contain">Fit to Screen</option>
              <option value="cover">Fill Screen</option>
              <option value="stretch">Stretch</option>
            </SettingInput>
          </SettingGroup>

          <SettingGroup>
            <SettingLabel>Quality</SettingLabel>
            <SettingInput>
              <option value="high">High Quality</option>
              <option value="medium">Medium Quality</option>
              <option value="low">Low Quality</option>
            </SettingInput>
          </SettingGroup>
        </SettingsPanel>
      )}
    </VideoContainer>
  );
};

export default VideoPlayer;
