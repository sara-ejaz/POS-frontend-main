import { Search, Settings, LogOut } from 'lucide-react';

interface NavbarProps {
  searchQuery: string;
  setSearchQuery: (val: string) => void;
  setToken: (token: string | null) => void;
}

export default function Navbar({ searchQuery, setSearchQuery, setToken }: NavbarProps) {
  const userStr = localStorage.getItem('user');
  const user = userStr ? JSON.parse(userStr) : null;
  const userName = user?.name || 'Staff Member';
  const userRole = user?.role === 'User' ? 'Cashier' : (user?.role || 'Staff');

  return (
    <header className="flex items-center justify-between px-6 py-3 bg-white border-b border-slate-200 shadow-sm z-10">
      {/* Left side: Logo */}
      <div className="flex items-center gap-2 text-[#0ea5e9]">
        <svg 
          xmlns="http://www.w3.org/2000/svg" 
          viewBox="0 0 24 24" 
          fill="none" 
          stroke="currentColor" 
          strokeWidth="2.5" 
          strokeLinecap="round" 
          strokeLinejoin="round" 
          className="w-6 h-6"
        >
          <path d="M20.38 3.46 16 2a8 8 0 0 1-8 8 3 3 0 0 0-3 3 5 5 0 0 0 5 5h12l1-9Z" />
          <path d="M16 18h.01" />
        </svg>
        <span className="text-xl font-bold text-slate-800 tracking-tight">FashionPOS</span>
      </div>

      {/* Center: Search */}
      <div className="flex-1 max-w-2xl px-8">
        <div className="relative group">
          <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400 group-focus-within:text-[#0ea5e9] transition-colors">
            <Search className="h-5 w-5" />
          </div>
          <input
            type="text"
            className="block w-full pl-11 pr-4 py-2.5 bg-slate-100 hover:bg-slate-200/50 border-none rounded-lg text-slate-700 placeholder-slate-400 focus:bg-white focus:ring-2 focus:ring-[#0ea5e9]/20 focus:outline-[#0ea5e9] transition-all text-[15px]"
            placeholder="Search products, SKU or barcode..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      {/* Right side: User & Actions */}
      <div className="flex items-center gap-6">
        <div className="flex items-center gap-3 text-right">
          <div className="hidden md:block">
            <div className="text-sm font-semibold text-slate-800">{userName}</div>
            <div className="text-xs text-slate-500">{userRole} • Active Shift</div>
          </div>
          <div className="h-10 w-10 relative rounded-full overflow-hidden border-2 border-slate-100 shadow-sm">
            <img 
              src="https://images.unsplash.com/photo-1494790108377-be9c29b29330?ixlib=rb-1.2.1&auto=format&fit=facearea&facepad=2&w=256&h=256&q=80" 
              alt={userName} 
              className="object-cover w-full h-full"
            />
          </div>
        </div>

        <div className="flex items-center gap-2 pl-2 border-l border-slate-200">
          <button className="p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-800 rounded-lg transition-colors">
            <Settings className="w-5 h-5" />
          </button>
          <button 
            onClick={() => {
              localStorage.removeItem('token');
              localStorage.removeItem('user');
              setToken(null);
            }}
            className="flex items-center gap-2 px-3 py-2 bg-slate-100 text-slate-700 hover:bg-slate-200 rounded-lg text-sm font-medium transition-colors"
          >
            <LogOut className="w-4 h-4" />
            <span className="hidden md:inline">Logout</span>
          </button>
        </div>
      </div>
    </header>
  );
}
