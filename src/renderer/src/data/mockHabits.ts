import { Habit } from '../types/habit'

export const INITIAL_HABITS: Habit[] = [
  {
    id: 'habit-1',
    title: 'Gym Workout',
    category: 'Fitness',
    schedule: '4x a week • 07:00 AM',
    frequency: { type: 'weekly_target', targetPerWeek: 4, timeOfDay: '07:00 AM' },
    streak: 18,
    bestStreak: 24,
    completedToday: true,
    color: 'coral',
    iconName: 'dumbbell',
    last7Days: [true, true, true, false, true, true, true],
    description: 'Strength training: Push, Pull, Legs routine with progressive overload.'
  },
  {
    id: 'habit-2',
    title: 'LeetCode Daily',
    category: 'Coding',
    schedule: 'Every day • 09:00 PM',
    frequency: { type: 'daily', timeOfDay: '09:00 PM' },
    streak: 42,
    bestStreak: 45,
    completedToday: true,
    color: 'sky',
    iconName: 'code',
    last7Days: [true, true, true, true, true, true, true],
    description: 'Solve at least 1 Medium problem focusing on Dynamic Programming and Graphs.'
  },
  {
    id: 'habit-3',
    title: 'Morning Run',
    category: 'Fitness',
    schedule: 'Mon, Wed, Fri • 06:30 AM',
    frequency: { type: 'specific_days', days: ['Mon', 'Wed', 'Fri'], timeOfDay: '06:30 AM' },
    streak: 9,
    bestStreak: 14,
    completedToday: false,
    color: 'mint',
    iconName: 'run',
    last7Days: [false, true, true, true, false, true, false],
    description: '5km easy pace outdoor jog around the neighborhood park.'
  },
  {
    id: 'habit-4',
    title: 'Read 30 Pages',
    category: 'Mindfulness',
    schedule: 'Every day • 10:30 PM',
    frequency: { type: 'daily', timeOfDay: '10:30 PM' },
    streak: 15,
    bestStreak: 21,
    completedToday: false,
    color: 'yellow',
    iconName: 'book',
    last7Days: [true, true, true, true, false, true, false],
    description: 'Non-fiction reading: Atomic Habits & Deep Work.'
  },
  {
    id: 'habit-5',
    title: 'Mindful Meditation',
    category: 'Mindfulness',
    schedule: 'Daily morning • 07:45 AM',
    frequency: { type: 'daily', timeOfDay: '07:45 AM' },
    streak: 28,
    bestStreak: 30,
    completedToday: true,
    color: 'lilac',
    iconName: 'calm',
    last7Days: [true, true, true, true, true, true, true],
    description: '10-minute breathwork session using box breathing technique.'
  },
  {
    id: 'habit-6',
    title: 'Drink 2.5L Water',
    category: 'Daily',
    schedule: 'Throughout the day',
    frequency: { type: 'daily', timeOfDay: 'Anytime' },
    streak: 6,
    bestStreak: 12,
    completedToday: false,
    color: 'peach',
    iconName: 'water',
    last7Days: [true, false, true, true, true, false, false],
    description: 'Stay hydrated with at least 5 bottles throughout work hours.'
  }
]
