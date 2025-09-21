import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { motion } from 'framer-motion';
import { 
  BarChart3, 
  TrendingUp, 
  Users, 
  Clock,
  Target,
  Activity,
  Zap,
  Download
} from 'lucide-react';
import {
  LineChart,
  Line,
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer
} from 'recharts';

import { useTracking } from '../context/TrackingContext';

const AnalyticsContainer = styled(motion.div)`
  display: flex;
  flex-direction: column;
  gap: 2rem;
  height: 100%;
`;

const Header = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
`;

const Title = styled.h1`
  font-size: 2rem;
  font-weight: 700;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  margin: 0;
  display: flex;
  align-items: center;
  gap: 0.5rem;
`;

const ExportButton = styled(motion.button)`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.75rem 1.5rem;
  background: linear-gradient(135deg, #10b981 0%, #059669 100%);
  color: white;
  border: none;
  border-radius: 0.75rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;

  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 10px 25px rgba(16, 185, 129, 0.4);
  }
`;

const StatsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 1.5rem;
  margin-bottom: 2rem;
`;

const StatCard = styled(motion.div)`
  background: white;
  border-radius: 1rem;
  padding: 1.5rem;
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
  border: 1px solid rgba(0, 0, 0, 0.05);
  transition: all 0.3s ease;

  &:hover {
    transform: translateY(-4px);
    box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1);
  }
`;

const StatHeader = styled.div`
  display: flex;
  align-items: center;
  gap: 0.75rem;
  margin-bottom: 1rem;
`;

const StatIcon = styled.div`
  width: 2.5rem;
  height: 2.5rem;
  border-radius: 0.5rem;
  background: ${props => props.color}20;
  display: flex;
  align-items: center;
  justify-content: center;
  color: ${props => props.color};
`;

const StatContent = styled.div`
  flex: 1;
`;

const StatTitle = styled.h3`
  font-size: 0.875rem;
  font-weight: 600;
  color: #6b7280;
  margin: 0;
  text-transform: uppercase;
  letter-spacing: 0.05em;
`;

const StatValue = styled.div`
  font-size: 2rem;
  font-weight: 700;
  color: #1f2937;
  line-height: 1;
`;

const StatChange = styled.div`
  font-size: 0.875rem;
  color: #10b981;
  font-weight: 600;
  display: flex;
  align-items: center;
  gap: 0.25rem;
  margin-top: 0.5rem;
`;

const ChartsGrid = styled.div`
  display: grid;
  grid-template-columns: 2fr 1fr;
  gap: 2rem;
  flex: 1;
  min-height: 0;
`;

const ChartContainer = styled(motion.div)`
  background: white;
  border-radius: 1rem;
  padding: 1.5rem;
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
  border: 1px solid rgba(0, 0, 0, 0.05);
  display: flex;
  flex-direction: column;
`;

const ChartTitle = styled.h3`
  font-size: 1.125rem;
  font-weight: 600;
  color: #374151;
  margin: 0 0 1rem 0;
  display: flex;
  align-items: center;
  gap: 0.5rem;
`;

const ChartContent = styled.div`
  flex: 1;
  min-height: 300px;
`;

const COLORS = ['#667eea', '#764ba2', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];

const Analytics = () => {
  const { trackingData, analytics, fetchAnalytics } = useTracking();
  const [timeRange, setTimeRange] = useState('1h');

  useEffect(() => {
    fetchAnalytics();
  }, [fetchAnalytics]);

  // Mock data for charts (in real app, this would come from your analytics API)
  const objectCountData = [
    { time: '00:00', objects: 12, tracks: 8 },
    { time: '00:15', objects: 15, tracks: 10 },
    { time: '00:30', objects: 18, tracks: 12 },
    { time: '00:45', objects: 14, tracks: 9 },
    { time: '01:00', objects: 16, tracks: 11 },
    { time: '01:15', objects: 20, tracks: 14 },
    { time: '01:30', objects: 17, tracks: 12 },
    { time: '01:45', objects: 19, tracks: 13 }
  ];

  const objectTypeData = Object.entries(trackingData.counts || {}).map(([name, value], index) => ({
    name,
    value,
    color: COLORS[index % COLORS.length]
  }));

  const performanceData = [
    { metric: 'Detection Time', value: 45, unit: 'ms' },
    { metric: 'Tracking Time', value: 12, unit: 'ms' },
    { metric: 'Total FPS', value: analytics.frameRate?.toFixed(1) || 0, unit: 'fps' },
    { metric: 'Confidence', value: (analytics.averageConfidence * 100)?.toFixed(1) || 0, unit: '%' }
  ];

  const handleExport = () => {
    const data = {
      timestamp: new Date().toISOString(),
      analytics,
      trackingData,
      performance: performanceData
    };
    
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `mot-analytics-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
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
      title: 'Processing Time',
      value: `${Math.round(analytics.processingTime / 1000) || 0}s`,
      icon: Clock,
      color: '#f59e0b',
      change: '+5%'
    },
    {
      title: 'Frame Rate',
      value: `${analytics.frameRate?.toFixed(1) || 0} FPS`,
      icon: Zap,
      color: '#8b5cf6',
      change: '+2%'
    }
  ];

  return (
    <AnalyticsContainer
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <Header>
        <Title>
          <BarChart3 size={32} />
          Analytics Dashboard
        </Title>
        <ExportButton
          onClick={handleExport}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          <Download size={16} />
          Export Data
        </ExportButton>
      </Header>

      <StatsGrid>
        {stats.map((stat, index) => (
          <StatCard
            key={stat.title}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            whileHover={{ scale: 1.02 }}
          >
            <StatHeader>
              <StatIcon color={stat.color}>
                <stat.icon size={20} />
              </StatIcon>
              <StatContent>
                <StatTitle>{stat.title}</StatTitle>
                <StatValue>{stat.value}</StatValue>
                <StatChange>
                  <TrendingUp size={12} />
                  {stat.change}
                </StatChange>
              </StatContent>
            </StatHeader>
          </StatCard>
        ))}
      </StatsGrid>

      <ChartsGrid>
        <ChartContainer
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.2 }}
        >
          <ChartTitle>
            <Activity size={20} />
            Object Detection Over Time
          </ChartTitle>
          <ChartContent>
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={objectCountData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="time" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Area
                  type="monotone"
                  dataKey="objects"
                  stackId="1"
                  stroke="#667eea"
                  fill="#667eea"
                  fillOpacity={0.6}
                />
                <Area
                  type="monotone"
                  dataKey="tracks"
                  stackId="2"
                  stroke="#764ba2"
                  fill="#764ba2"
                  fillOpacity={0.6}
                />
              </AreaChart>
            </ResponsiveContainer>
          </ChartContent>
        </ChartContainer>

        <ChartContainer
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.3 }}
        >
          <ChartTitle>
            <Target size={20} />
            Object Types
          </ChartTitle>
          <ChartContent>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={objectTypeData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {objectTypeData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </ChartContent>
        </ChartContainer>
      </ChartsGrid>
    </AnalyticsContainer>
  );
};

export default Analytics;
