import { useState, useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Users, Plus, ArrowLeft, Copy, Check } from "lucide-react";
import { toast } from "sonner";

interface TeamMember {
  _id: string;
  name: string;
  email: string;
  role: string;
}

export default function AdminSettings() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [teamMembers, setTeamMembers] = useState<TeamMember[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isCreating, setIsCreating] = useState(false);
  const [copied, setCopied] = useState(false);
  const [newMemberData, setNewMemberData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  const [dialogOpen, setDialogOpen] = useState(false);

  useEffect(() => {
    if (user?.role !== "admin") {
      navigate("/dashboard");
      return;
    }

    loadTeamMembers();
  }, [user, navigate]);

  const loadTeamMembers = async () => {
    try {
      const token = localStorage.getItem("token");
      const response = await fetch("/api/team/members", {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (response.ok) {
        const data = await response.json();
        setTeamMembers(data.members);
      } else {
        toast.error("Failed to load team members");
      }
    } catch (error) {
      console.error("Failed to load team members:", error);
      toast.error("Failed to load team members");
    } finally {
      setIsLoading(false);
    }
  };

  const handleCreateMember = async (e: React.FormEvent) => {
    e.preventDefault();

    if (newMemberData.password !== newMemberData.confirmPassword) {
      toast.error("Passwords do not match");
      return;
    }

    if (
      !newMemberData.name ||
      !newMemberData.email ||
      !newMemberData.password
    ) {
      toast.error("All fields are required");
      return;
    }

    setIsCreating(true);

    try {
      const token = localStorage.getItem("token");
      const response = await fetch("/api/team/create-member", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          name: newMemberData.name,
          email: newMemberData.email,
          password: newMemberData.password,
        }),
      });

      if (response.ok) {
        const data = await response.json();
        setTeamMembers((prev) => [
          ...prev,
          {
            _id: data.user.id,
            name: data.user.name,
            email: data.user.email,
            role: data.user.role,
          },
        ]);
        setNewMemberData({
          name: "",
          email: "",
          password: "",
          confirmPassword: "",
        });
        setDialogOpen(false);
        toast.success("Team member created successfully");
      } else {
        const error = await response.json();
        toast.error(error.error || "Failed to create team member");
      }
    } catch (error) {
      console.error("Error creating team member:", error);
      toast.error("Failed to create team member");
    } finally {
      setIsCreating(false);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    toast.success("Copied to clipboard");
    setTimeout(() => setCopied(false), 2000);
  };

  if (user?.role !== "admin") {
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-100">
      <div className="max-w-7xl mx-auto p-6">
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-4">
            <button
              onClick={() => navigate("/dashboard")}
              className="p-2 hover:bg-gray-200 rounded-lg transition"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">
                Team Management
              </h1>
              <p className="text-gray-600 mt-1">
                Manage your team members and permissions
              </p>
            </div>
          </div>
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button className="gap-2 bg-blue-600 hover:bg-blue-700">
                <Plus className="w-4 h-4" />
                Add Team Member
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Create New Team Member</DialogTitle>
                <DialogDescription>
                  Add a new member to your team. They will receive login
                  credentials.
                </DialogDescription>
              </DialogHeader>

              <form onSubmit={handleCreateMember} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Full Name</Label>
                  <Input
                    id="name"
                    placeholder="John Doe"
                    value={newMemberData.name}
                    onChange={(e) =>
                      setNewMemberData({
                        ...newMemberData,
                        name: e.target.value,
                      })
                    }
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="john@example.com"
                    value={newMemberData.email}
                    onChange={(e) =>
                      setNewMemberData({
                        ...newMemberData,
                        email: e.target.value,
                      })
                    }
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="password">Temporary Password</Label>
                  <Input
                    id="password"
                    type="password"
                    placeholder="••••••••"
                    value={newMemberData.password}
                    onChange={(e) =>
                      setNewMemberData({
                        ...newMemberData,
                        password: e.target.value,
                      })
                    }
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="confirmPassword">Confirm Password</Label>
                  <Input
                    id="confirmPassword"
                    type="password"
                    placeholder="••••••••"
                    value={newMemberData.confirmPassword}
                    onChange={(e) =>
                      setNewMemberData({
                        ...newMemberData,
                        confirmPassword: e.target.value,
                      })
                    }
                    required
                  />
                </div>

                <div className="flex gap-3 pt-4">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setDialogOpen(false)}
                    disabled={isCreating}
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    className="flex-1 bg-blue-600 hover:bg-blue-700"
                    disabled={isCreating}
                  >
                    {isCreating ? "Creating..." : "Create Member"}
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        <Card className="overflow-hidden">
          <div className="p-6 border-b border-gray-200 flex items-center gap-2">
            <Users className="w-5 h-5 text-gray-600" />
            <h2 className="text-lg font-semibold text-gray-900">
              Team Members
            </h2>
            <span className="ml-auto text-sm text-gray-600">
              {teamMembers.length} member{teamMembers.length !== 1 ? "s" : ""}
            </span>
          </div>

          {isLoading ? (
            <div className="p-8 text-center text-gray-500">
              Loading team members...
            </div>
          ) : teamMembers.length === 0 ? (
            <div className="p-8 text-center">
              <Users className="w-12 h-12 text-gray-300 mx-auto mb-3" />
              <p className="text-gray-600 mb-4">No team members yet</p>
              <Button
                className="gap-2 bg-blue-600 hover:bg-blue-700"
                onClick={() => setDialogOpen(true)}
              >
                <Plus className="w-4 h-4" />
                Add First Member
              </Button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Role</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {teamMembers.map((member) => (
                    <TableRow key={member._id}>
                      <TableCell className="font-medium">
                        {member.name}
                      </TableCell>
                      <TableCell>{member.email}</TableCell>
                      <TableCell>
                        <span className="inline-block px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm font-medium capitalize">
                          {member.role}
                        </span>
                      </TableCell>
                      <TableCell>
                        <button
                          onClick={() => copyToClipboard(member.email)}
                          className="inline-flex items-center gap-2 px-3 py-1 text-sm text-gray-600 hover:bg-gray-100 rounded transition"
                        >
                          {copied ? (
                            <Check className="w-4 h-4 text-green-600" />
                          ) : (
                            <Copy className="w-4 h-4" />
                          )}
                          {copied ? "Copied" : "Copy Email"}
                        </button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </Card>

        <Card className="mt-6 p-6 bg-blue-50 border border-blue-200">
          <h3 className="text-lg font-semibold text-blue-900 mb-3">
            Team Information
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <p className="text-sm text-blue-700">Your Team ID</p>
              <p className="font-mono text-gray-900 mt-1">{user?.teamId}</p>
            </div>
            <div>
              <p className="text-sm text-blue-700">Your Role</p>
              <p className="font-semibold text-gray-900 mt-1 capitalize">
                {user?.role}
              </p>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
