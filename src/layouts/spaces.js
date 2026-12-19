import {
  LayoutDashboard,
  BookOpen,
  FlaskConical,
  ClipboardCheck,
  GraduationCap,
} from 'lucide-react';

export const WORKSPACE_SPACES = [
  { id: 'dashboard', hash: '#/dashboard', label: 'Tổng quan', shortLabel: 'Tổng quan', Icon: LayoutDashboard },
  { id: 'learn', hash: '#/learn', label: 'Học bài', shortLabel: 'Học bài', Icon: BookOpen },
  { id: 'labs', hash: '#/labs', label: 'Phòng Lab', shortLabel: 'Lab', Icon: FlaskConical },
  { id: 'arena', hash: '#/arena', label: 'Thi thử & Vá lỗi', shortLabel: 'Thi thử', Icon: ClipboardCheck },
  { id: 'hub', hash: '#/hub', label: 'Xét tuyển & Dữ liệu', shortLabel: 'Xét tuyển', Icon: GraduationCap },
];
