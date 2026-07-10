import { useState } from 'react';
import { CirclePlus, History, LogOut, UserRound } from 'lucide-react';
import { NavLink } from 'react-router-dom';
import { LogoutModal } from './LogoutModal';

export function BottomBar() {
  const [showLogoutModal, setShowLogoutModal] = useState(false);

  const navItem = 'flex flex-col items-center justify-center gap-1 text-sm';
  const active = 'text-primary';
  const inactive = 'text-muted-foreground';

  return (
    <>
      <nav className="fixed bottom-0 inset-x-0 z-40 border-t bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 lg:hidden">
        <div className="mx-auto max-w-screen-md grid grid-cols-4 h-16">
          <NavLink
            to="/create"
            id="bottombar-create"
            className={({ isActive }) => `${navItem} ${isActive ? active : inactive}`}
          >
            <CirclePlus className="h-6 w-6" />
            <span>Create</span>
          </NavLink>

          <NavLink
            to="/recent"
            id="bottombar-recent"
            className={({ isActive }) => `${navItem} ${isActive ? active : inactive}`}
          >
            <History className="h-6 w-6" />
            <span>Recent</span>
          </NavLink>

          <NavLink
            to="/profile"
            id="bottombar-profile"
            className={({ isActive }) => `${navItem} ${isActive ? active : inactive}`}
          >
            <UserRound className="h-6 w-6" />
            <span>Profile</span>
          </NavLink>

          <button
            id="bottombar-logout-btn"
            onClick={() => setShowLogoutModal(true)}
            className={`${navItem} ${inactive} hover:text-destructive transition-colors`}
          >
            <LogOut className="h-6 w-6" />
            <span>Logout</span>
          </button>
        </div>
      </nav>

      <LogoutModal
        open={showLogoutModal}
        onClose={() => setShowLogoutModal(false)}
      />
    </>
  );
}
