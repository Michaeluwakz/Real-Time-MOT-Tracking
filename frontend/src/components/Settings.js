import React, { useState } from 'react';
import styled from 'styled-components';
import { motion } from 'framer-motion';
import { 
  Settings as SettingsIcon, 
  Save, 
  RotateCcw,
  Camera,
  Target,
  Zap,
  Monitor,
  Shield
} from 'lucide-react';
import toast from 'react-hot-toast';

const SettingsContainer = styled(motion.div)`
  display: flex;
  flex-direction: column;
  gap: 2rem;
  height: 100%;
`;

const Header = styled.div`
  display: flex;
  align-items: center;
  gap: 0.5rem;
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

const SettingsGrid = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 2rem;
  flex: 1;
`;

const SettingsSection = styled(motion.div)`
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
  margin: 0 0 1.5rem 0;
  display: flex;
  align-items: center;
  gap: 0.5rem;
`;

const SettingGroup = styled.div`
  margin-bottom: 1.5rem;

  &:last-child {
    margin-bottom: 0;
  }
`;

const SettingLabel = styled.label`
  display: block;
  font-size: 0.875rem;
  font-weight: 500;
  color: #374151;
  margin-bottom: 0.5rem;
`;

const SettingInput = styled.input`
  width: 100%;
  padding: 0.75rem;
  border: 1px solid #d1d5db;
  border-radius: 0.5rem;
  font-size: 0.875rem;
  transition: all 0.3s ease;
  
  &:focus {
    outline: none;
    border-color: #667eea;
    box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
  }
`;

const SettingSelect = styled.select`
  width: 100%;
  padding: 0.75rem;
  border: 1px solid #d1d5db;
  border-radius: 0.5rem;
  background: white;
  font-size: 0.875rem;
  transition: all 0.3s ease;
  
  &:focus {
    outline: none;
    border-color: #667eea;
    box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
  }
`;

const SettingTextarea = styled.textarea`
  width: 100%;
  padding: 0.75rem;
  border: 1px solid #d1d5db;
  border-radius: 0.5rem;
  font-size: 0.875rem;
  min-height: 100px;
  resize: vertical;
  transition: all 0.3s ease;
  
  &:focus {
    outline: none;
    border-color: #667eea;
    box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
  }
`;

const ToggleSwitch = styled.label`
  display: flex;
  align-items: center;
  gap: 0.75rem;
  cursor: pointer;
`;

const ToggleInput = styled.input`
  position: relative;
  width: 3rem;
  height: 1.5rem;
  background: #d1d5db;
  border-radius: 1rem;
  transition: all 0.3s ease;
  appearance: none;
  cursor: pointer;

  &:checked {
    background: #667eea;
  }

  &:before {
    content: '';
    position: absolute;
    top: 0.125rem;
    left: 0.125rem;
    width: 1.25rem;
    height: 1.25rem;
    background: white;
    border-radius: 50%;
    transition: all 0.3s ease;
  }

  &:checked:before {
    transform: translateX(1.5rem);
  }
`;

const ToggleLabel = styled.span`
  font-size: 0.875rem;
  font-weight: 500;
  color: #374151;
`;

const ActionButtons = styled.div`
  display: flex;
  gap: 1rem;
  justify-content: flex-end;
  margin-top: 2rem;
  padding-top: 2rem;
  border-top: 1px solid #e5e7eb;
`;

const ActionButton = styled(motion.button)`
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

const Settings = () => {
  const [settings, setSettings] = useState({
    // Detection Settings
    confidenceThreshold: 0.5,
    iouThreshold: 0.45,
    trackingClasses: ['person', 'car', 'truck', 'bus'],
    
    // Tracking Settings
    maxCosineDistance: 0.2,
    nnBudget: 100,
    maxAge: 30,
    nInit: 3,
    
    // Display Settings
    showBoundingBoxes: true,
    showTracks: true,
    showPaths: true,
    showConfidence: true,
    
    // Performance Settings
    maxFPS: 30,
    frameSkip: 2,
    enableGPU: true,
    
    // System Settings
    autoSave: true,
    logLevel: 'info',
    maxLogSize: 100
  });

  const handleSettingChange = (key, value) => {
    setSettings(prev => ({
      ...prev,
      [key]: value
    }));
  };

  const handleSave = () => {
    // In a real app, this would save to your backend
    localStorage.setItem('mot-settings', JSON.stringify(settings));
    toast.success('Settings saved successfully!');
  };

  const handleReset = () => {
    const defaultSettings = {
      confidenceThreshold: 0.5,
      iouThreshold: 0.45,
      trackingClasses: ['person', 'car', 'truck', 'bus'],
      maxCosineDistance: 0.2,
      nnBudget: 100,
      maxAge: 30,
      nInit: 3,
      showBoundingBoxes: true,
      showTracks: true,
      showPaths: true,
      showConfidence: true,
      maxFPS: 30,
      frameSkip: 2,
      enableGPU: true,
      autoSave: true,
      logLevel: 'info',
      maxLogSize: 100
    };
    
    setSettings(defaultSettings);
    toast.success('Settings reset to defaults!');
  };

  return (
    <SettingsContainer
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <Header>
        <Title>
          <SettingsIcon size={32} />
          System Settings
        </Title>
      </Header>

      <SettingsGrid>
        <SettingsSection
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.1 }}
        >
          <SectionTitle>
            <Target size={20} />
            Detection Settings
          </SectionTitle>

          <SettingGroup>
            <SettingLabel>Confidence Threshold</SettingLabel>
            <SettingInput
              type="number"
              min="0"
              max="1"
              step="0.05"
              value={settings.confidenceThreshold}
              onChange={(e) => handleSettingChange('confidenceThreshold', parseFloat(e.target.value))}
            />
          </SettingGroup>

          <SettingGroup>
            <SettingLabel>IoU Threshold</SettingLabel>
            <SettingInput
              type="number"
              min="0"
              max="1"
              step="0.05"
              value={settings.iouThreshold}
              onChange={(e) => handleSettingChange('iouThreshold', parseFloat(e.target.value))}
            />
          </SettingGroup>

          <SettingGroup>
            <SettingLabel>Tracking Classes</SettingLabel>
            <SettingTextarea
              value={settings.trackingClasses.join(', ')}
              onChange={(e) => handleSettingChange('trackingClasses', e.target.value.split(', ').filter(Boolean))}
              placeholder="person, car, truck, bus"
            />
          </SettingGroup>
        </SettingsSection>

        <SettingsSection
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.2 }}
        >
          <SectionTitle>
            <Camera size={20} />
            Tracking Settings
          </SectionTitle>

          <SettingGroup>
            <SettingLabel>Max Cosine Distance</SettingLabel>
            <SettingInput
              type="number"
              min="0"
              max="1"
              step="0.05"
              value={settings.maxCosineDistance}
              onChange={(e) => handleSettingChange('maxCosineDistance', parseFloat(e.target.value))}
            />
          </SettingGroup>

          <SettingGroup>
            <SettingLabel>NN Budget</SettingLabel>
            <SettingInput
              type="number"
              min="10"
              max="1000"
              value={settings.nnBudget}
              onChange={(e) => handleSettingChange('nnBudget', parseInt(e.target.value))}
            />
          </SettingGroup>

          <SettingGroup>
            <SettingLabel>Max Age</SettingLabel>
            <SettingInput
              type="number"
              min="1"
              max="100"
              value={settings.maxAge}
              onChange={(e) => handleSettingChange('maxAge', parseInt(e.target.value))}
            />
          </SettingGroup>

          <SettingGroup>
            <SettingLabel>N Init</SettingLabel>
            <SettingInput
              type="number"
              min="1"
              max="10"
              value={settings.nInit}
              onChange={(e) => handleSettingChange('nInit', parseInt(e.target.value))}
            />
          </SettingGroup>
        </SettingsSection>

        <SettingsSection
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.3 }}
        >
          <SectionTitle>
            <Monitor size={20} />
            Display Settings
          </SectionTitle>

          <SettingGroup>
            <ToggleSwitch>
              <ToggleInput
                type="checkbox"
                checked={settings.showBoundingBoxes}
                onChange={(e) => handleSettingChange('showBoundingBoxes', e.target.checked)}
              />
              <ToggleLabel>Show Bounding Boxes</ToggleLabel>
            </ToggleSwitch>
          </SettingGroup>

          <SettingGroup>
            <ToggleSwitch>
              <ToggleInput
                type="checkbox"
                checked={settings.showTracks}
                onChange={(e) => handleSettingChange('showTracks', e.target.checked)}
              />
              <ToggleLabel>Show Track IDs</ToggleLabel>
            </ToggleSwitch>
          </SettingGroup>

          <SettingGroup>
            <ToggleSwitch>
              <ToggleInput
                type="checkbox"
                checked={settings.showPaths}
                onChange={(e) => handleSettingChange('showPaths', e.target.checked)}
              />
              <ToggleLabel>Show Object Paths</ToggleLabel>
            </ToggleSwitch>
          </SettingGroup>

          <SettingGroup>
            <ToggleSwitch>
              <ToggleInput
                type="checkbox"
                checked={settings.showConfidence}
                onChange={(e) => handleSettingChange('showConfidence', e.target.checked)}
              />
              <ToggleLabel>Show Confidence Scores</ToggleLabel>
            </ToggleSwitch>
          </SettingGroup>
        </SettingsSection>

        <SettingsSection
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.4 }}
        >
          <SectionTitle>
            <Zap size={20} />
            Performance Settings
          </SectionTitle>

          <SettingGroup>
            <SettingLabel>Max FPS</SettingLabel>
            <SettingSelect
              value={settings.maxFPS}
              onChange={(e) => handleSettingChange('maxFPS', parseInt(e.target.value))}
            >
              <option value={15}>15 FPS</option>
              <option value={30}>30 FPS</option>
              <option value={60}>60 FPS</option>
            </SettingSelect>
          </SettingGroup>

          <SettingGroup>
            <SettingLabel>Frame Skip</SettingLabel>
            <SettingInput
              type="number"
              min="1"
              max="10"
              value={settings.frameSkip}
              onChange={(e) => handleSettingChange('frameSkip', parseInt(e.target.value))}
            />
          </SettingGroup>

          <SettingGroup>
            <ToggleSwitch>
              <ToggleInput
                type="checkbox"
                checked={settings.enableGPU}
                onChange={(e) => handleSettingChange('enableGPU', e.target.checked)}
              />
              <ToggleLabel>Enable GPU Acceleration</ToggleLabel>
            </ToggleSwitch>
          </SettingGroup>

          <SettingGroup>
            <SettingLabel>Log Level</SettingLabel>
            <SettingSelect
              value={settings.logLevel}
              onChange={(e) => handleSettingChange('logLevel', e.target.value)}
            >
              <option value="debug">Debug</option>
              <option value="info">Info</option>
              <option value="warning">Warning</option>
              <option value="error">Error</option>
            </SettingSelect>
          </SettingGroup>
        </SettingsSection>
      </SettingsGrid>

      <ActionButtons>
        <ActionButton
          variant="secondary"
          onClick={handleReset}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          <RotateCcw size={16} />
          Reset to Defaults
        </ActionButton>

        <ActionButton
          variant="primary"
          onClick={handleSave}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          <Save size={16} />
          Save Settings
        </ActionButton>
      </ActionButtons>
    </SettingsContainer>
  );
};

export default Settings;
