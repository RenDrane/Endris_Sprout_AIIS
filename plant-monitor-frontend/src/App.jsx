import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { SignIn, SignUp, SignedIn, SignedOut }      from '@clerk/clerk-react';
import Sidebar            from './components/Sidebar';
import ProtectedRoute     from './components/ProtectedRoute';
import Dashboard          from './pages/Dashboard';
import PlantSetup         from './pages/PlantSetup';
import Chat               from './pages/Chat';
import FamilyDashboard    from './pages/FamilyDashboard';
import EmergencyProfile   from './pages/EmergencyProfile';
import { dark }           from './components/Sidebar';

export default function App() {
    return (
        <BrowserRouter>
            <div style={{ display:'flex', minHeight:'100vh',
                background: dark.bg }}>

                <SignedIn>
                    <Sidebar />
                </SignedIn>

                <main style={{ flex:1, overflowY:'auto', minWidth:0 }}>
                    <Routes>

                        {/* Public */}
                        <Route path="/sign-in/*" element={
                            <div style={{ display:'flex', justifyContent:'center',
                                alignItems:'center', minHeight:'100vh',
                                background: dark.bg }}>
                                <SignIn routing="path" path="/sign-in" afterSignInUrl="/" />
                            </div>
                        }/>
                        <Route path="/sign-up/*" element={
                            <div style={{ display:'flex', justifyContent:'center',
                                alignItems:'center', minHeight:'100vh',
                                background: dark.bg }}>
                                <SignUp routing="path" path="/sign-up" afterSignUpUrl="/" />
                            </div>
                        }/>

                        {/* Protected */}
                        <Route path="/"          element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
                        <Route path="/chat"      element={<ProtectedRoute><Chat /></ProtectedRoute>} />
                        <Route path="/plant-setup" element={<ProtectedRoute><PlantSetup /></ProtectedRoute>} />
                        <Route path="/family"    element={<ProtectedRoute><FamilyDashboard /></ProtectedRoute>} />
                        <Route path="/emergency" element={<ProtectedRoute><EmergencyProfile /></ProtectedRoute>} />
                        <Route path="*"          element={<Navigate to="/" replace />} />

                    </Routes>
                </main>

            </div>
        </BrowserRouter>
    );
}
