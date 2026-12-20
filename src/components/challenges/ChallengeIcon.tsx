'use client';

import {
  Blocks,
  BookOpen,
  Brain,
  Cloud,
  Database,
  Flame,
  Mic,
  Network,
  ShieldCheck,
  Sparkles,
  Target,
  Trophy,
  Zap,
} from 'lucide-react';

export interface ChallengeIconProps {
  name: string;
  className?: string;
}

export function ChallengeIcon({ name, className }: ChallengeIconProps) {
  switch (name) {
    case 'Flame':
      return <Flame className={className} />;
    case 'Trophy':
      return <Trophy className={className} />;
    case 'Zap':
      return <Zap className={className} />;
    case 'Brain':
      return <Brain className={className} />;
    case 'Database':
      return <Database className={className} />;
    case 'BookOpen':
      return <BookOpen className={className} />;
    case 'Network':
      return <Network className={className} />;
    case 'Blocks':
      return <Blocks className={className} />;
    case 'Cloud':
      return <Cloud className={className} />;
    case 'Mic':
      return <Mic className={className} />;
    case 'Target':
      return <Target className={className} />;
    case 'ShieldCheck':
      return <ShieldCheck className={className} />;
    default:
      return <Sparkles className={className} />;
  }
}

export default ChallengeIcon;
