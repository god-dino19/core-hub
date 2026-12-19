import { lazy } from 'react';
import MultiTabLab from '../../features/workshop/MultiTabLab';

const TABS = [
  {
    key: 'circuit-lever',
    label: 'Mạch điện & Đòn bẩy',
    component: lazy(() => import('../../features/workshop/PhysicsCircuitLeverLab')),
  },
  {
    key: 'instrument-si',
    label: 'Thước kẹp Vernier, SI & Sóng điện từ',
    component: lazy(() => import('../../features/workshop/PhysicsInstrumentSiLab')),
  },
];

export default function PhysicsCircuitInstrumentLab() {
  return <MultiTabLab tabs={TABS} />;
}
