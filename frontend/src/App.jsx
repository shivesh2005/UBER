import React from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';

import Start from './pages/Start';
import UserSignup from './pages/UserSignup';
import UserLogin from './pages/UserLogin';
import CaptainLogin from './pages/CaptainLogin';
import CaptainSignup from './pages/CaptainSignup';

import Home from './pages/Home';
import Payment from './pages/payment';
import WaitingForCaptain from './pages/WaitingForCaptain';

import UserProtectedWrapper from './pages/UserProtectedWrapper';
import CaptainProtectedWrapper from './pages/CaptainProtectedWrapper';
import CaptainHome from './pages/CaptainHome';

const App = () => {
    return (
        <Routes>
            {/* Public pages */}
            <Route path="/" element={<Start />} />

            <Route path="/login" element={<UserLogin />} />
            <Route path="/signup" element={<UserSignup />} />

            <Route
                path="/captain-login"
                element={<CaptainLogin />}
            />

            <Route
                path="/captain-signup"
                element={<CaptainSignup />}
            />

            {/* Rider-only pages */}
            <Route
                path="/home"
                element={
                    <UserProtectedWrapper>
                        <Home />
                    </UserProtectedWrapper>
                }
            />

            <Route
                path="/payment"
                element={
                    <UserProtectedWrapper>
                        <Payment />
                    </UserProtectedWrapper>
                }
            />

            <Route
                path="/waiting-for-captain"
                element={
                    <UserProtectedWrapper>
                        <WaitingForCaptain />
                    </UserProtectedWrapper>
                }
            />

            {/* Captain-only page */}
            <Route
                path="/captain-home"
                element={
                    <CaptainProtectedWrapper>
                        <CaptainHome />
                    </CaptainProtectedWrapper>
                }
            />

            {/* Unknown URL */}
            <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
    );
};

export default App;