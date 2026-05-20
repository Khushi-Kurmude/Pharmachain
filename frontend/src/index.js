import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { PrivilegesProvider } from './context/PrivilegesContext';
import './index.css';
import App from './App';

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
    <React.StrictMode>
        <BrowserRouter>
            <PrivilegesProvider>
                <App />
            </PrivilegesProvider>
        </BrowserRouter>
    </React.StrictMode>
);
