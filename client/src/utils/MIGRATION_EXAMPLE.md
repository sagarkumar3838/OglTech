# Migration Example: Converting Components to Universal Icon System

## Before and After Examples

### Example 1: Navigation Component

**Before:**
```tsx
import { Home, User, Settings, LogOut } from 'lucide-react';
import { Bars3Icon } from '@heroicons/react/24/outline';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faSearch } from '@fortawesome/free-solid-svg-icons';

const navigation = [
  { name: 'Home', icon: Home },
  { name: 'Profile', icon: User },
  { name: 'Settings', icon: Settings },
];

// In render:
<Home className="w-5 h-5" />
<Bars3Icon className="w-5 h-5" />
<FontAwesomeIcon icon={faSearch} />
<LogOut className="w-5 h-5" />
```

**After:**
```tsx
import { Icon } from '../utils/iconManager';

const navigation = [
  { name: 'Home', icon: 'home' },
  { name: 'Profile', icon: 'user' },
  { name: 'Settings', icon: 'settings' },
];

// In render:
<Icon name="home" size={20} />
<Icon name="menu" size={20} />
<Icon name="search" size={20} />
<Icon name="logout" size={20} />
```

### Example 2: Button Components

**Before:**
```tsx
import { Save, Edit, Trash2 } from 'lucide-react';

<button>
  <Save className="w-4 h-4 mr-2" />
  Save
</button>

<button>
  <Edit className="w-4 h-4 mr-2" />
  Edit
</button>

<button>
  <Trash2 className="w-4 h-4 mr-2" />
  Delete
</button>
```

**After:**
```tsx
import { Icon } from '../utils/iconManager';

<button>
  <Icon name="save" size={16} className="mr-2" />
  Save
</button>

<button>
  <Icon name="edit" size={16} className="mr-2" />
  Edit
</button>

<button>
  <Icon name="delete" size={16} className="mr-2" />
  Delete
</button>
```

### Example 3: Status Indicators

**Before:**
```tsx
import { CheckCircle, XCircle, AlertTriangle, Info } from 'lucide-react';

const StatusIcon = ({ status }) => {
  switch (status) {
    case 'success':
      return <CheckCircle className="w-5 h-5 text-green-500" />;
    case 'error':
      return <XCircle className="w-5 h-5 text-red-500" />;
    case 'warning':
      return <AlertTriangle className="w-5 h-5 text-yellow-500" />;
    case 'info':
      return <Info className="w-5 h-5 text-blue-500" />;
  }
};
```

**After:**
```tsx
import { Icon } from '../utils/iconManager';

const StatusIcon = ({ status }) => {
  const config = {
    success: { icon: 'success', color: '#10B981' },
    error: { icon: 'error', color: '#EF4444' },
    warning: { icon: 'warning', color: '#F59E0B' },
    info: { icon: 'info', color: '#3B82F6' },
  };
  
  const { icon, color } = config[status];
  return <Icon name={icon} size={20} color={color} />;
};
```

## Step-by-Step Migration Process

### 1. Identify Icon Usage
Search for icon imports in your codebase:
```bash
# Find Lucide imports
grep -r "from 'lucide-react'" src/

# Find Heroicons imports
grep -r "from '@heroicons/react'" src/

# Find FontAwesome imports
grep -r "FontAwesome" src/
```

### 2. Replace Imports
Replace all icon imports with the universal Icon component:
```tsx
// Remove these:
import { User, Home, Settings } from 'lucide-react';
import { UserIcon } from '@heroicons/react/24/outline';

// Add this:
import { Icon } from '../utils/iconManager';
```

### 3. Update Icon Usage
Convert icon components to string names:
```tsx
// Before:
<User className="w-5 h-5" />

// After:
<Icon name="user" size={20} />
```

### 4. Update Navigation Arrays
Convert icon references in navigation arrays:
```tsx
// Before:
const navigation = [
  { name: 'Dashboard', icon: LayoutDashboard },
  { name: 'Users', icon: User },
];

// After:
const navigation = [
  { name: 'Dashboard', icon: 'dashboard' },
  { name: 'Users', icon: 'user' },
];
```

### 5. Handle Dynamic Icons
For dynamic icon rendering:
```tsx
// Before:
const iconMap = {
  user: User,
  home: Home,
  settings: Settings,
};
const IconComponent = iconMap[iconName];
return <IconComponent className="w-5 h-5" />;

// After:
return <Icon name={iconName} size={20} />;
```

## Common Patterns

### Conditional Icons
```tsx
// Before:
{isActive ? <CheckCircle /> : <Circle />}

// After:
<Icon name={isActive ? 'success' : 'circle'} />
```

### Icon with Text
```tsx
// Before:
<div className="flex items-center gap-2">
  <User className="w-4 h-4" />
  <span>Profile</span>
</div>

// After:
<div className="flex items-center gap-2">
  <Icon name="user" size={16} />
  <span>Profile</span>
</div>
```

### Clickable Icons
```tsx
// Before:
<button onClick={handleEdit}>
  <Edit className="w-4 h-4" />
</button>

// After:
<Icon name="edit" size={16} onClick={handleEdit} />
```

## Benefits After Migration

1. **Reduced Bundle Size** - Only used icons are imported
2. **Consistent API** - Same interface for all icons
3. **Automatic Fallbacks** - Never broken due to missing icons
4. **Easy Maintenance** - Single place to manage all icons
5. **Better Performance** - Optimized icon loading
6. **Type Safety** - Full TypeScript support

## Testing After Migration

1. **Visual Testing** - Verify all icons display correctly
2. **Fallback Testing** - Test with non-existent icon names
3. **Performance Testing** - Check bundle size reduction
4. **Accessibility Testing** - Ensure icons work with screen readers

This migration will make your icon management much more robust and maintainable!