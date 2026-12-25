import { Link } from 'react-router-dom';
import { useAuth } from '../../features/auth/context/AuthContext';
import { SplitSquareVertical, Calculator } from 'lucide-react';
import ProfileDropdown from '../../features/auth/components/ProfileDropdown';

const Navbar = () => {
  const { user } = useAuth();

  return (
    <div className="sticky top-0" style={{ zIndex: 9999 }}>
      <header className="w-full bg-white/70 backdrop-blur-xl border-b border-slate-200/80 transition-all">
        <div className="w-full px-4 sm:px-10 lg:px-12 h-20 sm:h-24 flex items-center justify-between gap-2">
          <Link to="/" className="flex items-center gap-2.5 sm:gap-3.5 group min-w-0">
            <div className="w-10 h-10 sm:w-12 sm:h-12 shrink-0 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-500 flex items-center justify-center shadow-md shadow-emerald-500/20 group-hover:scale-105 transition-transform duration-200">
              <SplitSquareVertical size={22} className="text-white" />
            </div>
            <span className="text-xl sm:text-2xl md:text-3xl font-bold tracking-tight text-slate-900 truncate">
              FairShare
            </span>
          </Link>

          <div className="flex items-center gap-2 sm:gap-4 shrink-0">
            <Link
              to="/quick-split"
              className="inline-flex items-center gap-1.5 px-3 sm:px-3.5 py-2 rounded-full bg-emerald-50 hover:bg-emerald-100 text-emerald-700 text-xs sm:text-sm font-semibold whitespace-nowrap transition-colors"
            >
              <Calculator size={16} className="shrink-0" />
              <span>Quick Split</span>
            </Link>
            {user && (
              <ProfileDropdown 
                name={user.name} 
                email={user.email} 
                avatarUrl={user.avatar || user.picture} 
              />
            )}
          </div>
        </div>
      </header>
    </div>
  );
};

export default Navbar;
