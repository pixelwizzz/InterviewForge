import { useMemo } from 'react';
import { AppLayout } from '../layouts/AppLayout';
import { useAnalytics } from '../hooks/useAnalytics';
import Heatmap from '../components/Heatmap';
import { IconTrendingUp, IconBook, IconStack, IconAward } from '@tabler/icons-react';

export default function Analytics() {
  const {
    categoryMasteries,
    solvedTrend,
    heatmapData,
    readinessScore,
    isLoading,
  } = useAnalytics();

  // Compute text interpretation of the Readiness index
  const readinessFeedback = useMemo(() => {
    if (readinessScore >= 80) {
      return {
        tier: 'Staff Profile Locked',
        desc: 'Highly resilient preparation index. Consistent revisions, large question solver blocks, and solid mock logging. Ready to interview at top tiers.',
        color: 'text-accent',
      };
    }
    if (readinessScore >= 50) {
      return {
        tier: 'Senior Profile Active',
        desc: 'Consistent progress logged, but with minor revision drift or pending mock session. Fill target blindspots and maintain schedules to cross the 80 threshold.',
        color: 'text-[#F5A623]',
      };
    }
    return {
      tier: 'Preparation Initialized',
      desc: 'WAR ROOM setup complete. Maintain consistent spaced repetition ratings and solve coding tasks daily to increase your Readiness index.',
      color: 'text-textMuted',
    };
  }, [readinessScore]);

  // Compute Custom SVG coordinates for 7-day Questions solved Area Chart
  const svgChart = useMemo(() => {
    if (solvedTrend.length === 0) return null;

    const width = 500;
    const height = 180;
    const padding = 25;

    // Find max value for scaling, default to 1 to avoid divide-by-zero
    const maxVal = Math.max(...solvedTrend.map((p) => p.count), 1);

    // Map 7 data points into x, y coords
    const points = solvedTrend.map((pt, idx) => {
      const x = padding + (idx * (width - padding * 2)) / (solvedTrend.length - 1);
      // SVG y coordinates start from top-left, so invert height
      const y = height - padding - (pt.count / maxVal) * (height - padding * 2);
      return { x, y, label: pt.dateLabel, count: pt.count };
    });

    // Create Path String for area (closed shape)
    const areaPath = points.length > 0
      ? `${points.map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ')} L ${points[points.length - 1].x} ${height - padding} L ${points[0].x} ${height - padding} Z`
      : '';

    // Create Path String for stroke line
    const linePath = points.length > 0
      ? points.map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ')
      : '';

    return { points, linePath, areaPath, width, height, padding };
  }, [solvedTrend]);

  if (isLoading) {
    return (
      <AppLayout>
        <div className="flex flex-col gap-6 select-none animate-pulse">
          <div className="h-6 w-1/4 bg-gray-200 rounded" />
          <div className="h-10 w-2/3 bg-gray-200 rounded" />
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mt-4">
            <div className="h-80 bg-gray-200 rounded" />
            <div className="h-80 bg-gray-200 rounded" />
          </div>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <div className="flex flex-col select-text">
        {/* Editorial Page Header */}
        <div className="mb-8 border-b border-[#ECEAE6] pb-6">
          <h1 className="font-serif text-3xl text-textPrimary leading-none">
            War Room Analytics
          </h1>
          <p className="text-sm font-sans text-textMuted mt-2">
            Quantitative analysis of your technical readiness, solver patterns, and review consistency.
          </p>
        </div>

        {/* Dynamic Summary Cards: Readiness Dial & Bracket details */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start mb-8 select-text">
          
          {/* READINESS INDEX BOX */}
          <div className="lg:col-span-1 border border-[#ECEAE6] bg-bgSurface p-6 rounded-[2px] shadow-sm flex flex-col items-center justify-center text-center h-full min-h-[220px]">
            <span className="text-2xs font-sans font-bold uppercase tracking-[0.08em] text-textMuted mb-2 select-none">
              Readiness Score
            </span>
            <span className="font-serif text-6xl lg:text-7xl text-textPrimary leading-none select-none">
              {readinessScore}
            </span>
            <span className="text-[10px] font-mono uppercase text-textMuted tracking-widest mt-2 select-none">
              Index Percentage
            </span>
          </div>

          {/* BRACKET STATUS & DESCRIPTION */}
          <div className="lg:col-span-2 border border-[#ECEAE6] bg-bgSurface p-6 rounded-[2px] shadow-sm flex flex-col justify-center h-full min-h-[220px]">
            <span className="text-2xs font-sans font-bold uppercase tracking-[0.08em] text-textMuted mb-2 select-none">
              Readiness Interpretation
            </span>
            <h3 className={`font-serif text-2xl font-semibold leading-tight flex items-center gap-2 select-none ${readinessFeedback.color}`}>
              <IconAward size={22} /> {readinessFeedback.tier}
            </h3>
            <p className="text-sm text-textMuted mt-3 font-sans leading-relaxed">
              {readinessFeedback.desc}
            </p>
          </div>
        </div>

        {/* 2-Column charts grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start mb-8 select-text">
          
          {/* Module Completion by Category (Custom SVG Horizontal List) */}
          <div className="border border-[#ECEAE6] bg-bgSurface p-6 rounded-[2px] shadow-sm">
            <h3 className="text-2xs font-sans font-bold uppercase tracking-[0.08em] text-textMuted mb-6 flex items-center gap-1.5 select-none">
              <IconStack size={14} /> Topic Completion By Category
            </h3>

            {categoryMasteries.length === 0 ? (
              <div className="py-12 text-center select-none">
                <p className="text-textMuted italic font-serif text-sm">
                  No modules setup yet. Start mapping your topics.
                </p>
              </div>
            ) : (
              <div className="flex flex-col gap-6">
                {categoryMasteries.map((cat, idx) => (
                  <div key={idx} className="flex flex-col gap-1.5">
                    <div className="flex justify-between items-end">
                      <span className="text-sm font-sans text-textPrimary font-semibold">
                        {cat.name}
                      </span>
                      <span className="text-2xs font-mono font-bold text-accent">
                        {cat.mastered} of {cat.total} mastered ({cat.percentage}%)
                      </span>
                    </div>

                    {/* Styled Custom Progress Bar with unfilled dash track background */}
                    <div className="relative w-full h-4 bg-bgBase rounded-[1px] border border-[#ECEAE6] overflow-hidden select-none">
                      {/* Unfilled grid pattern */}
                      <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(0,0,0,0.06)_1px,transparent_1px)] bg-[size:10px_100%]" />
                      {/* Colored bar fill */}
                      <div
                        className="h-full bg-gradient-to-r from-accent to-[#00A385] transition-all duration-700 ease-out"
                        style={{ width: `${cat.percentage}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Solved Questions Trend (Curved Custom SVG Area Chart) */}
          <div className="border border-[#ECEAE6] bg-bgSurface p-6 rounded-[2px] shadow-sm flex flex-col">
            <h3 className="text-2xs font-sans font-bold uppercase tracking-[0.08em] text-textMuted mb-6 flex items-center gap-1.5 select-none">
              <IconTrendingUp size={14} /> Solved Questions (Last 7 Days)
            </h3>

            {svgChart ? (
              <div className="w-full flex flex-col items-center">
                {/* SVG Canvas Area */}
                <svg
                  className="w-full h-auto select-none"
                  viewBox={`0 0 ${svgChart.width} ${svgChart.height}`}
                >
                  <defs>
                    <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="var(--accent)" stopOpacity="0.25" />
                      <stop offset="100%" stopColor="var(--accent)" stopOpacity="0.00" />
                    </linearGradient>
                  </defs>

                  {/* Backing Horizontal Guidelines */}
                  <line
                    x1={svgChart.padding}
                    y1={svgChart.height / 2}
                    x2={svgChart.width - svgChart.padding}
                    y2={svgChart.height / 2}
                    stroke="#ECEAE6"
                    strokeDasharray="4 4"
                    strokeWidth="1"
                  />
                  <line
                    x1={svgChart.padding}
                    y1={svgChart.height - svgChart.padding}
                    x2={svgChart.width - svgChart.padding}
                    y2={svgChart.height - svgChart.padding}
                    stroke="#ECEAE6"
                    strokeWidth="1"
                  />

                  {/* Gradient Area Fill */}
                  <path d={svgChart.areaPath} fill="url(#areaGrad)" />

                  {/* Curved/Linear Line Stroke */}
                  <path
                    d={svgChart.linePath}
                    fill="none"
                    stroke="var(--accent)"
                    strokeWidth="2"
                  />

                  {/* Vector Nodes (circles) & Tooltip details */}
                  {svgChart.points.map((p, idx) => (
                    <g key={idx}>
                      <circle
                        cx={p.x}
                        cy={p.y}
                        r="4"
                        fill="var(--bg-surface)"
                        stroke="var(--accent)"
                        strokeWidth="2"
                        className="cursor-crosshair transition-transform duration-100 hover:scale-150"
                      />
                      {/* Monospace count label */}
                      {p.count > 0 && (
                        <text
                          x={p.x}
                          y={p.y - 10}
                          textAnchor="middle"
                          fill="var(--text-primary)"
                          className="font-mono text-[9px] font-bold"
                        >
                          {p.count}
                        </text>
                      )}
                    </g>
                  ))}
                </svg>

                {/* X-Axis Labels row */}
                <div className="w-full flex justify-between px-3 mt-2 text-[9px] font-mono text-textMuted uppercase select-none">
                  {solvedTrend.map((pt, idx) => (
                    <span key={idx}>{pt.dateLabel.split(' ')[0]}</span>
                  ))}
                </div>
              </div>
            ) : (
              <div className="py-12 text-center select-none">
                <p className="text-textMuted italic font-serif text-sm">
                  No solve data recorded.
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Full width Revision Activity Heatmap Grid */}
        <div className="border border-[#ECEAE6] bg-bgSurface p-6 rounded-[2px] shadow-sm select-none">
          <h3 className="text-2xs font-sans font-bold uppercase tracking-[0.08em] text-textMuted mb-6 flex items-center gap-1.5">
            <IconBook size={14} /> Annual Revision Activity Grid (Last 365 Days)
          </h3>
          <Heatmap data={heatmapData} />
        </div>

      </div>
    </AppLayout>
  );
}
