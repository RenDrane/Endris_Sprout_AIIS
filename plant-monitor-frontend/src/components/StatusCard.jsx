// Displays current moisture reading with color-coded status
export default function StatusCard({ reading, loading }) {

    // Returns Tailwind color classes based on moisture status
    const getStatusColors = (status) => {
        if (!status) return { bg: 'bg-gray-100', text: 'text-gray-600', dot: 'bg-gray-400' };
        if (status.includes('Critical')) return { bg: 'bg-red-100',    text: 'text-red-700',   dot: 'bg-red-500'   };
        if (status.includes('Low'))      return { bg: 'bg-amber-100',  text: 'text-amber-700', dot: 'bg-amber-500' };
        if (status.includes('Good'))     return { bg: 'bg-green-100',  text: 'text-green-700', dot: 'bg-green-500' };
        if (status.includes('Wet'))      return { bg: 'bg-blue-100',   text: 'text-blue-700',  dot: 'bg-blue-500'  };
        return { bg: 'bg-gray-100', text: 'text-gray-600', dot: 'bg-gray-400' };
    };

    const colors = getStatusColors(reading?.status);

    if (loading) {
        return (
            <div className="card animate-pulse">
                <div className="h-4 bg-green-100 rounded w-1/3 mb-4" />
                <div className="h-12 bg-green-100 rounded w-1/2 mb-2" />
                <div className="h-4 bg-green-100 rounded w-2/3" />
            </div>
        );
    }

    if (!reading) {
        return (
            <div className="card text-center text-gray-400 py-10">
                <p className="text-4xl mb-2">🌱</p>
                <p className="font-medium">No readings yet</p>
                <p className="text-sm mt-1">Make sure your Arduino is connected</p>
            </div>
        );
    }

    return (
        <div className="card">
            {/* Header */}
            <div className="flex items-center justify-between mb-4">
                <h3 className="text-gray-500 text-sm font-medium uppercase tracking-wide">
                    Current Moisture
                </h3>
                <span className="text-xs text-gray-400">
          {new Date(reading.createdAt).toLocaleTimeString()}
        </span>
            </div>

            {/* Big moisture percentage */}
            <div className="flex items-end gap-2 mb-4">
        <span className="text-6xl font-bold text-green-700">
          {reading.moisture}
        </span>
                <span className="text-2xl text-green-500 mb-2">%</span>
            </div>

            {/* Status badge */}
            <div className={`status-badge ${colors.bg} ${colors.text}`}>
                <span className={`w-2 h-2 rounded-full ${colors.dot} mr-2`} />
                {reading.status}
            </div>

            {/* Raw sensor value — useful for debugging */}
            <p className="text-xs text-gray-400 mt-4">
                Raw sensor value: {reading.raw} / 1023
            </p>
        </div>
    );
}