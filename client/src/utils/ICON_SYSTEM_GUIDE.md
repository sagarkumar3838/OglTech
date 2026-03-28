# Universal Icon System Guide

## Overview

The Universal Icon System automatically searches through multiple icon libraries to find the best match for any icon name. This eliminates the need to remember which library contains which icon and provides automatic fallbacks.

## Supported Libraries

The system searches through these libraries in order of priority:

1. **Lucide React** (Primary) - Modern, consistent icons
2. **Heroicons** (Outline & Solid) - Tailwind's icon library
3. **FontAwesome** (Solid, Regular, Brands) - Comprehensive icon set
4. **React Icons** (FA, MD, AI, BS, HI, IO) - Multiple icon families

## Basic Usage

```tsx
import { Icon } from '../utils/iconManager';

// Basic icon
<Icon name="user" size={24} />

// With custom styling
<Icon name="settings" size={20} className="text-blue-500" />

// With click handler
<Icon name="edit" size={16} onClick={() => handleEdit()} />

// With custom color
<Icon name="success" size={24} color="#10B981" />
```

## Available Icon Names

The system includes mappings for common icon names:

### Authentication & User
- `user`, `login`, `logout`, `profile`

### Navigation
- `home`, `dashboard`, `menu`, `close`, `back`, `forward`

### Actions
- `edit`, `delete`, `save`, `search`, `filter`, `sort`, `refresh`, `download`, `upload`

### Status
- `success`, `error`, `warning`, `info`, `loading`

### Content
- `file`, `folder`, `image`, `video`, `audio`

### Communication
- `message`, `mail`, `phone`, `notification`

### Settings & Tools
- `settings`, `tools`, `help`

### Business & Analytics
- `analytics`, `chart`, `target`, `calendar`, `clock`

### Social & External
- `github`, `twitter`, `linkedin`, `facebook`, `link`

### Technology
- `code`, `terminal`, `database`, `server`, `cloud`, `api`

### Learning & Education
- `book`, `graduation`, `certificate`, `practice`

### Media & Entertainment
- `play`, `pause`, `stop`, `volume`, `mute`

## Advanced Usage

### Check if Icon Exists

```tsx
import { iconExists } from '../utils/iconManager';

if (iconExists('user')) {
  // Icon is available
}
```

### Find Icon Library

```tsx
import { findIconLibrary } from '../utils/iconManager';

const library = findIconLibrary('user'); // Returns: 'lucide'
```

### Get All Available Icons

```tsx
import { getAvailableIcons } from '../utils/iconManager';

const allIcons = getAvailableIcons(); // Returns array of all icon names
```

## Fallback Behavior

When an icon is not found in any library, the system displays a placeholder with the first two letters of the icon name. This ensures your UI never breaks due to missing icons.

## Migration from Direct Imports

### Before (Direct Import)
```tsx
import { User, Settings, Home } from 'lucide-react';

<User className="w-5 h-5" />
<Settings className="w-5 h-5" />
<Home className="w-5 h-5" />
```

### After (Universal System)
```tsx
import { Icon } from '../utils/iconManager';

<Icon name="user" size={20} />
<Icon name="settings" size={20} />
<Icon name="home" size={20} />
```

## Benefits

1. **Automatic Fallbacks** - Never worry about missing icons
2. **Consistent API** - Same interface for all icon libraries
3. **Smaller Bundles** - Only imports icons that are actually used
4. **Easy Migration** - Simple string-based icon names
5. **TypeScript Support** - Full type safety and IntelliSense
6. **Flexible Styling** - Works with Tailwind CSS and custom styles

## Component Props

```tsx
interface IconProps {
  name: string;           // Icon name (required)
  size?: number | string; // Icon size (default: 24)
  className?: string;     // CSS classes
  color?: string;         // Icon color
  style?: CSSProperties;  // Inline styles
  onClick?: () => void;   // Click handler
  [key: string]: any;     // Additional props
}
```

## Examples in Different Components

### Navigation Menu
```tsx
const navigation = [
  { name: 'Dashboard', href: '/dashboard', icon: 'dashboard' },
  { name: 'Users', href: '/users', icon: 'user' },
  { name: 'Settings', href: '/settings', icon: 'settings' },
];

{navigation.map((item) => (
  <Link key={item.name} to={item.href}>
    <Icon name={item.icon} size={20} />
    {item.name}
  </Link>
))}
```

### Button with Icon
```tsx
<button className="flex items-center gap-2">
  <Icon name="save" size={16} />
  Save Changes
</button>
```

### Status Indicators
```tsx
<div className="flex items-center gap-2">
  <Icon name="success" size={16} color="#10B981" />
  <span>Operation completed successfully</span>
</div>
```

## Adding New Icon Mappings

To add new icon mappings, edit the `ICON_MAPPINGS` object in `iconManager.tsx`:

```tsx
const ICON_MAPPINGS = {
  // ... existing mappings
  'custom-icon': ['CustomIcon', 'CustomIconOutline', 'faCustom', 'FaCustom'],
};
```

## Troubleshooting

### Icon Not Found
If an icon shows as a placeholder:
1. Check the icon name spelling
2. Verify the icon exists in one of the supported libraries
3. Add a custom mapping if needed

### TypeScript Errors
Make sure to import the Icon component correctly:
```tsx
import { Icon } from '../utils/iconManager';
```

### Performance Issues
The system is optimized for performance, but if you notice issues:
1. Use specific icon names instead of generic ones
2. Consider lazy loading for large icon sets
3. Check if unused icon libraries can be removed

## Best Practices

1. **Use semantic names** - `user` instead of `person-outline`
2. **Be consistent** - Use the same icon names across your app
3. **Test fallbacks** - Verify placeholder appearance matches your design
4. **Document custom icons** - Keep track of any custom mappings you add
5. **Regular updates** - Keep icon libraries updated for new icons

This system makes icon management effortless while maintaining flexibility and performance.