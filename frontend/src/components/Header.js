import React from 'react';
import styled from 'styled-components';
import { motion } from 'framer-motion';
import { Menu, Activity, Wifi, WifiOff } from 'lucide-react';
import { useTracking } from '../context/TrackingContext';

const HeaderContainer = styled(motion.header)`
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(10px);
  border-bottom: 1px solid rgba(255, 255, 255, 0.2);
  padding: 1rem 2rem;
  display: flex;
  align-items: center;
  justify-content: space-between;
  box-shadow: 0 2px 20px rgba(0, 0, 0, 0.1);
`;

const LeftSection = styled.div`
  display: flex;
  align-items: center;
  gap: 1rem;
`;

const MenuButton = styled(motion.button)`
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border: none;
  border-radius: 0.5rem;
  padding: 0.5rem;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  transition: all 0.3s ease;

  &:hover {
    transform: scale(1.05);
    box-shadow: 0 5px 15px rgba(102, 126, 234, 0.4);
  }
`;

const Title = styled(motion.h1)`
  font-size: 1.5rem;
  font-weight: 700;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  margin: 0;
`;

const RightSection = styled.div`
  display: flex;
  align-items: center;
  gap: 1rem;
`;

const StatusIndicator = styled(motion.div)`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.5rem 1rem;
  border-radius: 2rem;
  background: ${props => props.isConnected ? 
    'rgba(34, 197, 94, 0.1)' : 'rgba(239, 68, 68, 0.1)'};
  color: ${props => props.isConnected ? '#22c55e' : '#ef4444'};
  font-size: 0.875rem;
  font-weight: 500;
`;

const ProcessingIndicator = styled(motion.div)`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.5rem 1rem;
  border-radius: 2rem;
  background: ${props => props.isProcessing ? 
    'rgba(59, 130, 246, 0.1)' : 'rgba(156, 163, 175, 0.1)'};
  color: ${props => props.isProcessing ? '#3b82f6' : '#9ca3af'};
  font-size: 0.875rem;
  font-weight: 500;
`;

const PageTitle = styled(motion.span)`
  font-size: 1rem;
  font-weight: 600;
  color: #6b7280;
  text-transform: capitalize;
`;

const Header = ({ onToggleSidebar, sidebarOpen, currentPage }) => {
  const { isProcessing, connected } = useTracking();

  return (
    <HeaderContainer
      initial={{ y: -100, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.5 }}
    >
      <LeftSection>
        <MenuButton
          onClick={onToggleSidebar}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          <Menu size={20} />
        </MenuButton>
        
        <Title
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.2 }}
        >
          MOT System
        </Title>
        
        <PageTitle
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.3 }}
        >
          {currentPage.replace('_', ' ')}
        </PageTitle>
      </LeftSection>

      <RightSection>
        <ProcessingIndicator
          isProcessing={isProcessing}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.4 }}
        >
          <Activity 
            size={16} 
            className={isProcessing ? 'pulse' : ''}
          />
          {isProcessing ? 'Processing' : 'Idle'}
        </ProcessingIndicator>

        <StatusIndicator
          isConnected={connected}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.5 }}
        >
          {connected ? <Wifi size={16} /> : <WifiOff size={16} />}
          {connected ? 'Connected' : 'Disconnected'}
        </StatusIndicator>
      </RightSection>
    </HeaderContainer>
  );
};

export default Header;
