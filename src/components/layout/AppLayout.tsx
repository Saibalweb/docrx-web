import { PropsWithChildren } from 'react';
import { SidebarProvider, SidebarTrigger } from '@/components/ui/sidebar';
import { AppSidebar } from '@/components/navigation/AppSidebar';
import { BottomBar } from '@/components/navigation/BottomBar';
import { NavLink } from 'react-router-dom';

export default function AppLayout({ children }: PropsWithChildren) {
  return (
    <SidebarProvider>
      <div className="flex min-h-[calc(100vh-3.5rem)] w-full">
        <div className="hidden lg:block"><AppSidebar /></div>
        <main className="flex-1 container py-6">{children}</main>
      </div>
      <BottomBar />
    </SidebarProvider>
  );
}
