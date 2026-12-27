import {
  BarChart3,
  BookOpen,
  Bookmark,
  ClipboardList,
  FileWarning,
  Home,
  LayoutGrid,
  ListChecks,
  Menu,
  Repeat,
  Search,
  Sparkles,
  Target,
  TrendingUp,
  UserRound,
} from 'lucide-react'
import type { ReactNode } from 'react'

export interface NavItem {
  to: string
  label: string
  icon: ReactNode
  short?: string
}

const icon = (node: ReactNode) => node

export const primaryNav: NavItem[] = [
  { to: '/', label: 'الرئيسية', icon: icon(<Home size={18} />) },
  { to: '/exams', label: 'الامتحانات', icon: icon(<ClipboardList size={18} />) },
  { to: '/review', label: 'المراجعة', icon: icon(<Repeat size={18} />) },
  { to: '/results', label: 'النتائج', icon: icon(<BarChart3 size={18} />) },
  { to: '/more', label: 'المزيد', icon: icon(<Menu size={18} />) },
]

export const sidebarGroups: { title: string; items: NavItem[] }[] = [
  {
    title: 'التعلّم',
    items: [
      { to: '/', label: 'الرئيسية', icon: icon(<Home size={18} />) },
      { to: '/exams', label: 'الامتحانات', icon: icon(<ClipboardList size={18} />) },
      { to: '/review', label: 'وضع المراجعة', icon: icon(<Repeat size={18} />) },
    ],
  },
  {
    title: 'أدوات',
    items: [
      { to: '/bank', label: 'بنك الأسئلة', icon: icon(<LayoutGrid size={18} />) },
      { to: '/mistakes', label: 'مراجعة الأخطاء', icon: icon(<FileWarning size={18} />) },
      { to: '/saved', label: 'الأسئلة المحفوظة', icon: icon(<Bookmark size={18} />) },
      { to: '/random', label: 'اختبار عشوائي', icon: icon(<Sparkles size={18} />) },
      { to: '/search', label: 'بحث في الأسئلة', icon: icon(<Search size={18} />) },
    ],
  },
  {
    title: 'متابعة',
    items: [
      { to: '/results', label: 'سجل النتائج', icon: icon(<BarChart3 size={18} />) },
      { to: '/profile', label: 'ملفي', icon: icon(<UserRound size={18} />) },
      { to: '/progress', label: 'متابعة التقدم', icon: icon(<TrendingUp size={18} />) },
      { to: '/plan', label: 'خطة المراجعة', icon: icon(<Target size={18} />) },
      { to: '/notes', label: 'ملاحظات على الكتاب', icon: icon(<BookOpen size={18} />) },
    ],
  },
]

export const moreLinks: NavItem[] = [
  { to: '/profile', label: 'ملفي', icon: icon(<UserRound size={18} />) },
  { to: '/bank', label: 'بنك الأسئلة', icon: icon(<LayoutGrid size={18} />) },
  { to: '/mistakes', label: 'مراجعة الأخطاء', icon: icon(<FileWarning size={18} />) },
  { to: '/saved', label: 'الأسئلة المحفوظة', icon: icon(<Bookmark size={18} />) },
  { to: '/random', label: 'اختبار عشوائي', icon: icon(<Sparkles size={18} />) },
  { to: '/search', label: 'بحث في الأسئلة', icon: icon(<Search size={18} />) },
  { to: '/progress', label: 'متابعة التقدم', icon: icon(<TrendingUp size={18} />) },
  { to: '/plan', label: 'خطة المراجعة', icon: icon(<Target size={18} />) },
  { to: '/notes', label: 'ملاحظات على الكتاب', icon: icon(<BookOpen size={18} />) },
  { to: '/exams', label: 'الامتحانات السابقة', icon: icon(<ListChecks size={18} />) },
]
