import { CirclePlus, History, LineChart, UserRound } from 'lucide-react';
import { NavLink } from 'react-router-dom';

export function BottomBar() {
  const navItem = 'flex flex-col items-center justify-center gap-1 text-sm';
  const active = 'text-primary';
  const inactive = 'text-muted-foreground';

  return (
    <nav className="fixed bottom-0 inset-x-0 z-40 border-t bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 lg:hidden">
      <div className="mx-auto max-w-screen-md grid grid-cols-4 h-16">
        <NavLink to="/create" className={({isActive}) => `${navItem} ${isActive ? active : inactive}`}>
          <CirclePlus className="h-6 w-6" />
          <span>Create</span>
        </NavLink>
        <NavLink to="/history" className={({isActive}) => `${navItem} ${isActive ? active : inactive}`}>
          <History className="h-6 w-6" />
          <span>History</span>
        </NavLink>
        <NavLink to="/analytics" className={({isActive}) => `${navItem} ${isActive ? active : inactive}`}>
          <LineChart className="h-6 w-6" />
          <span>Analytics</span>
        </NavLink>
        <NavLink to="/profile" className={({isActive}) => `${navItem} ${isActive ? active : inactive}`}>
          <UserRound className="h-6 w-6" />
          <span>Profile</span>
        </NavLink>
      </div>
    </nav>
  );
}
