import { lazy } from 'react';
import MultiTabLab from './MultiTabLab';

const TABS = [
  { key: 'reader', label: 'Đọc thước kẹp & Sai số', component: lazy(() => import('./PhysicsInstrumentReader')) },
  { key: 'unit', label: 'Thứ nguyên SI & Đồ thị TSA', component: lazy(() => import('./PhysicsUnitGraphTool')) },
  { key: 'spectrum', label: 'Thước sóng điện từ & Lượng tử', component: lazy(() => import('./PhysicsSpectrumMapper')) },
];

export default function PhysicsInstrumentSiLab() {
  return <MultiTabLab tabs={TABS} />;
}
