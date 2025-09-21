import React from 'react';
import styled from 'styled-components';
import { motion } from 'framer-motion';
import { MapPin, Navigation, TrendingUp } from 'lucide-react';

const Container = styled.div`
  max-height: 400px;
  overflow-y: auto;
`;

const PathItem = styled(motion.div)`
  padding: 1rem;
  border-radius: 0.75rem;
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  margin-bottom: 0.75rem;
  transition: all 0.3s ease;

  &:hover {
    background: #f1f5f9;
    transform: translateX(4px);
  }

  &:last-child {
    margin-bottom: 0;
  }
`;

const PathHeader = styled.div`
  display: flex;
  align-items: center;
  gap: 0.75rem;
  margin-bottom: 0.75rem;
`;

const PathIcon = styled.div`
  width: 2rem;
  height: 2rem;
  border-radius: 0.5rem;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
`;

const PathInfo = styled.div`
  flex: 1;
`;

const PathTitle = styled.div`
  font-weight: 600;
  color: #1f2937;
  font-size: 0.875rem;
`;

const PathSubtitle = styled.div`
  font-size: 0.75rem;
  color: #6b7280;
`;

const PathStats = styled.div`
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 0.75rem;
  margin-top: 0.75rem;
`;

const StatItem = styled.div`
  text-align: center;
  padding: 0.5rem;
  background: white;
  border-radius: 0.5rem;
  border: 1px solid #e5e7eb;
`;

const StatValue = styled.div`
  font-size: 1.25rem;
  font-weight: 700;
  color: #1f2937;
  line-height: 1;
`;

const StatLabel = styled.div`
  font-size: 0.75rem;
  color: #6b7280;
  margin-top: 0.25rem;
`;

const PathPreview = styled.div`
  width: 100%;
  height: 80px;
  background: #f3f4f6;
  border-radius: 0.5rem;
  margin-top: 0.75rem;
  position: relative;
  overflow: hidden;
`;

const PathLine = styled.div`
  position: absolute;
  top: 50%;
  left: 10%;
  right: 10%;
  height: 2px;
  background: linear-gradient(90deg, #667eea 0%, #764ba2 100%);
  transform: translateY(-50%);
`;

const PathDots = styled.div`
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  display: flex;
  gap: 0.5rem;
  padding: 0 10%;
`;

const PathDot = styled.div`
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #667eea;
  
  &:nth-child(odd) {
    background: #764ba2;
  }
`;

const EmptyState = styled.div`
  text-align: center;
  padding: 2rem;
  color: #9ca3af;
`;

const EmptyIcon = styled.div`
  width: 4rem;
  height: 4rem;
  background: #f3f4f6;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto 1rem;
  color: #d1d5db;
`;

const PathVisualization = ({ paths }) => {
  const pathEntries = Object.entries(paths || {});

  if (pathEntries.length === 0) {
    return (
      <Container>
        <EmptyState>
          <EmptyIcon>
            <Navigation size={24} />
          </EmptyIcon>
          <h4 style={{ margin: '0 0 0.5rem 0', fontSize: '1.125rem' }}>
            No Path Data
          </h4>
          <p style={{ margin: 0, fontSize: '0.875rem' }}>
            Object paths will appear here during tracking
          </p>
        </EmptyState>
      </Container>
    );
  }

  const calculatePathStats = (path) => {
    if (!path || !path.path || path.path.length < 2) {
      return {
        points: 0,
        distance: 0,
        duration: 0
      };
    }

    const points = path.path.length;
    const startTime = path.timestamp || 0;
    const endTime = Date.now() / 1000;
    const duration = Math.max(0, endTime - startTime);

    // Calculate approximate distance (simplified)
    let distance = 0;
    for (let i = 1; i < path.path.length; i++) {
      const [x1, y1] = path.path[i - 1];
      const [x2, y2] = path.path[i];
      distance += Math.sqrt(Math.pow(x2 - x1, 2) + Math.pow(y2 - y1, 2));
    }

    return {
      points,
      distance: Math.round(distance),
      duration: Math.round(duration)
    };
  };

  return (
    <Container>
      {pathEntries.map(([trackId, pathData], index) => {
        const stats = calculatePathStats(pathData);
        
        return (
          <PathItem
            key={trackId}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            whileHover={{ scale: 1.02 }}
          >
            <PathHeader>
              <PathIcon>
                <MapPin size={12} />
              </PathIcon>
              <PathInfo>
                <PathTitle>
                  Track #{trackId} - {pathData.class_name || 'Object'}
                </PathTitle>
                <PathSubtitle>
                  Last updated: {new Date().toLocaleTimeString()}
                </PathSubtitle>
              </PathInfo>
            </PathHeader>

            <PathStats>
              <StatItem>
                <StatValue>{stats.points}</StatValue>
                <StatLabel>Points</StatLabel>
              </StatItem>
              <StatItem>
                <StatValue>{stats.distance}</StatValue>
                <StatLabel>Distance</StatLabel>
              </StatItem>
              <StatItem>
                <StatValue>{stats.duration}s</StatValue>
                <StatLabel>Duration</StatLabel>
              </StatItem>
            </PathStats>

            <PathPreview>
              <PathLine />
              <PathDots>
                {Array.from({ length: Math.min(10, stats.points) }, (_, i) => (
                  <PathDot key={i} />
                ))}
              </PathDots>
            </PathPreview>
          </PathItem>
        );
      })}
    </Container>
  );
};

export default PathVisualization;
