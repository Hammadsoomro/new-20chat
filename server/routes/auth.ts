import { RequestHandler } from "express";
import { User } from "../models/User";
import { Team } from "../models/Team";
import { hashPassword, verifyPassword, generateToken } from "../lib/auth";
import mongoose from "mongoose";

export const signup: RequestHandler = async (req, res) => {
  try {
    const { name, email, password, teamId } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ error: "Missing required fields" });
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ error: "Email already registered" });
    }

    const team = await Team.findById(teamId);
    if (!team) {
      return res.status(400).json({ error: "Invalid team ID" });
    }

    const hashedPassword = await hashPassword(password);

    const user = new User({
      name,
      email,
      password: hashedPassword,
      teamId,
      role: "member",
      contacts: [],
    });

    await user.save();

    team.members.push(user._id);
    await team.save();

    const token = generateToken(user._id.toString(), email, "member");

    res.status(201).json({
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        teamId: user.teamId,
      },
    });
  } catch (error) {
    console.error("Signup error:", error);
    const errorMessage =
      error instanceof Error ? error.message : "Signup failed";
    res.status(500).json({ error: errorMessage });
  }
};

export const login: RequestHandler = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: "Email and password required" });
    }

    const user = await User.findOne({ email });
    if (!user || !user.password) {
      return res.status(401).json({ error: "Invalid credentials" });
    }

    const isPasswordValid = await verifyPassword(password, user.password);
    if (!isPasswordValid) {
      return res.status(401).json({ error: "Invalid credentials" });
    }

    const token = generateToken(user._id.toString(), email, user.role);

    res.json({
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        teamId: user.teamId,
        contacts: user.contacts,
      },
    });
  } catch (error) {
    console.error("Login error:", error);
    res.status(500).json({ error: "Login failed" });
  }
};

export const initializeTeam: RequestHandler = async (req, res) => {
  try {
    const { teamName, adminName, adminEmail, adminPassword } = req.body;

    if (!teamName || !adminName || !adminEmail || !adminPassword) {
      return res.status(400).json({
        error:
          "Missing required fields: teamName, adminName, adminEmail, adminPassword",
      });
    }

    const existingUser = await User.findOne({ email: adminEmail });
    if (existingUser) {
      return res.status(400).json({ error: "Email already registered" });
    }

    const hashedPassword = await hashPassword(adminPassword);

    const team = new Team({
      name: teamName,
      members: [],
    });

    await team.save();

    const user = new User({
      name: adminName,
      email: adminEmail,
      password: hashedPassword,
      teamId: team._id,
      role: "admin",
      contacts: [],
    });

    await user.save();

    team.adminId = user._id;
    team.members.push(user._id);
    await team.save();

    const token = generateToken(user._id.toString(), adminEmail, "admin");

    res.status(201).json({
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        teamId: user.teamId,
      },
      team: {
        id: team._id,
        name: team.name,
      },
    });
  } catch (error) {
    console.error("Initialize team error:", error);
    res.status(500).json({ error: "Failed to initialize team" });
  }
};

export const createTeam: RequestHandler = async (req, res) => {
  try {
    const { name } = req.body;
    const adminId = new mongoose.Types.ObjectId(req.userId);

    if (!name) {
      return res.status(400).json({ error: "Team name required" });
    }

    const team = new Team({
      name,
      adminId,
      members: [adminId],
    });

    await team.save();

    const admin = await User.findById(adminId);
    if (admin) {
      admin.teamId = team._id;
      admin.role = "admin";
      await admin.save();
    }

    res.status(201).json({
      team: {
        id: team._id,
        name: team.name,
        adminId: team.adminId,
        members: team.members,
      },
    });
  } catch (error) {
    console.error("Create team error:", error);
    res.status(500).json({ error: "Failed to create team" });
  }
};
