import React, { createContext, useContext, useState, useEffect } from 'react';
import { useSocket } from './SocketContext';
import axios from 'axios';

const TrackingContext = createContext();

export const useTracking = () => {
  const context = useContext(TrackingContext);
  if (!context) {
    throw new Error('useTracking must be used within a TrackingProvider');
  }
  return context;
};

export const TrackingProvider = ({ children }) => {
  const { socket, connected, subscribeToEvent } = useSocket();
  
  const [trackingData, setTrackingData] = useState({
    objects: [],
    counts: {},
    paths: {},
    statistics: {
      totalFrames: 0,
      averageFPS: 0,
      startTime: null
    }
  });
  
  const [isProcessing, setIsProcessing] = useState(false);
  const [currentFrame, setCurrentFrame] = useState(null);
  const [analytics, setAnalytics] = useState({});

  const API_BASE_URL = process.env.REACT_APP_SERVER_URL || 'http://localhost:4000';

  // Subscribe to tracking updates
  useEffect(() => {
    if (socket) {
      const unsubscribe = subscribeToEvent('tracking_update', (data) => {
        setTrackingData(data.trackingData);
        setCurrentFrame(data.frame);
      });

      return unsubscribe;
    }
  }, [socket, subscribeToEvent]);

  // Fetch initial analytics
  useEffect(() => {
    fetchAnalytics();
  }, []);

  const fetchAnalytics = async () => {
    try {
      const response = await axios.get(`${API_BASE_URL}/api/analytics`);
      setAnalytics(response.data);
    } catch (error) {
      console.error('Error fetching analytics:', error);
    }
  };

  const startTracking = async (config = {}) => {
    try {
      setIsProcessing(true);
      const response = await axios.post(`${API_BASE_URL}/api/start-tracking`, config);
      
      if (response.data.status === 'started') {
        setTrackingData(prev => ({
          ...prev,
          statistics: {
            ...prev.statistics,
            startTime: new Date().toISOString()
          }
        }));
      }
      
      return response.data;
    } catch (error) {
      console.error('Error starting tracking:', error);
      throw error;
    } finally {
      setIsProcessing(false);
    }
  };

  const stopTracking = async () => {
    try {
      const response = await axios.post(`${API_BASE_URL}/api/stop-tracking`);
      setIsProcessing(false);
      
      setTrackingData(prev => ({
        ...prev,
        statistics: {
          ...prev.statistics,
          startTime: null
        }
      }));
      
      return response.data;
    } catch (error) {
      console.error('Error stopping tracking:', error);
      throw error;
    }
  };

  const resetData = async () => {
    try {
      const response = await axios.post(`${API_BASE_URL}/api/reset-data`);
      
      setTrackingData({
        objects: [],
        counts: {},
        paths: {},
        statistics: {
          totalFrames: 0,
          averageFPS: 0,
          startTime: null
        }
      });
      
      setCurrentFrame(null);
      
      return response.data;
    } catch (error) {
      console.error('Error resetting data:', error);
      throw error;
    }
  };

  const uploadVideo = async (file) => {
    try {
      const formData = new FormData();
      formData.append('video', file);
      
      const response = await axios.post(`${API_BASE_URL}/api/upload-video`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      
      return response.data;
    } catch (error) {
      console.error('Error uploading video:', error);
      throw error;
    }
  };

  const value = {
    trackingData,
    setTrackingData,
    isProcessing,
    setIsProcessing,
    currentFrame,
    setCurrentFrame,
    analytics,
    setAnalytics,
    startTracking,
    stopTracking,
    resetData,
    uploadVideo,
    fetchAnalytics,
    connected
  };

  return (
    <TrackingContext.Provider value={value}>
      {children}
    </TrackingContext.Provider>
  );
};
