/**
 * Icons Registry
 *
 * lucide-react 아이콘 중앙 관리
 * 타입 안전한 아이콘 참조를 위한 레지스트리
 */

import {
  AlertTriangle,
  ArrowRight,
  Check,
  ChevronLeft,
  ChevronRight,
  Command,
  CreditCard,
  File,
  FileText,
  HelpCircle,
  Image,
  Laptop,
  LayoutDashboard,
  Loader2,
  LogIn,
  ShoppingBag,
  Moon,
  MoreVertical,
  Pizza,
  Plus,
  Settings,
  Sun,
  Trash2,
  User,
  UserCircle,
  UserPen,
  UserX,
  X,
  Columns3,
  Github,
  Twitter,
  type LucideIcon
} from 'lucide-react';

export type Icon = LucideIcon;

export const Icons = {
  dashboard: LayoutDashboard,
  logo: Command,
  login: LogIn,
  close: X,
  product: ShoppingBag,
  spinner: Loader2,
  kanban: Columns3,
  chevronLeft: ChevronLeft,
  chevronRight: ChevronRight,
  trash: Trash2,
  employee: UserX,
  post: FileText,
  page: File,
  userPen: UserPen,
  user2: UserCircle,
  media: Image,
  settings: Settings,
  billing: CreditCard,
  ellipsis: MoreVertical,
  add: Plus,
  warning: AlertTriangle,
  user: User,
  arrowRight: ArrowRight,
  help: HelpCircle,
  pizza: Pizza,
  sun: Sun,
  moon: Moon,
  laptop: Laptop,
  github: Github,
  twitter: Twitter,
  check: Check
} as const;

export type IconName = keyof typeof Icons;

// Custom icons
export { TombIcon } from './icons/TombIcon';
export { StarIcon } from './icons/StarIcon';
export { Shovel } from './icons/Shovel';
