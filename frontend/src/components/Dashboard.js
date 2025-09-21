import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { motion } from 'framer-motion';
import { 
  Play, 
  Square, 
  RotateCcw, 
  Camera, 
  Upload,
  Users,
  Activity,
  TrendingUp,
  Zap,
  Eye,
  Target
} from 'lucide-react';
import toast from 'react-hot-toast';

import { useTracking } from '../context/TrackingContext';
import StatsCard from './StatsCard';
import ObjectList from './ObjectList';
import PathVisualization from './PathVisualization';

const DashboardContainer = styled(motion.div)`
  display: flex;
  flex-direction: column;
  gap: 2rem;
  height: 100%;
`;

const Header = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 1rem;
`;

const Title = styled.h1`
  font-size: 2rem;
  font-weight: 700;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  margin: 0;
`;

const ControlPanel = styled.div`
  display: flex;
  gap: 1rem;
  align-items: center;
`;

const ControlButton = styled(motion.button)`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.75rem 1.5rem;
  border: none;
  border-radius: 0.75rem;
  font-weight: 600;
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
            box-shadow: 0 10px 25px rgba(102, 126, 234, 0.4);
          }
        `;
      case 'danger':
        return `
          background: linear-gradient(135deg, #ef4444 0%, #dc2626 100%);
          color: white;
          &:hover {
            transform: translateY(-2px);
            box-shadow: 0 10px 25px rgba(239, 68, 68, 0.4);
          }
        `;
      case 'secondary':
        return `
          background: rgba(156, 163, 175, 0.1);
          color: #6b7280;
          &:hover {
            background: rgba(156, 163, 175, 0.2);
            transform: translateY(-2px);
          }
        `;
      default:
        return `
          background: white;
          color: #374151;
          border: 1px solid #e5e7eb;
          &:hover {
            background: #f9fafb;
            transform: translateY(-2px);
          }
        `;
    }
  }}
`;

const StatsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 1.5rem;
  margin-bottom: 2rem;
`;

const MainContent = styled.div`
  display: grid;
  grid-template-columns: 1fr 400px;
  gap: 2rem;
  flex: 1;
  min-height: 0;
`;

const LeftColumn = styled.div`
  display: flex;
  flex-direction: column;
  gap: 2rem;
`;

const RightColumn = styled.div`
  display: flex;
  flex-direction: column;
  gap: 2rem;
`;

const Section = styled(motion.div)`
  background: white;
  border-radius: 1rem;
  padding: 1.5rem;
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
  border: 1px solid rgba(0, 0, 0, 0.05);
`;

const SectionTitle = styled.h3`
  font-size: 1.125rem;
  font-weight: 600;
  color: #374151;
  margin: 0 0 1rem 0;
  display: flex;
  align-items: center;
  gap: 0.5rem;
`;

const UploadArea = styled.div`
  border: 2px dashed #d1d5db;
  border-radius: 0.75rem;
  padding: 2rem;
  text-align: center;
  transition: all 0.3s ease;
  cursor: pointer;

  &:hover {
    border-color: #667eea;
    background: rgba(102, 126, 234, 0.05);
  }
`;

const UploadIcon = styled.div`
  width: 3rem;
  height: 3rem;
  background: rgba(102, 126, 234, 0.1);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto 1rem;
  color: #667eea;
`;

const Dashboard = () => {
  const { 
    trackingData, 
    isProcessing, 
    startTracking, 
    stopTracking, 
    resetData, 
    uploadVideo,
    analytics 
  } = useTracking();

  const [videoSource, setVideoSource] = useState(0);
  const [isUploading, setIsUploading] = useState(false);

  const handleStartTracking = async () => {
    try {
      await startTracking({ video_source: videoSource });
      toast.success('Tracking started successfully!');
    } catch (error) {
      toast.error('Failed to start tracking');
    }
  };

  const handleStopTracking = async () => {
    try {
      await stopTracking();
      toast.success('Tracking stopped');
    } catch (error) {
      toast.error('Failed to stop tracking');
    }
  };

  const handleResetData = async () => {
    try {
      await resetData();
      toast.success('Data reset successfully');
    } catch (error) {
      toast.error('Failed to reset data');
    }
  };

  const handleFileUpload = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    if (!file.type.startsWith('video/')) {
      toast.error('Please select a video file');
      return;
    }

    setIsUploading(true);
    try {
      await uploadVideo(file);
      toast.success('Video uploaded successfully!');
    } catch (error) {
      toast.error('Failed to upload video');
    } finally {
      setIsUploading(false);
    }
  };

  const stats = [
    {
      title: 'Total Objects',
      value: analytics.totalObjects || 0,
      icon: Users,
      color: '#3b82f6',
      change: '+12%'
    },
    {
      title: 'Active Tracks',
      value: analytics.activeTracks || 0,
      icon: Target,
      color: '#10b981',
      change: '+8%'
    },
    {
      title: 'Frame Rate',
      value: `${analytics.frameRate?.toFixed(1) || 0} FPS`,
      icon: Zap,
      color: '#f59e0b',
      change: '+5%'
    },
    {
      title: 'Confidence',
      value: `${(analytics.averageConfidence * 100)?.toFixed(1) || 0}%`,
      icon: Activity,
      color: '#8b5cf6',
      change: '+2%'
    }
  ];

  return (
    <DashboardContainer
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <Header>
        <Title>Dashboard</Title>
        <ControlPanel>
          <ControlButton
            variant={isProcessing ? 'danger' : 'primary'}
            onClick={isProcessing ? handleStopTracking : handleStartTracking}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            {isProcessing ? <Square size={16} /> : <Play size={16} />}
            {isProcessing ? 'Stop Tracking' : 'Start Tracking'}
          </ControlButton>

          <ControlButton
            variant="secondary"
            onClick={handleResetData}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <RotateCcw size={16} />
            Reset Data
          </ControlButton>
        </ControlPanel>
      </Header>

      <StatsGrid>
        {stats.map((stat, index) => (
          <motion.div
            key={stat.title}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
          >
            <StatsCard {...stat} />
          </motion.div>
        ))}
      </StatsGrid>

      <MainContent>
        <LeftColumn>
          <Section
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
          >
            <SectionTitle>
              <Eye size={20} />
              Live Video Stream
            </SectionTitle>
            
            <div style={{ 
              width: '100%', 
              height: '300px', 
              background: '#f3f4f6', 
              borderRadius: '0.75rem',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#9ca3af',
              fontSize: '1.125rem'
            }}>
              {isProcessing ? 'Live video stream will appear here' : 'Start tracking to see live video'}
            </div>
          </Section>

          <Section
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 }}
          >
            <SectionTitle>
              <Upload size={20} />
              Upload Video File
            </SectionTitle>
            
            <UploadArea>
              <UploadIcon>
                <Upload size={24} />
              </UploadIcon>
              <div style={{ marginBottom: '1rem' }}>
                <p style={{ fontSize: '1.125rem', fontWeight: '600', margin: '0 0 0.5rem 0' }}>
                  Upload Video File
                </p>
                <p style={{ color: '#6b7280', margin: 0 }}>
                  Drag and drop a video file here, or click to browse
                </p>
              </div>
              
              <input
                type="file"
                accept="video/*"
                onChange={handleFileUpload}
                disabled={isUploading}
                style={{ display: 'none' }}
                id="video-upload"
              />
              
              <label htmlFor="video-upload">
                <ControlButton
                  variant="secondary"
                  style={{ cursor: 'pointer' }}
                  disabled={isUploading}
                >
                  <Camera size={16} />
                  {isUploading ? 'Uploading...' : 'Choose File'}
                </ControlButton>
              </label>
            </UploadArea>
          </Section>
        </LeftColumn>

        <RightColumn>
          <Section
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.4 }}
          >
            <SectionTitle>
              <Target size={20} />
              Detected Objects
            </SectionTitle>
            <ObjectList objects={trackingData.objects} />
          </Section>

          <Section
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.5 }}
          >
            <SectionTitle>
              <TrendingUp size={20} />
              Object Paths
            </SectionTitle>
            <PathVisualization paths={trackingData.paths} />
          </Section>
        </RightColumn>
      </MainContent>
    </DashboardContainer>
  );
};

export default Dashboard;
