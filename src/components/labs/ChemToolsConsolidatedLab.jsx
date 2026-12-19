import { lazy } from 'react';
import MultiTabLab from '../../features/workshop/MultiTabLab';

const TABS = [
  {
    key: 'glassware-periodic',
    label: 'Dụng cụ tinh chế & Tuần hoàn',
    component: lazy(() => import('../../features/workshop/ChemToolsLab')),
  },
  {
    key: 'ir-electrophoresis',
    label: 'Điện di Amino Acid & Phổ IR/MS',
    component: lazy(() => import('../../features/workshop/ChemElectrophoresisIrLab')),
  },
  {
    key: 'ir-lookup',
    label: 'Tra cứu E°pin & Dải phổ IR',
    component: lazy(() => import('../../features/workshop/ChemElectroIrTool')),
  },
];

export default function ChemToolsConsolidatedLab() {
  return <MultiTabLab tabs={TABS} />;
}
