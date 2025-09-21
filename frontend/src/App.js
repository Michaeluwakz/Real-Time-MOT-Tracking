import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import styled from 'styled-components';
import { motion, AnimatePresence } from 'framer-motion';

import Dashboard from './components/Dashboard';
import Header from './components/Header';
import Sidebar from './components/Sidebar';
import VideoPlayer from './components/VideoPlayer';
import Analytics from './components/Analytics';
import Settings from './components/Settings';
import { SocketProvider } from './context/SocketContext';
import { TrackingProvider } from './context/TrackingContext';

const AppContainer = styled.div`
  min-height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  display: flex;
  flex-direction: column;
`;

const MainContent = styled.div`
  display: flex;
  flex: 1;
  overflow: hidden;
`;

const ContentArea = styled(motion.div)`
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow: hidden;
`;

const PageContainer = styled(motion.div)`
  flex: 1;
  padding: 2rem;
  overflow-y: auto;
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(10px);
  border-radius: 1rem 0 0 0;
  margin-left: 1rem;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.1);
`;

function App() {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [currentPage, setCurrentPage] = useState('dashboard');

  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };

  const pageVariants = {
    initial: { opacity: 0, y: 20 },
    in: { opacity: 1, y: 0 },
    out: { opacity: 0, y: -20 }
  };

  const pageTransition = {
    type: 'tween',
    ease: 'anticipate',
    duration: 0.4
  };

  const renderPage = () => {
    switch (currentPage) {
      case 'dashboard':
        return <Dashboard />;
      case 'video':
        return <VideoPlayer />;
      case 'analytics':
        return <Analytics />;
      case 'settings':
        return <Settings />;
      default:
        return <Dashboard />;
    }
  };

  return (
    <Router>
      <SocketProvider>
        <TrackingProvider>
          <AppContainer>
            <Header 
              onToggleSidebar={toggleSidebar}
              sidebarOpen={sidebarOpen}
              currentPage={currentPage}
            />
            
            <MainContent>
              <Sidebar 
                open={sidebarOpen}
                currentPage={currentPage}
                onPageChange={setCurrentPage}
              />
              
              <ContentArea>
                <PageContainer
                  variants={pageVariants}
                  initial="initial"
                  animate="in"
                  exit="out"
                  transition={pageTransition}
                >
                  <AnimatePresence mode="wait">
                    {renderPage()}
                  </AnimatePresence>
                </PageContainer>
              </ContentArea>
            </MainContent>
            
            <Toaster
              position="top-right"
              toastOptions={{
                duration: 4000,
                style: {
                  background: '#363636',
                  color: '#fff',
                  borderRadius: '10px',
                  padding: '16px',
                  fontSize: '14px',
                },
                success: {
                  iconTheme: {
                    primary: '#4ade80',
                    secondary: '#fff',
                  },
                },
                error: {
                  iconTheme: {
                    primary: '#ef4444',
                    secondary: '#fff',
                  },
                },
              }}
            />
          </AppContainer>
        </TrackingProvider>
      </SocketProvider>
    </Router>
  );
}

export default App;
