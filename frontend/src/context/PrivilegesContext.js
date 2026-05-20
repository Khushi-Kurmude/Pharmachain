import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';

const STORAGE_KEY = 'PHARMCHAIN_DEMO_PRIV';

const PrivilegesContext = createContext({
    privileged: false,
    setPrivileged: () => {},
    togglePrivileged: () => {}
});

export function PrivilegesProvider({ children }) {
    const [privileged, setPrivilegedState] = useState(
        () => typeof window !== 'undefined' && localStorage.getItem(STORAGE_KEY) === '1'
    );

    const setPrivileged = useCallback((value) => {
        const next = Boolean(value);
        setPrivilegedState(next);
        localStorage.setItem(STORAGE_KEY, next ? '1' : '0');
    }, []);

    const togglePrivileged = useCallback(() => {
        setPrivilegedState((was) => {
            const next = !was;
            localStorage.setItem(STORAGE_KEY, next ? '1' : '0');
            return next;
        });
    }, []);

    const value = useMemo(
        () => ({
            privileged,
            setPrivileged,
            togglePrivileged
        }),
        [privileged, setPrivileged, togglePrivileged]
    );

    return <PrivilegesContext.Provider value={value}>{children}</PrivilegesContext.Provider>;
}

export function usePrivileges() {
    return useContext(PrivilegesContext);
}
