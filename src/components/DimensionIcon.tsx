'use client';

import React from 'react';
import {
  Activity,
  BookOpen,
  Brain,
  Code2,
  Compass,
  Heart,
  Mic,
  Sparkles,
} from 'lucide-react';
import { DimensionId } from '@/lib/types';

export function DimensionIcon({
  dimensionId,
  className = 'h-4 w-4',
}: {
  dimensionId: DimensionId;
  className?: string;
}) {
  switch (dimensionId) {
    case 'mental':
      return <Brain className={className} />;
    case 'communication':
      return <Mic className={className} />;
    case 'physical':
      return <Activity className={className} />;
    case 'intellectual':
      return <BookOpen className={className} />;
    case 'career':
      return <Code2 className={className} />;
    case 'emotional':
      return <Heart className={className} />;
    case 'personality':
      return <Sparkles className={className} />;
    case 'exploration':
      return <Compass className={className} />;
  }
}
