import { lazy } from 'react';
import MultiTabLab from './MultiTabLab';

const TABS = [
  { key: 'modern', label: 'Nhiệt & Khí & Từ trường', component: lazy(() => import('../../components/visuals/Phys12ModernLab')) },
  { key: 'piston', label: 'Xi-lanh Piston p-V', component: lazy(() => import('./PhysicsGasThermoLab')) },
  { key: 'em', label: 'Cảm ứng 3D & Phóng xạ', component: lazy(() => import('./PhysicsEmNuclearLab')) },
  { key: 'pv', label: 'Chu trình p-V & Điểm đổi chiều', component: lazy(() => import('./PhysicsPvCycleLab')) },
];

export default function Phys12ModernSuper() {
  return <MultiTabLab tabs={TABS} />;
}
