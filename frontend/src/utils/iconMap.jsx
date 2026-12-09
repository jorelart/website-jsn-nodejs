import React from 'react';
import {
  Building2,
  Wifi,
  Tv,
  Globe,
  Server,
  ShieldCheck,
  Network,
  Cloud,
  Cpu,
  Radio,
  Briefcase,
  Layers
} from 'lucide-react';

export const ICON_MAP = {
  Building2,
  Wifi,
  Tv,
  Globe,
  Server,
  ShieldCheck,
  Network,
  Cloud,
  Cpu,
  Radio,
  Briefcase,
  Layers
};

export const AVAILABLE_ICONS = Object.keys(ICON_MAP);

export const DynamicIcon = ({ name, className = 'w-6 h-6' }) => {
  const IconComponent = ICON_MAP[name] || Building2;
  return <IconComponent className={className} />;
};
