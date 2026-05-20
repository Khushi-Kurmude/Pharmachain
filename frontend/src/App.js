import React from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import EnterpriseLayout from './layouts/EnterpriseLayout';
import DashboardPage from './pages/DashboardPage';
import InventoryPage from './pages/InventoryPage';
import LogisticsPage from './pages/LogisticsPage';
import CreateBatchPage from './pages/CreateBatchPage';
import AdminPage from './pages/AdminPage';
import DeletedBatchHistoryPage from './pages/DeletedBatchHistoryPage';

function App() {
    return (
        <Routes>
            <Route element={<EnterpriseLayout />}>
                <Route path="/" element={<Navigate to="/dashboard" replace />} />
                <Route path="/dashboard" element={<DashboardPage />} />
                <Route path="/inventory" element={<InventoryPage />} />
                <Route path="/logistics" element={<LogisticsPage />} />
                <Route path="/create" element={<CreateBatchPage />} />
                <Route path="/archived" element={<DeletedBatchHistoryPage />} />
                <Route path="/admin" element={<AdminPage />} />
            </Route>
        </Routes>
    );
}

export default App;
