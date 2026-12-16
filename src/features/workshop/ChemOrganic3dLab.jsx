import { lazy } from 'react';
import MultiTabLab from './MultiTabLab';

const TABS = [
  { key: 'mol3d', label: 'Phân tử 3D & H-Bond', component: lazy(() => import('./ChemMolecule3d')) },
  { key: 'iupac', label: 'Đồng phân & Danh pháp IUPAC', component: lazy(() => import('../../components/visuals/ChemIsomerIupacLab')) },
  { key: 'pathway', label: 'Chuỗi chuyển hóa Hữu cơ', component: lazy(() => import('./ChemOrganicPathway')) },
];

export default function ChemOrganic3dLab() {
  return <MultiTabLab tabs={TABS} />;
}
