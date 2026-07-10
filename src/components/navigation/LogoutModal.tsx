import { useEffect, useState } from "react";
import { LogOut, ShieldAlert } from "lucide-react";
import { signOutUser } from "@/lib/auth";
import { logout } from "@/store/authSlice";
import { useAppDispatch } from "@/store/hooks";

interface LogoutModalProps {
  open: boolean;
  onClose: () => void;
}

export function LogoutModal({ open, onClose }: LogoutModalProps) {
  const dispatch = useAppDispatch();
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  // Reset state whenever the modal opens
  useEffect(() => {
    if (open) setIsLoggingOut(false);
  }, [open]);

  // Prevent background scroll when modal is open
  useEffect(() => {
    if (open) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  if (!open) return null;

  const handleConfirm = async () => {
    setIsLoggingOut(true);
    try {
      await signOutUser();
      dispatch(logout());
    } catch (error) {
      console.error("Logout failed:", error);
      setIsLoggingOut(false);
    }
  };

  return (
    /* Backdrop */
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="logout-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
    >
      {/* Blurred overlay */}
      <div
        className="absolute inset-0 bg-black/40 backdrop-blur-sm"
        onClick={!isLoggingOut ? onClose : undefined}
      />

      {/* Modal card */}
      <div className="relative z-10 w-full max-w-sm bg-white rounded-2xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        {isLoggingOut ? (
          /* ── Logging-out state ── */
          <div className="flex flex-col items-center justify-center gap-5 px-8 py-10 text-center">
            {/* Spinner */}
            <div className="relative flex items-center justify-center h-16 w-16">
              <div className="absolute inset-0 rounded-full border-4 border-primary/20" />
              <div className="absolute inset-0 rounded-full border-4 border-t-primary border-r-transparent border-b-transparent border-l-transparent animate-spin" />
              <LogOut className="h-6 w-6 text-primary" />
            </div>
            <div>
              <h2
                id="logout-modal-title"
                className="text-lg font-semibold text-foreground"
              >
                Logging out…
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Please wait while we securely end your session.
              </p>
            </div>
          </div>
        ) : (
          /* ── Confirmation state ── */
          <>
            {/* Top accent strip */}
            <div className="h-1 w-full bg-gradient-to-r from-primary to-[hsl(var(--secondary-container))]" />

            <div className="px-6 pt-6 pb-3 flex flex-col items-center text-center gap-3">
              {/* Icon badge */}
              <div className="flex items-center justify-center h-14 w-14 rounded-full bg-destructive/10">
                <ShieldAlert className="h-7 w-7 text-destructive" />
              </div>

              <div>
                <h2
                  id="logout-modal-title"
                  className="text-lg font-semibold text-foreground"
                >
                  Sign out of DocRx?
                </h2>
                <p className="mt-1 text-sm text-muted-foreground leading-relaxed">
                  You'll be securely signed out of your session. Any unsaved
                  work may be lost.
                </p>
              </div>
            </div>

            {/* Divider */}
            <div className="h-px mx-6 bg-border" />

            {/* Action buttons */}
            <div className="flex gap-3 px-6 py-4">
              {/* Cancel */}
              <button
                id="logout-cancel-btn"
                onClick={onClose}
                className="flex-1 py-2.5 px-4 rounded-xl border border-border text-sm font-medium text-foreground bg-white hover:bg-muted/50 transition-colors duration-150"
              >
                Cancel
              </button>

              {/* Confirm */}
              <button
                id="logout-confirm-btn"
                onClick={handleConfirm}
                className="flex-1 py-2.5 px-4 rounded-xl text-sm font-semibold text-white bg-destructive hover:bg-destructive/90 active:scale-[0.97] transition-all duration-150 shadow-sm flex items-center justify-center gap-2"
              >
                <LogOut className="h-4 w-4" />
                Sign Out
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
