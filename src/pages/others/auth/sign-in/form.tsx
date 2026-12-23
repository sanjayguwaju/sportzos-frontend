import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@/components/ui/input-group";
import { EyeCloseIcon, EyeIcon } from "@/icons";
import { useAuth } from "@/contexts";
import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import toast from "react-hot-toast";
import { useNavigate } from "react-router";
import { signInSchema, type SignInFormData } from "./schema";

const TEST_ACCOUNTS = [
  { role: "Admin", email: "admin@sme.com", password: "password123" },
  { role: "Venue Owner", email: "owner@sme.com", password: "password123" },
  { role: "Coach", email: "coach@sme.com", password: "password123" },
  { role: "Organizer", email: "organizer@sme.com", password: "password123" },
  { role: "Player", email: "player@sme.com", password: "password123" },
];

export default function SignInFormFields({ onSwitchToOtp }: { onSwitchToOtp?: () => void }) {
  const [showPassword, setShowPassword] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    setValue,
    control,
    formState: { errors, isSubmitting },
  } = useForm<SignInFormData>({
    resolver: zodResolver(signInSchema),
    defaultValues: {
      email: "admin@sme.com",
      password: "password123",
      keepLoggedIn: false,
    },
    mode: "onTouched",
  });

  const handleFormSubmit = async (data: SignInFormData) => {
    try {
      await login(data.email, data.password);
      toast.success("Signed in successfully");
      navigate("/dashboard");
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Invalid email or password");
    }
  };

  return (
    <form
      onSubmit={handleSubmit(handleFormSubmit)}
      className="space-y-5"
      noValidate
    >
      <Field data-invalid={Boolean(errors.email)}>
        <FieldLabel className="mb-1.5 block">
          Email <span className="text-red-500">*</span>
        </FieldLabel>
        <Input
          {...register("email")}
          type="email"
          placeholder="info@gmail.com"
          aria-invalid={errors.email ? "true" : undefined}
        />
        <FieldError errors={[errors.email]} />
      </Field>

      <Field data-invalid={Boolean(errors.password)}>
        <FieldLabel className="mb-1.5 block">
          Password <span className="text-red-500">*</span>
        </FieldLabel>
        <InputGroup>
          <InputGroupInput
            {...register("password")}
            type={showPassword ? "text" : "password"}
            placeholder="Enter your password"
            aria-invalid={errors.password ? "true" : undefined}
          />
          <InputGroupAddon align="inline-end">
            <InputGroupButton
              size="icon-xs"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="text-gray-500 dark:text-gray-400"
            >
              {showPassword ? (
                <EyeIcon className="text-current" />
              ) : (
                <EyeCloseIcon className="text-current" />
              )}
            </InputGroupButton>
          </InputGroupAddon>
        </InputGroup>
        <FieldError errors={[errors.password]} />
      </Field>

      <div className="flex items-center justify-between">
        <Field orientation="horizontal" className="w-auto items-center gap-3">
          <Controller
            control={control}
            name="keepLoggedIn"
            render={({ field }) => (
              <Checkbox
                id="keep-logged-in"
                checked={field.value}
                onCheckedChange={(checked) => field.onChange(Boolean(checked))}
              />
            )}
          />
          <FieldLabel
            htmlFor="keep-logged-in"
            className="text-theme-sm block cursor-pointer font-normal text-gray-700 dark:text-gray-400"
          >
            Keep me logged in
          </FieldLabel>
        </Field>
        {onSwitchToOtp && (
          <button
            type="button"
            onClick={onSwitchToOtp}
            className="text-sm text-brand-500 hover:text-brand-600 dark:text-brand-400"
          >
            Sign in with Phone OTP?
          </button>
        )}
      </div>

      <div>
        <Button
          className="w-full"
          size="lg"
          type="submit"
          disabled={isSubmitting}
        >
          {isSubmitting ? "Signing In..." : "Sign In"}
        </Button>
      </div>

      <div className="rounded-xl border border-gray-200 bg-gray-50 p-3.5 dark:border-gray-800 dark:bg-white/3">
        <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">
          Test Accounts (password: password123)
        </p>
        <div className="space-y-1.5">
          {TEST_ACCOUNTS.map((acc) => (
            <div
              key={acc.email}
              className="flex items-center justify-between rounded-lg bg-white px-2.5 py-1.5 text-xs dark:bg-gray-900"
            >
              <div className="min-w-0">
                <span className="font-semibold text-gray-800 dark:text-gray-200">{acc.role}</span>
                <span className="ml-2 text-gray-500 dark:text-gray-400">{acc.email}</span>
              </div>
              <button
                type="button"
                onClick={() => {
                  setValue("email", acc.email, { shouldValidate: true });
                  setValue("password", acc.password, { shouldValidate: true });
                  toast.success(`Filled ${acc.role} credentials`);
                }}
                className="ml-2 shrink-0 rounded-md bg-brand-50 px-2.5 py-1 text-[11px] font-semibold text-brand-600 hover:bg-brand-100 dark:bg-brand-500/15 dark:text-brand-400"
              >
                Use
              </button>
            </div>
          ))}
        </div>
      </div>
    </form>
  );
}
