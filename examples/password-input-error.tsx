import { PasswordInput } from "@/components/ui/PasswordInput";

export default function PasswordInputError() {
  return (
    <div className="w-full max-w-sm">
      <PasswordInput label="password" defaultValue="hunter2" error="that password isn't right." fullWidth />
    </div>
  );
}
