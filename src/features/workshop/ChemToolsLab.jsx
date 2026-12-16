import { lazy } from 'react';
import MultiTabLab from './MultiTabLab';

const TABS = [
  { key: 'glass', label: 'Dụng cụ tinh chế & Đo lường', component: lazy(() => import('./ChemGlasswareLab')) },
  { key: 'periodic', label: 'Bảng tuần hoàn thông minh', component: lazy(() => import('./ChemPeriodicTrends')) },
];

export default function ChemToolsLab() {
  return <MultiTabLab tabs={TABS} />;
}
