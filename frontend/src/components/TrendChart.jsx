import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, ReferenceLine } from 'recharts';
import { usePlantData } from '../context/PlantDataContext';

export default function TrendChart({ tagId, tagDef }) {
  const { history } = usePlantData();

  const data = history.map(h => ({
    time:  h.timestamp?.toLocaleTimeString() ?? '',
    value: h[tagId],
  }));

  return (
    <div className="bg-plant-panel border border-plant-border rounded-lg p-4">
      <div className="flex justify-between mb-3">
        <div>
          <span className="text-xs text-plant-muted font-mono">{tagId}</span>
          <h3 className="text-sm font-display font-semibold">{tagDef?.name}</h3>
        </div>
        <span className="text-xs text-plant-muted font-mono">Last 60 pts · 2s interval</span>
      </div>

      <ResponsiveContainer width="100%" height={120}>
        <LineChart data={data}>
          <XAxis dataKey="time" hide />
          <YAxis
            domain={[tagDef?.min, tagDef?.max]}
            tick={{ fill: '#6b7280', fontSize: 10, fontFamily: 'JetBrains Mono' }}
            width={40}
          />
          <Tooltip
            contentStyle={{ background: '#111827', border: '1px solid #1f2937', borderRadius: 4, fontSize: 11 }}
            labelStyle={{ color: '#6b7280' }}
            itemStyle={{ color: '#f59e0b' }}
          />
          {tagDef && <>
            <ReferenceLine y={tagDef.warnHigh}   stroke="#f59e0b" strokeDasharray="3 3" strokeWidth={1} />
            <ReferenceLine y={tagDef.warnLow}    stroke="#f59e0b" strokeDasharray="3 3" strokeWidth={1} />
            <ReferenceLine y={tagDef.dangerHigh} stroke="#ef4444" strokeDasharray="3 3" strokeWidth={1} />
            <ReferenceLine y={tagDef.dangerLow}  stroke="#ef4444" strokeDasharray="3 3" strokeWidth={1} />
          </>}
          <Line
            type="monotone"
            dataKey="value"
            stroke="#f59e0b"
            strokeWidth={1.5}
            dot={false}
            isAnimationActive={false}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}