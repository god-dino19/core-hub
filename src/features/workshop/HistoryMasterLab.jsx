import { lazy } from 'react';
import MultiTabLab from './MultiTabLab';

const TABS = [
  { key: 'mindmap', label: 'Trục thời gian & Ma trận', component: lazy(() => import('../../components/visuals/HistoryMindmapLab')) },
  { key: 'map', label: 'Bản đồ Chiến dịch & Biển Đông', component: lazy(() => import('./HistCampaignMap')) },
  { key: 'timeline', label: 'Xếp chuỗi & Flashcard', component: lazy(() => import('./HistoryTimelineTool')) },
  { key: 'trap', label: 'Đối chiếu chống bẫy Q02', component: lazy(() => import('./HistoryTrapComparatorTool')) },
  { key: 'source', label: 'Khai thác Tư liệu gốc', component: lazy(() => import('./HistSourceAnalyzer')) },
];

export default function HistoryMasterLab() {
  return <MultiTabLab tabs={TABS} />;
}
