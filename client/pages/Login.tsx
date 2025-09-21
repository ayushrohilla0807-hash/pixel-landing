import { useState } from "react";
import { useI18n } from "@/context/i18n";
import { useAuth, Role } from "@/context/auth";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";

export default function LoginPage() {
  const { t } = useI18n();
  const { login } = useAuth();
  const [step, setStep] = useState<1 | 2>(1);
  const [role, setRole] = useState<Role>("user");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const nav = useNavigate();

  async function onSubmit() {
    await login(email, password, role);
    if (role === "provider") nav("/dashboard");
    else nav("/");
  }

  return (
    <div className="max-w-md mx-auto px-4 py-10">
      {step === 1 ? (
        <div className="rounded-xl border bg-card/40 p-6">
          <h2 className="text-xl font-semibold">{t("chooseRole")}</h2>
          <div className="mt-4 grid grid-cols-2 gap-3">
            <button className={`rounded-lg border p-4 text-left ${role==='user'?'border-primary':'border-border/60'}`} onClick={() => setRole("user")}>{t("user")}</button>
            <button className={`rounded-lg border p-4 text-left ${role==='provider'?'border-primary':'border-border/60'}`} onClick={() => setRole("provider")}>{t("provider")}</button>
          </div>
          <div className="mt-4 flex justify-end">
            <Button onClick={() => setStep(2)}>{t("continue")}</Button>
          </div>
        </div>
      ) : (
        <div className="rounded-xl border bg-card/40 p-6">
          <h2 className="text-xl font-semibold">{t("login")}</h2>
          <div className="mt-4 space-y-3">
            <input className="w-full px-3 py-2 rounded-md bg-background border" placeholder={t("email")} value={email} onChange={(e)=>setEmail(e.target.value)} />
            <input className="w-full px-3 py-2 rounded-md bg-background border" placeholder={t("password")} type="password" value={password} onChange={(e)=>setPassword(e.target.value)} />
          </div>
          <div className="mt-4 flex items-center justify-between">
            <button className="text-sm text-muted-foreground" onClick={()=>setStep(1)}>&larr; {t("chooseRole")}</button>
            <Button onClick={onSubmit}>{t("login")}</Button>
          </div>
        </div>
      )}
    </div>
  );
}
