import { AuthShell } from "../../components/auth/auth-shell";
import { OnboardingPage } from "../../features/auth/onboarding-page";

export default function Onboarding() {
  return <AuthShell title="Complete seu perfil"><OnboardingPage /></AuthShell>;
}
