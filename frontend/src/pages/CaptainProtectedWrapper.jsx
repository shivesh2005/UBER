
import React from 'react';
import { Navigate } from 'react-router-dom';

const CaptainProtectedWrapper = ({ children }) => {
    const token = localStorage.getItem('token');
    const role = localStorage.getItem('role');

    if (!token || role !== 'captain') {
        return <Navigate to="/captain-login" replace />;
    }

    return children;
};

export default CaptainProtectedWrapper;
