import { lazy } from 'react';
import MultiTabLab from './MultiTabLab';

const TABS = [
  { key: 'outline', label: 'Xưởng Dàn ý & Đọc hiểu', component: lazy(() => import('../../components/visuals/LiteratureOutlineLab')) },
  { key: 'highlight', label: 'Bóc tách văn bản đa sắc', component: lazy(() => import('./LitTextHighlighterTool')) },
  { key: 'skim', label: 'Phễu 3 tầng & Skimming 90s', component: lazy(() => import('./LiteratureSkimmingTool')) },
];

export default function LiteratureOutlineSuper() {
  return <MultiTabLab tabs={TABS} />;
}
