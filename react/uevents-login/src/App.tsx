import LoginPage from "./pages/LoginPage";
import SignupPage from "./pages/SignupPage";

export default function App() {
  if (window.location.pathname === "/signup") return <SignupPage />;
  return <LoginPage />;
}