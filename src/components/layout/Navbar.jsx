import { useAuth } from '../../context/AuthContext';

const Navbar = ({ onProfileOpen }) => {
  const { user, isOwner } = useAuth();
  const scrollTo = (id) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });

  return (
    <nav className="glass-card sticky top-0 z-40 px-6 py-4 flex items-center justify-between shadow-md">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-full gold-grad flex items-center justify-center">
          <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 24 24">
            <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>
          </svg>
        </div>
        <span className="font-display text-xl font-bold text-gray-800">Wedding Memories</span>
      </div>

      <div className="flex items-center gap-4">
        <div className="hidden md:flex items-center gap-6">
          {['home','video','photos'].map(sec => (
            <button key={sec} onClick={() => scrollTo(sec)}
              className="text-gray-600 hover:text-amber-600 font-ui text-sm font-medium transition-colors capitalize">
              {sec}
            </button>
          ))}
          {isOwner && (
            <button onClick={() => scrollTo('guests')}
              className="text-gray-600 hover:text-amber-600 font-ui text-sm font-medium transition-colors">
              Guests
            </button>
          )}
        </div>

        <button onClick={onProfileOpen} className="relative group">
          <div className="w-11 h-11 rounded-full border-2 border-amber-400 overflow-hidden bg-amber-50 flex items-center justify-center hover:border-amber-600 transition-all shadow-md">
            {user?.profilePhotoURL
              ? <img src={user.profilePhotoURL} className="w-full h-full object-cover" alt="profile"/>
              : <svg className="w-6 h-6 text-amber-400" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 3c1.66 0 3 1.34 3 3s-1.34 3-3 3-3-1.34-3-3 1.34-3 3-3zm0 14.2c-2.5 0-4.71-1.28-6-3.22.03-1.99 4-3.08 6-3.08 1.99 0 5.97 1.09 6 3.08-1.29 1.94-3.5 3.22-6 3.22z"/>
                </svg>
            }
          </div>
          <div className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 bg-green-500 rounded-full border-2 border-white"></div>
        </button>
      </div>
    </nav>
  );
};

export default Navbar;
