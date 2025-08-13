import { PropsWithChildren } from 'react';
import { SidebarProvider, SidebarTrigger } from '@/components/ui/sidebar';
import { AppSidebar } from '@/components/navigation/AppSidebar';
import { BottomBar } from '@/components/navigation/BottomBar';
import { NavLink } from 'react-router-dom';

export default function AppLayout({ children }: PropsWithChildren) {
  return (
    <SidebarProvider>
      <header className="sticky top-0 z-40 h-14 flex items-center gap-3 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 px-4">
        <SidebarTrigger className="hidden lg:inline-flex" />
        <NavLink to="/" className="hidden lg:inline-flex font-bold tracking-tight text-lg">DocRx</NavLink>
      </header>
      <div className="flex min-h-[calc(100vh-3.5rem)] w-full">
        <div className="hidden lg:block"><AppSidebar /></div>
        <main className="flex-1 container py-6">{children}</main>
      </div>
      <BottomBar />
    </SidebarProvider>
  );
}
