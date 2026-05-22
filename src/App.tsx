import { BrowserRouter, Routes, Route, useNavigate, Navigate } from 'react-router-dom';
import { useState } from 'react';
import AdminApp from './admin/App';
import CashierApp from './cashier/App';
import DashboardApp from './dashboard/App';
import SuperAdminApp from './super-admin/App';
import HelperRoot from './helper/Root';
import { Globe, Check } from 'lucide-react';
import { useTranslation } from './hooks/useTranslation';

function MainLogin() {
  const navigate = useNavigate();
  const { t, lang, changeLanguage } = useTranslation();
  const [hoveredGroup, setHoveredGroup] = useState<string | null>(null);
  const [showLang, setShowLang] = useState(false);

  return (
    <div
      className="min-h-screen relative overflow-hidden font-sans"
      style={{ background: 'linear-gradient(135deg, #fff5f5 0%, #fff 50%, #fff5f5 100%)' }}
    >
      {/* Decorative blobs */}
      <div style={{
        position:'absolute', top:'-12%', left:'-8%',
        width:'500px', height:'500px',
        background:'rgba(209,56,56,0.08)', borderRadius:'50%', filter:'blur(60px)',
        pointerEvents: 'none'
      }} />
      <div style={{
        position:'absolute', bottom:'-12%', right:'-8%',
        width:'500px', height:'500px',
        background:'rgba(209,56,56,0.06)', borderRadius:'50%', filter:'blur(60px)',
        pointerEvents: 'none'
      }} />

      {/* Top bar */}
      <header className="relative z-50 flex items-center justify-between px-8 py-6">
        <div className="flex items-center gap-3">
          <div style={{
            width:'40px', height:'40px', borderRadius:'12px',
            background:'#d33a38', display:'flex', alignItems:'center', justifyContent:'center'
          }}>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="white">
              <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2Zm-1 17.93c-3.95-.49-7-3.85-7-7.93 0-.62.08-1.21.21-1.79L9 15v1c0 1.1.9 2 2 2v1.93Zm6.9-2.54c-.26-.81-1-1.39-1.9-1.39h-1v-3c0-.55-.45-1-1-1H8v-2h2c.55 0 1-.45 1-1V7h2c1.1 0 2-.9 2-2v-.41c2.93 1.19 5 4.06 5 7.41 0 2.08-.8 3.97-2.1 5.39Z"/>
            </svg>
          </div>
          <span style={{ fontWeight:800, fontSize:'20px', color:'#1a1a1a', letterSpacing:'-0.5px' }}>
            Fashion<span style={{ color:'#d33a38' }}>POS</span>
          </span>
        </div>
        <div style={{
          padding:'6px 16px', borderRadius:'999px',
          border:'1px solid #fecaca', background:'rgba(255,255,255,0.8)',
          fontSize:'11px', fontWeight:700, color:'#d33a38',
          textTransform:'uppercase', letterSpacing:'0.15em'
        }}>
          v3.0 Secure
        </div>

        {/* Language Switcher */}
        <div className="relative">
          <button
            onClick={() => setShowLang(!showLang)}
            className="flex items-center gap-2 px-4 py-2 bg-white rounded-full shadow-lg border border-gray-100 hover:border-[#d33a38] transition-all group"
          >
            <Globe className="w-4 h-4 text-[#d33a38]" />
            <span className="text-sm font-bold text-gray-700">{lang === 'en' ? 'English' : lang === 'ur' ? 'اردو' : 'العربية'}</span>
          </button>

          {showLang && (
            <div className="absolute right-0 mt-2 w-40 bg-white rounded-2xl shadow-xl border border-gray-100 py-2 overflow-hidden animate-in fade-in slide-in-from-top-2 z-60">
              {[
                { code: 'en', label: 'English' },
                { code: 'ur', label: 'اردو' },
                { code: 'ar', label: 'العربية' }
              ].map(l => (
                <button
                  key={l.code}
                  onClick={() => { changeLanguage(l.code as any); setShowLang(false); }}
                  className="w-full px-4 py-2.5 text-left text-sm font-bold text-gray-700 hover:bg-gray-50 flex items-center justify-between"
                >
                  {l.label}
                  {lang === l.code && <Check className="w-4 h-4 text-[#d33a38]" />}
                </button>
              ))}
            </div>
          )}
        </div>
      </header>

      {/* Hero */}
      <div className="relative z-10 text-center pt-10 pb-14 px-4">
        <div style={{
          display:'inline-block', padding:'5px 18px', borderRadius:'999px',
          background:'rgba(211,58,56,0.08)', border:'1px solid rgba(211,58,56,0.15)',
          fontSize:'11px', fontWeight:800, color:'#d33a38',
          textTransform:'uppercase', letterSpacing:'0.2em', marginBottom:'20px'
        }}>
          {t('select_workspace')}
        </div>
        <h1 style={{
          fontSize:'clamp(36px, 5vw, 58px)', fontWeight:900,
          color:'#111', letterSpacing:'-1.5px', lineHeight:'1.1',
          marginBottom:'16px'
        }}>
          {t('who_are_you').split('?')[0]} <span style={{ color:'#d33a38' }}>{lang === 'ur' ? 'کون ہیں؟' : lang === 'ar' ? 'من أنت؟' : 'today?'}</span>
        </h1>
        <p style={{ color:'#6b7280', fontSize:'16px', fontWeight:500, maxWidth:'480px', margin:'0 auto' }}>
          {t('choose_portal_desc')}
        </p>
      </div>

      {/* Cards */}
      <div className="relative z-10 px-4 pb-16" style={{ maxWidth:'1000px', margin:'0 auto' }}>
        <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit, minmax(280px, 1fr))', gap:'24px' }}>

          {/* ADMIN CARD */}
          <div
            style={{
              background:'#fff', borderRadius:'32px',
              border:'2px solid transparent',
              boxShadow:'0 8px 40px rgba(211,58,56,0.08)',
              padding:'40px 36px', cursor:'pointer', transition:'all 0.3s ease',
              borderColor: hoveredGroup === 'admin' ? '#d33a38' : 'transparent',
              transform: hoveredGroup === 'admin' ? 'translateY(-4px)' : 'translateY(0)',
            }}
            onMouseEnter={() => setHoveredGroup('admin')}
            onMouseLeave={() => setHoveredGroup(null)}
          >
            <div style={{
              width:'64px', height:'64px', borderRadius:'20px',
              background: hoveredGroup === 'admin' ? '#d33a38' : '#fff5f5',
              display:'flex', alignItems:'center', justifyContent:'center',
              marginBottom:'24px', transition:'background 0.3s ease'
            }}>
              <svg width="30" height="30" viewBox="0 0 24 24" fill={hoveredGroup === 'admin' ? 'white' : '#d33a38'}>
                <path d="M12 1L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4z"/>
              </svg>
            </div>
            <h2 style={{ fontSize:'24px', fontWeight:900, color:'#111', marginBottom:'8px' }}>{t('administration')}</h2>
            <p style={{ color:'#9ca3af', fontSize:'14px', fontWeight:500, marginBottom:'28px', lineHeight:'1.6' }}>
              {t('management_portal_desc')}
            </p>
            <div style={{ display:'flex', flexDirection:'column', gap:'12px' }}>
              <button
                onClick={() => { localStorage.removeItem('token'); localStorage.removeItem('user'); navigate('/super-admin'); }}
                style={{
                  width:'100%', padding:'14px 20px', borderRadius:'16px',
                  background:'#d33a38', color:'white', border:'none',
                  fontSize:'13px', fontWeight:800, cursor:'pointer',
                  letterSpacing:'0.05em', textTransform:'uppercase',
                  boxShadow:'0 4px 16px rgba(211,58,56,0.3)',
                  transition:'all 0.2s', display:'flex', alignItems:'center', justifyContent:'space-between'
                }}
                 onMouseEnter={e => (e.currentTarget.style.background='#b82f2f')}
                onMouseLeave={e => (e.currentTarget.style.background='#d33a38')}
              >
                <span>🛡 {t('super_admin_btn')}</span>
                <span style={{ opacity:0.7, fontSize:'18px' }}>→</span>
              </button>
              <button
                onClick={() => { localStorage.removeItem('token'); localStorage.removeItem('user'); navigate('/admin'); }}
                style={{
                  width:'100%', padding:'14px 20px', borderRadius:'16px',
                  background:'transparent', color:'#d33a38',
                  border:'2px solid #fecaca',
                  fontSize:'13px', fontWeight:800, cursor:'pointer',
                  letterSpacing:'0.05em', textTransform:'uppercase',
                  transition:'all 0.2s', display:'flex', alignItems:'center', justifyContent:'space-between'
                }}
                onMouseEnter={e => { e.currentTarget.style.background='#fff5f5'; e.currentTarget.style.borderColor='#d33a38'; }}
                onMouseLeave={e => { e.currentTarget.style.background='transparent'; e.currentTarget.style.borderColor='#fecaca'; }}
              >
                <span>⚙️ {t('admin_panel_btn')}</span>
                <span style={{ opacity:0.5, fontSize:'18px' }}>→</span>
              </button>
            </div>
          </div>

          {/* STAFF CARD */}
          <div
            style={{
              background:'#fff', borderRadius:'32px',
              border:'2px solid transparent',
              boxShadow:'0 8px 40px rgba(211,58,56,0.08)',
              padding:'40px 36px', cursor:'pointer', transition:'all 0.3s ease',
              borderColor: hoveredGroup === 'staff' ? '#d33a38' : 'transparent',
              transform: hoveredGroup === 'staff' ? 'translateY(-4px)' : 'translateY(0)',
            }}
            onMouseEnter={() => setHoveredGroup('staff')}
            onMouseLeave={() => setHoveredGroup(null)}
          >
            <div style={{
              width:'64px', height:'64px', borderRadius:'20px',
              background: hoveredGroup === 'staff' ? '#d33a38' : '#fff5f5',
              display:'flex', alignItems:'center', justifyContent:'center',
              marginBottom:'24px', transition:'background 0.3s ease'
            }}>
              <svg width="30" height="30" viewBox="0 0 24 24" fill={hoveredGroup === 'staff' ? 'white' : '#d33a38'}>
                <path d="M16 11c1.66 0 2.99-1.34 2.99-3S17.66 5 16 5c-1.66 0-3 1.34-3 3s1.34 3 3 3zm-8 0c1.66 0 2.99-1.34 2.99-3S9.66 5 8 5C6.34 5 5 6.34 5 8s1.34 3 3 3zm0 2c-2.33 0-7 1.17-7 3.5V19h14v-2.5c0-2.33-4.67-3.5-7-3.5zm8 0c-.29 0-.62.02-.97.05 1.16.84 1.97 1.97 1.97 3.45V19h6v-2.5c0-2.33-4.67-3.5-7-3.5z"/>
              </svg>
            </div>
            <h2 style={{ fontSize:'24px', fontWeight:900, color:'#111', marginBottom:'8px' }}>{t('operations_staff')}</h2>
            <p style={{ color:'#9ca3af', fontSize:'14px', fontWeight:500, marginBottom:'28px', lineHeight:'1.6' }}>
              {t('daily_ops_desc')}
            </p>
            <div style={{ display:'flex', flexDirection:'column', gap:'12px' }}>
              <button
                onClick={() => { localStorage.removeItem('token'); localStorage.removeItem('user'); navigate('/cashier'); }}
                style={{
                  width:'100%', padding:'14px 20px', borderRadius:'16px',
                  background:'#d33a38', color:'white', border:'none',
                  fontSize:'13px', fontWeight:800, cursor:'pointer',
                  letterSpacing:'0.05em', textTransform:'uppercase',
                  boxShadow:'0 4px 16px rgba(211,58,56,0.3)',
                  transition:'all 0.2s', display:'flex', alignItems:'center', justifyContent:'space-between'
                }}
                 onMouseEnter={e => (e.currentTarget.style.background='#b82f2f')}
                onMouseLeave={e => (e.currentTarget.style.background='#d33a38')}
              >
                <span>🛒 {t('cashier_terminal_btn')}</span>
                <span style={{ opacity:0.7, fontSize:'18px' }}>→</span>
              </button>
              <button
                onClick={() => navigate('/helper')}
                style={{
                  width:'100%', padding:'14px 20px', borderRadius:'16px',
                  background:'transparent', color:'#d33a38',
                  border:'2px solid #fecaca',
                  fontSize:'13px', fontWeight:800, cursor:'pointer',
                  letterSpacing:'0.05em', textTransform:'uppercase',
                  transition:'all 0.2s', display:'flex', alignItems:'center', 
                  justifyContent:'space-between'
                }}
                onMouseEnter={e => { e.currentTarget.style.background='#fff5f5'; e.currentTarget.style.borderColor='#d33a38'; }}
                onMouseLeave={e => { e.currentTarget.style.background='transparent'; e.currentTarget.style.borderColor='#fecaca'; }}
              >
                <span>📦 {t('inventory_helper_btn')}</span>
                <span style={{ opacity:0.5, fontSize:'18px' }}>→</span>
              </button>
            </div>
          </div>

        </div>
      </div>

      {/* Footer */}
      <div className="relative z-10 text-center pb-8">
        <p style={{ color:'#d1d5db', fontSize:'11px', fontWeight:700, textTransform:'uppercase', letterSpacing:'0.2em' }}>
          FashionPOS • Secure Session • v3.0
        </p>
      </div>
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<MainLogin />} />
        <Route path="/admin/*" element={<AdminApp />} />
        <Route path="/cashier/*" element={<CashierApp />} />
        <Route path="/helper/*" element={<HelperRoot />} />
        <Route path="/dashboard/*" element={<DashboardApp />} />
        <Route path="/super-admin/*" element={<SuperAdminApp />} />
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
