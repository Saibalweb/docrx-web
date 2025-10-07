import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Helmet } from "react-helmet-async";
import { NavLink, useNavigate } from "react-router-dom";

import { toast } from "@/components/ui/use-toast";
import { Toaster } from "@/components/ui/toaster";
import { Eye, EyeOff } from "lucide-react";
import { signUpUser } from "@/lib/auth";
import { login } from "@/store/authSlice";

const Signup = () => {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const navigate = useNavigate();

  const handleEmailSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    if(password !== confirmPassword){
      toast({
        title: "Error",
        description: "Passwords do not match",
        variant: "destructive",
      });
      return;
    }
    setLoading(true);
    console.log(name,email,password);
    try {
      const {user,profile} = await signUpUser(name, email, password);
      if(user){
        setLoading(false);
        toast({
          title: "Success",
          description: "Account created successfully. Please check your email to verify your account.",
        });
        console.log(JSON.stringify(user,null,2));
        login({id: user.id, email: user.email, phone: user.phone ?? undefined});
        navigate("/login");
      }
    } catch (error) {
      setLoading(false);
      toast({
        title: "Error",
        description: "An error occurred while creating your account.",
        variant: "destructive",
      });
      console.error("Signup error:", error);
    } finally {
      setLoading(false);
    }
  };

  // Google signup not implemented for custom backend
  const handleGoogleSignup = () => {
    // toast({
    //   title: "Not supported",
    //   description: "Google signup is not available.",
    //   variant: "destructive",
    // });
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-background">
      <Helmet>
        <title>Sign Up — DocRx</title>
      </Helmet>
      <div className="w-full max-w-md p-8 space-y-6 bg-white dark:bg-card rounded shadow relative">
        <h2 className="text-2xl font-bold text-center">
          Create your DocRx account
        </h2>
        <div className="absolute top-2 right-2 z-50">
          <Toaster />
        </div>
        <form className="space-y-4" onSubmit={handleEmailSignup}>
          <Input
            type="text"
            placeholder="Full Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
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
          <div className="relative">
            <Input
              type={showConfirmPassword ? "text" : "password"}
              placeholder="Confirm Password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
            />
            <button
              type="button"
              className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-muted-foreground hover:text-foreground"
              tabIndex={-1}
              onClick={() => setShowConfirmPassword((v) => !v)}
              aria-label={
                showConfirmPassword ? "Hide password" : "Show password"
              }
            >
              {showConfirmPassword ? <Eye size={20} /> : <EyeOff size={20} />}
            </button>
          </div>
          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? "Signing up..." : "Sign Up"}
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
          onClick={handleGoogleSignup}
        >
          <img src="/google.svg" alt="Google" className="w-5 h-5" />
          Continue with Google
        </Button>
        <p className="text-center text-sm text-muted-foreground mt-4">
          Already have an account?{" "}
          <NavLink to="/login" className="text-primary underline">
            Sign in
          </NavLink>
        </p>
      </div>
    </div>
  );
};

export default Signup;
