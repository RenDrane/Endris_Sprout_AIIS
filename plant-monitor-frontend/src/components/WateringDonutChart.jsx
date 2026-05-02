import { PieChart, Pie, Cell, ResponsiveContainer } from 'recharts';
import { dark } from './Sidebar';

function getConfig(moisture) {
    if (moisture == null) return {
        label:'No Data', sublabel:'Waiting for sensor',
        color:dark.textDim, filled:0,
    };
    if (moisture <= 30) return {
        label:'Water Now',    sublabel:'Soil is critically dry',
        color:'#e74c3c', filled: moisture,
    };
    if (moisture <= 60) return {
        label:'Water Soon',   sublabel:'Getting dry',
        color:'#e67e22', filled: moisture,
    };
    if (moisture <= 80) return {
        label:'All Good',     sublabel:'Moisture is healthy',
        color: dark.greenText, filled: moisture,
    };
    return {
        label:'Well Watered', sublabel:'No watering needed',
        color:'#3498db', filled: moisture,
    };
}

function CenterLabel({ cx, cy, moisture, color }) {
    return (
        <g>
            <text x={cx} y={cy - 10} textAnchor="middle"
                  style={{ fontSize:28, fontWeight:600, fill:dark.text }}>
                {moisture != null ? `${moisture}%` : '--'}
            </text>
            <text x={cx} y={cy + 14} textAnchor="middle"
                  style={{ fontSize:12, fill:dark.textMuted }}>
                moisture
            </text>
        </g>
    );
}

export default function WateringDonutChart({ moisture }) {
    const config = getConfig(moisture);
    const chartData = [
        { name:'Moisture', value: config.filled       },
        { name:'Empty',    value: 100 - config.filled },
    ];

    return (
        <div style={{ display:'flex', flexDirection:'column',
            alignItems:'center', flex:1,
            justifyContent:'center' }}>
            <ResponsiveContainer width="100%" height={200}>
                <PieChart>
                    <Pie data={chartData} cx="50%" cy="50%"
                         innerRadius={65} outerRadius={88}
                         startAngle={90} endAngle={-270}
                         dataKey="value" strokeWidth={0}
                         animationBegin={0} animationDuration={600}>
                        <Cell fill={config.color} />
                        <Cell fill={dark.surfaceHi} />
                    </Pie>
                    {/* Center label via invisible zero-radius Pie */}
                    <Pie data={[{ value:1 }]} cx="50%" cy="50%"
                         innerRadius={0} outerRadius={0}
                         dataKey="value"
                         label={({ cx, cy }) => (
                             <CenterLabel cx={cx} cy={cy}
                                          moisture={moisture}
                                          color={config.color} />
                         )}
                         labelLine={false}
                         isAnimationActive={false}>
                        <Cell fill="transparent" />
                    </Pie>
                </PieChart>
            </ResponsiveContainer>

            {/* Status label */}
            <div style={{ textAlign:'center', marginTop:-8 }}>
                <div style={{ fontSize:15, fontWeight:600,
                    color: config.color }}>
                    {config.label}
                </div>
                <div style={{ fontSize:12, color:dark.textMuted, marginTop:2 }}>
                    {config.sublabel}
                </div>
            </div>
        </div>
    );
}
