import React from 'react';
import { Icon } from './iconManager';
import { TechIcon } from './techIcons';

interface LanguageIconProps {
  language: string;
  size?: number;
  className?: string;
}

/**
 * Get the appropriate icon for a programming language
 * Uses TechIcon (Devicon) first with comprehensive language support
 */
export const LanguageIcon: React.FC<LanguageIconProps> = ({ 
  language, 
  size = 16, 
  className = "w-4 h-4" 
}) => {
  // Use the enhanced TechIcon component which now has comprehensive Devicon support
  return <TechIcon name={language.toLowerCase().trim()} size={size} className={className} />;
};

/**
 * Get difficulty-specific icons with fallback support
 */
export const DifficultyIcon: React.FC<{ 
  difficulty: 'easy' | 'medium' | 'hard'; 
  className?: string 
}> = ({ difficulty, className = "w-4 h-4" }) => {
  const iconMap = {
    easy: 'target',      // Target icon for easy problems
    medium: 'brain',     // Brain icon for medium problems  
    hard: 'zap'          // Lightning icon for hard problems
  };
  
  return <Icon name={iconMap[difficulty]} className={className} />;
};

/**
 * Get status-specific icons with fallback support
 */
export const StatusIcon: React.FC<{ 
  status: 'success' | 'error' | 'warning' | 'info' | 'loading'; 
  className?: string 
}> = ({ status, className = "w-4 h-4" }) => {
  const iconMap = {
    success: 'success',
    error: 'error', 
    warning: 'warning',
    info: 'info',
    loading: 'loading'
  };
  
  return <Icon name={iconMap[status]} className={className} />;
};

/**
 * Get action-specific icons with fallback support
 */
export const ActionIcon: React.FC<{ 
  action: 'play' | 'pause' | 'stop' | 'save' | 'reset' | 'edit' | 'delete' | 'download' | 'upload'; 
  className?: string 
}> = ({ action, className = "w-4 h-4" }) => {
  const iconMap = {
    play: 'play',
    pause: 'pause',
    stop: 'stop',
    save: 'save',
    reset: 'refresh',
    edit: 'edit',
    delete: 'delete',
    download: 'download',
    upload: 'upload'
  };
  
  return <Icon name={iconMap[action]} className={className} />;
};

/**
 * Utility function to check if a language has a Devicon
 */
export const hasLanguageIcon = (language: string): boolean => {
  const normalizedLang = language.toLowerCase().trim();
  
  // Most languages are now supported by the enhanced TechIcon component
  // This includes all major programming languages, frameworks, and tools
  return true; // Since TechIcon has comprehensive fallback support
};

export default LanguageIcon;