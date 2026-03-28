import React from 'react';

// Import all icon libraries
import * as LucideIcons from 'lucide-react';
import * as HeroIconsOutline from '@heroicons/react/24/outline';
import * as HeroIconsSolid from '@heroicons/react/24/solid';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import * as FaSolid from '@fortawesome/free-solid-svg-icons';
import * as FaRegular from '@fortawesome/free-regular-svg-icons';
import * as FaBrands from '@fortawesome/free-brands-svg-icons';
import * as ReactIcons from 'react-icons/fa';
import * as ReactIconsMd from 'react-icons/md';
import * as ReactIconsAi from 'react-icons/ai';
import * as ReactIconsBs from 'react-icons/bs';
import * as ReactIconsHi from 'react-icons/hi';
import * as ReactIconsIo from 'react-icons/io5';

// Icon mapping for common icon names to different libraries
const ICON_MAPPINGS = {
  // Authentication & User icons
  'user': ['User', 'UserIcon', 'faUser', 'FaUser'],
  'login': ['LogIn', 'ArrowRightOnRectangleIcon', 'faSignInAlt', 'FaSignInAlt'],
  'logout': ['LogOut', 'ArrowLeftOnRectangleIcon', 'faSignOutAlt', 'FaSignOutAlt'],
  'profile': ['User', 'UserCircleIcon', 'faUserCircle', 'FaUserCircle'],
  
  // Navigation icons
  'home': ['Home', 'HomeIcon', 'faHome', 'FaHome'],
  'dashboard': ['LayoutDashboard', 'Squares2X2Icon', 'faTachometerAlt', 'FaTachometerAlt'],
  'menu': ['Menu', 'Bars3Icon', 'faBars', 'FaBars'],
  'close': ['X', 'XMarkIcon', 'faTimes', 'FaTimes'],
  'back': ['ArrowLeft', 'ArrowLeftIcon', 'faArrowLeft', 'FaArrowLeft'],
  'forward': ['ArrowRight', 'ArrowRightIcon', 'faArrowRight', 'FaArrowRight'],
  
  // Action icons
  'edit': ['Edit', 'PencilIcon', 'faEdit', 'FaEdit'],
  'delete': ['Trash2', 'TrashIcon', 'faTrash', 'FaTrash'],
  'save': ['Save', 'DocumentArrowDownIcon', 'faSave', 'FaSave'],
  'search': ['Search', 'MagnifyingGlassIcon', 'faSearch', 'FaSearch'],
  'filter': ['Filter', 'FunnelIcon', 'faFilter', 'FaFilter'],
  'sort': ['ArrowUpDown', 'ArrowsUpDownIcon', 'faSort', 'FaSort'],
  'refresh': ['RefreshCw', 'ArrowPathIcon', 'faSync', 'FaSync'],
  'download': ['Download', 'ArrowDownTrayIcon', 'faDownload', 'FaDownload'],
  'upload': ['Upload', 'ArrowUpTrayIcon', 'faUpload', 'FaUpload'],
  
  // Status icons
  'success': ['CheckCircle', 'CheckCircleIcon', 'faCheckCircle', 'FaCheckCircle'],
  'error': ['XCircle', 'XCircleIcon', 'faTimesCircle', 'FaTimesCircle'],
  'warning': ['AlertTriangle', 'ExclamationTriangleIcon', 'faExclamationTriangle', 'FaExclamationTriangle'],
  'info': ['Info', 'InformationCircleIcon', 'faInfoCircle', 'FaInfoCircle'],
  'loading': ['Loader2', 'ArrowPathIcon', 'faSpinner', 'FaSpinner'],
  
  // Content icons
  'file': ['File', 'DocumentIcon', 'faFile', 'FaFile'],
  'folder': ['Folder', 'FolderIcon', 'faFolder', 'FaFolder'],
  'image': ['Image', 'PhotoIcon', 'faImage', 'FaImage'],
  'video': ['Video', 'VideoCameraIcon', 'faVideo', 'FaVideo'],
  'audio': ['Volume2', 'SpeakerWaveIcon', 'faVolumeUp', 'FaVolumeUp'],
  
  // Communication icons
  'message': ['MessageSquare', 'ChatBubbleLeftIcon', 'faComment', 'FaComment'],
  'mail': ['Mail', 'EnvelopeIcon', 'faEnvelope', 'FaEnvelope'],
  'phone': ['Phone', 'PhoneIcon', 'faPhone', 'FaPhone'],
  'notification': ['Bell', 'BellIcon', 'faBell', 'FaBell'],
  
  // Settings & Tools
  'settings': ['Settings', 'CogIcon', 'faCog', 'FaCog'],
  'tools': ['Wrench', 'WrenchScrewdriverIcon', 'faTools', 'FaTools'],
  'help': ['HelpCircle', 'QuestionMarkCircleIcon', 'faQuestionCircle', 'FaQuestionCircle'],
  
  // Business & Analytics
  'analytics': ['BarChart3', 'ChartBarIcon', 'faChartBar', 'FaChartBar'],
  'chart': ['TrendingUp', 'ChartLineUpIcon', 'faChartLine', 'FaChartLine'],
  'target': ['Target', 'TargetIcon', 'faBullseye', 'FaBullseye'],
  'calendar': ['Calendar', 'CalendarIcon', 'faCalendar', 'FaCalendar'],
  'clock': ['Clock', 'ClockIcon', 'faClock', 'FaClock'],
  
  // Social & External
  'github': ['Github', 'CodeBracketIcon', 'faGithub', 'FaGithub'],
  'twitter': ['Twitter', 'AtSymbolIcon', 'faTwitter', 'FaTwitter'],
  'linkedin': ['Linkedin', 'UserGroupIcon', 'faLinkedin', 'FaLinkedin'],
  'facebook': ['Facebook', 'UserGroupIcon', 'faFacebook', 'FaFacebook'],
  'link': ['ExternalLink', 'ArrowTopRightOnSquareIcon', 'faExternalLinkAlt', 'FaExternalLinkAlt'],
  
  // Technology icons
  'code': ['Code', 'CodeBracketIcon', 'faCode', 'FaCode'],
  'terminal': ['Terminal', 'CommandLineIcon', 'faTerminal', 'FaTerminal'],
  'database': ['Database', 'CircleStackIcon', 'faDatabase', 'FaDatabase'],
  'server': ['Server', 'ServerIcon', 'faServer', 'FaServer'],
  'cloud': ['Cloud', 'CloudIcon', 'faCloud', 'FaCloud'],
  'api': ['Zap', 'BoltIcon', 'faPlug', 'FaPlug'],
  
  // Learning & Education
  'book': ['Book', 'BookOpenIcon', 'faBook', 'FaBook'],
  'graduation': ['GraduationCap', 'AcademicCapIcon', 'faGraduationCap', 'FaGraduationCap'],
  'certificate': ['Award', 'TrophyIcon', 'faCertificate', 'FaCertificate'],
  'practice': ['Target', 'AcademicCapIcon', 'faBullseye', 'FaBullseye'],
  
  // Media & Entertainment
  'play': ['Play', 'PlayIcon', 'faPlay', 'FaPlay'],
  'pause': ['Pause', 'PauseIcon', 'faPause', 'FaPause'],
  'stop': ['Square', 'StopIcon', 'faStop', 'FaStop'],
  'volume': ['Volume2', 'SpeakerWaveIcon', 'faVolumeUp', 'FaVolumeUp'],
  'mute': ['VolumeX', 'SpeakerXMarkIcon', 'faVolumeMute', 'FaVolumeMute'],
};

// Icon library priority order
const ICON_LIBRARIES = [
  {
    name: 'lucide',
    icons: LucideIcons,
    render: (IconComponent: any, props: any) => <IconComponent {...props} />
  },
  {
    name: 'heroicons-outline',
    icons: HeroIconsOutline,
    render: (IconComponent: any, props: any) => <IconComponent {...props} />
  },
  {
    name: 'heroicons-solid',
    icons: HeroIconsSolid,
    render: (IconComponent: any, props: any) => <IconComponent {...props} />
  },
  {
    name: 'fontawesome',
    icons: { ...FaSolid, ...FaRegular, ...FaBrands },
    render: (iconDefinition: any, props: any) => <FontAwesomeIcon icon={iconDefinition} {...props} />
  },
  {
    name: 'react-icons-fa',
    icons: ReactIcons,
    render: (IconComponent: any, props: any) => <IconComponent {...props} />
  },
  {
    name: 'react-icons-md',
    icons: ReactIconsMd,
    render: (IconComponent: any, props: any) => <IconComponent {...props} />
  },
  {
    name: 'react-icons-ai',
    icons: ReactIconsAi,
    render: (IconComponent: any, props: any) => <IconComponent {...props} />
  },
  {
    name: 'react-icons-bs',
    icons: ReactIconsBs,
    render: (IconComponent: any, props: any) => <IconComponent {...props} />
  },
  {
    name: 'react-icons-hi',
    icons: ReactIconsHi,
    render: (IconComponent: any, props: any) => <IconComponent {...props} />
  },
  {
    name: 'react-icons-io',
    icons: ReactIconsIo,
    render: (IconComponent: any, props: any) => <IconComponent {...props} />
  }
];

interface IconProps {
  name: string;
  size?: number | string;
  className?: string;
  color?: string;
  style?: React.CSSProperties;
  onClick?: () => void;
  [key: string]: any;
}

/**
 * Universal Icon Component
 * Automatically searches through multiple icon libraries to find the requested icon
 * Falls back to alternative libraries if icon is not found in the primary library
 */
export const Icon: React.FC<IconProps> = ({ 
  name, 
  size = 24, 
  className = '', 
  color,
  style = {},
  ...props 
}) => {
  // Normalize icon name to lowercase
  const normalizedName = name.toLowerCase();
  
  // Get possible icon names from mapping
  const possibleNames = ICON_MAPPINGS[normalizedName] || [name];
  
  // Add the original name and common variations
  const allPossibleNames = [
    ...possibleNames,
    name,
    name.charAt(0).toUpperCase() + name.slice(1), // Capitalize first letter
    name.toLowerCase(),
    name.toUpperCase(),
    `${name}Icon`, // Add Icon suffix
    `Fa${name.charAt(0).toUpperCase() + name.slice(1)}`, // FontAwesome prefix
    `fa${name.charAt(0).toUpperCase() + name.slice(1)}`, // FontAwesome lowercase prefix
  ];
  
  // Search through all libraries
  for (const library of ICON_LIBRARIES) {
    for (const iconName of allPossibleNames) {
      const IconComponent = (library.icons as any)[iconName];
      
      if (IconComponent) {
        const iconProps = {
          ...props,
          className,
          style: {
            width: typeof size === 'number' ? `${size}px` : size,
            height: typeof size === 'number' ? `${size}px` : size,
            color,
            ...style
          }
        };
        
        try {
          return library.render(IconComponent, iconProps);
        } catch (error) {
          console.warn(`Failed to render icon ${iconName} from ${library.name}:`, error);
          continue;
        }
      }
    }
  }
  
  // Fallback: Return a simple div with the icon name if no icon is found
  console.warn(`Icon "${name}" not found in any library. Available mappings:`, Object.keys(ICON_MAPPINGS));
  
  return (
    <div 
      className={`inline-flex items-center justify-center bg-gray-200 text-gray-600 text-xs font-mono rounded ${className}`}
      style={{
        width: typeof size === 'number' ? `${size}px` : size,
        height: typeof size === 'number' ? `${size}px` : size,
        minWidth: typeof size === 'number' ? `${size}px` : size,
        ...style
      }}
      {...props}
    >
      {name.slice(0, 2).toUpperCase()}
    </div>
  );
};

/**
 * Get available icon names from all libraries
 */
export const getAvailableIcons = (): string[] => {
  const allIcons = new Set<string>();
  
  // Add mapped icon names
  Object.keys(ICON_MAPPINGS).forEach(name => allIcons.add(name));
  
  // Add icons from all libraries
  ICON_LIBRARIES.forEach(library => {
    Object.keys(library.icons).forEach(iconName => {
      allIcons.add(iconName);
    });
  });
  
  return Array.from(allIcons).sort();
};

/**
 * Check if an icon exists in any library
 */
export const iconExists = (name: string): boolean => {
  const normalizedName = name.toLowerCase();
  const possibleNames = ICON_MAPPINGS[normalizedName] || [name];
  
  const allPossibleNames = [
    ...possibleNames,
    name,
    name.charAt(0).toUpperCase() + name.slice(1),
    name.toLowerCase(),
    name.toUpperCase(),
    `${name}Icon`,
    `Fa${name.charAt(0).toUpperCase() + name.slice(1)}`,
    `fa${name.charAt(0).toUpperCase() + name.slice(1)}`,
  ];
  
  for (const library of ICON_LIBRARIES) {
    for (const iconName of allPossibleNames) {
      if ((library.icons as any)[iconName]) {
        return true;
      }
    }
  }
  
  return false;
};

/**
 * Find which library contains a specific icon
 */
export const findIconLibrary = (name: string): string | null => {
  const normalizedName = name.toLowerCase();
  const possibleNames = ICON_MAPPINGS[normalizedName] || [name];
  
  const allPossibleNames = [
    ...possibleNames,
    name,
    name.charAt(0).toUpperCase() + name.slice(1),
    name.toLowerCase(),
    name.toUpperCase(),
    `${name}Icon`,
    `Fa${name.charAt(0).toUpperCase() + name.slice(1)}`,
    `fa${name.charAt(0).toUpperCase() + name.slice(1)}`,
  ];
  
  for (const library of ICON_LIBRARIES) {
    for (const iconName of allPossibleNames) {
      if ((library.icons as any)[iconName]) {
        return library.name;
      }
    }
  }
  
  return null;
};

export default Icon;