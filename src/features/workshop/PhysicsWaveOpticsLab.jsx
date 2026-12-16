import { lazy } from 'react';
import MultiTabLab from './MultiTabLab';

const TABS = [
  { key: 'shm', label: 'Dao động điều hòa', component: lazy(() => import('./PhysicsShmLab')) },
  { key: 'wave', label: 'Giao thoa & Sóng dừng', component: lazy(() => import('./PhysicsWaveLab')) },
  { key: 'optics', label: 'Giao thoa Khe Young', component: lazy(() => import('../../components/visuals/PhysicsOpticsWaveLab')) },
];

export default function PhysicsWaveOpticsLab() {
  return <MultiTabLab tabs={TABS} />;
}
