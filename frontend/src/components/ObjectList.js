import React from 'react';
import styled from 'styled-components';
import { motion } from 'framer-motion';
import { Eye, MapPin, Clock, Target } from 'lucide-react';

const ListContainer = styled.div`
  max-height: 400px;
  overflow-y: auto;
`;

const ObjectItem = styled(motion.div)`
  display: flex;
  align-items: center;
  gap: 1rem;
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

const ObjectIcon = styled.div`
  width: 2.5rem;
  height: 2.5rem;
  border-radius: 0.5rem;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-weight: 600;
  font-size: 0.875rem;
`;

const ObjectInfo = styled.div`
  flex: 1;
`;

const ObjectTitle = styled.div`
  font-weight: 600;
  color: #1f2937;
  margin-bottom: 0.25rem;
`;

const ObjectDetails = styled.div`
  display: flex;
  gap: 1rem;
  font-size: 0.875rem;
  color: #6b7280;
`;

const DetailItem = styled.div`
  display: flex;
  align-items: center;
  gap: 0.25rem;
`;

const ConfidenceBar = styled.div`
  width: 4rem;
  height: 0.5rem;
  background: #e5e7eb;
  border-radius: 0.25rem;
  overflow: hidden;
`;

const ConfidenceFill = styled.div`
  height: 100%;
  background: ${props => {
    const confidence = props.confidence;
    if (confidence > 0.8) return '#10b981';
    if (confidence > 0.6) return '#f59e0b';
    return '#ef4444';
  }};
  width: ${props => props.confidence * 100}%;
  transition: width 0.3s ease;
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

const ObjectList = ({ objects }) => {
  if (!objects || objects.length === 0) {
    return (
      <ListContainer>
        <EmptyState>
          <EmptyIcon>
            <Target size={24} />
          </EmptyIcon>
          <h4 style={{ margin: '0 0 0.5rem 0', fontSize: '1.125rem' }}>
            No Objects Detected
          </h4>
          <p style={{ margin: 0, fontSize: '0.875rem' }}>
            Start tracking to see detected objects
          </p>
        </EmptyState>
      </ListContainer>
    );
  }

  return (
    <ListContainer>
      {objects.map((object, index) => (
        <ObjectItem
          key={object.track_id || index}
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: index * 0.1 }}
          whileHover={{ scale: 1.02 }}
        >
          <ObjectIcon>
            ID {object.track_id || index}
          </ObjectIcon>

          <ObjectInfo>
            <ObjectTitle>
              {object.class_name || 'Unknown Object'}
            </ObjectTitle>
            
            <ObjectDetails>
              <DetailItem>
                <MapPin size={12} />
                ({Math.round(object.bbox?.[0] || 0)}, {Math.round(object.bbox?.[1] || 0)})
              </DetailItem>
              
              <DetailItem>
                <Clock size={12} />
                {object.timestamp || '0'}s
              </DetailItem>
              
              <DetailItem>
                <Eye size={12} />
                {((object.confidence || 0) * 100).toFixed(1)}%
              </DetailItem>
            </ObjectDetails>
          </ObjectInfo>

          <ConfidenceBar>
            <ConfidenceFill confidence={object.confidence || 0} />
          </ConfidenceBar>
        </ObjectItem>
      ))}
    </ListContainer>
  );
};

export default ObjectList;
