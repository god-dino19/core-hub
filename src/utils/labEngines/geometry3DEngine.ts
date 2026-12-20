export interface Vec3 {
  x: number;
  y: number;
  z: number;
}

export interface NamedVertex {
  id: string;
  pos: Vec3;
  color?: string;
}

export interface FaceDef {
  id: string;
  vertices: string[]; // ordered counter-clockwise when viewed from outside
  fillTint?: string;
}

export interface EdgeDef {
  from: string;
  to: string;
  highlight?: boolean;
  label?: string;
  kind?: 'edge' | 'altitude' | 'distance' | 'angle' | 'section';
}

export interface PlaneEquation {
  a: number;
  b: number;
  c: number;
  d: number;
  normal: Vec3;
  equationStr: string;
}

export interface SolidPresetResult {
  id: string;
  name: string;
  subtitle: string;
  vertices: NamedVertex[];
  faces: FaceDef[];
  edges: EdgeDef[];
  axesOrigin?: Vec3;
  metrics: {
    volume: number;
    distanceLabel: string;
    distanceValue: number;
    distanceFormula: string;
    angleLabel: string;
    angleDeg: number;
    angleFormula: string;
    planeLabel: string;
    planeEq: PlaneEquation;
    oxyzNotes: string[];
  };
  geoGebraScript: string;
}

export interface ProjectedVertex {
  id: string;
  x2d: number;
  y2d: number;
  depth: number;
  pos: Vec3;
  color?: string;
}

export interface ProjectedEdge {
  from: ProjectedVertex;
  to: ProjectedVertex;
  visible: boolean;
  highlight?: boolean;
  label?: string;
  kind?: EdgeDef['kind'];
}

export function sub3(a: Vec3, b: Vec3): Vec3 {
  return { x: a.x - b.x, y: a.y - b.y, z: a.z - b.z };
}

export function add3(a: Vec3, b: Vec3): Vec3 {
  return { x: a.x + b.x, y: a.y + b.y, z: a.z + b.z };
}

export function scale3(v: Vec3, s: number): Vec3 {
  return { x: v.x * s, y: v.y * s, z: v.z * s };
}

export function dot3(a: Vec3, b: Vec3): number {
  return a.x * b.x + a.y * b.y + a.z * b.z;
}

export function cross3(a: Vec3, b: Vec3): Vec3 {
  return {
    x: a.y * b.z - a.z * b.y,
    y: a.z * b.x - a.x * b.z,
    z: a.x * b.y - a.y * b.x,
  };
}

export function norm3(v: Vec3): number {
  return Math.hypot(v.x, v.y, v.z);
}

export function normalize3(v: Vec3): Vec3 {
  const n = norm3(v);
  if (n < 1e-12) return { x: 0, y: 0, z: 0 };
  return { x: v.x / n, y: v.y / n, z: v.z / n };
}

export function midpoint3(a: Vec3, b: Vec3): Vec3 {
  return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, z: (a.z + b.z) / 2 };
}

function fmtNum(n: number): string {
  const r = Math.round(n * 100) / 100;
  return Object.is(r, -0) ? '0' : String(r);
}

export function planeFrom3Points(A: Vec3, B: Vec3, C: Vec3): PlaneEquation {
  const ab = sub3(B, A);
  const ac = sub3(C, A);
  const raw = cross3(ab, ac);
  const len = norm3(raw);
  if (len < 1e-12) {
    return { a: 0, b: 0, c: 1, d: 0, normal: { x: 0, y: 0, z: 1 }, equationStr: 'z = 0' };
  }
  // Preserve precision when raw normal is very small; round gently otherwise
  const a = len > 1e-3 ? Math.round(raw.x * 1000) / 1000 : raw.x;
  const b = len > 1e-3 ? Math.round(raw.y * 1000) / 1000 : raw.y;
  const c = len > 1e-3 ? Math.round(raw.z * 1000) / 1000 : raw.z;
  const d = -(a * A.x + b * A.y + c * A.z);

  const terms: string[] = [];
  const pushTerm = (coef: number, sym: string) => {
    if (Math.abs(coef) < 1e-6) return;
    const sign = coef < 0 ? (terms.length === 0 ? '-' : ' - ') : terms.length === 0 ? '' : ' + ';
    const mag = Math.abs(coef);
    const numStr = sym && Math.abs(mag - 1) < 1e-6 ? '' : fmtNum(mag);
    terms.push(`${sign}${numStr}${sym}`);
  };
  pushTerm(a, 'x');
  pushTerm(b, 'y');
  pushTerm(c, 'z');
  pushTerm(d, '');

  return {
    a,
    b,
    c,
    d,
    normal: { x: a, y: b, z: c },
    equationStr: `${terms.join('') || '0'} = 0`,
  };
}

export function distancePointToPlane(M: Vec3, plane: PlaneEquation): number {
  const denom = Math.hypot(plane.a, plane.b, plane.c);
  if (denom < 1e-12) return 0;
  return Math.abs(plane.a * M.x + plane.b * M.y + plane.c * M.z + plane.d) / denom;
}

export function angleLinePlaneDeg(dirVec: Vec3, planeNormal: Vec3): number {
  const d = norm3(dirVec) * norm3(planeNormal);
  if (d < 1e-12) return 0;
  const sinVal = Math.min(1, Math.max(0, Math.abs(dot3(dirVec, planeNormal)) / d));
  return (Math.asin(sinVal) * 180) / Math.PI;
}

export function angleTwoPlanesDeg(n1: Vec3, n2: Vec3): number {
  const d = norm3(n1) * norm3(n2);
  if (d < 1e-12) return 0;
  const cosVal = Math.min(1, Math.max(0, Math.abs(dot3(n1, n2)) / d));
  return (Math.acos(cosVal) * 180) / Math.PI;
}

export function distanceSkewLines(P1: Vec3, u1: Vec3, P2: Vec3, u2: Vec3): number {
  const n = cross3(u1, u2);
  const nLen = norm3(n);
  const p1p2 = sub3(P2, P1);
  if (nLen < 1e-12) {
    // Parallel lines
    const uLen = norm3(u1);
    return uLen < 1e-12 ? norm3(p1p2) : norm3(cross3(p1p2, u1)) / uLen;
  }
  return Math.abs(dot3(n, p1p2)) / nLen;
}

export function tetrahedronVolume(A: Vec3, B: Vec3, C: Vec3, D: Vec3): number {
  const ab = sub3(B, A);
  const ac = sub3(C, A);
  const ad = sub3(D, A);
  return Math.abs(dot3(cross3(ab, ac), ad)) / 6;
}

/**
 * Rotate point from mathematical Oxyz (Z up) to screen camera space (X right, Y up, Z toward camera).
 */
export function rotateView3D(p: Vec3, yawRad: number, pitchRad: number): Vec3 {
  // First yaw around vertical Z axis
  const cy = Math.cos(yawRad);
  const sy = Math.sin(yawRad);
  const x1 = p.x * cy - p.y * sy;
  const y1 = p.x * sy + p.y * cy;
  const z1 = p.z;

  // Map math coords (x1 right-ish, y1 forward-depth, z1 up) -> camera coords before pitch:
  // camX = x1, camY = z1, camZ = -y1 (so +y1 goes into screen, -y1 comes toward viewer)
  const cx0 = x1;
  const cy0 = z1;
  const cz0 = -y1;

  // Pitch around camera X axis
  const cp = Math.cos(pitchRad);
  const sp = Math.sin(pitchRad);
  const cy2 = cy0 * cp - cz0 * sp;
  const cz2 = cy0 * sp + cz0 * cp;

  return { x: cx0, y: cy2, z: cz2 };
}

export function projectPoint3D(
  p: Vec3,
  center: Vec3,
  yawRad: number,
  pitchRad: number,
  width: number,
  height: number,
  scalePx: number,
  cameraDist = 11
): { x2d: number; y2d: number; depth: number; cam: Vec3 } {
  const shifted = sub3(p, center);
  const cam = rotateView3D(shifted, yawRad, pitchRad);
  const persp = cameraDist / Math.max(2.2, cameraDist - cam.z);
  return {
    x2d: width / 2 + cam.x * scalePx * persp,
    y2d: height / 2 - cam.y * scalePx * persp,
    depth: cam.z,
    cam,
  };
}

export function computeSolidProjection(
  vertices: NamedVertex[],
  faces: FaceDef[],
  edges: EdgeDef[],
  yawRad: number,
  pitchRad: number,
  width: number,
  height: number,
  scalePx: number
): {
  projectedVertices: ProjectedVertex[];
  projectedEdges: ProjectedEdge[];
  visibleFaces: { face: FaceDef; points: ProjectedVertex[]; depth: number }[];
  center: Vec3;
} {
  // Compute centroid of solid vertices
  const count = Math.max(1, vertices.length);
  const center = vertices.reduce(
    (acc, v) => ({ x: acc.x + v.pos.x / count, y: acc.y + v.pos.y / count, z: acc.z + v.pos.z / count }),
    { x: 0, y: 0, z: 0 }
  );

  const camMap = new Map<string, Vec3>();
  const projMap = new Map<string, ProjectedVertex>();

  const projectedVertices: ProjectedVertex[] = vertices.map((v) => {
    const pr = projectPoint3D(v.pos, center, yawRad, pitchRad, width, height, scalePx);
    camMap.set(v.id, pr.cam);
    const pv: ProjectedVertex = {
      id: v.id,
      x2d: pr.x2d,
      y2d: pr.y2d,
      depth: pr.depth,
      pos: v.pos,
      color: v.color,
    };
    projMap.set(v.id, pv);
    return pv;
  });

  // Determine front-facing faces using outward normal in camera space
  const faceVisible = new Map<string, boolean>();
  const visibleFaces: { face: FaceDef; points: ProjectedVertex[]; depth: number }[] = [];

  for (const face of faces) {
    if (face.vertices.length < 3) continue;
    const p0 = camMap.get(face.vertices[0]);
    const p1 = camMap.get(face.vertices[1]);
    const p2 = camMap.get(face.vertices[2]);
    if (!p0 || !p1 || !p2) continue;

    // Face centroid in camera space
    const fCenter = face.vertices.reduce(
      (acc, id) => {
        const c = camMap.get(id)!;
        return {
          x: acc.x + c.x / face.vertices.length,
          y: acc.y + c.y / face.vertices.length,
          z: acc.z + c.z / face.vertices.length,
        };
      },
      { x: 0, y: 0, z: 0 }
    );

    let normal = cross3(sub3(p1, p0), sub3(p2, p0));
    // Ensure normal points outward from solid center (which is at origin in shifted camera space)
    if (dot3(normal, fCenter) < 0) {
      normal = scale3(normal, -1);
    }

    // Camera sits at (0, 0, +cameraDist). View vector from face to camera:
    const toCamera = { x: -fCenter.x, y: -fCenter.y, z: 11 - fCenter.z };
    const isFront = dot3(normal, toCamera) > 0;
    faceVisible.set(face.id, isFront);

    if (isFront) {
      const pts = face.vertices.map((id) => projMap.get(id)!).filter(Boolean);
      visibleFaces.push({ face, points: pts, depth: fCenter.z });
    }
  }

  visibleFaces.sort((a, b) => a.depth - b.depth);

  // Build adjacency: edge key -> adjacent faces
  const edgeKey = (u: string, v: string) => (u < v ? `${u}__${v}` : `${v}__${u}`);
  const edgeFaces = new Map<string, string[]>();
  for (const face of faces) {
    const n = face.vertices.length;
    for (let i = 0; i < n; i += 1) {
      const a = face.vertices[i];
      const b = face.vertices[(i + 1) % n];
      const k = edgeKey(a, b);
      const list = edgeFaces.get(k) || [];
      list.push(face.id);
      edgeFaces.set(k, list);
    }
  }

  const projectedEdges: ProjectedEdge[] = edges
    .map((e) => {
      const from = projMap.get(e.from);
      const to = projMap.get(e.to);
      if (!from || !to) return null;
      const adj = edgeFaces.get(edgeKey(e.from, e.to));
      let visible = true;
      if (adj && adj.length > 0) {
        visible = adj.some((fid) => faceVisible.get(fid));
      } else if (e.kind === 'altitude' || e.kind === 'distance') {
        visible = false; // Interior auxiliary segments shown dashed for clarity
      }
      return {
        from,
        to,
        visible,
        highlight: e.highlight,
        label: e.label,
        kind: e.kind,
      };
    })
    .filter(Boolean) as ProjectedEdge[];

  return { projectedVertices, projectedEdges, visibleFaces, center };
}

export function exportGeoGebraCommands(
  vertices: NamedVertex[],
  faces: FaceDef[],
  extraCommands: string[] = []
): string {
  const lines: string[] = ['# CoreHub v2 -> GeoGebra 3D Classic Script'];
  for (const v of vertices) {
    lines.push(`${v.id} = (${fmtNum(v.pos.x)}, ${fmtNum(v.pos.y)}, ${fmtNum(v.pos.z)})`);
  }
  faces.forEach((f, idx) => {
    lines.push(`f${idx + 1} = Polygon(${f.vertices.join(', ')})`);
  });
  for (const cmd of extraCommands) {
    lines.push(cmd);
  }
  return lines.join('\n');
}

export function buildSolidPreset(
  presetId: string,
  a = 2,
  h = 2.6
): SolidPresetResult {
  const side = Math.max(0.5, Math.min(6, a));
  const height = Math.max(0.5, Math.min(6, h));

  if (presetId === 'regular-pyramid') {
    const half = side / 2;
    const A: Vec3 = { x: -half, y: -half, z: 0 };
    const B: Vec3 = { x: half, y: -half, z: 0 };
    const C: Vec3 = { x: half, y: half, z: 0 };
    const D: Vec3 = { x: -half, y: half, z: 0 };
    const O: Vec3 = { x: 0, y: 0, z: 0 };
    const S: Vec3 = { x: 0, y: 0, z: height };
    const M: Vec3 = midpoint3(B, C);

    const vertices: NamedVertex[] = [
      { id: 'A', pos: A },
      { id: 'B', pos: B },
      { id: 'C', pos: C },
      { id: 'D', pos: D },
      { id: 'O', pos: O, color: '#0284C7' },
      { id: 'S', pos: S, color: '#C2410C' },
      { id: 'M', pos: M, color: '#0D9488' },
    ];
    const faces: FaceDef[] = [
      { id: 'base', vertices: ['A', 'D', 'C', 'B'] },
      { id: 'sab', vertices: ['S', 'A', 'B'] },
      { id: 'sbc', vertices: ['S', 'B', 'C'] },
      { id: 'scd', vertices: ['S', 'C', 'D'] },
      { id: 'sda', vertices: ['S', 'D', 'A'] },
    ];
    const edges: EdgeDef[] = [
      { from: 'A', to: 'B' },
      { from: 'B', to: 'C' },
      { from: 'C', to: 'D' },
      { from: 'D', to: 'A' },
      { from: 'S', to: 'A' },
      { from: 'S', to: 'B' },
      { from: 'S', to: 'C' },
      { from: 'S', to: 'D' },
      { from: 'S', to: 'O', kind: 'altitude', highlight: true, label: 'h' },
      { from: 'O', to: 'M', kind: 'distance', highlight: true },
      { from: 'S', to: 'M', kind: 'angle', highlight: true },
    ];

    const planeSBC = planeFrom3Points(S, B, C);
    const dO = distancePointToPlane(O, planeSBC);
    const dihedral = angleTwoPlanesDeg(planeSBC.normal, { x: 0, y: 0, z: 1 });
    const vol = (side * side * height) / 3;

    return {
      id: 'regular-pyramid',
      name: 'Chóp tứ giác đều S.ABCD',
      subtitle: 'SO ⊥ (ABCD), tâm đáy O — nhị diện [S, BC, O] & d(O, (SBC))',
      vertices,
      faces,
      edges,
      axesOrigin: O,
      metrics: {
        volume: vol,
        distanceLabel: 'd(O, (SBC))',
        distanceValue: dO,
        distanceFormula: '1/d² = 1/SO² + 1/OM²',
        angleLabel: 'Góc nhị diện [S, BC, O]',
        angleDeg: dihedral,
        angleFormula: 'tan α = SO / OM = 2h / a',
        planeLabel: 'Mặt phẳng (SBC)',
        planeEq: planeSBC,
        oxyzNotes: [
          `O(0; 0; 0), S(0; 0; ${fmtNum(height)}), M(${fmtNum(half)}; 0; 0)`,
          `Thể tích V = (1/3)·a²·h = ${fmtNum(vol)}`,
          `Mẹo HSA: d(A, (SBC)) = 2·d(O, (SBC)) = ${fmtNum(2 * dO)}`,
        ],
      },
      geoGebraScript: exportGeoGebraCommands(vertices, faces, [
        'pSBC = Plane(S, B, C)',
        'd_O = Distance(O, pSBC)',
        'V = Volume(Pyramid(Polygon(A,B,C,D), S))',
      ]),
    };
  }

  if (presetId === 'prism-standing') {
    const A: Vec3 = { x: 0, y: 0, z: 0 };
    const B: Vec3 = { x: side, y: 0, z: 0 };
    const C: Vec3 = { x: 0, y: side, z: 0 };
    const A1: Vec3 = { x: 0, y: 0, z: height };
    const B1: Vec3 = { x: side, y: 0, z: height };
    const C1: Vec3 = { x: 0, y: side, z: height };

    const vertices: NamedVertex[] = [
      { id: 'A', pos: A, color: '#0284C7' },
      { id: 'B', pos: B },
      { id: 'C', pos: C },
      { id: "A'", pos: A1, color: '#C2410C' },
      { id: "B'", pos: B1 },
      { id: "C'", pos: C1 },
    ];
    const faces: FaceDef[] = [
      { id: 'bot', vertices: ['A', 'C', 'B'] },
      { id: 'top', vertices: ["A'", "B'", "C'"] },
      { id: 'ab', vertices: ['A', 'B', "B'", "A'"] },
      { id: 'bc', vertices: ['B', 'C', "C'", "B'"] },
      { id: 'ca', vertices: ['C', 'A', "A'", "C'"] },
    ];
    const edges: EdgeDef[] = [
      { from: 'A', to: 'B' },
      { from: 'B', to: 'C' },
      { from: 'C', to: 'A' },
      { from: "A'", to: "B'" },
      { from: "B'", to: "C'" },
      { from: "C'", to: "A'" },
      { from: 'A', to: "A'", kind: 'altitude', highlight: true, label: 'h' },
      { from: 'B', to: "B'" },
      { from: 'C', to: "C'" },
      { from: "A'", to: 'B', kind: 'section', highlight: true },
      { from: "A'", to: 'C', kind: 'section', highlight: true },
    ];

    const planeA1BC = planeFrom3Points(A1, B, C);
    const dA = distancePointToPlane(A, planeA1BC);
    const ang = angleLinePlaneDeg(sub3(B1, A), planeA1BC.normal);
    const vol = 0.5 * side * side * height;

    return {
      id: 'prism-standing',
      name: "Lăng trụ đứng ABC.A'B'C' (Đáy vuông cân tại A)",
      subtitle: "Gắn Oxyz tại A: AB → Ox, AC → Oy, AA' → Oz",
      vertices,
      faces,
      edges,
      axesOrigin: A,
      metrics: {
        volume: vol,
        distanceLabel: "d(A, (A'BC))",
        distanceValue: dA,
        distanceFormula: '1/d² = 1/a² + 1/a² + 1/h²',
        angleLabel: "Góc(AB', (A'BC))",
        angleDeg: ang,
        angleFormula: "sin α = |AB'·n| / (|AB'|·|n|)",
        planeLabel: "Mặt phẳng (A'BC)",
        planeEq: planeA1BC,
        oxyzNotes: [
          `A(0;0;0), B(${fmtNum(side)};0;0), C(0;${fmtNum(side)};0), A'(0;0;${fmtNum(height)})`,
          `Thể tích V = S_đáy · h = (1/2)a²h = ${fmtNum(vol)}`,
          `Hệ thức tứ diện vuông A.A'BC: 1/d² = 2/a² + 1/h²`,
        ],
      },
      geoGebraScript: exportGeoGebraCommands(vertices, faces, [
        "pA1BC = Plane(A', B, C)",
        'd_A = Distance(A, pA1BC)',
      ]),
    };
  }

  if (presetId === 'cube-oxyz') {
    const A: Vec3 = { x: 0, y: 0, z: 0 };
    const B: Vec3 = { x: side, y: 0, z: 0 };
    const C: Vec3 = { x: side, y: side, z: 0 };
    const D: Vec3 = { x: 0, y: side, z: 0 };
    const A1: Vec3 = { x: 0, y: 0, z: side };
    const B1: Vec3 = { x: side, y: 0, z: side };
    const C1: Vec3 = { x: side, y: side, z: side };
    const D1: Vec3 = { x: 0, y: side, z: side };

    const vertices: NamedVertex[] = [
      { id: 'A', pos: A, color: '#0284C7' },
      { id: 'B', pos: B },
      { id: 'C', pos: C },
      { id: 'D', pos: D },
      { id: "A'", pos: A1 },
      { id: "B'", pos: B1 },
      { id: "C'", pos: C1, color: '#C2410C' },
      { id: "D'", pos: D1 },
    ];
    const faces: FaceDef[] = [
      { id: 'bot', vertices: ['A', 'D', 'C', 'B'] },
      { id: 'top', vertices: ["A'", "B'", "C'", "D'"] },
      { id: 'front', vertices: ['A', 'B', "B'", "A'"] },
      { id: 'right', vertices: ['B', 'C', "C'", "B'"] },
      { id: 'back', vertices: ['C', 'D', "D'", "C'"] },
      { id: 'left', vertices: ['D', 'A', "A'", "D'"] },
    ];
    const edges: EdgeDef[] = [
      { from: 'A', to: 'B' },
      { from: 'B', to: 'C' },
      { from: 'C', to: 'D' },
      { from: 'D', to: 'A' },
      { from: "A'", to: "B'" },
      { from: "B'", to: "C'" },
      { from: "C'", to: "D'" },
      { from: "D'", to: "A'" },
      { from: 'A', to: "A'" },
      { from: 'B', to: "B'" },
      { from: 'C', to: "C'" },
      { from: 'D', to: "D'" },
      { from: 'A', to: "C'", kind: 'distance', highlight: true, label: 'a√3' },
      { from: 'B', to: 'D', kind: 'section', highlight: true },
      { from: 'B', to: "A'", kind: 'section', highlight: true },
      { from: 'D', to: "A'", kind: 'section', highlight: true },
    ];

    const planeA1BD = planeFrom3Points(A1, B, D);
    const dC1 = distancePointToPlane(C1, planeA1BD);
    const dSkew = distanceSkewLines(A, sub3(C1, A), B, sub3(D, B));
    const vol = side * side * side;

    return {
      id: 'cube-oxyz',
      name: "Hình lập phương ABCD.A'B'C'D' (Hệ trục Oxyz)",
      subtitle: "AC' ⊥ (A'BD), khoảng cách chéo nhau & chia tỉ lệ đường chéo",
      vertices,
      faces,
      edges,
      axesOrigin: A,
      metrics: {
        volume: vol,
        distanceLabel: "d(C', (A'BD))",
        distanceValue: dC1,
        distanceFormula: 'd = 2a√3 / 3',
        angleLabel: "Góc(AC', (ABCD))",
        angleDeg: angleLinePlaneDeg(sub3(C1, A), { x: 0, y: 0, z: 1 }),
        angleFormula: 'tan α = 1/√2 ≈ 35.26°',
        planeLabel: "Mặt phẳng (A'BD)",
        planeEq: planeA1BD,
        oxyzNotes: [
          `Cạnh a = ${fmtNum(side)} → Đường chéo AC' = a√3 = ${fmtNum(side * Math.sqrt(3))}`,
          `d(AC', BD) = ${fmtNum(dSkew)} = a/√6 (AC' và BD chéo nhau, vuông góc; hình chiếu cắt nhau tại O)`,
          `Mẹo TSA: d(A, (A'BD)) = a√3/3 = ${fmtNum((side * Math.sqrt(3)) / 3)}; d(C', (A'BD)) = 2a√3/3`,
        ],
      },
      geoGebraScript: exportGeoGebraCommands(vertices, faces, [
        "pA1BD = Plane(A', B, D)",
        "d_C1 = Distance(C', pA1BD)",
      ]),
    };
  }

  if (presetId === 'tetrahedron-ortho') {
    const O: Vec3 = { x: 0, y: 0, z: 0 };
    const A: Vec3 = { x: side, y: 0, z: 0 };
    const B: Vec3 = { x: 0, y: side * 1.15, z: 0 };
    const C: Vec3 = { x: 0, y: 0, z: height };

    const vertices: NamedVertex[] = [
      { id: 'O', pos: O, color: '#0284C7' },
      { id: 'A', pos: A },
      { id: 'B', pos: B },
      { id: 'C', pos: C, color: '#C2410C' },
    ];
    const faces: FaceDef[] = [
      { id: 'oab', vertices: ['O', 'B', 'A'] },
      { id: 'obc', vertices: ['O', 'C', 'B'] },
      { id: 'oca', vertices: ['O', 'A', 'C'] },
      { id: 'abc', vertices: ['A', 'B', 'C'] },
    ];
    const edges: EdgeDef[] = [
      { from: 'O', to: 'A', highlight: true },
      { from: 'O', to: 'B', highlight: true },
      { from: 'O', to: 'C', kind: 'altitude', highlight: true },
      { from: 'A', to: 'B' },
      { from: 'B', to: 'C' },
      { from: 'C', to: 'A' },
    ];
    const planeABC = planeFrom3Points(A, B, C);
    const dO = distancePointToPlane(O, planeABC);
    const vol = tetrahedronVolume(O, A, B, C);

    return {
      id: 'tetrahedron-ortho',
      name: 'Tứ diện vuông O.ABC (Phương trình mặt chắn)',
      subtitle: 'x/a + y/b + z/c = 1 — tâm mặt cầu ngoại tiếp I(a/2; b/2; c/2)',
      vertices,
      faces,
      edges,
      axesOrigin: O,
      metrics: {
        volume: vol,
        distanceLabel: 'd(O, (ABC))',
        distanceValue: dO,
        distanceFormula: '1/OH² = 1/OA² + 1/OB² + 1/OC²',
        angleLabel: 'Góc((ABC), (Oxy))',
        angleDeg: angleTwoPlanesDeg(planeABC.normal, { x: 0, y: 0, z: 1 }),
        angleFormula: 'cos α = |n_z| / |n|',
        planeLabel: 'Mặt chắn (ABC)',
        planeEq: planeABC,
        oxyzNotes: [
          `OA = ${fmtNum(A.x)}, OB = ${fmtNum(B.y)}, OC = ${fmtNum(C.z)}`,
          `Thể tích V = (1/6)·OA·OB·OC = ${fmtNum(vol)}`,
          `Bán kính cầu ngoại tiếp R = √(a² + b² + c²)/2 = ${fmtNum(Math.hypot(A.x, B.y, C.z) / 2)}`,
        ],
      },
      geoGebraScript: exportGeoGebraCommands(vertices, faces, [
        'pABC = Plane(A, B, C)',
        'd_O = Distance(O, pABC)',
      ]),
    };
  }

  // Default flagship preset: pyramid-sa (S.ABCD đáy vuông cạnh a, SA ⊥ (ABCD), SA = h)
  const A: Vec3 = { x: 0, y: 0, z: 0 };
  const B: Vec3 = { x: side, y: 0, z: 0 };
  const C: Vec3 = { x: side, y: side, z: 0 };
  const D: Vec3 = { x: 0, y: side, z: 0 };
  const S: Vec3 = { x: 0, y: 0, z: height };
  // Foot H of perpendicular from A to SB (also foot to (SBC))
  const tH = (height * height) / (side * side + height * height);
  const H: Vec3 = {
    x: side * tH,
    y: 0,
    z: height * (1 - tH),
  };

  const vertices: NamedVertex[] = [
    { id: 'A', pos: A, color: '#0284C7' },
    { id: 'B', pos: B },
    { id: 'C', pos: C },
    { id: 'D', pos: D },
    { id: 'S', pos: S, color: '#C2410C' },
    { id: 'H', pos: H, color: '#0D9488' },
  ];
  const faces: FaceDef[] = [
    { id: 'base', vertices: ['A', 'D', 'C', 'B'] },
    { id: 'sab', vertices: ['S', 'A', 'B'] },
    { id: 'sbc', vertices: ['S', 'B', 'C'] },
    { id: 'scd', vertices: ['S', 'C', 'D'] },
    { id: 'sda', vertices: ['S', 'D', 'A'] },
  ];
  const edges: EdgeDef[] = [
    { from: 'A', to: 'B' },
    { from: 'B', to: 'C' },
    { from: 'C', to: 'D' },
    { from: 'D', to: 'A' },
    { from: 'S', to: 'A', kind: 'altitude', highlight: true, label: 'h' },
    { from: 'S', to: 'B' },
    { from: 'S', to: 'C' },
    { from: 'S', to: 'D' },
    { from: 'A', to: 'H', kind: 'distance', highlight: true, label: 'd' },
    { from: 'A', to: 'C', kind: 'angle' },
  ];

  const planeSBC = planeFrom3Points(S, B, C);
  const dA = distancePointToPlane(A, planeSBC);
  const angleSC = angleLinePlaneDeg(sub3(S, C), { x: 0, y: 0, z: 1 });
  const vol = (side * side * height) / 3;

  return {
    id: 'pyramid-sa',
    name: 'Chóp S.ABCD có SA ⊥ (ABCD), đáy vuông cạnh a',
    subtitle: 'Dựng AH ⊥ SB ⇒ d(A, (SBC)) = AH & Góc(SC, (ABCD)) = ∠SCA',
    vertices,
    faces,
    edges,
    axesOrigin: A,
    metrics: {
      volume: vol,
      distanceLabel: 'd(A, (SBC)) = AH',
      distanceValue: dA,
      distanceFormula: 'AH = (a·h) / √(a² + h²)',
      angleLabel: 'Góc(SC, (ABCD)) = ∠SCA',
      angleDeg: angleSC,
      angleFormula: 'tan α = SA / AC = h / (a√2)',
      planeLabel: 'Mặt phẳng (SBC)',
      planeEq: planeSBC,
      oxyzNotes: [
        `Gắn Oxyz tại A(0;0;0): B(${fmtNum(side)};0;0), D(0;${fmtNum(side)};0), S(0;0;${fmtNum(height)})`,
        `d(A, (SBC)) = ${fmtNum(dA)} • d(D, (SBC)) = d(A, (SBC)) vì AD ∥ (SBC)`,
        `Thể tích V = (1/3)·a²·h = ${fmtNum(vol)}`,
      ],
    },
    geoGebraScript: exportGeoGebraCommands(vertices, faces, [
      'pSBC = Plane(S, B, C)',
      'd_A = Distance(A, pSBC)',
      'Angle(S, C, A)',
    ]),
  };
}
