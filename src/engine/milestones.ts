/**
 * Milestone levels: 5, then every 10 (10, 20, 30, 40, 50, …, MAX_LEVEL).
 * A "pre-milestone" level is the level immediately before a milestone
 * (4, 9, 19, 29, …) — used to surface the difficulty-warning teaser.
 */
import { MAX_LEVEL } from './levels';

export interface MilestoneData {
  level: number;
  /** Short dramatic chapter name shown on the milestone screen */
  chapter: string;
  /** One-line description of what changes or awaits */
  flavour: string;
  /** Accent colour for this milestone tier */
  color: string;
  /** Emoji badge rendered large on the reveal screen */
  badge: string;
}

/** Returns true when `level` is a milestone. */
export function isMilestoneLevel(level: number): boolean {
  if (level === 5) return true;
  if (level >= 10 && level % 10 === 0) return true;
  return false;
}

/** Returns true when the *next* level is a milestone (pre-milestone warning). */
export function isPreMilestoneLevel(level: number): boolean {
  return isMilestoneLevel(level + 1);
}

/** Colour palette cycling through milestones for visual variety. */
const MILESTONE_COLOURS = [
  '#FFB020', // amber   (level 5, 50, 100 …)
  '#4F8CFF', // blue    (level 10, 60, 110 …)
  '#57D9A3', // green   (level 20, 70, 120 …)
  '#B388FF', // purple  (level 30, 80, 130 …)
  '#FF6B6B', // red     (level 40, 90, 140 …)
];

/** Returns milestone data for a given level. Call only when isMilestoneLevel(level) is true. */
export function getMilestoneData(level: number): MilestoneData {
  // Rank: how many milestones have occurred up to this level (0-indexed)
  const rank = milestoneRank(level);
  const color = MILESTONE_COLOURS[rank % MILESTONE_COLOURS.length];

  if (level === 5) {
    return {
      level,
      chapter: 'First Steps',
      flavour: 'You\'ve found your footing. The grid is just warming up.',
      color,
      badge: '🌱',
    };
  }
  if (level === 10) {
    return {
      level,
      chapter: 'Rising Force',
      flavour: 'Longer pieces begin to appear. Precision matters now.',
      color,
      badge: '⚡',
    };
  }
  if (level === 20) {
    return {
      level,
      chapter: 'The Shift',
      flavour: 'L-shapes and T-blocks enter the mix. Adapt or fall.',
      color,
      badge: '🔀',
    };
  }
  if (level === 30) {
    return {
      level,
      chapter: 'Deep Waters',
      flavour: 'The tray grows heavier. Every placement counts.',
      color,
      badge: '🌊',
    };
  }
  if (level === 50) {
    return {
      level,
      chapter: 'Halfway Hero',
      flavour: 'Half a century of levels. The grid remembers nothing.',
      color,
      badge: '🏅',
    };
  }
  if (level === 100) {
    return {
      level,
      chapter: 'Centennial',
      flavour: 'One hundred levels cleared. A true puzzle master emerges.',
      color,
      badge: '💯',
    };
  }
  if (level === 250) {
    return {
      level,
      chapter: 'The Long Game',
      flavour: 'Quarter of the journey done. The blocks test your resolve.',
      color,
      badge: '🔮',
    };
  }
  if (level === 500) {
    return {
      level,
      chapter: 'Halfway Legend',
      flavour: 'Five hundred levels. Most never make it this far.',
      color,
      badge: '🌟',
    };
  }
  if (level === MAX_LEVEL) {
    return {
      level,
      chapter: 'Grid Master',
      flavour: 'Every level conquered. The grid bows to you.',
      color,
      badge: '👑',
    };
  }

  // Generic milestones for every other ×10 level
  const templates: Array<{ chapter: string; flavour: string; badge: string }> = [
    { chapter: 'Momentum',    flavour: 'Your combos are shaping destiny.',           badge: '🔥' },
    { chapter: 'Precision',   flavour: 'One wrong block and it all unravels.',        badge: '🎯' },
    { chapter: 'The Vortex',  flavour: 'The pieces spiral faster. Stay focused.',    badge: '🌀' },
    { chapter: 'Iron Grid',   flavour: 'Brute force won\'t work here. Think ahead.',  badge: '⚙️' },
    { chapter: 'Cold Light',  flavour: 'Clarity under pressure is your weapon.',      badge: '❄️' },
    { chapter: 'Ascension',   flavour: 'Each level is a step toward the summit.',    badge: '🚀' },
    { chapter: 'The Abyss',   flavour: 'Stare into the grid. It stares back.',       badge: '🖤' },
    { chapter: 'Fracture',    flavour: 'The board fractures. You hold it together.',  badge: '💎' },
    { chapter: 'Surge',       flavour: 'A relentless surge of complexity awaits.',   badge: '⚡' },
    { chapter: 'Zenith',      flavour: 'You are approaching the unreachable top.',   badge: '🏔️' },
  ];

  const template = templates[rank % templates.length];
  return { level, color, ...template };
}

/** Count how many milestone levels exist up to and including `level`. */
function milestoneRank(level: number): number {
  let count = 0;
  if (level >= 5) count += 1; // level 5 is the first
  if (level >= 10) count += Math.floor(level / 10); // 10, 20, 30, …
  return count - 1; // 0-indexed
}
