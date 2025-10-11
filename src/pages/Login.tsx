import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { EyeIcon } from "@/components/ui/eye-icon";
import { Eye, EyeOff } from "lucide-react";
import { Helmet } from "react-helmet-async";
import { NavLink, useNavigate } from "react-router-dom";
import { toast } from "@/components/ui/use-toast";
import { Toaster } from "@/components/ui/toaster";
import { signInUser } from "@/lib/auth";
import { addUserInfo, login } from "@/store/authSlice";
import { add, set } from "date-fns";
import { json } from "stream/consumers";

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();

  const handleEmailLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { user, profile } = await signInUser(email, password);
      console.log("user", user, "profile", profile);
      if (user) {``
        toast({
          title: "Success",
          description: "Logged in successfully.",
        });
        login({
          id: user.id,
          email: user.email,
          phone: user.phone ?? undefined,
        });
      }else{
        throw new Error("No user returned");
      }
      if (profile) {
        addUserInfo(profile);
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "An error occurred while logging in.",
        variant: "destructive",
      });
      console.error("Login error:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = () => {
    // toast({
    //   title: "Not supported",
    //   description: "Google login is not available.",
    //   variant: "destructive",
    // });
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-background">
      <Helmet>
        <title>Login — DocRx</title>
      </Helmet>
      <div className="w-full max-w-md p-8 space-y-6 bg-white dark:bg-card rounded shadow relative">
        <h2 className="text-2xl font-bold text-center">Sign in to DocRx</h2>
        <div className="absolute top-2 right-2 z-50">
          <Toaster />
        </div>
        <form className="space-y-4" onSubmit={handleEmailLogin}>
          <Input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <div className="relative">
            <Input
              type={showPassword ? "text" : "password"}
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
            <button
              type="button"
              className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-muted-foreground hover:text-foreground"
              tabIndex={-1}
              onClick={() => setShowPassword((v) => !v)}
              aria-label={showPassword ? "Hide password" : "Show password"}
            >
              {showPassword ? <Eye size={20} /> : <EyeOff size={20} />}
            </button>
          </div>
          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? "Signing in..." : "Sign In"}
          </Button>
        </form>
        <div className="flex items-center gap-2 my-4">
          <div className="flex-1 h-px bg-muted" />
          <span className="text-xs text-muted-foreground">OR</span>
          <div className="flex-1 h-px bg-muted" />
        </div>
        <Button
          variant="outline"
          className="w-full flex items-center justify-center gap-2"
          onClick={handleGoogleLogin}
        >
          <img src="/google.svg" alt="Google" className="w-5 h-5" />
          Continue with Google
        </Button>
        <p className="text-center text-sm text-muted-foreground mt-4">
          Don&apos;t have an account?{" "}
          <NavLink to="/signup" className="text-primary underline">
            Sign up
          </NavLink>
        </p>
      </div>
    </div>
  );
};

export default Login;
