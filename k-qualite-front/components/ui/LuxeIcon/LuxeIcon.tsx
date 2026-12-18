import type { LucideIcon } from 'lucide-react';
import {
  Compass,
  House,
  Moon,
  Sun,
  Activity, ArrowDown, ArrowLeft, ArrowRight, ArrowUp, Calendar, Check, ChevronLeft, ChevronRight,
  CircleAlert, CircleCheck, CircleSlash, Clock, Columns2, Diamond, DollarSign, Download, Eye, FileText,
  Folder, Funnel, Image, Key, Layers, Lock, LogOut, Mail, MessageCircle, OctagonX, PenLine, Plus, Scale,
  Search, Send, Shield, ShieldCheck, Sparkle, Star, Table, Target, Trash2, TriangleAlert, Upload, User,
  Users, Video, Wrench, X, Zap,
} from 'lucide-react';

/**
 * Jeu d'icônes unique, adossé à Lucide (import nommé = tree-shaking).
 * Les noms historiques sont conservés pour ne rien changer côté pages.
 */
const ICONS = {
  alert: CircleAlert,
  warning: TriangleAlert,
  lock: Lock,
  money: DollarSign,
  user: User,
  users: Users,
  download: Download,
  upload: Upload,
  filter: Funnel,
  search: Search,
  star: Star,
  file: FileText,
  target: Target,
  pulse: Activity,
  wrench: Wrench,
  columns: Columns2,
  table: Table,
  clock: Clock,
  check: Check,
  checkCircle: CircleCheck,
  close: X,
  plus: Plus,
  trash: Trash2,
  eye: Eye,
  edit: PenLine,
  shield: Shield,
  image: Image,
  folder: Folder,
  calendar: Calendar,
  arrowLeft: ArrowLeft,
  arrowRight: ArrowRight,
  arrowUp: ArrowUp,
  arrowDown: ArrowDown,
  chevronLeft: ChevronLeft,
  chevronRight: ChevronRight,
  send: Send,
  layers: Layers,
  zap: Zap,
  message: MessageCircle,
  video: Video,
  key: Key,
  mail: Mail,
  scale: Scale,
  sparkle: Sparkle,
  checkShield: ShieldCheck,
  octagonX: OctagonX,
  diamond: Diamond,
  circleSlash: CircleSlash,
  logout: LogOut,
  home: House,
  compass: Compass,
  sun: Sun,
  moon: Moon,
} satisfies Record<string, LucideIcon>;

export type LuxeIconName = keyof typeof ICONS;

interface LuxeIconProps {
  name: LuxeIconName;
  size?: number;
  strokeWidth?: number;
  className?: string;
}

export default function LuxeIcon({ name, size = 20, strokeWidth = 1.8, className }: LuxeIconProps) {
  const Icon = ICONS[name];
  return <Icon className={className} size={size} strokeWidth={strokeWidth} aria-hidden="true" focusable="false" />;
}
