import { lazy } from 'react';
import MultiTabLab from './MultiTabLab';

const TABS = [
  { key: 'xray', label: 'X-Quang bắt lỗi câu 3s', component: lazy(() => import('./LitSentenceXrayTool')) },
  { key: 'hanviet', label: '100 Hán Việt & 30 Câu HSA', component: lazy(() => import('./LitHanVietArena')) },
  { key: 'rhetoric', label: 'Giải mã Tu từ & Lập luận', component: lazy(() => import('./LitRhetoricDecoder')) },
  { key: 'vocab', label: 'Đoán nghĩa từ ngữ cảnh', component: lazy(() => import('./LitContextVocab')) },
];

export default function LitVietnameseArena() {
  return <MultiTabLab tabs={TABS} />;
}
