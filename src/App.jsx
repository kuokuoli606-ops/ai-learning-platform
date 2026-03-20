import { useState, useEffect, useRef, useCallback } from "react";

// ============================================================
// AI 智学空间 v2 — Warm Milk-Tea Theme + Calculus Content
// Pain points: highlights, positioning, catch-up, formula capture
// ============================================================

// --- 考研英语阅读理解 Mock Data ---
const MOCK_TRANSCRIPT = [
  { time: 0, text: "同学们好，今天我们讲考研英语一阅读理解的核心解题方法。", isKey: false },
  { time: 5, text: "阅读理解占40分，四篇文章二十道题，是整张卷子的命脉。", isKey: true },
  { time: 10, text: "很多同学的问题不是单词不认识，而是读完了文章却选不对答案。为什么？", isKey: false },
  { time: 15, text: "因为考研阅读考的不是你懂不懂，而是你能不能找到出题人的逻辑。", isKey: true },
  { time: 20, text: "【核心原则】答案一定在原文中有依据。任何脱离原文的推理都是陷阱。", isKey: true, formula: "答案 = 原文依据 + 同义改写" },
  { time: 27, text: "记住这句话：正确选项是原文的同义改写，错误选项是偷换概念、过度推断或无中生有。", isKey: true, formula: "干扰项 = 偷换概念 / 过度推断 / 无中生有" },
  { time: 34, text: "好，下面我们讲五种题型的解题策略。第一种：主旨大意题。", isKey: false },
  { time: 39, text: "【题型一】主旨大意题的标志词：mainly about, best title, primary purpose, subject。", isKey: true, formula: "标志词：mainly about / best title / purpose" },
  { time: 46, text: "做主旨题的口诀：看首末段，抓转折后。首段提出话题，末段总结观点，转折词后面是作者真正想说的。", isKey: true, formula: "首末段 + 转折后 = 主旨" },
  { time: 53, text: "常见的转折信号词有but, however, yet, nevertheless, in fact, actually。", isKey: true, formula: "转折词：but / however / yet / in fact" },
  { time: 59, text: "注意：如果选项太具体，只覆盖某一段的内容，那就是以偏概全，不能选。", isKey: true },
  { time: 65, text: "下面看第二种题型：细节事实题。这是考得最多的题型。", isKey: false },
  { time: 70, text: "【题型二】细节题的核心方法就是定位——回到原文找对应句。", isKey: true, formula: "细节题 = 题干关键词 → 原文定位 → 同义比对" },
  { time: 77, text: "先用题干中的关键词，比如人名、数字、大写字母、特殊概念，回到原文定位。", isKey: true },
  { time: 83, text: "找到定位句之后，把选项和原文逐一比对。正确答案一定是原文的换一种说法。", isKey: true },
  { time: 89, text: "这里有个重要技巧：如果选项中出现了原文的原词原句，反而要警惕，这往往是陷阱。", isKey: true, formula: "原词复现 ≠ 正确答案（高概率陷阱）" },
  { time: 96, text: "因为出题人最擅长的就是用原文的词，换一个语境来误导你。", isKey: false },
  { time: 101, text: "第三种题型：推断题。这是最难的题型。", isKey: false },
  { time: 105, text: "【题型三】推断题标志词：infer, imply, suggest, indicate, conclude。", isKey: true, formula: "标志词：infer / imply / suggest / conclude" },
  { time: 112, text: "推断题的原则是：向前推一步，不能推两步。答案是原文的合理延伸，不是你的自由发挥。", isKey: true, formula: "正确推断 = 原文 + 一步逻辑延伸" },
  { time: 119, text: "如果一个选项你需要加很多额外假设才能成立，那它就是过度推断。", isKey: true },
  { time: 125, text: "第四种：态度题。问作者对某事的态度是什么。", isKey: false },
  { time: 129, text: "【题型四】态度题看情感色彩词。形容词和副词是关键线索。", isKey: true, formula: "态度题 = 定位情感色彩词（形容词/副词）" },
  { time: 135, text: "考研阅读中，作者态度通常不会走极端。选项中出现indifferent（漠不关心）基本可以排除。", isKey: true, formula: "排除极端态度：indifferent / subjective 通常不选" },
  { time: 142, text: "常见的正确态度词：cautiously optimistic, critical, skeptical, supportive, concerned。", isKey: true },
  { time: 148, text: "最后一种：词义句意题。考你根据上下文猜测词义的能力。", isKey: false },
  { time: 153, text: "【题型五】词义题千万不要选你认识的那个意思。考的就是熟词僻义或语境推断。", isKey: true, formula: "词义题 = 代入上下文验证，不选常见释义" },
  { time: 160, text: "方法是把每个选项代入原文，看哪个最通顺、最符合上下文逻辑。", isKey: true },
  { time: 166, text: "好，最后做一个总结。考研阅读的本质就是三个字：找依据。", isKey: false },
  { time: 170, text: "总结：一切答案来自原文，同义改写是核心，转折处出考点，定位是基本功。把这四句话吃透，阅读至少32分起步。", isKey: true, formula: "四字真言：原文为王" },
  { time: 178, text: "下节课我们做2024年真题的逐篇精讲。大家提前把真题做一遍，带着问题来听课！", isKey: false },
];

const MOCK_DANMAKU = [
  { id: 1, time: 6, user: "阿月同学", content: "阅读40分，得阅读者得天下", likes: 52 },
  { id: 2, time: 16, user: "二战必胜", content: "出题人的逻辑…之前完全没意识到", likes: 38 },
  { id: 3, time: 22, user: "小林冲冲", content: "同义改写！这个概念好重要", likes: 61 },
  { id: 4, time: 40, user: "上岸学姐", content: "mainly about 看到就知道是主旨题", likes: 27 },
  { id: 5, time: 48, user: "阿月同学", content: "首末段+转折后，记下来了", likes: 45 },
  { id: 6, time: 60, user: "一战加油", content: "以偏概全这个坑我踩过好多次", likes: 33 },
  { id: 7, time: 72, user: "小林冲冲", content: "定位法！终于知道该怎么找答案了", likes: 49 },
  { id: 8, time: 90, user: "二战必胜", content: "原词复现是陷阱？？我一直以为原词就是对的", likes: 72 },
  { id: 9, time: 106, user: "上岸学姐", content: "infer题真的每次都错", likes: 41 },
  { id: 10, time: 113, user: "阿月同学", content: "向前一步不能两步，这个说法太清楚了", likes: 55 },
  { id: 11, time: 136, user: "一战加油", content: "indifferent直接排除，学到了", likes: 30 },
  { id: 12, time: 155, user: "小林冲冲", content: "词义题不选认识的那个意思？反直觉但有道理", likes: 47 },
  { id: 13, time: 172, user: "二战必胜", content: "四字真言：原文为王！刻脑门上", likes: 68 },
];

const MOCK_MINDMAP = {
  title: "考研英语阅读",
  children: [
    {
      title: "解题原则",
      color: "#C2785C",
      activeRange: [0, 33],
      children: [
        { title: "答案源于原文", activeRange: [15, 26] },
        { title: "同义改写识别", activeRange: [20, 26] },
        { title: "干扰项三种类型", activeRange: [27, 33] },
      ],
    },
    {
      title: "主旨大意题",
      color: "#8B7355",
      activeRange: [34, 64],
      children: [
        { title: "标志词识别", activeRange: [39, 45] },
        { title: "首末段+转折后", activeRange: [46, 58] },
        { title: "排除以偏概全", activeRange: [59, 64] },
      ],
    },
    {
      title: "细节与推断",
      color: "#6B8E6B",
      activeRange: [65, 124],
      children: [
        { title: "关键词定位法", activeRange: [70, 88] },
        { title: "原词复现陷阱", activeRange: [89, 100] },
        { title: "推断题一步原则", activeRange: [101, 124] },
      ],
    },
    {
      title: "态度与词义",
      color: "#9B6B8E",
      activeRange: [125, 178],
      children: [
        { title: "情感色彩词定位", activeRange: [125, 141] },
        { title: "排除极端态度", activeRange: [135, 147] },
        { title: "熟词僻义/代入法", activeRange: [148, 165] },
      ],
    },
  ],
};

// "公式"在英语课场景下改为"答题公式/句型笔记"
const FORMULAS = MOCK_TRANSCRIPT.filter(t => t.formula).map((t, i) => ({
  id: i, time: t.time, formula: t.formula,
  label: t.text.match(/【.*?】/)?.[0] || `技巧${i + 1}`,
}));

// --- Icons ---
const Icons = {
  Play: () => <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>,
  Pause: () => <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z"/></svg>,
  Send: () => <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z"/></svg>,
  ThumbUp: () => <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M14 9V5a3 3 0 0 0-3-3l-4 9v11h11.28a2 2 0 0 0 2-1.7l1.38-9a2 2 0 0 0-2-2.3H14zM7 22H4a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2h3"/></svg>,
  Doc: () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>,
  Video: () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="2" y="3" width="20" height="14" rx="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/></svg>,
  Speed: () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>,
  Star: () => <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>,
  Formula: () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M4 4h6l-6 16h6"/><path d="M14 12h8"/><path d="M18 8v8"/></svg>,
  Eye: () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>,
  Zap: () => <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor"><path d="M13 2L3 14h9l-1 10 10-12h-9l1-10z"/></svg>,
  Coffee: () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 8h1a4 4 0 0 1 0 8h-1"/><path d="M2 8h16v9a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4V8z"/><line x1="6" y1="1" x2="6" y2="4"/><line x1="10" y1="1" x2="10" y2="4"/><line x1="14" y1="1" x2="14" y2="4"/></svg>,
  Fullscreen: () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3m0 18h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3"/></svg>,
};

const formatTime = (s) => {
  const m = Math.floor(s / 60);
  const sec = Math.floor(s % 60);
  return `${m}:${sec.toString().padStart(2, "0")}`;
};

// --- Floating Danmaku ---
const FloatingDanmaku = ({ currentTime }) => {
  const [items, setItems] = useState([]);
  const prevTimeRef = useRef(-1);
  useEffect(() => {
    const ct = Math.floor(currentTime || 0);
    if (ct === prevTimeRef.current) return;
    prevTimeRef.current = ct;
    const newItems = MOCK_DANMAKU.filter(d => Math.floor(d.time) === ct);
    if (newItems.length > 0) {
      const mapped = newItems.map((d, i) => ({
        ...d, uid: `${d.id}-${Date.now()}-${i}`,
        top: 8 + (d.id * 31) % 75,
        speed: 5 + Math.random() * 3,
      }));
      setItems(prev => [...prev, ...mapped]);
      setTimeout(() => setItems(prev => prev.filter(p => !mapped.find(m => m.uid === p.uid))), 8000);
    }
  }, [currentTime]);
  return (
    <div style={{ position: "absolute", inset: 0, overflow: "hidden", pointerEvents: "none", zIndex: 5 }}>
      {items.map(item => (
        <div key={item.uid} style={{
          position: "absolute", top: `${item.top}%`, right: "-300px", whiteSpace: "nowrap",
          color: "rgba(120,90,60,0.75)", fontSize: "13px", fontWeight: 500,
          textShadow: "0 1px 2px rgba(255,255,255,0.6)",
          animation: `floatDanmaku ${item.speed}s linear forwards`,
        }}>{item.content}</div>
      ))}
    </div>
  );
};

// --- Horizontal Tree Mind Map with Zoom/Pan ---
const HorizontalMindMap = ({ data, currentTime, onClickTime }) => {
  const containerRef = useRef(null);
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [hoveredId, setHoveredId] = useState(null);

  // Layout constants
  const ROOT_W = 120, ROOT_H = 38;
  const L1_W = 110, L1_H = 32;
  const L2_W = 110, L2_H = 28;
  const COL0_X = 20;
  const COL1_X = 180;
  const COL2_X = 330;
  const ROW_GAP_L1 = 10;
  const ROW_GAP_L2 = 6;
  const FONT = "'Noto Sans SC', sans-serif";

  // Pre-compute layout positions
  const layout = [];
  let totalY = 20;

  data.children.forEach((l1, l1i) => {
    const childCount = l1.children ? l1.children.length : 0;
    const l2BlockH = childCount * (L2_H + ROW_GAP_L2) - ROW_GAP_L2;
    const l1BlockH = Math.max(L1_H, l2BlockH);
    const l1Y = totalY;
    const l1CenterY = l1Y + l1BlockH / 2;

    const l2Items = [];
    if (l1.children) {
      const l2StartY = l1Y + (l1BlockH - l2BlockH) / 2;
      l1.children.forEach((l2, l2i) => {
        const l2Y = l2StartY + l2i * (L2_H + ROW_GAP_L2);
        l2Items.push({ ...l2, x: COL2_X, y: l2Y, centerY: l2Y + L2_H / 2, parentColor: l1.color });
      });
    }

    layout.push({
      ...l1, x: COL1_X, y: l1Y, centerY: l1CenterY,
      blockH: l1BlockH, children: l2Items,
    });

    totalY += l1BlockH + ROW_GAP_L1;
  });

  const totalHeight = totalY + 20;
  const rootCenterY = totalHeight / 2;

  // Zoom
  const handleWheel = (e) => {
    e.preventDefault();
    const delta = e.deltaY > 0 ? -0.1 : 0.1;
    setZoom(z => Math.max(0.5, Math.min(2, z + delta)));
  };

  // Pan
  const handleMouseDown = (e) => {
    if (e.target.closest('[data-clickable]')) return;
    setDragging(true);
    setDragStart({ x: e.clientX - pan.x, y: e.clientY - pan.y });
  };
  const handleMouseMove = (e) => {
    if (!dragging) return;
    setPan({ x: e.clientX - dragStart.x, y: e.clientY - dragStart.y });
  };
  const handleMouseUp = () => setDragging(false);

  const isActive = (node) => node.activeRange && currentTime >= node.activeRange[0] && currentTime <= node.activeRange[1];

  const resetView = () => { setZoom(1); setPan({ x: 0, y: 0 }); };

  return (
    <div style={{ width: "100%", height: "100%", position: "relative", overflow: "hidden" }}>
      {/* Zoom controls */}
      <div style={{
        position: "absolute", top: 8, right: 8, zIndex: 5,
        display: "flex", gap: 4, alignItems: "center",
      }}>
        <button onClick={() => setZoom(z => Math.min(2, z + 0.2))} style={{
          width: 26, height: 26, borderRadius: 8, border: "1px solid rgba(194,120,92,0.15)",
          background: "#FFFBF7", cursor: "pointer", fontSize: 14, color: "#8B7355",
          display: "flex", alignItems: "center", justifyContent: "center",
        }}>+</button>
        <span style={{ fontSize: 10, color: "#A08060", minWidth: 32, textAlign: "center" }}>{Math.round(zoom * 100)}%</span>
        <button onClick={() => setZoom(z => Math.max(0.5, z - 0.2))} style={{
          width: 26, height: 26, borderRadius: 8, border: "1px solid rgba(194,120,92,0.15)",
          background: "#FFFBF7", cursor: "pointer", fontSize: 14, color: "#8B7355",
          display: "flex", alignItems: "center", justifyContent: "center",
        }}>−</button>
        <button onClick={resetView} style={{
          height: 26, borderRadius: 8, border: "1px solid rgba(194,120,92,0.15)",
          background: "#FFFBF7", cursor: "pointer", fontSize: 9, color: "#A08060",
          padding: "0 8px",
        }}>重置</button>
      </div>

      {/* Canvas */}
      <div
        ref={containerRef}
        onWheel={handleWheel}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        style={{
          width: "100%", height: "100%", cursor: dragging ? "grabbing" : "grab",
          userSelect: "none",
        }}
      >
        <svg
          width="100%"
          height="100%"
          viewBox={`0 0 ${480 / zoom} ${totalHeight / zoom}`}
          preserveAspectRatio="xMidYMid meet"
          style={{
            transform: `translate(${pan.x}px, ${pan.y}px)`,
            transition: dragging ? "none" : "transform 0.1s ease",
          }}
        >
          <g transform={`scale(${zoom})`}>
            {/* ROOT NODE */}
            <rect x={COL0_X} y={rootCenterY - ROOT_H / 2} width={ROOT_W} height={ROOT_H} rx={ROOT_H / 2}
              fill="#C2785C" />
            <text x={COL0_X + ROOT_W / 2} y={rootCenterY} textAnchor="middle" dominantBaseline="central"
              fill="white" fontSize="12" fontWeight="700" fontFamily={FONT}>{data.title}</text>

            {/* LEVEL 1 branches */}
            {layout.map((l1, l1i) => {
              const l1Active = isActive(l1);
              const color = l1.color || "#A08060";
              const nodeId = `l1-${l1i}`;
              const isHov = hoveredId === nodeId;

              return (
                <g key={l1i}>
                  {/* Root → L1 connector: horizontal then vertical then horizontal */}
                  <path
                    d={`M ${COL0_X + ROOT_W} ${rootCenterY} L ${COL0_X + ROOT_W + 20} ${rootCenterY} L ${COL0_X + ROOT_W + 20} ${l1.centerY} L ${COL1_X} ${l1.centerY}`}
                    stroke={l1Active ? color : "#DDD0BE"} strokeWidth={l1Active ? 2 : 1.2}
                    fill="none" style={{ transition: "all 0.4s" }}
                  />

                  {/* L1 node */}
                  <g data-clickable="true" style={{ cursor: "pointer" }}
                    onClick={() => l1.activeRange && onClickTime?.(l1.activeRange[0])}
                    onMouseEnter={() => setHoveredId(nodeId)}
                    onMouseLeave={() => setHoveredId(null)}
                  >
                    <rect x={COL1_X} y={l1.centerY - L1_H / 2} width={L1_W} height={L1_H} rx={6}
                      fill={l1Active ? color : isHov ? "rgba(194,120,92,0.06)" : "#FFF8F0"}
                      stroke={l1Active ? color : isHov ? color : "#E0D4C4"}
                      strokeWidth={l1Active ? 1.5 : 0.8}
                      opacity={l1Active ? 0.15 : 1}
                      style={{ transition: "all 0.3s" }}
                    />
                    {/* Filled bg for active */}
                    {l1Active && (
                      <rect x={COL1_X} y={l1.centerY - L1_H / 2} width={L1_W} height={L1_H} rx={6}
                        fill={color} opacity={0.12}
                        style={{ animation: "softPulse 2s ease infinite" }}
                      />
                    )}
                    {/* Active dot indicator */}
                    {l1Active && (
                      <circle cx={COL1_X + 12} cy={l1.centerY} r={3.5}
                        fill={color} style={{ animation: "gentlePulse 1.5s ease infinite" }}
                      />
                    )}
                    <text
                      x={COL1_X + (l1Active ? 22 : L1_W / 2)}
                      y={l1.centerY}
                      textAnchor={l1Active ? "start" : "middle"}
                      dominantBaseline="central"
                      fill={l1Active ? color : "#6B4D3A"}
                      fontSize="11" fontWeight={l1Active ? 700 : 500} fontFamily={FONT}
                      style={{ transition: "all 0.3s" }}
                    >{l1.title}</text>
                  </g>

                  {/* L2 children */}
                  {l1.children.map((l2, l2i) => {
                    const l2Active = isActive(l2);
                    const l2Id = `l2-${l1i}-${l2i}`;
                    const l2Hov = hoveredId === l2Id;
                    const l2CY = l2.centerY;

                    return (
                      <g key={l2i}>
                        {/* L1 → L2 connector */}
                        <path
                          d={`M ${COL1_X + L1_W} ${l1.centerY} L ${COL1_X + L1_W + 16} ${l1.centerY} L ${COL1_X + L1_W + 16} ${l2CY} L ${COL2_X} ${l2CY}`}
                          stroke={l2Active ? color : "#E5DAC8"} strokeWidth={l2Active ? 1.5 : 0.8}
                          fill="none" style={{ transition: "all 0.4s" }}
                        />

                        {/* L2 node */}
                        <g data-clickable="true" style={{ cursor: "pointer" }}
                          onClick={() => l2.activeRange && onClickTime?.(l2.activeRange[0])}
                          onMouseEnter={() => setHoveredId(l2Id)}
                          onMouseLeave={() => setHoveredId(null)}
                        >
                          <rect x={COL2_X} y={l2.y} width={L2_W} height={L2_H} rx={5}
                            fill={l2Active ? "rgba(194,120,92,0.06)" : l2Hov ? "rgba(194,120,92,0.03)" : "transparent"}
                            stroke={l2Active ? color : l2Hov ? "#D5C4A1" : "transparent"}
                            strokeWidth={l2Active ? 1.2 : 0.6}
                            style={{ transition: "all 0.3s" }}
                          />
                          {l2Active && (
                            <circle cx={COL2_X + 10} cy={l2CY} r={2.5}
                              fill={color} style={{ animation: "gentlePulse 1.5s ease infinite" }}
                            />
                          )}
                          <text
                            x={COL2_X + (l2Active ? 20 : 10)}
                            y={l2CY}
                            dominantBaseline="central"
                            fill={l2Active ? "#5A4535" : "#A09080"}
                            fontSize="10" fontWeight={l2Active ? 600 : 400} fontFamily={FONT}
                            style={{ transition: "all 0.3s" }}
                          >{l2.title}</text>
                        </g>
                      </g>
                    );
                  })}
                </g>
              );
            })}
          </g>
        </svg>
      </div>
    </div>
  );
};

// --- Catch-Up Card ---
const CatchUpCard = ({ missedItems, onDismiss, onJumpTo }) => {
  if (!missedItems || missedItems.length === 0) return null;
  return (
    <div style={{
      position: "absolute", top: 12, left: "50%", transform: "translateX(-50%)",
      zIndex: 20, width: "85%", maxWidth: 400,
      background: "rgba(255,252,245,0.97)", backdropFilter: "blur(12px)",
      borderRadius: 16, padding: "16px 20px",
      border: "1px solid rgba(194,120,92,0.25)",
      boxShadow: "0 8px 32px rgba(139,115,85,0.15)",
      animation: "slideDown 0.4s cubic-bezier(0.16,1,0.3,1)",
    }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 10 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <span style={{ fontSize: 16 }}>☕</span>
          <span style={{ fontSize: 13, fontWeight: 700, color: "#6B4D3A" }}>走神回来啦？这是你错过的：</span>
        </div>
        <button onClick={onDismiss} style={{
          background: "none", border: "none", cursor: "pointer",
          fontSize: 16, color: "#A09080", padding: 4,
        }}>×</button>
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
        {missedItems.map((item, i) => (
          <div key={i} onClick={() => onJumpTo(item.time)} style={{
            display: "flex", gap: 8, padding: "6px 10px", borderRadius: 8,
            background: item.isKey ? "rgba(194,120,92,0.08)" : "transparent",
            cursor: "pointer", transition: "background 0.2s",
          }}>
            <span style={{ fontSize: 10, color: "#C2785C", fontFamily: "monospace", minWidth: 28, marginTop: 2 }}>
              {formatTime(item.time)}
            </span>
            <span style={{ fontSize: 12, color: "#6B4D3A", lineHeight: 1.5 }}>
              {item.isKey && <span style={{ color: "#C2785C", marginRight: 4 }}>★</span>}
              {item.text.length > 40 ? item.text.slice(0, 40) + "..." : item.text}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};

// ============================================================
// Main App
// ============================================================
export default function App() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration] = useState(182);
  const [showTranscript, setShowTranscript] = useState(false);
  const [playbackRate, setPlaybackRate] = useState(1);
  const [showRateMenu, setShowRateMenu] = useState(false);
  const [danmakuInput, setDanmakuInput] = useState("");
  const [userDanmaku, setUserDanmaku] = useState([]);
  const [showDanmakuOverlay, setShowDanmakuOverlay] = useState(true);
  const [showFormulas, setShowFormulas] = useState(false);
  const [showOnlyKey, setShowOnlyKey] = useState(false);
  const [catchUpData, setCatchUpData] = useState(null);
  const [pausedAt, setPausedAt] = useState(null);
  const [rightTab, setRightTab] = useState("mindmap");

  const timerRef = useRef(null);
  const progressRef = useRef(null);
  const danmakuListRef = useRef(null);
  const transcriptRef = useRef(null);

  // Playback
  useEffect(() => {
    if (isPlaying) {
      timerRef.current = setInterval(() => {
        setCurrentTime(prev => {
          if (prev >= duration) { setIsPlaying(false); return duration; }
          return prev + 0.1 * playbackRate;
        });
      }, 100);
    } else {
      clearInterval(timerRef.current);
    }
    return () => clearInterval(timerRef.current);
  }, [isPlaying, playbackRate, duration]);

  // Catch-up: when pausing, record time; when resuming, show missed content
  useEffect(() => {
    if (!isPlaying && currentTime > 0) {
      setPausedAt(currentTime);
    }
    if (isPlaying && pausedAt !== null && currentTime > pausedAt) {
      const missed = MOCK_TRANSCRIPT.filter(t => t.time > pausedAt && t.time <= currentTime + 5);
      if (missed.length > 0) {
        setCatchUpData(missed.slice(0, 4));
      }
      setPausedAt(null);
    }
  }, [isPlaying]);

  // Auto-scroll
  useEffect(() => {
    if (danmakuListRef.current) danmakuListRef.current.scrollTop = danmakuListRef.current.scrollHeight;
  }, [currentTime]);

  const handleProgressClick = (e) => {
    const rect = progressRef.current.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    setCurrentTime(ratio * duration);
  };

  const handleSendDanmaku = () => {
    if (!danmakuInput.trim()) return;
    setUserDanmaku(prev => [...prev, {
      id: Date.now(), time: Math.floor(currentTime),
      user: "我", content: danmakuInput.trim(), likes: 0, isNew: true,
    }]);
    setDanmakuInput("");
  };

  const jumpTo = (time) => { setCurrentTime(time); setCatchUpData(null); };

  const allDanmaku = [...MOCK_DANMAKU, ...userDanmaku].sort((a, b) => a.time - b.time);
  const visibleDanmaku = allDanmaku.filter(d => d.time <= Math.floor(currentTime));
  const currentTranscriptIdx = MOCK_TRANSCRIPT.reduce((acc, t, i) => (t.time <= currentTime ? i : acc), 0);
  const displayTranscript = showOnlyKey ? MOCK_TRANSCRIPT.filter(t => t.isKey) : MOCK_TRANSCRIPT;
  const visibleFormulas = FORMULAS.filter(f => f.time <= Math.floor(currentTime));

  const rates = [0.5, 0.75, 1, 1.25, 1.5, 2];

  // Find active section for positioning indicator
  const activeSection = MOCK_MINDMAP.children.find(c =>
    c.activeRange && currentTime >= c.activeRange[0] && currentTime <= c.activeRange[1]
  );

  return (
    <div style={{
      width: "100vw", height: "100vh", overflow: "hidden",
      background: "linear-gradient(160deg, #FFF8F0 0%, #F5EDE0 30%, #FAF3E8 60%, #FFF9F2 100%)",
      fontFamily: "'Noto Sans SC', 'SF Pro Display', -apple-system, sans-serif",
      color: "#5A4535", display: "flex", flexDirection: "column",
    }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Noto+Sans+SC:wght@300;400;500;600;700&display=swap');
        @keyframes floatDanmaku { from { transform: translateX(0); } to { transform: translateX(calc(-100vw - 300px)); } }
        @keyframes fadeInUp { from { opacity: 0; transform: translateY(6px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes softPulse { 0%, 100% { opacity: 0.12; } 50% { opacity: 0.22; } }
        @keyframes slideDown { from { opacity: 0; transform: translate(-50%, -12px); } to { opacity: 1; transform: translate(-50%, 0); } }
        @keyframes gentlePulse { 0%, 100% { opacity: 0.5; } 50% { opacity: 1; } }
        * { box-sizing: border-box; margin: 0; padding: 0; }
        ::-webkit-scrollbar { width: 4px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: rgba(194,120,92,0.2); border-radius: 4px; }
        ::-webkit-scrollbar-thumb:hover { background: rgba(194,120,92,0.35); }
      `}</style>

      {/* Header */}
      <header style={{
        padding: "10px 24px", display: "flex", alignItems: "center", justifyContent: "space-between",
        background: "rgba(255,248,240,0.8)", backdropFilter: "blur(16px)",
        borderBottom: "1px solid rgba(194,120,92,0.12)", flexShrink: 0,
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{
            width: 30, height: 30, borderRadius: 10,
            background: "linear-gradient(135deg, #C2785C, #D4956E)",
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: 14, color: "white",
          }}>📖</div>
          <div>
            <div style={{ fontSize: 14, fontWeight: 700, color: "#6B4D3A" }}>AI 智学空间</div>
            <div style={{ fontSize: 9, color: "#B8A08A", marginTop: 0 }}>让每一分钟都值得专注</div>
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          {activeSection && (
            <div style={{
              display: "flex", alignItems: "center", gap: 6,
              padding: "4px 12px", borderRadius: 20,
              background: "rgba(194,120,92,0.08)", border: "1px solid rgba(194,120,92,0.15)",
              animation: "fadeInUp 0.3s ease",
            }}>
              <span style={{ width: 6, height: 6, borderRadius: "50%", background: activeSection.color, animation: "gentlePulse 2s ease infinite" }}/>
              <span style={{ fontSize: 11, color: "#6B4D3A", fontWeight: 600 }}>
                正在讲：{activeSection.title}
              </span>
            </div>
          )}
          <span style={{
            fontSize: 10, color: "#C2785C", padding: "3px 10px",
            background: "rgba(194,120,92,0.08)", borderRadius: 16,
            border: "1px solid rgba(194,120,92,0.12)",
          }}>AI 已就绪</span>
        </div>
      </header>

      {/* Main */}
      <div style={{ flex: 1, display: "flex", overflow: "hidden", padding: 10, gap: 10 }}>

        {/* LEFT */}
        <div style={{ flex: "1 1 60%", display: "flex", flexDirection: "column", gap: 10, minWidth: 0 }}>

          {/* Video Area */}
          <div style={{
            flex: "1 1 58%", borderRadius: 16, overflow: "hidden", position: "relative",
            background: "#FDF6EE", border: "1px solid rgba(194,120,92,0.12)",
            boxShadow: "0 2px 16px rgba(139,115,85,0.06)", minHeight: 0,
          }}>
            <div style={{ width: "100%", height: "100%", position: "relative" }}>
              {/* Background */}
              <div style={{
                position: "absolute", inset: 0,
                background: showTranscript
                  ? "#FFFBF5"
                  : "linear-gradient(180deg, #F5EDE0 0%, #E8D8C4 50%, #DDD0BE 100%)",
                transition: "all 0.5s ease",
              }}>
                {!showTranscript && (
                  <div style={{
                    position: "absolute", inset: 0, display: "flex", flexDirection: "column",
                    alignItems: "center", justifyContent: "center", gap: 10,
                  }}>
                    <div style={{
                      width: 64, height: 64, borderRadius: "50%",
                      background: "linear-gradient(135deg, rgba(194,120,92,0.2), rgba(139,115,85,0.15))",
                      display: "flex", alignItems: "center", justifyContent: "center",
                      border: "2px solid rgba(194,120,92,0.2)",
                    }}>
                      <span style={{ fontSize: 24 }}>📖</span>
                    </div>
                    <div style={{ fontSize: 15, fontWeight: 700, color: "#6B4D3A" }}>考研英语 — 阅读理解核心方法</div>
                    <div style={{ fontSize: 11, color: "#A08060" }}>李教授 · 阅读理解专项突破</div>
                    {isPlaying && (
                      <div style={{ display: "flex", gap: 3, alignItems: "flex-end", height: 24, marginTop: 2 }}>
                        {Array.from({ length: 16 }).map((_, i) => (
                          <div key={i} style={{
                            width: 3, borderRadius: 2,
                            background: "linear-gradient(to top, #C2785C, #D4956E)",
                            height: `${6 + Math.sin((currentTime * 3) + i * 0.8) * 8 + Math.random() * 4}px`,
                            transition: "height 0.15s ease", opacity: 0.5,
                          }}/>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {/* Transcript View */}
                {showTranscript && (
                  <div ref={transcriptRef} style={{
                    position: "absolute", inset: 0, padding: "40px 32px 56px",
                    overflowY: "auto", display: "flex", flexDirection: "column", gap: 4,
                  }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 10 }}>
                      <span style={{ fontSize: 10, color: "#C2785C", fontWeight: 700, letterSpacing: "1.5px" }}>📝 AI 逐字稿</span>
                      <button onClick={() => setShowOnlyKey(!showOnlyKey)} style={{
                        fontSize: 10, padding: "2px 10px", borderRadius: 10, cursor: "pointer",
                        background: showOnlyKey ? "rgba(194,120,92,0.12)" : "transparent",
                        border: `1px solid ${showOnlyKey ? "rgba(194,120,92,0.3)" : "rgba(194,120,92,0.15)"}`,
                        color: showOnlyKey ? "#C2785C" : "#A08060", fontWeight: showOnlyKey ? 600 : 400,
                        transition: "all 0.2s",
                      }}>
                        <Icons.Star /> {showOnlyKey ? "只看重点中" : "只看重点"}
                      </button>
                    </div>
                    {displayTranscript.map((t, i) => {
                      const isCurrentLine = MOCK_TRANSCRIPT.indexOf(t) === currentTranscriptIdx;
                      return (
                        <div key={i} style={{
                          padding: "7px 12px", borderRadius: 8,
                          background: isCurrentLine ? "rgba(194,120,92,0.08)" : "transparent",
                          borderLeft: isCurrentLine ? "3px solid #C2785C" : t.isKey ? "3px solid rgba(194,120,92,0.2)" : "3px solid transparent",
                          cursor: "pointer", display: "flex", gap: 10, alignItems: "flex-start",
                          transition: "all 0.3s ease",
                        }}
                          onClick={() => setCurrentTime(t.time)}
                        >
                          <span style={{ fontSize: 10, color: "rgba(194,120,92,0.6)", fontFamily: "monospace", minWidth: 30, marginTop: 2 }}>
                            {formatTime(t.time)}
                          </span>
                          <div style={{ flex: 1 }}>
                            <span style={{
                              fontSize: 13, lineHeight: 1.6,
                              color: isCurrentLine ? "#5A4535" : t.isKey ? "#6B4D3A" : "#A09080",
                              fontWeight: isCurrentLine ? 600 : t.isKey ? 500 : 400,
                            }}>
                              {t.isKey && <span style={{ color: "#C2785C", marginRight: 4, fontSize: 10 }}>★</span>}
                              {t.text}
                            </span>
                            {t.formula && (
                              <div style={{
                                marginTop: 4, padding: "4px 10px", borderRadius: 6,
                                background: "rgba(194,120,92,0.06)", border: "1px solid rgba(194,120,92,0.1)",
                                fontSize: 11, fontFamily: "'Noto Sans SC', sans-serif",
                                color: "#8B5C3C", fontWeight: 500,
                              }}>{t.formula}</div>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}

                {showDanmakuOverlay && !showTranscript && <FloatingDanmaku currentTime={currentTime} />}
              </div>

              {/* Catch-up card */}
              <CatchUpCard missedItems={catchUpData} onDismiss={() => setCatchUpData(null)} onJumpTo={jumpTo} />

              {/* PiP Toggle */}
              <div style={{
                position: "absolute", top: 10, right: 10,
                width: showTranscript ? 130 : 38, height: showTranscript ? 70 : 38,
                borderRadius: showTranscript ? 10 : 19,
                background: showTranscript ? "linear-gradient(135deg, #F0E4D4, #E8D8C4)" : "rgba(194,120,92,0.1)",
                border: "1px solid rgba(194,120,92,0.2)", cursor: "pointer",
                transition: "all 0.4s cubic-bezier(0.16,1,0.3,1)",
                display: "flex", alignItems: "center", justifyContent: "center",
                zIndex: 10, overflow: "hidden",
                boxShadow: "0 2px 12px rgba(139,115,85,0.1)",
              }}
                onClick={() => setShowTranscript(!showTranscript)}
              >
                {showTranscript ? (
                  <div style={{ textAlign: "center", padding: 6 }}>
                    <span style={{ fontSize: 18 }}>📖</span>
                    <div style={{ fontSize: 8, color: "#8B7355", marginTop: 2 }}>切回视频</div>
                  </div>
                ) : (
                  <Icons.Doc />
                )}
              </div>

              {/* Danmaku toggle */}
              <div style={{
                position: "absolute", top: 10, left: 10, zIndex: 10,
                padding: "3px 9px", borderRadius: 12,
                background: showDanmakuOverlay ? "rgba(194,120,92,0.1)" : "rgba(160,128,96,0.08)",
                border: `1px solid ${showDanmakuOverlay ? "rgba(194,120,92,0.2)" : "rgba(160,128,96,0.15)"}`,
                fontSize: 10, cursor: "pointer", color: "#8B7355", transition: "all 0.3s",
              }}
                onClick={() => setShowDanmakuOverlay(!showDanmakuOverlay)}
              >弹</div>

              {/* Controls */}
              <div style={{
                position: "absolute", bottom: 0, left: 0, right: 0,
                background: "linear-gradient(transparent, rgba(232,216,196,0.85))",
                padding: "20px 14px 8px",
              }}>
                {/* Progress */}
                <div ref={progressRef} onClick={handleProgressClick} style={{
                  height: 5, borderRadius: 3, marginBottom: 8,
                  background: "rgba(160,128,96,0.15)", cursor: "pointer", position: "relative",
                }}>
                  <div style={{
                    height: "100%", borderRadius: 3,
                    width: `${(currentTime / duration) * 100}%`,
                    background: "linear-gradient(90deg, #C2785C, #D4956E)",
                    position: "relative", transition: "width 0.1s linear",
                  }}>
                    <div style={{
                      position: "absolute", right: -5, top: -3.5,
                      width: 12, height: 12, borderRadius: "50%",
                      background: "#C2785C", border: "2px solid white",
                      boxShadow: "0 1px 6px rgba(194,120,92,0.3)",
                    }}/>
                  </div>
                  {/* Key section markers */}
                  {MOCK_TRANSCRIPT.filter(t => t.isKey).map((t, i) => (
                    <div key={i} style={{
                      position: "absolute", left: `${(t.time / duration) * 100}%`,
                      top: -1, width: 3, height: 7, borderRadius: 1,
                      background: "rgba(194,120,92,0.45)",
                    }}/>
                  ))}
                </div>

                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <button onClick={() => { setIsPlaying(!isPlaying); }} style={{
                      background: "rgba(194,120,92,0.12)", border: "1px solid rgba(194,120,92,0.2)",
                      borderRadius: "50%", width: 32, height: 32,
                      display: "flex", alignItems: "center", justifyContent: "center",
                      cursor: "pointer", color: "#6B4D3A", transition: "all 0.2s",
                    }}>
                      {isPlaying ? <Icons.Pause /> : <Icons.Play />}
                    </button>
                    <span style={{ fontSize: 11, fontFamily: "monospace", color: "#8B7355" }}>
                      {formatTime(currentTime)} / {formatTime(duration)}
                    </span>
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                    <div style={{ position: "relative" }}>
                      <button onClick={() => setShowRateMenu(!showRateMenu)} style={{
                        background: "rgba(160,128,96,0.08)", border: "1px solid rgba(160,128,96,0.15)",
                        borderRadius: 8, padding: "3px 8px", cursor: "pointer",
                        color: "#8B7355", fontSize: 10, display: "flex", alignItems: "center", gap: 3,
                      }}>
                        <Icons.Speed /> {playbackRate}x
                      </button>
                      {showRateMenu && (
                        <div style={{
                          position: "absolute", bottom: 28, right: 0,
                          background: "rgba(255,252,245,0.97)", backdropFilter: "blur(16px)",
                          border: "1px solid rgba(194,120,92,0.15)", borderRadius: 10,
                          padding: 3, zIndex: 20, boxShadow: "0 4px 16px rgba(139,115,85,0.1)",
                        }}>
                          {rates.map(r => (
                            <div key={r} onClick={() => { setPlaybackRate(r); setShowRateMenu(false); }}
                              style={{
                                padding: "5px 14px", cursor: "pointer", borderRadius: 6, fontSize: 11,
                                background: r === playbackRate ? "rgba(194,120,92,0.1)" : "transparent",
                                color: r === playbackRate ? "#C2785C" : "#8B7355",
                                fontWeight: r === playbackRate ? 600 : 400,
                              }}
                            >{r}x</div>
                          ))}
                        </div>
                      )}
                    </div>
                    <button onClick={() => setShowTranscript(!showTranscript)} style={{
                      background: showTranscript ? "rgba(194,120,92,0.1)" : "rgba(160,128,96,0.08)",
                      border: `1px solid ${showTranscript ? "rgba(194,120,92,0.2)" : "rgba(160,128,96,0.15)"}`,
                      borderRadius: 8, padding: "3px 8px", cursor: "pointer",
                      color: "#8B7355", fontSize: 10, display: "flex", alignItems: "center", gap: 3,
                    }}>
                      {showTranscript ? <><Icons.Video /> 视频</> : <><Icons.Doc /> 逐字稿</>}
                    </button>
                    <button style={{
                      background: "rgba(160,128,96,0.08)", border: "1px solid rgba(160,128,96,0.15)",
                      borderRadius: 8, padding: "3px 6px", cursor: "pointer", color: "#8B7355",
                    }}>
                      <Icons.Fullscreen />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Danmaku Area */}
          <div style={{
            flex: "1 1 42%", borderRadius: 16, overflow: "hidden",
            background: "#FFFBF7", border: "1px solid rgba(194,120,92,0.1)",
            boxShadow: "0 2px 12px rgba(139,115,85,0.04)",
            display: "flex", flexDirection: "column", minHeight: 0,
          }}>
            <div style={{
              padding: "8px 14px", borderBottom: "1px solid rgba(194,120,92,0.08)",
              display: "flex", alignItems: "center", justifyContent: "space-between",
            }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <span style={{ fontSize: 12, fontWeight: 600 }}>💬 实时讨论</span>
                <span style={{
                  fontSize: 9, color: "#A08060", background: "rgba(194,120,92,0.06)",
                  padding: "1px 8px", borderRadius: 8,
                }}>{visibleDanmaku.length} 条</span>
              </div>
              <span style={{ fontSize: 9, color: "#B8A08A" }}>弹幕与视频时间轴同步</span>
            </div>

            <div ref={danmakuListRef} style={{
              flex: 1, overflowY: "auto", padding: "6px 10px",
              display: "flex", flexDirection: "column", gap: 3,
            }}>
              {visibleDanmaku.map(d => (
                <div key={d.id} style={{
                  display: "flex", alignItems: "flex-start", gap: 8,
                  padding: "6px 8px", borderRadius: 8,
                  background: d.isNew ? "rgba(194,120,92,0.05)" : "transparent",
                  animation: "fadeInUp 0.3s ease",
                }}>
                  <span style={{ fontSize: 9, fontFamily: "monospace", color: "rgba(194,120,92,0.5)", minWidth: 28, marginTop: 2 }}>
                    {formatTime(d.time)}
                  </span>
                  <div style={{ flex: 1 }}>
                    <span style={{ fontSize: 10, fontWeight: 600, color: d.isNew ? "#C2785C" : "#8B7355" }}>{d.user}</span>
                    <span style={{ fontSize: 12, color: "#5A4535", marginLeft: 6, lineHeight: 1.5 }}>{d.content}</span>
                  </div>
                  <button style={{
                    background: "none", border: "none", cursor: "pointer",
                    display: "flex", alignItems: "center", gap: 2,
                    color: "#B8A08A", fontSize: 10, padding: "1px 3px",
                  }}>
                    <Icons.ThumbUp /><span>{d.likes || ""}</span>
                  </button>
                </div>
              ))}
              {visibleDanmaku.length === 0 && (
                <div style={{ textAlign: "center", padding: 20, color: "#C5B5A0", fontSize: 12 }}>
                  点击播放，弹幕将按时间线出现…
                </div>
              )}
            </div>

            <div style={{
              padding: "8px 10px", borderTop: "1px solid rgba(194,120,92,0.08)",
              display: "flex", gap: 6, alignItems: "center",
            }}>
              <input value={danmakuInput} onChange={(e) => setDanmakuInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleSendDanmaku()}
                placeholder="发条弹幕…"
                style={{
                  flex: 1, padding: "7px 12px", borderRadius: 18,
                  background: "rgba(194,120,92,0.04)", border: "1px solid rgba(194,120,92,0.1)",
                  color: "#5A4535", fontSize: 12, outline: "none",
                }}
                onFocus={(e) => e.target.style.borderColor = "rgba(194,120,92,0.25)"}
                onBlur={(e) => e.target.style.borderColor = "rgba(194,120,92,0.1)"}
              />
              <button onClick={handleSendDanmaku} style={{
                background: "linear-gradient(135deg, #C2785C, #D4956E)",
                border: "none", borderRadius: "50%", width: 32, height: 32, cursor: "pointer",
                display: "flex", alignItems: "center", justifyContent: "center",
                color: "white", flexShrink: 0,
                boxShadow: "0 2px 8px rgba(194,120,92,0.25)",
              }}>
                <Icons.Send />
              </button>
              <button style={{
                background: "rgba(194,120,92,0.06)", border: "1px solid rgba(194,120,92,0.1)",
                borderRadius: "50%", width: 32, height: 32, cursor: "pointer",
                display: "flex", alignItems: "center", justifyContent: "center",
                color: "#A08060", flexShrink: 0,
              }}>
                <Icons.ThumbUp />
              </button>
            </div>
          </div>
        </div>

        {/* RIGHT PANEL */}
        <div style={{
          flex: "1 1 40%", borderRadius: 16, overflow: "hidden",
          background: "#FFFBF7", border: "1px solid rgba(194,120,92,0.1)",
          boxShadow: "0 2px 12px rgba(139,115,85,0.04)",
          display: "flex", flexDirection: "column", minWidth: 0,
        }}>
          {/* Tabs */}
          <div style={{
            padding: "6px 12px", borderBottom: "1px solid rgba(194,120,92,0.08)",
            display: "flex", alignItems: "center", gap: 4,
          }}>
            {[
              { key: "mindmap", icon: "🧠", label: "知识脑图" },
              { key: "formulas", icon: "📝", label: `技巧笔记${visibleFormulas.length > 0 ? ` (${visibleFormulas.length})` : ""}` },
            ].map(tab => (
              <button key={tab.key} onClick={() => setRightTab(tab.key)} style={{
                padding: "5px 14px", borderRadius: 10, border: "none", cursor: "pointer",
                fontSize: 11, fontWeight: rightTab === tab.key ? 600 : 400,
                background: rightTab === tab.key ? "rgba(194,120,92,0.1)" : "transparent",
                color: rightTab === tab.key ? "#C2785C" : "#A08060",
                transition: "all 0.2s",
              }}>
                {tab.icon} {tab.label}
              </button>
            ))}
            <div style={{ flex: 1 }}/>
            <span style={{
              fontSize: 9, padding: "2px 8px", borderRadius: 8,
              background: "rgba(194,120,92,0.06)", color: "#C2785C", fontWeight: 500,
            }}>AI 萃取</span>
          </div>

          {/* Tab Content */}
          <div style={{ flex: 1, overflow: "hidden", padding: 0 }}>
            {rightTab === "mindmap" && (
              <HorizontalMindMap data={MOCK_MINDMAP} currentTime={currentTime} onClickTime={jumpTo} />
            )}

            {rightTab === "formulas" && (
              <div style={{ padding: "8px 10px", display: "flex", flexDirection: "column", gap: 6 }}>
                <div style={{ fontSize: 11, color: "#A08060", marginBottom: 4 }}>
                  AI自动从课程中提取的解题技巧（随播放进度更新）
                </div>
                {visibleFormulas.length === 0 ? (
                  <div style={{ textAlign: "center", padding: 32, color: "#C5B5A0", fontSize: 12 }}>
                    播放视频后，技巧笔记将自动出现...
                  </div>
                ) : (
                  visibleFormulas.map((f, i) => (
                    <div key={f.id} onClick={() => jumpTo(f.time)} style={{
                      padding: "10px 14px", borderRadius: 10, cursor: "pointer",
                      background: "rgba(194,120,92,0.04)", border: "1px solid rgba(194,120,92,0.08)",
                      animation: "fadeInUp 0.3s ease", transition: "background 0.2s",
                    }}>
                      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 6 }}>
                        <span style={{ fontSize: 10, fontWeight: 600, color: "#C2785C" }}>{f.label || `技巧 ${i + 1}`}</span>
                        <span style={{ fontSize: 9, fontFamily: "monospace", color: "#B8A08A" }}>{formatTime(f.time)}</span>
                      </div>
                      <div style={{
                        fontSize: 13, fontFamily: "'Noto Sans SC', sans-serif",
                        color: "#5A4535", fontWeight: 500, padding: "4px 0",
                      }}>{f.formula}</div>
                    </div>
                  ))
                )}
              </div>
            )}
          </div>

          {/* Bottom status */}
          <div style={{
            padding: "6px 14px", borderTop: "1px solid rgba(194,120,92,0.06)",
            display: "flex", alignItems: "center", gap: 6,
            fontSize: 9, color: "#B8A08A",
          }}>
            <span style={{ animation: "gentlePulse 2s ease infinite", color: "#C2785C" }}>●</span>
            AI已提取 4 个主题，{FORMULAS.length} 个解题技巧，{MOCK_TRANSCRIPT.filter(t => t.isKey).length} 个重点段落
          </div>
        </div>
      </div>
    </div>
  );
}
