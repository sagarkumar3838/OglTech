import React from 'react';
import { motion } from 'framer-motion';
import { Card, CardContent } from '../ui/card';
import { Badge } from '../ui/badge';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';

interface ModernStatsCardProps {
  title: string;
  value: string | number;
  change?: number;
  changeType?: 'increase' | 'decrease' | 'neutral';
  icon: React.ReactNode;
  description?: string;
  color?: 'blue' | 'green' | 'purple' | 'orange' | 'red';
  loading?: boolean;
}

const colorVariants = {
  blue: {
    gradient: 'from-blue-500/20 to-cyan-500/20',
    iconBg: 'bg-blue-500/20',
    iconColor: 'text-blue-400',
    accent: 'text-blue-400',
    glow: 'shadow-blue-500/25'
  },
  green: {
    gradient: 'from-green-500/20 to-emerald-500/20',
    iconBg: 'bg-green-500/20',
    iconColor: 'text-green-400',
    accent: 'text-green-400',
    glow: 'shadow-green-500/25'
  },
  purple: {
    gradient: 'from-purple-500/20 to-pink-500/20',
    iconBg: 'bg-purple-500/20',
    iconColor: 'text-purple-400',
    accent: 'text-purple-400',
    glow: 'shadow-purple-500/25'
  },
  orange: {
    gradient: 'from-orange-500/20 to-yellow-500/20',
    iconBg: 'bg-orange-500/20',
    iconColor: 'text-orange-400',
    accent: 'text-orange-400',
    glow: 'shadow-orange-500/25'
  },
  red: {
    gradient: 'from-red-500/20 to-rose-500/20',
    iconBg: 'bg-red-500/20',
    iconColor: 'text-red-400',
    accent: 'text-red-400',
    glow: 'shadow-red-500/25'
  }
};

export const ModernStatsCard: React.FC<ModernStatsCardProps> = ({
  title,
  value,
  change,
  changeType = 'neutral',
  icon,
  description,
  color = 'blue',
  loading = false
}) => {
  const colors = colorVariants[color];

  const getTrendIcon = () => {
    switch (changeType) {
      case 'increase':
        return <TrendingUp className="w-4 h-4 text-green-400" />;
      case 'decrease':
        return <TrendingDown className="w-4 h-4 text-red-400" />;
      default:
        return <Minus className="w-4 h-4 text-gray-400" />;
    }
  };

  const getTrendColor = () => {
    switch (changeType) {
      case 'increase':
        return 'text-green-400 bg-green-500/10';
      case 'decrease':
        return 'text-red-400 bg-red-500/10';
      default:
        return 'text-gray-400 bg-gray-500/10';
    }
  };

  if (loading) {
    return (
      <Card className="relative overflow-hidden bg-slate-900/60 backdrop-blur-xl border-white/10">
        <CardContent className="p-6">
          <div className="animate-pulse space-y-4">
            <div className="flex items-center justify-between">
              <div className="w-8 h-8 bg-gray-700 rounded-lg"></div>
              <div className="w-16 h-4 bg-gray-700 rounded"></div>
            </div>
            <div className="w-24 h-8 bg-gray-700 rounded"></div>
            <div className="w-32 h-3 bg-gray-700 rounded"></div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      whileHover={{ y: -2 }}
    >
      <Card className={`relative overflow-hidden bg-slate-900/60 backdrop-blur-xl border-white/10 hover:border-white/20 transition-all duration-300 hover:shadow-2xl ${colors.glow}`}>
        {/* Background gradient */}
        <div className={`absolute inset-0 bg-gradient-to-br ${colors.gradient} opacity-50`} />
        
        <CardContent className="relative p-6">
          <div className="flex items-start justify-between mb-4">
            <div className={`p-3 rounded-xl ${colors.iconBg} ${colors.iconColor}`}>
              {icon}
            </div>
            
            {change !== undefined && (
              <Badge className={`${getTrendColor()} border-0 px-2 py-1`}>
                <div className="flex items-center gap-1">
                  {getTrendIcon()}
                  <span className="text-xs font-semibold">
                    {change > 0 ? '+' : ''}{change}%
                  </span>
                </div>
              </Badge>
            )}
          </div>

          <div className="space-y-2">
            <h3 className="text-sm font-medium text-gray-400 uppercase tracking-wider">
              {title}
            </h3>
            
            <div className={`text-3xl font-bold ${colors.accent}`}>
              {typeof value === 'number' ? value.toLocaleString() : value}
            </div>
            
            {description && (
              <p className="text-sm text-gray-500 leading-relaxed">
                {description}
              </p>
            )}
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
};