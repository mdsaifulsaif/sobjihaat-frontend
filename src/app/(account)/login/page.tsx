"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import { toast } from "react-hot-toast";
import { FiArrowRight } from "react-icons/fi";
import { FcGoogle } from "react-icons/fc";
import { useStoreSettings } from "@/components/providers/StoreSettingsProvider";

const LoginPage = () => {
  const store = useStoreSettings();
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({ email: "", password: "" });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    const res = await signIn("credentials", {
      email: formData.email,
      password: formData.password,
      redirect: false,
    });
    setIsLoading(false);

    if (res?.error) {
      const errorMessage = res.error !== "CredentialsSignin" ? res.error : "Invalid email or password";
      toast.error(errorMessage);
      if (errorMessage.toLowerCase().includes("verify your email")) {
        setTimeout(() => router.push(`/verify-email?email=${encodeURIComponent(formData.email)}`), 1500);
      }
      return;
    }

    toast.success("Welcome back!");
    router.push("/");
    router.refresh();
  };

  return (
    <>
      <div className="mm-eyebrow">Welcome back</div>
      <h1 className="mm-serif mm-auth-h">Log in to your account</h1>
      <p className="mm-auth-sub">Track orders, reorder favourites and check out faster.</p>

      <button type="button" className="mm-auth-google" onClick={() => signIn("google", { callbackUrl: "/" })}>
        <FcGoogle size={22} aria-hidden="true" />
        Continue with Google
      </button>
      <div className="mm-auth-or">or continue with email</div>

      <form onSubmit={handleSubmit} className="mm-auth-form">
        <div>
          <label htmlFor="login-email" className="mm-label">Email</label>
          <input id="login-email" className="mm-field" type="email" name="email" required autoComplete="email" value={formData.email} onChange={handleChange} placeholder="you@example.com" />
        </div>
        <div>
          <label htmlFor="login-password" className="mm-label">
            <span>Password</span>
            <Link href="/forgot-password" className="mm-auth-lnk" style={{ fontSize: 14, borderBottom: 0 }}>Forgot password?</Link>
          </label>
          <div className="mm-auth-pw">
            <input id="login-password" className="mm-field" type={showPassword ? "text" : "password"} name="password" required autoComplete="current-password" value={formData.password} onChange={handleChange} placeholder="Enter your password" />
            <button type="button" onClick={() => setShowPassword((s) => !s)} aria-label={showPassword ? "Hide password" : "Show password"}>
              {showPassword ? "Hide" : "Show"}
            </button>
          </div>
        </div>
        <button type="submit" className="mm-btn mm-btn-d" style={{ width: "100%", minHeight: 54 }} disabled={isLoading}>
          {isLoading ? "Logging in…" : <>Log in<FiArrowRight size={18} aria-hidden="true" /></>}
        </button>
      </form>

      <p className="mm-auth-foot">
        New to {store.siteName}? <Link href="/register" className="mm-auth-lnk">Create an account</Link>
      </p>
    </>
  );
};

export default LoginPage;
