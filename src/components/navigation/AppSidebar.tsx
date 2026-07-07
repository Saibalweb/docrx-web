import { NavLink, useLocation } from "react-router-dom";
import {
  CirclePlus,
  History,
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
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { useAppSelector, useAppDispatch } from "@/store/hooks";
import { signOutUser } from "@/lib/auth";
import { logout } from "@/store/authSlice";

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
  
  const dispatch = useAppDispatch();
  const user = useAppSelector((state) => state.auth.user);
  const userInfo = useAppSelector((state) => state.auth.userInfo);

  const isCurrent = (path: string) =>
    currentPath === path || currentPath.startsWith(path + "/");

  const getInitials = (name?: string) => {
    if (!name) return "Dr";
    const parts = name.trim().split(/\s+/);
    if (parts.length >= 2) {
      return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
    }
    return name.slice(0, 2).toUpperCase();
  };

  const handleLogout = async () => {
    try {
      await signOutUser();
      dispatch(logout());
    } catch (error) {
      console.error("Logout failed:", error);
    }
  };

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
      <SidebarFooter className="border-t border-sidebar-border bg-sidebar">
        {user && (
          <div
            className={cn(
              "flex items-center gap-3 transition-all",
              collapsed ? "justify-center p-3" : "px-4 py-3"
            )}
          >
            <Avatar className="h-10 w-10 border border-primary/10 shadow-sm shrink-0">
              <AvatarFallback className="bg-primary/5 text-primary font-semibold text-sm">
                {getInitials(userInfo?.name)}
              </AvatarFallback>
            </Avatar>
            {!collapsed && (
              <div className="flex flex-col min-w-0 flex-1">
                <span className="text-sm font-semibold text-foreground truncate">
                  {userInfo?.name || "Doctor"}
                </span>
                <span className="text-xs text-muted-foreground truncate">
                  {user.email}
                </span>
              </div>
            )}
          </div>
        )}
        <div
          onClick={handleLogout}
          className={cn(
            "flex items-center cursor-pointer hover:bg-destructive/10 text-destructive transition-all duration-200 rounded-md",
            collapsed ? "justify-center p-3 m-2" : "p-3 mx-4 mb-4 mt-1 gap-3"
          )}
        >
          <LogOut className="w-5 h-5 shrink-0" />
          {!collapsed && <span className="text-sm font-medium">Logout</span>}
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}
