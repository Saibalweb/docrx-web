import { NavLink, useLocation } from "react-router-dom";
import {
  CirclePlus,
  History,
  LineChart,
  LogOut,
  UserRound,
} from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarTrigger,
  useSidebar,
} from "@/components/ui/sidebar";
import { cn } from "@/lib/utils";

const items = [
  { title: "Create", url: "/create", icon: CirclePlus },
  { title: "Recent", url: "/recent", icon: History },
  { title: "Profile", url: "/profile", icon: UserRound },
];

export function AppSidebar() {
  const { state } = useSidebar();
  const collapsed = state === "collapsed";
  const location = useLocation();
  const currentPath = location.pathname;
  const isCurrent = (path: string) =>
    currentPath === path || currentPath.startsWith(path + "/");

  return (
    <Sidebar className={collapsed ? "w-16" : "w-64"} collapsible="icon">
      <SidebarHeader>
        {!collapsed && (
          <SidebarGroupLabel className="flex justify-between text-2xl font-bold text-primary mt-2 mb-4">
            DocRx
            <SidebarTrigger className="hidden lg:inline-flex [&_svg]:size-5" />
          </SidebarGroupLabel>
        )}

        {collapsed && (
          <div className="p-2 flex justify-center">
            <SidebarTrigger
              aria-label="Open sidebar"
              className="[&_svg]:size-5"
            />
          </div>
        )}
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu>
              {items.map((item) => {
                const active = isCurrent(item.url);
                return (
                  <SidebarMenuItem key={item.title} className=" my-1">
                    <SidebarMenuButton
                      asChild
                      isActive={active}
                      className={cn(
                        "[&_svg]:size-6",
                        "data-[active=true]:border data-[active=true]:border-primary data-[active=true]:!bg-white [&[data-active=true]_*_svg]:text-primary",
                        !active && "hover:bg-muted/50 text-muted-foreground"
                      )}
                      tooltip={collapsed ? item.title : undefined}
                    >
                      <NavLink
                        to={item.url}
                        end
                        className={cn(
                          "py-5",
                          collapsed ? "justify-center items-center" : "",
                          active ? "text-primary" : "text-muted-foreground"
                        )}
                      >
                        <item.icon />
                        {!collapsed && (
                          <span className="text-lg ml-1 ">{item.title}</span>
                        )}
                      </NavLink>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter>
        <div className="p-4 flex items-center cursor-pointer">
          <LogOut className="text-destructive" />
          {!collapsed && <div className="ml-2 text-destructive text-lg">Logout</div>}
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}
