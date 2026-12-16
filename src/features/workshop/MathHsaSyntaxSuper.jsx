import { lazy } from 'react';
import MultiTabLab from './MultiTabLab';

const TABS = [
  { key: 'syntax', label: 'Cú pháp điền số HSA 90s', component: lazy(() => import('./MathHsaSyntaxTool')) },
  { key: 'trap', label: 'Quét bẫy ĐKXĐ & Tham số m (25s)', component: lazy(() => import('./MathTrapScanner')) },
];

export default function MathHsaSyntaxSuper() {
  return <MultiTabLab tabs={TABS} />;
}
