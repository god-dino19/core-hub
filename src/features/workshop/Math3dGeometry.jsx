import { useEffect, useMemo, useRef, useState } from 'react';
import katex from 'katex';
import { Box, Compass, Eye, Layers, Maximize2, Move3d, RotateCcw, ZoomIn, ZoomOut } from 'lucide-react';

function Katex({ tex, className = '' }) {
  const html = useMemo(
    () => katex.renderToString(tex, { throwOnError: false, displayMode: false }),
    [tex]
  );
  return <span className={className} dangerouslySetInnerHTML={{ __html: html }} />;
}

const CLASSIC_MODELS = [
  {
    id: 'sa_square',
    label: '1. Chóp S.ABCD đáy vuông (SA ⊥ đáy)',
    steps: [
      'Bước 1: Dựng đáy hình vuông ABCD và đường cao SA ⊥ (ABCD).',
      'Bước 2: Nối các cạnh bên SB, SC, SD và hai đường chéo AC, BD cắt nhau tại O.',
      'Bước 3: Tô sáng mặt phẳng vuông góc (SAC) ⊥ BD và góc giữa SC với đáy là ∠SCA.',
    ],
    formula: 'V = \\frac{1}{3} S_{ABCD} \\cdot SA = \\frac{1}{3} a^2 h',
  },
  {
    id: 'sa_rect',
    label: '2. Chóp S.ABCD đáy chữ nhật (SA ⊥ đáy)',
    steps: [
      'Bước 1: Dựng đáy hình chữ nhật ABCD (AB ≠ AD) và đường cao SA ⊥ (ABCD).',
      'Bước 2: Nối SB, SC, SD và hai đường chéo AC, BD.',
      'Bước 3: Dựng đường cao AH trong ΔSAB ⇒ AH ⊥ (SBC), d(A,(SBC)) = AH.',
    ],
    formula: 'd(A,(SBC)) = \\frac{SA \\cdot AB}{\\sqrt{SA^2 + AB^2}}',
  },
  {
    id: 'sa_rhombus',
    label: '3. Chóp S.ABCD đáy thoi 60° (SA ⊥ đáy)',
    steps: [
      'Bước 1: Dựng đáy hình thoi ABCD (góc BAD = 60°) và SA ⊥ (ABCD).',
      'Bước 2: Nối SB, SC, SD; hai đường chéo AC ⊥ BD tại O.',
      'Bước 3: ΔABD đều nên AO = a√3/2; BD ⊥ (SAC) tại O.',
    ],
    formula: 'S_{ABCD} = a^2 \\sin 60^\\circ = \\frac{a^2\\sqrt{3}}{2}',
  },
  {
    id: 'regular_pyramid',
    label: '4. Chóp tứ giác đều S.ABCD',
    steps: [
      'Bước 1: Dựng đáy hình vuông ABCD, tâm O = AC ∩ BD và trục SO ⊥ (ABCD).',
      'Bước 2: Nối các cạnh bên bằng nhau SA = SB = SC = SD.',
      'Bước 3: Trung đoạn SM (M là trung điểm CD) ⇒ góc mặt bên & đáy là ∠SMO.',
    ],
    formula: 'SO = \\sqrt{SA^2 - OA^2}, \\quad \\tan(\\widehat{SMO}) = \\frac{SO}{OM}',
  },
  {
    id: 'regular_tetra',
    label: '5. Tứ diện đều S.ABC',
    steps: [
      'Bước 1: Dựng đáy tam giác đều ABC, trọng tâm G và đường cao SG ⊥ (ABC).',
      'Bước 2: Nối SA = SB = SC = a tạo 4 mặt tam giác đều.',
      'Bước 3: Đường cao SG = a√6/3; góc giữa cạnh bên và đáy là ∠SAG.',
    ],
    formula: 'h = \\frac{a\\sqrt{6}}{3}, \\quad V = \\frac{a^3\\sqrt{2}}{12}',
  },
  {
    id: 'prism',
    label: '6. Lăng trụ đứng ABC.A\'B\'C\'',
    steps: [
      'Bước 1: Dựng hai đáy tam giác đều ABC và A\'B\'C\' song song.',
      'Bước 2: Dựng các cạnh bên AA\', BB\', CC\' vuông góc với mặt đáy.',
      'Bước 3: Nối đường chéo mặt bên A\'B, B\'C và mặt cắt (A\'BC).',
    ],
    formula: 'V = S_{ABC} \\cdot AA\' = \\frac{a^2\\sqrt{3}}{4} \\cdot h',
  },
  {
    id: 'dihedral',
    label: '7. Góc nhị diện [S, BD, A] & [S, BD, C]',
    steps: [
      'Bước 1: Dựng chóp S.ABCD (SA ⊥ đáy chữ nhật ABCD) và giao tuyến BD.',
      'Bước 2: Kẻ AI ⊥ BD tại I (I ∈ BD), nối SI.',
      'Bước 3: BD ⊥ (SAI) ⇒ ∠SIA là góc phẳng nhị diện [S, BD, A]; [S, BD, C] bù hoặc kề tùy góc.',
    ],
    formula: '\\tan(\\widehat{SIA}) = \\frac{SA}{AI}, \\quad AI = \\frac{AB \\cdot AD}{\\sqrt{AB^2 + AD^2}}',
  },
  {
    id: 'skew_dist',
    label: '8. Khoảng cách 2 đường chéo nhau SC & BD',
    steps: [
      'Bước 1: Dựng chóp S.ABCD đáy vuông ABCD, SA ⊥ (ABCD), hai đường chéo nhau SC & BD.',
      'Bước 2: Chứng minh BD ⊥ (SAC) tại giao điểm O = AC ∩ BD.',
      'Bước 3: Trong (SAC), kẻ OH ⊥ SC ⇒ OH là đoạn vuông góc chung của SC và BD.',
    ],
    formula: 'd(SC, BD) = OH = OC \\cdot \\sin(\\widehat{SCA}) = \\frac{OC \\cdot SA}{SC}',
  },
];

const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const scaleV = (a, s) => [a[0] * s, a[1] * s, a[2] * s];
const crossP = (a, b) => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
const normV = (a) => {
  const l = Math.hypot(a[0], a[1], a[2]);
  return l > 1e-8 ? [a[0] / l, a[1] / l, a[2] / l] : [0, 0, 1];
};

export default function Math3dGeometry() {
  const canvasRef = useRef(null);
  const [activeTab, setActiveTab] = useState('classic'); // 'classic' | 'oxyz'
  const [yaw, setYaw] = useState(0.68);
  const [pitch, setPitch] = useState(0.46);
  const [zoom, setZoom] = useState(1.0);
  const [planeOpacity, setPlaneOpacity] = useState(0.28);
  const [isTopDown, setIsTopDown] = useState(false);

  // Tab 1 state
  const [modelId, setModelId] = useState('dihedral');
  const [buildStep, setBuildStep] = useState(3);

  // Tab 2 state: Oxyz Free Builder
  const [ptA, setPtA] = useState([2, 0, 0]);
  const [ptB, setPtB] = useState([0, 2, 0]);
  const [ptC, setPtC] = useState([0, 0, 2]);
  const [uVec, setUVec] = useState([2, 0.5, 1]);
  const [vVec, setVVec] = useState([-0.5, 2, 1]);
  const [planeCoeff, setPlaneCoeff] = useState([1, 1, 1, -2]); // ax+by+cz+d=0
  const [sphereCenter, setSphereCenter] = useState([0, 0, 0]);
  const [sphereR, setSphereR] = useState(2.0);
  const [showOxyzPlane, setShowOxyzPlane] = useState(true);
  const [showOxyzSphere, setShowOxyzSphere] = useState(true);

  const dragRef = useRef({ active: false, x: 0, y: 0 });

  const currentModel = useMemo(
    () => CLASSIC_MODELS.find((m) => m.id === modelId) || CLASSIC_MODELS[0],
    [modelId]
  );

  // Oxyz calculations
  const oxyzStats = useMemo(() => {
    const crossUV = crossP(uVec, vVec);
    const crossLen = Math.hypot(...crossUV);
    const ab = sub(ptB, ptA);
    const ac = sub(ptC, ptA);
    const areaABC = 0.5 * Math.hypot(...crossP(ab, ac));

    const [pa, pb, pc, pd] = planeCoeff;
    const nLen = Math.hypot(pa, pb, pc);
    const distA = nLen > 1e-6 ? Math.abs(pa * ptA[0] + pb * ptA[1] + pc * ptA[2] + pd) / nLen : 0;
    const distI =
      nLen > 1e-6
        ? Math.abs(pa * sphereCenter[0] + pb * sphereCenter[1] + pc * sphereCenter[2] + pd) / nLen
        : 0;
    const intersects = showOxyzPlane && showOxyzSphere && nLen > 1e-6 && distI < sphereR;
    const rIntersect = intersects ? Math.sqrt(Math.max(0, sphereR * sphereR - distI * distI)) : 0;

    return { crossUV, crossLen, areaABC, distA, distI, intersects, rIntersect, nLen };
  }, [uVec, vVec, ptA, ptB, ptC, planeCoeff, sphereCenter, sphereR, showOxyzPlane, showOxyzSphere]);

  const toggleTopDown = () => {
    if (!isTopDown) {
      setIsTopDown(true);
      setPitch(Math.PI / 2 - 0.015);
      setYaw(0.02);
    } else {
      setIsTopDown(false);
      setPitch(0.46);
      setYaw(0.68);
    }
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const W = canvas.width;
    const H = canvas.height;
    const cx = W / 2;
    const cy = H / 2 + 12;
    const scale = 58 * zoom;

    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = '#040814';
    ctx.fillRect(0, 0, W, H);

    const cyaw = Math.cos(yaw);
    const syaw = Math.sin(yaw);
    const cp = Math.cos(pitch);
    const sp = Math.sin(pitch);

    const project = ([x, y, z]) => {
      const x1 = x * cyaw - y * syaw;
      const y1 = x * syaw + y * cyaw;
      const y2 = y1 * cp - z * sp;
      const z2 = y1 * sp + z * cp;
      return [cx + x1 * scale, cy - z2 * scale, y2];
    };

    const drawLine = (p1, p2, color, width = 1.6, dashed = false) => {
      const [x1, y1] = project(p1);
      const [x2, y2] = project(p2);
      ctx.save();
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      if (dashed) ctx.setLineDash([5, 4]);
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
      ctx.restore();
    };

    const drawPoint = (p, label, color = '#f8fafc', r = 3.5) => {
      const [x, y] = project(p);
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
      if (label) {
        ctx.font = 'bold 12px "JetBrains Mono", monospace';
        ctx.fillStyle = color;
        ctx.fillText(label, x + 6, y - 5);
      }
    };

    const drawArrow = (p1, p2, color, label) => {
      const [x1, y1] = project(p1);
      const [x2, y2] = project(p2);
      drawLine(p1, p2, color, 2.3);
      const ang = Math.atan2(y2 - y1, x2 - x1);
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(x2, y2);
      ctx.lineTo(x2 - 8 * Math.cos(ang - 0.4), y2 - 8 * Math.sin(ang - 0.4));
      ctx.lineTo(x2 - 8 * Math.cos(ang + 0.4), y2 - 8 * Math.sin(ang + 0.4));
      ctx.closePath();
      ctx.fill();
      if (label) {
        ctx.font = 'bold 12px "JetBrains Mono", monospace';
        ctx.fillText(label, x2 + 6, y2 - 4);
      }
    };

    const drawFacesSorted = (faces) => {
      const withDepth = faces.map((f) => {
        const pts = f.verts.map(project);
        const avgDepth = pts.reduce((acc, p) => acc + p[2], 0) / pts.length;
        return { ...f, pts, avgDepth };
      });
      withDepth.sort((a, b) => b.avgDepth - a.avgDepth);
      for (const f of withDepth) {
        ctx.save();
        ctx.fillStyle = f.color;
        ctx.beginPath();
        f.pts.forEach((p, idx) => (idx === 0 ? ctx.moveTo(p[0], p[1]) : ctx.lineTo(p[0], p[1])));
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
    };

    if (activeTab === 'classic') {
      const alpha = planeOpacity;
      if (modelId === 'sa_square' || modelId === 'sa_rect' || modelId === 'dihedral' || modelId === 'skew_dist') {
        const w = modelId === 'sa_rect' || modelId === 'dihedral' ? 2.4 : 1.9;
        const d = modelId === 'sa_rect' || modelId === 'dihedral' ? 1.5 : 1.9;
        const A = [-w / 2, -d / 2, -0.8];
        const B = [w / 2, -d / 2, -0.8];
        const C = [w / 2, d / 2, -0.8];
        const D = [-w / 2, d / 2, -0.8];
        const S = [-w / 2, -d / 2, 1.8];
        const O = [0, 0, -0.8];

        const faces = [
          { verts: [A, B, C, D], color: `rgba(139, 92, 246, ${alpha})` },
          ...(buildStep >= 2
            ? [
                { verts: [S, A, B], color: `rgba(56, 189, 248, ${alpha * 0.7})` },
                { verts: [S, B, C], color: `rgba(168, 85, 247, ${alpha * 0.6})` },
                { verts: [S, C, D], color: `rgba(236, 72, 153, ${alpha * 0.55})` },
                { verts: [S, D, A], color: `rgba(56, 189, 248, ${alpha * 0.5})` },
              ]
            : []),
        ];
        drawFacesSorted(faces);

        // Base & SA
        drawLine(A, B, '#cbd5e1', 1.8);
        drawLine(B, C, '#cbd5e1', 1.8);
        drawLine(C, D, '#64748b', 1.5, true);
        drawLine(D, A, '#64748b', 1.5, true);
        drawLine(S, A, '#fbbf24', 2.6); // Altitude SA

        if (buildStep >= 2) {
          drawLine(S, B, '#cbd5e1', 1.8);
          drawLine(S, C, '#cbd5e1', 1.8);
          drawLine(S, D, '#cbd5e1', 1.6);
          drawLine(A, C, '#64748b', 1.3, true);
          drawLine(B, D, '#64748b', 1.3, true);
          drawPoint(O, 'O', '#94a3b8', 3);
        }

        if (buildStep >= 3) {
          if (modelId === 'sa_square') {
            drawFacesSorted([{ verts: [S, A, C], color: `rgba(34, 211, 238, ${Math.min(0.45, alpha + 0.1)})` }]);
            drawLine(S, C, '#22d3ee', 2.4);
          } else if (modelId === 'sa_rect') {
            // AH perp SB
            const sb = sub(B, S);
            const t = dot(sub(A, S), sb) / dot(sb, sb);
            const H = add(S, scaleV(sb, t));
            drawLine(A, H, '#22d3ee', 2.5);
            drawPoint(H, 'H', '#22d3ee', 4);
          } else if (modelId === 'dihedral') {
            // AI perp BD
            const bd = sub(D, B);
            const t = dot(sub(A, B), bd) / dot(bd, bd);
            const I = add(B, scaleV(bd, t));
            drawLine(B, D, '#f43f5e', 2.4);
            drawLine(A, I, '#22d3ee', 2.3);
            drawLine(S, I, '#ec4899', 2.3);
            drawPoint(I, 'I', '#22d3ee', 4.2);
          } else if (modelId === 'skew_dist') {
            // OH perp SC
            const sc = sub(C, S);
            const t = dot(sub(O, S), sc) / dot(sc, sc);
            const H = add(S, scaleV(sc, t));
            drawLine(B, D, '#f43f5e', 2.4);
            drawLine(S, C, '#a855f7', 2.4);
            drawLine(O, H, '#10b981', 2.8);
            drawPoint(H, 'H', '#10b981', 4.5);
          }
        }

        drawPoint(S, 'S', '#fbbf24', 4);
        drawPoint(A, 'A', '#e2e8f0', 3.5);
        drawPoint(B, 'B', '#e2e8f0', 3.5);
        drawPoint(C, 'C', '#e2e8f0', 3.5);
        drawPoint(D, 'D', '#e2e8f0', 3.5);
      } else if (modelId === 'sa_rhombus') {
        const a = 2.0;
        const A = [-a * 0.85, -a * 0.5, -0.8];
        const B = [a * 0.15, -a * 0.5, -0.8];
        const C = [a * 0.85, a * 0.5, -0.8];
        const D = [-a * 0.15, a * 0.5, -0.8];
        const S = [A[0], A[1], 1.7];
        const O = [0, 0, -0.8];
        drawFacesSorted([
          { verts: [A, B, C, D], color: `rgba(139, 92, 246, ${alpha})` },
          ...(buildStep >= 2
            ? [
                { verts: [S, A, B], color: `rgba(56, 189, 248, ${alpha * 0.65})` },
                { verts: [S, B, C], color: `rgba(168, 85, 247, ${alpha * 0.55})` },
              ]
            : []),
        ]);
        drawLine(A, B, '#cbd5e1', 1.8);
        drawLine(B, C, '#cbd5e1', 1.8);
        drawLine(C, D, '#64748b', 1.5, true);
        drawLine(D, A, '#64748b', 1.5, true);
        drawLine(S, A, '#fbbf24', 2.6);
        if (buildStep >= 2) {
          drawLine(S, B, '#cbd5e1', 1.7);
          drawLine(S, C, '#cbd5e1', 1.7);
          drawLine(S, D, '#cbd5e1', 1.5);
          drawLine(A, C, '#22d3ee', 1.4, true);
          drawLine(B, D, '#22d3ee', 1.4, true);
          drawPoint(O, 'O', '#22d3ee', 3.2);
        }
        if (buildStep >= 3) {
          drawLine(B, D, '#f43f5e', 2.2);
        }
        drawPoint(S, 'S', '#fbbf24', 4);
        drawPoint(A, 'A');
        drawPoint(B, 'B');
        drawPoint(C, 'C');
        drawPoint(D, 'D');
      } else if (modelId === 'regular_pyramid') {
        const A = [-1.1, -1.1, -0.8];
        const B = [1.1, -1.1, -0.8];
        const C = [1.1, 1.1, -0.8];
        const D = [-1.1, 1.1, -0.8];
        const O = [0, 0, -0.8];
        const S = [0, 0, 1.8];
        const M = [0, 1.1, -0.8];
        drawFacesSorted([
          { verts: [A, B, C, D], color: `rgba(139, 92, 246, ${alpha})` },
          ...(buildStep >= 2
            ? [
                { verts: [S, A, B], color: `rgba(56, 189, 248, ${alpha * 0.65})` },
                { verts: [S, B, C], color: `rgba(168, 85, 247, ${alpha * 0.65})` },
                { verts: [S, C, D], color: `rgba(236, 72, 153, ${alpha * 0.55})` },
                { verts: [S, D, A], color: `rgba(56, 189, 248, ${alpha * 0.5})` },
              ]
            : []),
        ]);
        drawLine(A, B, '#cbd5e1', 1.8);
        drawLine(B, C, '#cbd5e1', 1.8);
        drawLine(C, D, '#64748b', 1.5, true);
        drawLine(D, A, '#64748b', 1.5, true);
        drawLine(S, O, '#fbbf24', 2.6);
        if (buildStep >= 2) {
          [A, B, C, D].forEach((p) => drawLine(S, p, '#cbd5e1', 1.7));
          drawLine(A, C, '#64748b', 1.2, true);
          drawLine(B, D, '#64748b', 1.2, true);
        }
        if (buildStep >= 3) {
          drawLine(S, M, '#22d3ee', 2.3);
          drawLine(O, M, '#22d3ee', 2.0, true);
          drawPoint(M, 'M', '#22d3ee', 4);
        }
        drawPoint(S, 'S', '#fbbf24', 4);
        drawPoint(O, 'O', '#fbbf24', 3.5);
        drawPoint(A, 'A');
        drawPoint(B, 'B');
        drawPoint(C, 'C');
        drawPoint(D, 'D');
      } else if (modelId === 'regular_tetra') {
        const A = [0, -1.3, -0.8];
        const B = [-1.15, 0.7, -0.8];
        const C = [1.15, 0.7, -0.8];
        const G = [0, 0.03, -0.8];
        const S = [0, 0.03, 1.55];
        drawFacesSorted([
          { verts: [A, B, C], color: `rgba(139, 92, 246, ${alpha})` },
          ...(buildStep >= 2
            ? [
                { verts: [S, A, B], color: `rgba(56, 189, 248, ${alpha * 0.65})` },
                { verts: [S, B, C], color: `rgba(236, 72, 153, ${alpha * 0.55})` },
                { verts: [S, C, A], color: `rgba(168, 85, 247, ${alpha * 0.55})` },
              ]
            : []),
        ]);
        drawLine(A, B, '#cbd5e1', 1.8);
        drawLine(B, C, '#64748b', 1.5, true);
        drawLine(C, A, '#cbd5e1', 1.8);
        drawLine(S, G, '#fbbf24', 2.5);
        if (buildStep >= 2) {
          drawLine(S, A, '#cbd5e1', 1.8);
          drawLine(S, B, '#cbd5e1', 1.8);
          drawLine(S, C, '#cbd5e1', 1.8);
        }
        if (buildStep >= 3) {
          drawLine(A, G, '#22d3ee', 2.0, true);
        }
        drawPoint(S, 'S', '#fbbf24', 4);
        drawPoint(G, 'G', '#fbbf24', 3.5);
        drawPoint(A, 'A');
        drawPoint(B, 'B');
        drawPoint(C, 'C');
      } else if (modelId === 'prism') {
        const A = [-1.1, -0.8, -1.0];
        const B = [1.1, -0.8, -1.0];
        const C = [0, 1.0, -1.0];
        const A1 = [-1.1, -0.8, 1.2];
        const B1 = [1.1, -0.8, 1.2];
        const C1 = [0, 1.0, 1.2];
        drawFacesSorted([
          { verts: [A, B, C], color: `rgba(139, 92, 246, ${alpha})` },
          { verts: [A1, B1, C1], color: `rgba(56, 189, 248, ${alpha})` },
          ...(buildStep >= 2
            ? [
                { verts: [A, B, B1, A1], color: `rgba(168, 85, 247, ${alpha * 0.55})` },
                { verts: [B, C, C1, B1], color: `rgba(236, 72, 153, ${alpha * 0.5})` },
              ]
            : []),
        ]);
        drawLine(A, B, '#cbd5e1', 1.8);
        drawLine(B, C, '#64748b', 1.5, true);
        drawLine(C, A, '#cbd5e1', 1.8);
        drawLine(A1, B1, '#38bdf8', 1.8);
        drawLine(B1, C1, '#38bdf8', 1.8);
        drawLine(C1, A1, '#38bdf8', 1.8);
        if (buildStep >= 2) {
          drawLine(A, A1, '#fbbf24', 2.2);
          drawLine(B, B1, '#cbd5e1', 1.8);
          drawLine(C, C1, '#cbd5e1', 1.8);
        }
        if (buildStep >= 3) {
          drawLine(A1, B, '#ec4899', 2.1);
          drawLine(A1, C, '#ec4899', 2.1);
        }
        drawPoint(A, 'A');
        drawPoint(B, 'B');
        drawPoint(C, 'C');
        drawPoint(A1, "A'", '#38bdf8', 3.5);
        drawPoint(B1, "B'", '#38bdf8', 3.5);
        drawPoint(C1, "C'", '#38bdf8', 3.5);
      }
    } else {
      // === TAB 2: OXYZ FREE BUILDER ===
      drawArrow([0, 0, 0], [3.2, 0, 0], '#475569', 'x');
      drawArrow([0, 0, 0], [0, 3.2, 0], '#475569', 'y');
      drawArrow([0, 0, 0], [0, 0, 3.0], '#475569', 'z');

      // Vectors u, v and [u, v]
      drawArrow([0, 0, 0], uVec, '#a855f7', 'u');
      drawArrow([0, 0, 0], vVec, '#22d3ee', 'v');
      const sumUV = add(uVec, vVec);
      drawLine(uVec, sumUV, 'rgba(168,85,247,0.4)', 1.1, true);
      drawLine(vVec, sumUV, 'rgba(34,211,238,0.4)', 1.1, true);
      const cLen = oxyzStats.crossLen;
      if (cLen > 1e-4) {
        const cScale = Math.min(2.6, cLen) / cLen;
        drawArrow([0, 0, 0], scaleV(oxyzStats.crossUV, cScale), '#fbbf24', '[u,v]');
      }

      // Points A, B, C & triangle ABC
      drawFacesSorted([
        { verts: [ptA, ptB, ptC], color: `rgba(236, 72, 153, ${Math.min(0.4, planeOpacity)})` },
      ]);
      drawLine(ptA, ptB, '#f472b6', 1.5);
      drawLine(ptB, ptC, '#f472b6', 1.5);
      drawLine(ptC, ptA, '#f472b6', 1.5);
      drawPoint(ptA, 'A', '#f472b6', 4);
      drawPoint(ptB, 'B', '#f472b6', 4);
      drawPoint(ptC, 'C', '#f472b6', 4);

      // Sphere (S)
      if (showOxyzSphere && sphereR > 0.1) {
        for (let lat = -60; lat <= 60; lat += 30) {
          const rad = (lat * Math.PI) / 180;
          const r = sphereR * Math.cos(rad);
          const z = sphereCenter[2] + sphereR * Math.sin(rad);
          for (let a = 0; a < 360; a += 20) {
            const t1 = (a * Math.PI) / 180;
            const t2 = ((a + 20) * Math.PI) / 180;
            drawLine(
              [sphereCenter[0] + r * Math.cos(t1), sphereCenter[1] + r * Math.sin(t1), z],
              [sphereCenter[0] + r * Math.cos(t2), sphereCenter[1] + r * Math.sin(t2), z],
              'rgba(168, 85, 247, 0.38)',
              1.1
            );
          }
        }
        for (let lon = 0; lon < 180; lon += 45) {
          const lr = (lon * Math.PI) / 180;
          for (let a = 0; a < 360; a += 20) {
            const t1 = (a * Math.PI) / 180;
            const t2 = ((a + 20) * Math.PI) / 180;
            drawLine(
              [
                sphereCenter[0] + sphereR * Math.cos(t1) * Math.cos(lr),
                sphereCenter[1] + sphereR * Math.cos(t1) * Math.sin(lr),
                sphereCenter[2] + sphereR * Math.sin(t1),
              ],
              [
                sphereCenter[0] + sphereR * Math.cos(t2) * Math.cos(lr),
                sphereCenter[1] + sphereR * Math.cos(t2) * Math.sin(lr),
                sphereCenter[2] + sphereR * Math.sin(t2),
              ],
              'rgba(168, 85, 247, 0.25)',
              1.0
            );
          }
        }
        drawPoint(sphereCenter, 'I', '#c084fc', 3.8);
      }

      // Plane (P) & Intersection Circle
      if (showOxyzPlane && oxyzStats.nLen > 1e-4) {
        const [pa, pb, pc, pd] = planeCoeff;
        const nVec = [pa, pb, pc];
        const nSq = dot(nVec, nVec);
        const nUnit = normV(nVec);
        const wRef = Math.abs(nUnit[0]) < 0.85 ? [1, 0, 0] : [0, 1, 0];
        const e1 = normV(crossP(nUnit, wRef));
        const e2 = normV(crossP(nUnit, e1));

        // Center quad at projection of sphereCenter onto (P)
        const signedD = (dot(nVec, sphereCenter) + pd) / nSq;
        const Hpt = sub(sphereCenter, scaleV(nVec, signedD));
        const L = 2.6;
        const q1 = add(Hpt, add(scaleV(e1, -L), scaleV(e2, -L)));
        const q2 = add(Hpt, add(scaleV(e1, L), scaleV(e2, -L)));
        const q3 = add(Hpt, add(scaleV(e1, L), scaleV(e2, L)));
        const q4 = add(Hpt, add(scaleV(e1, -L), scaleV(e2, L)));

        drawFacesSorted([{ verts: [q1, q2, q3, q4], color: `rgba(34, 211, 238, ${planeOpacity})` }]);
        drawLine(q1, q2, 'rgba(34,211,238,0.65)', 1.2);
        drawLine(q2, q3, 'rgba(34,211,238,0.65)', 1.2);
        drawLine(q3, q4, 'rgba(34,211,238,0.65)', 1.2);
        drawLine(q4, q1, 'rgba(34,211,238,0.65)', 1.2);

        if (oxyzStats.intersects) {
          const rInt = oxyzStats.rIntersect;
          for (let a = 0; a < 360; a += 15) {
            const t1 = (a * Math.PI) / 180;
            const t2 = ((a + 15) * Math.PI) / 180;
            const p1 = add(Hpt, add(scaleV(e1, rInt * Math.cos(t1)), scaleV(e2, rInt * Math.sin(t1))));
            const p2 = add(Hpt, add(scaleV(e1, rInt * Math.cos(t2)), scaleV(e2, rInt * Math.sin(t2))));
            drawLine(p1, p2, '#fbbf24', 2.4);
          }
          drawLine(sphereCenter, Hpt, '#fbbf24', 1.4, true);
          drawPoint(Hpt, 'H', '#fbbf24', 3.5);
        }
      }
    }
  }, [
    activeTab,
    yaw,
    pitch,
    zoom,
    planeOpacity,
    modelId,
    buildStep,
    ptA,
    ptB,
    ptC,
    uVec,
    vVec,
    planeCoeff,
    sphereCenter,
    sphereR,
    showOxyzPlane,
    showOxyzSphere,
    oxyzStats,
  ]);

  const handlePointerDown = (e) => {
    dragRef.current = { active: true, x: e.clientX, y: e.clientY };
  };
  const handlePointerMove = (e) => {
    if (!dragRef.current.active) return;
    const dx = e.clientX - dragRef.current.x;
    const dy = e.clientY - dragRef.current.y;
    dragRef.current = { active: true, x: e.clientX, y: e.clientY };
    setIsTopDown(false);
    setYaw((prev) => prev + dx * 0.012);
    setPitch((prev) => Math.max(-1.5, Math.min(1.55, prev + dy * 0.012)));
  };
  const handlePointerUp = () => {
    dragRef.current.active = false;
  };

  return (
    <div className="space-y-4">
      {/* Top Tab Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setActiveTab('classic')}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
              activeTab === 'classic'
                ? 'prism-gradient text-white shadow-md shadow-violet-500/25'
                : 'bg-slate-800/80 text-slate-300 hover:bg-slate-700/80'
            }`}
          >
            <Box className="w-3.5 h-3.5" /> Tab 1: 8 Mô hình Hình học 11–12
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('oxyz')}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
              activeTab === 'oxyz'
                ? 'prism-gradient text-white shadow-md shadow-violet-500/25'
                : 'bg-slate-800/80 text-slate-300 hover:bg-slate-700/80'
            }`}
          >
            <Compass className="w-3.5 h-3.5" /> Tab 2: Máy vẽ Tọa độ Oxyz tự do
          </button>
        </div>

        {/* Camera Quick Controls */}
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={toggleTopDown}
            className={`px-2.5 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1 cursor-pointer border ${
              isTopDown
                ? 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40'
                : 'bg-slate-800/80 text-slate-300 border-white/10 hover:text-white'
            }`}
          >
            <Maximize2 className="w-3.5 h-3.5" />
            {isTopDown ? 'Góc nhìn 3D' : 'Chiếu phẳng đáy 2D'}
          </button>
          <button
            type="button"
            onClick={() => setZoom((z) => Math.min(1.6, Number((z + 0.15).toFixed(2))))}
            title="Phóng to"
            className="p-1.5 rounded-xl bg-slate-800/80 text-slate-300 hover:text-white border border-white/10 cursor-pointer"
          >
            <ZoomIn className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setZoom((z) => Math.max(0.6, Number((z - 0.15).toFixed(2))))}
            title="Thu nhỏ"
            className="p-1.5 rounded-xl bg-slate-800/80 text-slate-300 hover:text-white border border-white/10 cursor-pointer"
          >
            <ZoomOut className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => {
              setYaw(0.68);
              setPitch(0.46);
              setZoom(1.0);
              setIsTopDown(false);
            }}
            title="Đặt lại góc xoay"
            className="p-1.5 rounded-xl bg-slate-800/80 text-slate-300 hover:text-white border border-white/10 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* 3D Canvas */}
        <div className="lg:col-span-8 rounded-2xl bg-slate-950 border border-white/10 p-3 relative select-none">
          <canvas
            ref={canvasRef}
            width={580}
            height={360}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerLeave={handlePointerUp}
            style={{ touchAction: 'none' }}
            onWheel={(e) => {
              e.preventDefault();
              setZoom((z) => Math.max(0.55, Math.min(1.75, z - e.deltaY * 0.001)));
            }}
            className="w-full h-auto rounded-xl cursor-grab active:cursor-grabbing touch-none"
          />
          <div className="mt-2 flex flex-wrap items-center justify-between gap-3 px-1 text-[11px] text-slate-400">
            <span className="flex items-center gap-1">
              <Move3d className="w-3.5 h-3.5 text-violet-400" /> Kéo chuột để xoay 360° • Cuộn để Zoom ({Math.round(zoom * 100)}%)
            </span>
            <label className="flex items-center gap-2">
              <Layers className="w-3.5 h-3.5 text-cyan-400" />
              <span>Độ đục mặt phẳng:</span>
              <input
                type="range"
                min={0.04}
                max={0.7}
                step={0.04}
                value={planeOpacity}
                onChange={(e) => setPlaneOpacity(Number(e.target.value))}
                className="w-24 accent-cyan-400 cursor-pointer"
              />
            </label>
          </div>
        </div>

        {/* Side Control Panel */}
        <div className="lg:col-span-4 bento-card p-4 space-y-3.5 text-xs">
          {activeTab === 'classic' ? (
            <>
              <div className="font-bold text-white flex items-center gap-1.5">
                <Eye className="w-3.5 h-3.5 text-violet-400" /> Chọn mô hình kinh điển
              </div>
              <select
                value={modelId}
                onChange={(e) => {
                  setModelId(e.target.value);
                  setBuildStep(3);
                }}
                className="w-full px-2.5 py-2 rounded-xl bg-slate-900 border border-white/15 text-slate-100 font-semibold outline-none"
              >
                {CLASSIC_MODELS.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.label}
                  </option>
                ))}
              </select>

              {/* Step-by-step builder */}
              <div className="space-y-2 pt-1">
                <div className="flex justify-between items-center font-semibold text-cyan-300">
                  <span>Dựng hình từng bước</span>
                  <span className="font-mono">Step {buildStep} / 3</span>
                </div>
                <div className="grid grid-cols-3 gap-1.5">
                  {[1, 2, 3].map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => setBuildStep(st)}
                      className={`py-1.5 rounded-lg font-mono font-bold cursor-pointer ${
                        buildStep === st
                          ? 'bg-cyan-500/25 text-cyan-200 border border-cyan-400/50'
                          : 'bg-slate-900/70 text-slate-400 border border-white/10'
                      }`}
                    >
                      Step {st}
                    </button>
                  ))}
                </div>
                <div className="p-2.5 rounded-xl bg-slate-900/80 border border-white/10 text-slate-300 leading-relaxed">
                  {currentModel.steps[buildStep - 1]}
                </div>
              </div>

              <div className="p-2.5 rounded-xl bg-violet-500/10 border border-violet-500/25 text-center overflow-x-auto">
                <Katex tex={currentModel.formula} className="text-violet-200" />
              </div>
            </>
          ) : (
            <div className="space-y-3 max-h-[380px] overflow-y-auto pr-1">
              <div className="font-bold text-pink-300">Tọa độ 3 điểm A, B, C</div>
              {[
                { label: 'A', val: ptA, set: setPtA },
                { label: 'B', val: ptB, set: setPtB },
                { label: 'C', val: ptC, set: setPtC },
              ].map((pt) => (
                <div key={pt.label} className="flex items-center gap-1.5 font-mono">
                  <span className="w-5 font-bold text-pink-300">{pt.label}:</span>
                  {[0, 1, 2].map((idx) => (
                    <input
                      key={idx}
                      type="number"
                      step="0.5"
                      value={pt.val[idx]}
                      onChange={(e) => {
                        const next = [...pt.val];
                        next[idx] = Number(e.target.value) || 0;
                        pt.set(next);
                      }}
                      className="w-full px-1.5 py-1 rounded-lg bg-slate-900 border border-white/15 text-white text-center"
                    />
                  ))}
                </div>
              ))}

              <div className="font-bold text-violet-300 pt-1">Hai vectơ u, v</div>
              {[
                { label: 'u', val: uVec, set: setUVec, cls: 'text-violet-300' },
                { label: 'v', val: vVec, set: setVVec, cls: 'text-cyan-300' },
              ].map((vc) => (
                <div key={vc.label} className="flex items-center gap-1.5 font-mono">
                  <span className={`w-5 font-bold ${vc.cls}`}>{vc.label}:</span>
                  {[0, 1, 2].map((idx) => (
                    <input
                      key={idx}
                      type="number"
                      step="0.5"
                      value={vc.val[idx]}
                      onChange={(e) => {
                        const next = [...vc.val];
                        next[idx] = Number(e.target.value) || 0;
                        vc.set(next);
                      }}
                      className="w-full px-1.5 py-1 rounded-lg bg-slate-900 border border-white/15 text-white text-center"
                    />
                  ))}
                </div>
              ))}

              <div className="pt-1 border-t border-white/10 space-y-1.5">
                <label className="flex items-center justify-between font-bold text-cyan-300 cursor-pointer">
                  <span>Mặt phẳng (P): ax+by+cz+d=0</span>
                  <input
                    type="checkbox"
                    checked={showOxyzPlane}
                    onChange={(e) => setShowOxyzPlane(e.target.checked)}
                    className="accent-cyan-400"
                  />
                </label>
                <div className="grid grid-cols-4 gap-1 font-mono">
                  {['a', 'b', 'c', 'd'].map((lbl, idx) => (
                    <input
                      key={lbl}
                      type="number"
                      step="0.5"
                      value={planeCoeff[idx]}
                      onChange={(e) => {
                        const next = [...planeCoeff];
                        next[idx] = Number(e.target.value) || 0;
                        setPlaneCoeff(next);
                      }}
                      className="px-1 py-1 rounded-lg bg-slate-900 border border-white/15 text-white text-center"
                      title={lbl}
                    />
                  ))}
                </div>
              </div>

              <div className="pt-1 border-t border-white/10 space-y-1.5">
                <label className="flex items-center justify-between font-bold text-purple-300 cursor-pointer">
                  <span>Mặt cầu (S) tâm I, bán kính R</span>
                  <input
                    type="checkbox"
                    checked={showOxyzSphere}
                    onChange={(e) => setShowOxyzSphere(e.target.checked)}
                    className="accent-purple-400"
                  />
                </label>
                <div className="grid grid-cols-4 gap-1 font-mono">
                  {[0, 1, 2].map((idx) => (
                    <input
                      key={idx}
                      type="number"
                      step="0.5"
                      value={sphereCenter[idx]}
                      onChange={(e) => {
                        const next = [...sphereCenter];
                        next[idx] = Number(e.target.value) || 0;
                        setSphereCenter(next);
                      }}
                      className="px-1 py-1 rounded-lg bg-slate-900 border border-white/15 text-white text-center"
                    />
                  ))}
                  <input
                    type="number"
                    step="0.2"
                    min="0.3"
                    value={sphereR}
                    onChange={(e) => setSphereR(Math.max(0.3, Number(e.target.value) || 1))}
                    className="px-1 py-1 rounded-lg bg-slate-900 border border-purple-500/40 text-purple-200 text-center"
                    title="Bán kính R"
                  />
                </div>
              </div>

              {/* Computed Metrics */}
              <div className="p-2.5 rounded-xl bg-slate-900/90 border border-white/10 font-mono text-[11px] space-y-1 text-amber-300">
                <div>[u, v] = ({oxyzStats.crossUV.map((v) => v.toFixed(1)).join('; ')})</div>
                <div>|[u, v]| = {oxyzStats.crossLen.toFixed(2)} | S_ABC = {oxyzStats.areaABC.toFixed(2)}</div>
                <div className="text-cyan-300">
                  d(A,(P)) = {oxyzStats.distA.toFixed(2)} | d(I,(P)) = {oxyzStats.distI.toFixed(2)}
                </div>
                <div className="text-emerald-300">
                  {oxyzStats.intersects
                    ? `Giao tuyến (P)∩(S): r = √(R²-d²) = ${oxyzStats.rIntersect.toFixed(2)}`
                    : '(P) không cắt (S) hoặc đang ẩn'}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
