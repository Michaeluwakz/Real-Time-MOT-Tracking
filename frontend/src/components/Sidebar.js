import React from 'react';
import styled from 'styled-components';
import { motion } from 'framer-motion';
import { 
  LayoutDashboard, 
  Video, 
  BarChart3, 
  Settings, 
  Camera,
  Users,
  Activity,
  Zap
} from 'lucide-react';

const SidebarContainer = styled(motion.aside)`
  width: ${props => props.open ? '280px' : '0'};
  height: 100%;
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(10px);
  border-right: 1px solid rgba(255, 255, 255, 0.2);
  overflow: hidden;
  transition: width 0.3s ease;
  box-shadow: 2px 0 20px rgba(0, 0, 0, 0.1);
`;

const SidebarContent = styled.div`
  padding: 2rem 1.5rem;
  height: 100%;
  display: flex;
  flex-direction: column;
`;

const Logo = styled(motion.div)`
  display: flex;
  align-items: center;
  gap: 0.75rem;
  margin-bottom: 2rem;
  padding: 1rem;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 1rem;
  color: white;
`;

const LogoIcon = styled.div`
  width: 2.5rem;
  height: 2.5rem;
  background: rgba(255, 255, 255, 0.2);
  border-radius: 0.75rem;
  display: flex;
  align-items: center;
  justify-content: center;
`;

const LogoText = styled.div`
  h2 {
    font-size: 1.25rem;
    font-weight: 700;
    margin: 0;
  }
  p {
    font-size: 0.75rem;
    opacity: 0.8;
    margin: 0;
  }
`;

const NavSection = styled.div`
  flex: 1;
`;

const NavTitle = styled.h3`
  font-size: 0.75rem;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  color: #9ca3af;
  margin: 0 0 1rem 0;
`;

const NavItem = styled(motion.button)`
  width: 100%;
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.75rem 1rem;
  margin-bottom: 0.5rem;
  border: none;
  border-radius: 0.75rem;
  background: ${props => props.active ? 
    'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' : 'transparent'};
  color: ${props => props.active ? 'white' : '#6b7280'};
  font-size: 0.875rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s ease;
  text-align: left;

  &:hover {
    background: ${props => props.active ? 
      'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' : 
      'rgba(102, 126, 234, 0.1)'};
    color: ${props => props.active ? 'white' : '#667eea'};
    transform: translateX(4px);
  }
`;

const IconWrapper = styled.div`
  width: 1.25rem;
  height: 1.25rem;
  display: flex;
  align-items: center;
  justify-content: center;
`;

const StatsSection = styled.div`
  margin-top: 2rem;
  padding: 1.5rem;
  background: rgba(102, 126, 234, 0.05);
  border-radius: 1rem;
  border: 1px solid rgba(102, 126, 234, 0.1);
`;

const StatItem = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 0.75rem;

  &:last-child {
    margin-bottom: 0;
  }
`;

const StatLabel = styled.span`
  font-size: 0.75rem;
  color: #6b7280;
  font-weight: 500;
`;

const StatValue = styled.span`
  font-size: 0.875rem;
  color: #374151;
  font-weight: 600;
`;

const menuItems = [
  {
    id: 'dashboard',
    label: 'Dashboard',
    icon: LayoutDashboard,
    description: 'Overview and controls'
  },
  {
    id: 'video',
    label: 'Video Player',
    icon: Video,
    description: 'Live video stream'
  },
  {
    id: 'analytics',
    label: 'Analytics',
    icon: BarChart3,
    description: 'Tracking statistics'
  },
  {
    id: 'settings',
    label: 'Settings',
    icon: Settings,
    description: 'System configuration'
  }
];

const Sidebar = ({ open, currentPage, onPageChange }) => {
  return (
    <SidebarContainer
      open={open}
      initial={{ width: 0 }}
      animate={{ width: open ? 280 : 0 }}
      transition={{ duration: 0.3, ease: 'easeInOut' }}
    >
      <SidebarContent>
        <Logo
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <LogoIcon>
            <Camera size={20} />
          </LogoIcon>
          <LogoText>
            <h2>MOT System</h2>
            <p>Real-Time Tracking</p>
          </LogoText>
        </Logo>

        <NavSection>
          <NavTitle
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
          >
            Navigation
          </NavTitle>

          {menuItems.map((item, index) => (
            <NavItem
              key={item.id}
              active={currentPage === item.id}
              onClick={() => onPageChange(item.id)}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.3 + index * 0.1 }}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              <IconWrapper>
                <item.icon size={16} />
              </IconWrapper>
              <div>
                <div>{item.label}</div>
                <div style={{ fontSize: '0.75rem', opacity: 0.7 }}>
                  {item.description}
                </div>
              </div>
            </NavItem>
          ))}
        </NavSection>

        <StatsSection
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
        >
          <div style={{ 
            display: 'flex', 
            alignItems: 'center', 
            gap: '0.5rem', 
            marginBottom: '1rem' 
          }}>
            <Activity size={16} color="#667eea" />
            <span style={{ 
              fontSize: '0.875rem', 
              fontWeight: '600', 
              color: '#374151' 
            }}>
              System Status
            </span>
          </div>

          <StatItem>
            <StatLabel>Status</StatLabel>
            <StatValue>Active</StatValue>
          </StatItem>
          <StatItem>
            <StatLabel>Version</StatLabel>
            <StatValue>1.0.0</StatValue>
          </StatItem>
          <StatItem>
            <StatLabel>Uptime</StatLabel>
            <StatValue>2h 34m</StatValue>
          </StatItem>
        </StatsSection>
      </SidebarContent>
    </SidebarContainer>
  );
};

export default Sidebar;
