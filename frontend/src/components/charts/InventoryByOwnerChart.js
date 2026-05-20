import React, { useMemo } from 'react';
import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    Tooltip,
    ResponsiveContainer,
    CartesianGrid,
    Cell
} from 'recharts';
import { inventoryCountsByOwnerCategory } from '../../utils/batchDerived';
import './InventoryByOwnerChart.css';

const BAR_COLORS = ['#1a237e', '#2e7d32', '#fbc02d', '#7b1fa2', '#90a4ae'];

const InventoryByOwnerChart = ({ batches }) => {
    const data = useMemo(() => inventoryCountsByOwnerCategory(batches), [batches]);

    return (
        <div className="ibo-chart-card">
            <h3 className="ibo-chart-title">Inventory by owner segment</h3>
            <p className="ibo-chart-caption">Active batches aggregated by ledger owner role prefix</p>
            <div className="ibo-chart-inner">
                <ResponsiveContainer width="100%" height={280}>
                    <BarChart data={data} margin={{ top: 8, right: 16, bottom: 8, left: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#eceff1" />
                        <XAxis dataKey="category" tick={{ fontSize: 12, fill: '#546e7a' }} axisLine={{ stroke: '#cfd8dc' }} />
                        <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#546e7a' }} axisLine={{ stroke: '#cfd8dc' }} />
                        <Tooltip
                            contentStyle={{ borderRadius: 8, border: '1px solid #eceff1' }}
                            formatter={(value) => [value, 'Batches']}
                        />
                        <Bar dataKey="count" radius={[8, 8, 0, 0]} name="Batches">
                            {data.map((entry, index) => (
                                <Cell key={entry.category} fill={BAR_COLORS[index % BAR_COLORS.length]} />
                            ))}
                        </Bar>
                    </BarChart>
                </ResponsiveContainer>
            </div>
        </div>
    );
};

export default InventoryByOwnerChart;
