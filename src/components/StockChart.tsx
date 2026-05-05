import React, { useMemo } from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  AreaChart,
  Area,
  ReferenceLine
} from 'recharts';
import { format } from 'date-fns';
import { StockHistory } from '../types';

interface StockChartProps {
  data: StockHistory[];
  showSMA?: boolean;
}

export function StockChart({ data, showSMA = true }: StockChartProps) {
  const chartData = useMemo(() => {
    // Calculate SMA on the fly for visualization if needed, 
    // or assume we might want to see price mainly.
    return data.map((d, index) => {
      const close = d.close;
      
      // Basic SMA20 calculation for the chart
      let sma20 = null;
      if (index >= 19) {
        const slice = data.slice(index - 19, index + 1);
        sma20 = slice.reduce((sum, item) => sum + item.close, 0) / 20;
      }

      return {
        ...d,
        formattedDate: format(new Date(d.date), 'MMM dd'),
        sma20
      };
    });
  }, [data]);

  if (!data || data.length === 0) return <div>No data available</div>;

  return (
    <div className="w-full h-[400px]">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={chartData}>
          <defs>
            <linearGradient id="colorClose" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
              <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#374151" />
          <XAxis 
            dataKey="formattedDate" 
            stroke="#9ca3af" 
            fontSize={12}
            tickLine={false}
            axisLine={false}
          />
          <YAxis 
            stroke="#9ca3af" 
            fontSize={12}
            tickLine={false}
            axisLine={false}
            domain={['auto', 'auto']}
            tickFormatter={(val) => `$${val}`}
          />
          <Tooltip 
            contentStyle={{ backgroundColor: '#1f2937', border: 'none', borderRadius: '8px', color: '#f3f4f6' }}
            itemStyle={{ color: '#60a5fa' }}
            labelStyle={{ color: '#9ca3af' }}
          />
          <Area 
            type="monotone" 
            dataKey="close" 
            stroke="#3b82f6" 
            fillOpacity={1} 
            fill="url(#colorClose)" 
            strokeWidth={2}
          />
          {showSMA && (
            <Line 
              type="monotone" 
              dataKey="sma20" 
              stroke="#fbbf24" 
              dot={false} 
              strokeWidth={1.5}
              strokeDasharray="5 5"
            />
          )}
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
