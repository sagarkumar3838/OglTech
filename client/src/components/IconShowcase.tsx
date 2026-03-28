import React from 'react';
import { Icon, getAvailableIcons, iconExists, findIconLibrary } from '../utils/iconManager';

export const IconShowcase: React.FC = () => {
  const showcaseIcons = [
    'user', 'home', 'dashboard', 'settings', 'search', 'edit', 'delete', 'save',
    'success', 'error', 'warning', 'info', 'loading', 'message', 'mail', 'phone',
    'analytics', 'chart', 'target', 'calendar', 'code', 'database', 'cloud',
    'github', 'twitter', 'linkedin', 'book', 'graduation', 'play', 'pause'
  ];

  return (
    <div className="p-6 space-y-8">
      <div>
        <h2 className="text-2xl font-bold mb-4">Universal Icon System</h2>
        <p className="text-gray-600 mb-6">
          Automatically searches through multiple icon libraries to find the best match.
        </p>
      </div>

      <div>
        <h3 className="text-lg font-semibold mb-4">Available Icons</h3>
        <div className="grid grid-cols-6 md:grid-cols-8 lg:grid-cols-12 gap-4">
          {showcaseIcons.map((iconName) => (
            <div key={iconName} className="flex flex-col items-center p-3 border rounded-lg hover:bg-gray-50">
              <Icon name={iconName} size={24} className="mb-2" />
              <span className="text-xs text-center font-mono">{iconName}</span>
            </div>
          ))}
        </div>
      </div>

      <div>
        <h3 className="text-lg font-semibold mb-4">Size Examples</h3>
        <div className="flex items-center space-x-4">
          <Icon name="user" size={16} />
          <Icon name="user" size={24} />
          <Icon name="user" size={32} />
          <Icon name="user" size={48} />
        </div>
      </div>
    </div>
  );
};

export default IconShowcase;