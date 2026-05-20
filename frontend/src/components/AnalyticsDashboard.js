import React from 'react';
import { AlertTriangle, Package, Truck } from 'lucide-react';
import './AnalyticsDashboard.css';

const AnalyticsDashboard = ({ batches }) => {
    // Calculate statistics
    const totalBatches = batches.length;
    
    const activeShipments = batches.filter((batch) => {
        const owner = batch.owner?.toLowerCase() || '';
        return owner && !owner.includes('customer');
    }).length;

    const expiredOrFlagged = batches.filter((batch) => {
        if (!batch.expDate) return false;
        const expDate = new Date(batch.expDate);
        expDate.setHours(0, 0, 0, 0);
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const threeMonthsFromNow = new Date(today);
        threeMonthsFromNow.setMonth(threeMonthsFromNow.getMonth() + 3);
        return expDate <= threeMonthsFromNow;
    }).length;

    const stats = [
        {
            title: 'Total batches registered',
            value: totalBatches,
            Icon: Package,
            color: '#1a237e',
            bgColor: '#e8eaf6'
        },
        {
            title: 'Active shipments',
            value: activeShipments,
            Icon: Truck,
            color: '#2e7d32',
            bgColor: '#e8f5e9'
        },
        {
            title: 'Expired / alerts (≤90 days)',
            value: expiredOrFlagged,
            Icon: AlertTriangle,
            color: '#f57f17',
            bgColor: '#fff8e1'
        }
    ];

    return (
        <div className="analytics-dashboard">
            <h2 className="dashboard-title">Analytics summary</h2>
            <p className="dashboard-compliance-note">Regulatory compliance monitor — snapshot of channel inventory posture</p>
            <div className="stats-grid">
                {stats.map((stat, index) => (
                    <div key={index} className="stat-card" style={{ borderLeftColor: stat.color }}>
                        <div className="stat-icon" style={{ backgroundColor: stat.bgColor }}>
                            <stat.Icon size={28} strokeWidth={2} aria-hidden color={stat.color} />
                        </div>
                        <div className="stat-content">
                            <h3 className="stat-title">{stat.title}</h3>
                            <p className="stat-value" style={{ color: stat.color }}>{stat.value}</p>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default AnalyticsDashboard;
