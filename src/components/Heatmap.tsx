import { useMemo } from 'react';

interface HeatmapProps {
  data: Record<string, number>;
}

export default function Heatmap({ data }: HeatmapProps) {
  // Generate dates for the last 365 days
  const gridData = useMemo(() => {
    const today = new Date();
    const result: Array<{ dateStr: string; count: number; dayOfWeek: number }> = [];

    // Calculate start date (365 days ago, adjusted to start on a Sunday for a neat grid layout)
    const startDate = new Date();
    startDate.setDate(today.getDate() - 365);
    const startDay = startDate.getDay();
    // Shift back to start on Sunday
    startDate.setDate(startDate.getDate() - startDay);

    const current = new Date(startDate);
    while (current <= today) {
      const dateStr = current.toISOString().split('T')[0];
      result.push({
        dateStr,
        count: data[dateStr] || 0,
        dayOfWeek: current.getDay(),
      });
      current.setDate(current.getDate() + 1);
    }

    return result;
  }, [data]);

  // Group by week (chunk array into arrays of 7 days)
  const weeks = useMemo(() => {
    const chunks: Array<typeof gridData> = [];
    let currentWeek: typeof gridData = [];

    gridData.forEach((day, index) => {
      currentWeek.push(day);
      if (currentWeek.length === 7 || index === gridData.length - 1) {
        chunks.push(currentWeek);
        currentWeek = [];
      }
    });

    return chunks;
  }, [gridData]);

  const getColorClass = (count: number) => {
    if (count === 0) return 'bg-[#1E222E]'; // Base dark shell grid node
    if (count <= 2) return 'bg-[#0E7FA8]'; // Dim teal
    if (count <= 4) return 'bg-[#00A385]'; // Mid teal
    return 'bg-[#00C4A1]'; // Full accent electric teal!
  };

  const getTooltip = (day: { dateStr: string; count: number }) => {
    const formattedDate = new Date(day.dateStr).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
    return `${day.count} activity log${day.count === 1 ? '' : 's'} on ${formattedDate}`;
  };

  const monthLabels = useMemo(() => {
    const labels: Array<{ label: string; weekIndex: number }> = [];
    let lastMonth = '';

    weeks.forEach((week, weekIndex) => {
      const firstDayOfWeek = week[0];
      if (firstDayOfWeek) {
        const monthName = new Date(firstDayOfWeek.dateStr).toLocaleDateString('en-US', { month: 'short' });
        if (monthName !== lastMonth) {
          labels.push({ label: monthName, weekIndex });
          lastMonth = monthName;
        }
      }
    });

    return labels;
  }, [weeks]);

  return (
    <div className="w-full flex flex-col overflow-x-auto pb-4 select-none">
      
      {/* Month Labels row */}
      <div className="relative h-6 w-full flex text-[10px] font-mono text-textMuted uppercase tracking-wider pl-8 select-none">
        {monthLabels.map((item, idx) => (
          <span
            key={idx}
            className="absolute"
            style={{ left: `${(item.weekIndex * 17) + 32}px` }}
          >
            {item.label}
          </span>
        ))}
      </div>

      <div className="flex select-none">
        {/* Day of week side labels */}
        <div className="flex flex-col justify-between text-[10px] font-mono text-textMuted uppercase h-[116px] pr-3 pt-0.5 select-none w-8 text-right leading-none">
          <span>Sun</span>
          <span>Tue</span>
          <span>Thu</span>
          <span>Sat</span>
        </div>

        {/* 53-Column grid of squares */}
        <div className="flex gap-[3px] select-none h-[116px]">
          {weeks.map((week, wIdx) => (
            <div key={wIdx} className="flex flex-col gap-[3px] h-full justify-between">
              {week.map((day, dIdx) => (
                <div
                  key={dIdx}
                  className={`w-[14px] h-[14px] rounded-[1px] transition-all duration-150 cursor-crosshair hover:ring-1 hover:ring-accent ${getColorClass(
                    day.count
                  )}`}
                  title={getTooltip(day)}
                />
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* Heatmap Legend */}
      <div className="mt-4 flex items-center justify-end gap-2 text-[10px] font-mono text-textMuted uppercase pr-2 select-none">
        <span>Less</span>
        <div className="w-3 h-3 bg-[#1E222E] rounded-[1px]" />
        <div className="w-3 h-3 bg-[#0E7FA8] rounded-[1px]" />
        <div className="w-3 h-3 bg-[#00A385] rounded-[1px]" />
        <div className="w-3 h-3 bg-[#00C4A1] rounded-[1px]" />
        <span>More</span>
      </div>

    </div>
  );
}
