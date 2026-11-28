import { AuthShell } from "../../components/auth/auth-shell";
import { LoginPage } from "../../features/auth/login-page";

export default function Login() {
  return <AuthShell title="Acesse sua conta"><LoginPage /></AuthShell>;
}
