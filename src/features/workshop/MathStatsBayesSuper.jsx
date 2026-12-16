import { lazy } from 'react';
import MultiTabLab from './MultiTabLab';

const TABS = [
  { key: 'stats', label: 'Thống kê & Cây Bayes', component: lazy(() => import('./MathStatsBayes')) },
  { key: 'mc', label: 'Mô phỏng Monte Carlo', component: lazy(() => import('../../components/visuals/MathMonteCarloLab')) },
];

export default function MathStatsBayesSuper() {
  return <MultiTabLab tabs={TABS} />;
}
