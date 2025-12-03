import { useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "sonner";
import { MessageCircle } from "lucide-react";

export default function Index() {
  const { login, signup } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<"login" | "signup" | "initialize">(
    "login",
  );

  const [loginData, setLoginData] = useState({ email: "", password: "" });
  const [signupData, setSignupData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
    teamId: "",
  });
  const [initData, setInitData] = useState({
    teamName: "",
    adminName: "",
    adminEmail: "",
    adminPassword: "",
    confirmPassword: "",
  });

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      await login(loginData.email, loginData.password);
      toast.success("Login successful!");
    } catch (error) {
      const errMsg = error instanceof Error ? error.message : "Login failed";
      toast.error(errMsg);
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();

    if (signupData.password !== signupData.confirmPassword) {
      toast.error("Passwords do not match");
      return;
    }

    const teamIdInput =
      signupData.teamId ||
      (document.getElementById("team-id") as HTMLInputElement)?.value;

    if (!teamIdInput) {
      toast.error("Please provide a team ID or create a new team first");
      return;
    }

    setIsLoading(true);
    try {
      await signup(
        signupData.name,
        signupData.email,
        signupData.password,
        teamIdInput,
      );
      toast.success("Welcome! Signup successful!");
    } catch (error) {
      const errMsg = error instanceof Error ? error.message : "Signup failed";
      toast.error(
        errMsg || "Signup failed. Please try again or contact your admin.",
      );
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleInitialize = async (e: React.FormEvent) => {
    e.preventDefault();

    if (initData.adminPassword !== initData.confirmPassword) {
      toast.error("Passwords do not match");
      return;
    }

    if (
      !initData.teamName ||
      !initData.adminName ||
      !initData.adminEmail ||
      !initData.adminPassword
    ) {
      toast.error("All fields are required");
      return;
    }

    setIsLoading(true);
    try {
      const response = await fetch("/api/auth/initialize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          teamName: initData.teamName,
          adminName: initData.adminName,
          adminEmail: initData.adminEmail,
          adminPassword: initData.adminPassword,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Initialization failed");
      }

      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify(data.user));
      toast.success(
        "Team created successfully! You are now logged in as admin.",
      );

      // Redirect to dashboard
      setTimeout(() => {
        window.location.href = "/";
      }, 1000);
    } catch (error) {
      const errMsg =
        error instanceof Error ? error.message : "Initialization failed";
      toast.error(errMsg);
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-600 via-blue-500 to-purple-600 flex items-center justify-center p-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-5xl w-full">
        <div className="hidden md:flex flex-col justify-center items-center text-white space-y-8">
          <div className="flex items-center gap-3">
            <div className="bg-white bg-opacity-20 p-3 rounded-lg">
              <MessageCircle className="w-8 h-8" />
            </div>
            <h1 className="text-4xl font-bold">TeamChat</h1>
          </div>
          <div className="space-y-4 text-lg">
            <div className="flex items-start gap-3">
              <div className="bg-white bg-opacity-20 rounded-full p-2 mt-1">
                <svg
                  className="w-6 h-6"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M5 13l4 4L19 7"
                  />
                </svg>
              </div>
              <div>
                <h3 className="font-semibold">Real-time Messaging</h3>
                <p className="text-blue-100">
                  Instant communication with your team
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="bg-white bg-opacity-20 rounded-full p-2 mt-1">
                <svg
                  className="w-6 h-6"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 4.354a4 4 0 110 5.292M15 21H3v-2a6 6 0 0112 0v2zm6-14a2 2 0 100-4 2 2 0 000 4z"
                  />
                </svg>
              </div>
              <div>
                <h3 className="font-semibold">Team Management</h3>
                <p className="text-blue-100">
                  Create and manage team members easily
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="bg-white bg-opacity-20 rounded-full p-2 mt-1">
                <svg
                  className="w-6 h-6"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M15 17h5l-1.405-1.405A2.032 2.032 0 1118 14.158V11m-6 4v3m0 0v3m0-3h3m-3 0h-3v3m0 0v3"
                  />
                </svg>
              </div>
              <div>
                <h3 className="font-semibold">Group Chats</h3>
                <p className="text-blue-100">
                  Collaborate with your entire team
                </p>
              </div>
            </div>
          </div>
        </div>

        <Card className="w-full max-w-md mx-auto p-8 shadow-2xl">
          <Tabs
            value={activeTab}
            onValueChange={(v) =>
              setActiveTab(v as "login" | "signup" | "initialize")
            }
          >
            <TabsList className="grid w-full grid-cols-3 mb-8">
              <TabsTrigger value="login">Login</TabsTrigger>
              <TabsTrigger value="signup">Sign Up</TabsTrigger>
              <TabsTrigger value="initialize">Setup</TabsTrigger>
            </TabsList>

            <TabsContent value="login">
              <form onSubmit={handleLogin} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="login-email">Email</Label>
                  <Input
                    id="login-email"
                    type="email"
                    placeholder="your@email.com"
                    value={loginData.email}
                    onChange={(e) =>
                      setLoginData({ ...loginData, email: e.target.value })
                    }
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="login-password">Password</Label>
                  <Input
                    id="login-password"
                    type="password"
                    placeholder="••••••••"
                    value={loginData.password}
                    onChange={(e) =>
                      setLoginData({ ...loginData, password: e.target.value })
                    }
                    required
                  />
                </div>
                <Button type="submit" className="w-full" disabled={isLoading}>
                  {isLoading ? "Logging in..." : "Login"}
                </Button>
              </form>
            </TabsContent>

            <TabsContent value="signup">
              <form onSubmit={handleSignup} className="space-y-4">
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 text-sm text-blue-800 mb-4">
                  <p className="font-semibold mb-1">
                    Joining an existing team?
                  </p>
                  <p>
                    Your team admin will provide you with a Team ID. Paste it
                    below to join.
                  </p>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="signup-name">Full Name</Label>
                  <Input
                    id="signup-name"
                    type="text"
                    placeholder="John Doe"
                    value={signupData.name}
                    onChange={(e) =>
                      setSignupData({ ...signupData, name: e.target.value })
                    }
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="signup-email">Email</Label>
                  <Input
                    id="signup-email"
                    type="email"
                    placeholder="your@email.com"
                    value={signupData.email}
                    onChange={(e) =>
                      setSignupData({ ...signupData, email: e.target.value })
                    }
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="team-id">Team ID</Label>
                  <Input
                    id="team-id"
                    type="text"
                    placeholder="Paste your team ID here"
                    onChange={(e) =>
                      setSignupData({ ...signupData, teamId: e.target.value })
                    }
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="signup-password">Password</Label>
                  <Input
                    id="signup-password"
                    type="password"
                    placeholder="••••••••"
                    value={signupData.password}
                    onChange={(e) =>
                      setSignupData({ ...signupData, password: e.target.value })
                    }
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="signup-confirm">Confirm Password</Label>
                  <Input
                    id="signup-confirm"
                    type="password"
                    placeholder="••••••••"
                    value={signupData.confirmPassword}
                    onChange={(e) =>
                      setSignupData({
                        ...signupData,
                        confirmPassword: e.target.value,
                      })
                    }
                    required
                  />
                </div>
                <Button type="submit" className="w-full" disabled={isLoading}>
                  {isLoading ? "Signing up..." : "Join Team"}
                </Button>
              </form>
            </TabsContent>

            <TabsContent value="initialize">
              <form onSubmit={handleInitialize} className="space-y-4">
                <div className="bg-green-50 border border-green-200 rounded-lg p-3 text-sm text-green-800 mb-4">
                  <p className="font-semibold mb-1">Create Your First Team</p>
                  <p>
                    Set up your workspace by creating the first team and admin
                    account.
                  </p>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="team-name">Team Name</Label>
                  <Input
                    id="team-name"
                    type="text"
                    placeholder="Your Team Name"
                    value={initData.teamName}
                    onChange={(e) =>
                      setInitData({ ...initData, teamName: e.target.value })
                    }
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="admin-name">Full Name</Label>
                  <Input
                    id="admin-name"
                    type="text"
                    placeholder="John Doe"
                    value={initData.adminName}
                    onChange={(e) =>
                      setInitData({ ...initData, adminName: e.target.value })
                    }
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="admin-email">Email</Label>
                  <Input
                    id="admin-email"
                    type="email"
                    placeholder="admin@example.com"
                    value={initData.adminEmail}
                    onChange={(e) =>
                      setInitData({ ...initData, adminEmail: e.target.value })
                    }
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="init-password">Password</Label>
                  <Input
                    id="init-password"
                    type="password"
                    placeholder="••••••••"
                    value={initData.adminPassword}
                    onChange={(e) =>
                      setInitData({
                        ...initData,
                        adminPassword: e.target.value,
                      })
                    }
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="init-confirm">Confirm Password</Label>
                  <Input
                    id="init-confirm"
                    type="password"
                    placeholder="••••••••"
                    value={initData.confirmPassword}
                    onChange={(e) =>
                      setInitData({
                        ...initData,
                        confirmPassword: e.target.value,
                      })
                    }
                    required
                  />
                </div>
                <Button type="submit" className="w-full" disabled={isLoading}>
                  {isLoading ? "Creating Team..." : "Create Team"}
                </Button>
              </form>
            </TabsContent>
          </Tabs>

          <p className="text-center text-sm text-gray-600 mt-6">
            By signing in, you agree to our Terms of Service
          </p>
        </Card>
      </div>
    </div>
  );
}
