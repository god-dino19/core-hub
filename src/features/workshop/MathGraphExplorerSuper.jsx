import { lazy } from 'react';
import MultiTabLab from './MultiTabLab';

const TABS = [
  { key: 'graph', label: 'Đồ thị 2D (4 Chế độ)', component: lazy(() => import('./MathGraphExplorer')) },
  { key: 'opt', label: 'Tối ưu thực tế (V max / S max)', component: lazy(() => import('./MathOptimizationSim')) },
];

export default function MathGraphExplorerSuper() {
  return <MultiTabLab tabs={TABS} />;
}
