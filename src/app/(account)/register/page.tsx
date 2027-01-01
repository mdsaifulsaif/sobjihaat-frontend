"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import { toast } from "react-hot-toast";
import { FiArrowRight } from "react-icons/fi";
import { FcGoogle } from "react-icons/fc";
import { useRegisterMutation } from "@/redux/api/authApi";

const RegisterPage = () => {
  const router = useRouter();
  const [register, { isLoading }] = useRegisterMutation();
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({ firstName: "", lastName: "", email: "", phone: "", password: "" });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const phone = formData.phone.replace(/\D/g, "").replace(/^880/, "0");
    if (!/^01\d{9}$/.test(phone)) return toast.error("Enter a valid phone number, e.g. 01XXXXXXXXX");
    if (formData.password.length < 8) return toast.error("Password must be at least 8 characters");

    try {
      await register({
        firstName: formData.firstName.trim(),
        lastName: formData.lastName.trim(),
        email: formData.email.trim(),
        phoneNumber: phone,
        password: formData.password,
      }).unwrap();
      toast.success("Account created! Enter the 6-digit code we sent to your email.", { duration: 5000 });
      router.push(`/verify-email?email=${encodeURIComponent(formData.email.trim())}`);
    } catch (err: any) {
      toast.error(err?.data?.message || "Registration failed. Try again.");
    }
  };

  return (
    <>
      <div className="mm-eyebrow">Get started</div>
      <h1 className="mm-serif mm-auth-h">Create your account</h1>
      <p className="mm-auth-sub">Join to save your address, track orders and get member-only deals.</p>

      <button type="button" className="mm-auth-google" onClick={() => signIn("google", { callbackUrl: "/" })}>
        <FcGoogle size={22} aria-hidden="true" />
        Sign up with Google
      </button>
      <div className="mm-auth-or">or continue with email</div>

      <form onSubmit={handleSubmit} className="mm-auth-form">
        <div className="mm-auth-row">
          <div>
            <label htmlFor="reg-first" className="mm-label">First name</label>
            <input id="reg-first" className="mm-field" name="firstName" required autoComplete="given-name" value={formData.firstName} onChange={handleChange} placeholder="e.g. Rafi" />
          </div>
          <div>
            <label htmlFor="reg-last" className="mm-label">Last name</label>
            <input id="reg-last" className="mm-field" name="lastName" required autoComplete="family-name" value={formData.lastName} onChange={handleChange} placeholder="e.g. Ahmed" />
          </div>
        </div>
        <div>
          <label htmlFor="reg-phone" className="mm-label">Phone number</label>
          <div className="mm-auth-pre">
            <span>+88</span>
            <input id="reg-phone" type="tel" name="phone" required inputMode="numeric" autoComplete="tel-national" value={formData.phone} onChange={handleChange} placeholder="01XXXXXXXXX" />
          </div>
        </div>
        <div>
          <label htmlFor="reg-email" className="mm-label">
            <span>Email</span>
            <span className="mm-cap" style={{ fontWeight: 400 }}>We&apos;ll send a code to verify it</span>
          </label>
          <input id="reg-email" className="mm-field" type="email" name="email" required autoComplete="email" value={formData.email} onChange={handleChange} placeholder="you@example.com" />
        </div>
        <div>
          <label htmlFor="reg-password" className="mm-label">Password</label>
          <div className="mm-auth-pw">
            <input id="reg-password" className="mm-field" type={showPassword ? "text" : "password"} name="password" required minLength={8} autoComplete="new-password" value={formData.password} onChange={handleChange} placeholder="At least 8 characters" />
            <button type="button" onClick={() => setShowPassword((s) => !s)} aria-label={showPassword ? "Hide password" : "Show password"}>
              {showPassword ? "Hide" : "Show"}
            </button>
          </div>
          <span className="mm-cap" style={{ display: "block", marginTop: 8 }}>Use 8 or more characters with a mix of letters and numbers.</span>
        </div>
        <label className="mm-auth-chk">
          <input type="checkbox" required />
          <span>I agree to the <Link href="/terms" className="mm-auth-lnk">Terms</Link> and <Link href="/privacy" className="mm-auth-lnk">Privacy policy</Link></span>
        </label>
        <button type="submit" className="mm-btn mm-btn-d" style={{ width: "100%", minHeight: 54 }} disabled={isLoading}>
          {isLoading ? "Creating account…" : <>Create account<FiArrowRight size={18} aria-hidden="true" /></>}
        </button>
      </form>

      <p className="mm-auth-foot">
        Already have an account? <Link href="/login" className="mm-auth-lnk">Log in</Link>
      </p>
    </>
  );
};

export default RegisterPage;
