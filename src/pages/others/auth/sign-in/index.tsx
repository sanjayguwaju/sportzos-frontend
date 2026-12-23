import { useState } from "react";
import { Link, useNavigate } from "react-router";
import toast from "react-hot-toast";
import { authApi } from "@/api/services";
import { useAuth } from "@/contexts";
import { ChevronLeftIcon } from "@/icons";
import { cn } from "@/utils";
import SignInFormFields from "./form";
import SignInHeader from "./header";

export default function SignIn() {
  const { loginWithOtp } = useAuth();
  const navigate = useNavigate();
  const [otpMode, setOtpMode] = useState(false);
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [sendingOtp, setSendingOtp] = useState(false);

  const handleSendOtp = async () => {
    if (!phone.trim()) return toast.error("Enter your phone number");
    setSendingOtp(true);
    try {
      const res = await authApi.sendOtp(phone.trim());
      setOtpSent(true);
      const devOtp = res.data?.data?.devOtp;
      toast.success(devOtp ? `OTP sent (Dev OTP: ${devOtp})` : "OTP sent to your phone");
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Failed to send OTP");
    } finally {
      setSendingOtp(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await loginWithOtp(phone.trim(), otp.trim());
      toast.success("Signed in with Phone OTP");
      navigate("/dashboard");
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Invalid OTP");
    }
  };

  return (
    <div className={cn("flex w-full flex-1 flex-col lg:w-1/2")}>
      <div className="mx-auto mb-5 w-full max-w-md sm:pt-10">
        <Link
          to="/"
          className="inline-flex items-center text-sm text-gray-500 transition-colors hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300"
        >
          <ChevronLeftIcon className="rtl:rotate-180" />
          Back to home
        </Link>
      </div>

      <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center">
        <div>
          <SignInHeader />

          <div>
            <div className="mb-5 flex gap-2 rounded-lg bg-gray-100 p-1 text-xs font-medium dark:bg-gray-800">
              <button
                type="button"
                onClick={() => setOtpMode(false)}
                className={cn(
                  "flex-1 rounded-md py-2 transition",
                  !otpMode
                    ? "bg-white text-gray-900 shadow-xs dark:bg-gray-900 dark:text-white"
                    : "text-gray-500"
                )}
              >
                Email &amp; Password
              </button>
              <button
                type="button"
                onClick={() => setOtpMode(true)}
                className={cn(
                  "flex-1 rounded-md py-2 transition",
                  otpMode
                    ? "bg-white text-gray-900 shadow-xs dark:bg-gray-900 dark:text-white"
                    : "text-gray-500"
                )}
              >
                Phone OTP
              </button>
            </div>

            {!otpMode ? (
              <SignInFormFields onSwitchToOtp={() => setOtpMode(true)} />
            ) : (
              <form onSubmit={handleVerifyOtp} className="space-y-4">
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">
                    Phone Number
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      required
                      placeholder="9800000005"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="flex-1 rounded-lg border border-gray-300 px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-900 dark:text-white"
                    />
                    <button
                      type="button"
                      disabled={sendingOtp}
                      onClick={handleSendOtp}
                      className="rounded-lg bg-gray-900 px-3.5 py-2 text-xs font-semibold text-white disabled:opacity-50 dark:bg-gray-700"
                    >
                      {sendingOtp ? "Sending..." : otpSent ? "Resend" : "Send OTP"}
                    </button>
                  </div>
                </div>
                {otpSent && (
                  <div>
                    <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">
                      6-Digit OTP
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="Enter 6-digit OTP"
                      value={otp}
                      onChange={(e) => setOtp(e.target.value)}
                      className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-900 dark:text-white"
                    />
                  </div>
                )}
                <button
                  type="submit"
                  disabled={!otpSent}
                  className="w-full rounded-lg bg-brand-500 py-2.5 text-sm font-semibold text-white hover:bg-brand-600 disabled:opacity-50"
                >
                  Verify &amp; Sign In
                </button>
              </form>
            )}

            <div className="mt-5">
              <p className="text-center text-sm font-normal text-gray-700 sm:text-start dark:text-gray-400">
                Don&apos;t have an account?{" "}
                <Link to="/signup" className="text-brand-500 hover:text-brand-600 dark:text-brand-400">
                  Sign Up
                </Link>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
