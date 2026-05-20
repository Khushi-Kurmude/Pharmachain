import React, { useEffect, useState } from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import {
    LayoutDashboard,
    Package,
    Truck,
    PlusCircle,
    Shield,
    ShieldCheck,
    Activity,
    FolderArchive
} from 'lucide-react';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { usePrivileges } from '../context/PrivilegesContext';
import './EnterpriseLayout.css';

const API_ROOT_FOR_HEALTH = (
    process.env.REACT_APP_API_URL || 'http://localhost:3001'
).replace(/\/$/, '');

const nav = [
    { to: '/dashboard', label: 'Overview', icon: LayoutDashboard },
    { to: '/inventory', label: 'Inventory', icon: Package },
    { to: '/logistics', label: 'Transfer & logistics', icon: Truck },
    { to: '/create', label: 'Create batch', icon: PlusCircle },
    { to: '/archived', label: 'Deleted batch history', icon: FolderArchive }
];

function EnterpriseLayout() {
    const { privileged, togglePrivileged } = usePrivileges();
    const [backendReachable, setBackendReachable] = useState(null);

    useEffect(() => {
        let cancelled = false;
        fetch(`${API_ROOT_FOR_HEALTH}/health`)
            .then(async (response) => {
                if (!response.ok) throw new Error('bad status');
                return response.json();
            })
            .then((body) => {
                if (cancelled) return;
                const ok =
                    (body.service && body.service.includes('medicine-supply-chain')) ||
                    body.status === 'healthy' ||
                    body.status === 'UP';
                setBackendReachable(Boolean(ok));
            })
            .catch(() => {
                if (!cancelled) setBackendReachable(false);
            });
        return () => {
            cancelled = true;
        };
    }, []);

    return (
        <div className="enterprise-root">
            {process.env.NODE_ENV === 'development' && backendReachable === false && (
                <div className="enterprise-api-banner" role="alert">
                    <strong>API offline</strong> — expected at <code>{API_ROOT_FOR_HEALTH}</code>. Run{' '}
                    <code>{'cd api && npm start'}</code>.
                </div>
            )}
            <div className="enterprise-body">
                <aside className="enterprise-sidebar" aria-label="Primary">
                <div className="enterprise-sidebar-brand">
                    <Activity className="enterprise-sidebar-brand-icon" strokeWidth={2} aria-hidden />
                    <div>
                        <div className="enterprise-sidebar-brand-name">PharmaChain</div>
                        <div className="enterprise-sidebar-brand-sub">Production environment</div>
                    </div>
                </div>
                <nav className="enterprise-nav">
                    {nav.map(({ to, label, icon: Icon }) => (
                        <NavLink
                            key={to}
                            to={to}
                            className={({ isActive }) =>
                                `enterprise-nav-link ${isActive ? 'enterprise-nav-link--active' : ''}`
                            }
                            end={to === '/dashboard'}
                        >
                            <Icon size={18} strokeWidth={2} aria-hidden />
                            {label}
                        </NavLink>
                    ))}
                    <NavLink
                        to="/admin"
                        className={({ isActive }) =>
                            `enterprise-nav-link enterprise-nav-link--admin ${isActive ? 'enterprise-nav-link--active' : ''} ${privileged ? '' : 'enterprise-nav-link--dim'}`
                        }
                    >
                        <Shield size={18} strokeWidth={2} aria-hidden />
                        Security &amp; admin
                        {!privileged && (
                            <span className="enterprise-nav-badge" title="Enable elevated compliance session">
                                Locked
                            </span>
                        )}
                    </NavLink>
                </nav>
                <footer className="enterprise-sidebar-foot">
                    Encrypted ledger access · Regulatory posture
                </footer>
                </aside>
                <div className="enterprise-main-wrap">
                <header className="enterprise-topbar">
                    <h1 className="enterprise-topbar-title">Operations console</h1>
                    <button
                        type="button"
                        className={`enterprise-priv-btn ${privileged ? 'enterprise-priv-btn--on' : ''}`}
                        onClick={togglePrivileged}
                        title="Elevated regulatory compliance workspace (manufacturer / org admin scope)"
                    >
                        {privileged ? (
                            <ShieldCheck size={18} strokeWidth={2} />
                        ) : (
                            <Shield size={18} strokeWidth={2} />
                        )}
                        {privileged ? 'Elevated session on' : 'Enable elevated session'}
                    </button>
                </header>
                <main className="enterprise-main">
                    <div className="enterprise-page-shell">
                        <Outlet />
                    </div>
                </main>
                </div>
            </div>
            <ToastContainer
                position="top-right"
                autoClose={4000}
                hideProgressBar={false}
                newestOnTop
                closeOnClick
                pauseOnHover
                theme="light"
            />
        </div>
    );
}

export default EnterpriseLayout;
