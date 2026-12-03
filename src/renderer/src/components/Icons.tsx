import React from 'react'
import {
  Flame,
  Plus,
  Search,
  Bell,
  Check,
  ArrowRight,
  ArrowLeft,
  ChevronRight,
  MoreHorizontal,
  Calendar,
  Dumbbell,
  Code2,
  Footprints,
  Sparkles,
  X,
  BookOpen,
  Sun,
  Droplets,
  Star,
  Sprout,
  Smile,
  User,
  Zap,
  Clock,
  Heart,
  ThumbsUp,
  AlertCircle,
  Flower2,
  Lock,
  LogOut,
  Eye,
  EyeOff,
  UserPlus,
  LogIn,
  ShieldCheck,
  Database,
  Trash2,
  Pencil,
  Settings,
  SlidersHorizontal,
  Palette,
  RotateCcw,
  KeyRound,
  CheckCircle2,
  Archive,
  ArchiveRestore,
  LucideProps
} from 'lucide-react'

// Re-export Lucide icons with existing alias names for backward compatibility
export const FlameIcon = Flame
export const PlusIcon = Plus
export const SearchIcon = Search
export const BellIcon = Bell
export const CheckIcon = Check
export const ArrowRightIcon = ArrowRight
export const ArrowLeftIcon = ArrowLeft
export const ChevronRightIcon = ChevronRight
export const MoreDotsIcon = MoreHorizontal
export const CalendarIcon = Calendar
export const DumbbellIcon = Dumbbell
export const CodeIcon = Code2
export const RunIcon = Footprints
export const SparkleIcon = Sparkles
export const CrossIcon = X
export const TrashIcon = Trash2
export const EditIcon = Pencil
export const ArchiveIcon = Archive
export const ArchiveRestoreIcon = ArchiveRestore

// Direct Lucide exports
export {
  Flame,
  Plus,
  Search,
  Bell,
  Check,
  ArrowRight,
  ArrowLeft,
  ChevronRight,
  MoreHorizontal,
  Calendar,
  Dumbbell,
  Code2,
  Footprints,
  Sparkles,
  X,
  BookOpen,
  Sun,
  Droplets,
  Star,
  Sprout,
  Smile,
  User,
  Zap,
  Clock,
  Heart,
  ThumbsUp,
  AlertCircle,
  Flower2,
  Lock,
  LogOut,
  Eye,
  EyeOff,
  UserPlus,
  LogIn,
  ShieldCheck,
  Database,
  Trash2,
  Pencil,
  Settings,
  SlidersHorizontal,
  Palette,
  RotateCcw,
  KeyRound,
  CheckCircle2,
  Archive,
  ArchiveRestore
}

// Map habit icon keys to Lucide icon components
export const HABIT_ICON_MAP: Record<
  string,
  React.ForwardRefExoticComponent<Omit<LucideProps, 'ref'> & React.RefAttributes<SVGSVGElement>>
> = {
  dumbbell: Dumbbell,
  code: Code2,
  run: Footprints,
  book: BookOpen,
  calm: Sun,
  water: Droplets,
  star: Star
}

interface HabitIconProps {
  iconName: string
  className?: string
  size?: number
}

export const HabitIcon: React.FC<HabitIconProps> = ({ iconName, className = 'w-5 h-5', size }) => {
  const IconComponent = HABIT_ICON_MAP[iconName] || Star
  return <IconComponent className={className} size={size} />
}
