import { lazy } from 'react';
import MultiTabLab from './MultiTabLab';

const TABS = [
  { key: 'sim', label: 'Tổng hợp Hóa 12', component: lazy(() => import('../../components/visuals/ChemLabSimulator')) },
  { key: 'titration', label: 'Chuẩn độ Acid-Base pH', component: lazy(() => import('./ChemTitrationLab')) },
  { key: 'electro', label: 'Pin Galvani & Điện phân', component: lazy(() => import('./ChemElectrochemLab')) },
  { key: 'epho', label: 'Điện di Amino Acid & IR/MS', component: lazy(() => import('./ChemElectrophoresisIrLab')) },
  { key: 'epin', label: 'Tính E°pin & Tra cứu IR', component: lazy(() => import('./ChemElectroIrTool')) },
];

export default function ChemLabSuper() {
  return <MultiTabLab tabs={TABS} />;
}
