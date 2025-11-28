"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Cookies from 'js-cookie';
import { OnboardingWelcome } from "@/components/OnboardingWelcome";
import { OnboardingFeatures } from "@/components/OnboardingFeatures";
import { OnboardingRoleSelection } from "@/components/OnboardingRoleSelection";
import { OnboardingComplete } from "@/components/OnboardingComplete";
import { useApp } from "@/context/AppContext";

const BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || "/api/v1";

type Step = "welcome" | "features" | "role" | "complete";

export default function OnboardingPage() {
  const [step, setStep] = useState<Step>("welcome");
  const [completing, setCompleting] = useState(false);
  const router = useRouter();
  const { selectedRole, setSelectedRole } = useApp();

  const handleComplete = async () => {
    if (!selectedRole || completing) return;
    
    try {
      setCompleting(true);
      const token = Cookies.get('access');
      
      if (token) {
        await fetch(`${BASE_URL}/auth/complete-onboarding`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`,
          },
          body: JSON.stringify({ role: selectedRole }),
        });
      }
      
      router.push("/home");
    } catch (err) {
      console.error("Ошибка при завершении onboarding:", err);
      router.push("/home");
    } finally {
      setCompleting(false);
    }
  };

  if (step === "welcome") return <OnboardingWelcome onNext={() => setStep("features")} />;
  if (step === "features") return <OnboardingFeatures onNext={() => setStep("role")} onBack={() => setStep("welcome")} />;
  if (step === "role")
    return (
      <OnboardingRoleSelection
        onSelectRole={(r) => {
          setSelectedRole(r);
          setStep("complete");
        }}
        onBack={() => setStep("features")}
      />
    );
  if (step === "complete" && selectedRole)
    return (
      <OnboardingComplete
        role={selectedRole}
        onComplete={handleComplete}
        onBack={() => setStep("role")}
      />
    );

  return null;
}
