import { PasswordInput } from "@/components/ui/PasswordInput";

export default function PasswordInputDemo() {
  return (
    <div className="w-full max-w-sm">
      <PasswordInput
        label="new password"
        placeholder="at least 8 characters"
        autoComplete="new-password"
        showStrength
        hint="use a few words you'll remember; length beats symbols."
        fullWidth
      />
    </div>
  );
}
