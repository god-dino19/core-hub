import { lazy } from 'react';
import MultiTabLab from './MultiTabLab';

const TABS = [
  { key: 'atlas', label: 'Xưởng Biểu đồ & Atlas 34 Tỉnh', component: lazy(() => import('../../components/visuals/GeographyAtlasLab')) },
  { key: 'wind', label: 'Mô phỏng 2D Gió mùa & Đai cao', component: lazy(() => import('./GeoClimateWindSim')) },
  { key: 'advisor', label: 'Chọn Biểu đồ & 10 Công thức', component: lazy(() => import('./GeoChartAdvisor')) },
];

export default function GeographyAtlasSuper() {
  return <MultiTabLab tabs={TABS} />;
}
