import { NavLink } from 'react-router-dom';
import { SignedIn, useUser } from '@clerk/clerk-react';

export const dark = {
    bg:         '#1a1a1a',
    surface:    '#242424',
    surfaceHi:  '#2e2e2e',
    border:     '#333333',
    borderHi:   '#444444',
    green:      '#4a7c2f',
    greenText:  '#6ab04c',
    greenDim:   '#1e2d16',
    text:       '#e8e8e8',
    textMuted:  '#888888',
    textDim:    '#555555',
    red:        '#c0392b',
    amber:      '#d4860a',
    blue:       '#2980b9',
};

const NAV = [
    { to: '/',           label: 'Dashboard',       Icon: DashIcon      },
    { to: '/chat',       label: 'AI Chat',         Icon: ChatIcon      },
    { to: '/plant-setup',label: 'My Plant',        Icon: PlantIcon     },
    { to: '/family',     label: 'Family View',     Icon: FamilyIcon    },
    { to: '/emergency',  label: 'Emergency Profile', Icon: EmergencyIcon },
];

export default function Sidebar() {
    const { user } = useUser();
    const initials = [user?.firstName?.[0], user?.lastName?.[0]]
        .filter(Boolean).join('') || 'U';

    return (
        <aside style={{
            width: 220, minWidth: 220,
            background: dark.surface,
            borderRight: `1px solid ${dark.border}`,
            display: 'flex', flexDirection: 'column',
            padding: '1.25rem 0.75rem', gap: 2,
            position: 'sticky', top: 0, height: '100vh',
        }}>

            {/* Brand */}
            <div style={{ display:'flex', alignItems:'center', gap:10,
                padding:'6px 10px', marginBottom:'1.5rem' }}>
                <div style={{
                    width:38, height:38, borderRadius:10,
                    background:dark.green, display:'flex',
                    alignItems:'center', justifyContent:'center', fontSize:20,
                }}>🌱</div>
                <span style={{ fontSize:16, fontWeight:600, color:dark.text }}>
          Sprout
        </span>
            </div>

            {/* Nav links */}
            {NAV.map(({ to, label, Icon }) => (
                <NavLink key={to} to={to} end={to === '/'}
                         style={({ isActive }) => ({
                             display:'flex', alignItems:'center', gap:10,
                             padding:'9px 12px', borderRadius:8, fontSize:14,
                             textDecoration:'none',
                             fontWeight: isActive ? 500 : 400,
                             color:      isActive ? dark.greenText : dark.textMuted,
                             background: isActive ? dark.greenDim  : 'transparent',
                             transition: 'all 0.15s',
                         })}>
                    <Icon />
                    {label}
                </NavLink>
            ))}

            {/* User row */}
            <div style={{ marginTop:'auto', paddingTop:'1rem',
                borderTop:`1px solid ${dark.border}` }}>
                <SignedIn>
                    <div style={{ display:'flex', alignItems:'center',
                        gap:10, padding:'6px 8px' }}>
                        <div style={{
                            width:36, height:36, borderRadius:'50%',
                            background:dark.green, display:'flex',
                            alignItems:'center', justifyContent:'center',
                            color:'#fff', fontSize:13, fontWeight:600, flexShrink:0,
                        }}>{initials}</div>
                        <div style={{ minWidth:0 }}>
                            <div style={{ fontSize:13, fontWeight:500, color:dark.text,
                                overflow:'hidden', textOverflow:'ellipsis',
                                whiteSpace:'nowrap' }}>
                                {user?.firstName
                                    ? `${user.firstName} ${user.lastName||''}`.trim()
                                    : 'User'}
                            </div>
                            <div style={{ fontSize:11, color:dark.textMuted,
                                overflow:'hidden', textOverflow:'ellipsis',
                                whiteSpace:'nowrap' }}>
                                {user?.primaryEmailAddress?.emailAddress}
                            </div>
                        </div>
                    </div>
                </SignedIn>
            </div>
        </aside>
    );
}

function DashIcon() {
    return (
        <svg width="15" height="15" viewBox="0 0 16 16" fill="none"
             stroke="currentColor" strokeWidth="1.5">
            <rect x="1" y="1" width="6" height="6" rx="1"/>
            <rect x="9" y="1" width="6" height="6" rx="1"/>
            <rect x="1" y="9" width="6" height="6" rx="1"/>
            <rect x="9" y="9" width="6" height="6" rx="1"/>
        </svg>
    );
}
function ChatIcon() {
    return (
        <svg width="15" height="15" viewBox="0 0 16 16" fill="none"
             stroke="currentColor" strokeWidth="1.5">
            <path d="M14 10a2 2 0 01-2 2H5l-3 3V4a2 2 0 012-2h8a2 2 0 012 2v6z"/>
        </svg>
    );
}
function PlantIcon() {
    return (
        <svg width="15" height="15" viewBox="0 0 16 16" fill="none"
             stroke="currentColor" strokeWidth="1.5">
            <circle cx="8" cy="6" r="3"/>
            <path d="M2 14c0-3.3 2.7-6 6-6s6 2.7 6 6"/>
        </svg>
    );
}
function FamilyIcon() {
    return (
        <svg width="15" height="15" viewBox="0 0 16 16" fill="none"
             stroke="currentColor" strokeWidth="1.5">
            <circle cx="5" cy="5" r="2"/>
            <circle cx="11" cy="5" r="2"/>
            <path d="M1 14c0-2.2 1.8-4 4-4s4 1.8 4 4"/>
            <path d="M9 14c0-2.2 1.8-4 4-4"/>
        </svg>
    );
}
function EmergencyIcon() {
    return (
        <svg width="15" height="15" viewBox="0 0 16 16" fill="none"
             stroke="currentColor" strokeWidth="1.5">
            <path d="M8 1l1.5 4.5H14l-3.75 2.75 1.5 4.5L8 10 4.25 12.75l1.5-4.5L2 5.5h4.5L8 1z"/>
        </svg>
    );
}
