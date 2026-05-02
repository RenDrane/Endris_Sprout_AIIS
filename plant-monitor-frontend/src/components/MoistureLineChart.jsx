import {
    ResponsiveContainer, LineChart, Line,
    XAxis, YAxis, CartesianGrid, Tooltip, ReferenceLine,
} from 'recharts';
import { dark } from './Sidebar';

function CustomTooltip({ active, payload, label }) {
    if (!active || !payload?.length) return null;
    return (
        <div style={{
            background:dark.surfaceHi, border:`1px solid ${dark.borderHi}`,
            borderRadius:8, padding:'8px 12px', fontSize:12,
        }}>
            <p style={{ color:dark.textMuted, marginBottom:3 }}>{label}</p>
            <p style={{ fontWeight:600, color:dark.greenText, fontSize:16 }}>
                {payload[0].value}%
            </p>
            <p style={{ color:dark.textMuted }}>
                {payload[0].payload.status}
            </p>
        </div>
    );
}

function getLineColor(data) {
    if (!data?.length) return dark.greenText;
    const latest = data[data.length - 1]?.moisture ?? 50;
    if (latest <= 30) return '#e74c3c';
    if (latest <= 60) return '#e67e22';
    if (latest <= 80) return dark.greenText;
    return '#3498db';
}

export default function MoistureLineChart({ data = [] }) {
    const chartData = data.map(r => ({
        time:     new Date(r.createdAt).toLocaleTimeString([], {
            hour:'2-digit', minute:'2-digit', second:'2-digit',
        }),
        moisture: r.moisture,
        status:   r.status,
    }));

    const lineColor = getLineColor(chartData);

    if (chartData.length === 0) {
        return (
            <div style={{ display:'flex', flexDirection:'column',
                alignItems:'center', justifyContent:'center',
                height:160, color:dark.textMuted, fontSize:13 }}>
                <p style={{ fontSize:28, marginBottom:8 }}>📈</p>
                <p>Waiting for readings...</p>
            </div>
        );
    }

    return (
        <ResponsiveContainer width="100%" height={220}>
            <LineChart data={chartData}
                       margin={{ top:10, right:10, left:-10, bottom:0 }}>
                <CartesianGrid strokeDasharray="3 3"
                               stroke={dark.border} vertical={false} />
                <XAxis dataKey="time"
                       tick={{ fontSize:10, fill:dark.textMuted }}
                       tickLine={false} axisLine={false}
                       interval="preserveStartEnd" />
                <YAxis domain={[0,100]}
                       tick={{ fontSize:10, fill:dark.textMuted }}
                       tickLine={false} axisLine={false}
                       tickFormatter={v => `${v}%`} />
                <Tooltip content={<CustomTooltip />} />
                <ReferenceLine y={30} stroke="#e74c3c" strokeDasharray="4 4"
                               label={{ value:'Critical', position:'insideTopRight',
                                   fontSize:9, fill:'#e74c3c' }} />
                <ReferenceLine y={60} stroke="#e67e22" strokeDasharray="4 4"
                               label={{ value:'Low', position:'insideTopRight',
                                   fontSize:9, fill:'#e67e22' }} />
                <ReferenceLine y={80} stroke="#3498db" strokeDasharray="4 4"
                               label={{ value:'Wet', position:'insideTopRight',
                                   fontSize:9, fill:'#3498db' }} />
                <Line type="monotone" dataKey="moisture"
                      stroke={lineColor} strokeWidth={2.5}
                      dot={chartData.length <= 15}
                      activeDot={{ r:5, stroke:lineColor,
                          strokeWidth:2, fill:dark.surface }}
                      animationDuration={400} />
            </LineChart>
        </ResponsiveContainer>
    );
}
