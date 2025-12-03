import { RequestHandler } from "express";
import { User } from "../models/User";
import { Team } from "../models/Team";
import { Group } from "../models/Group";
import { hashPassword, generateToken } from "../lib/auth";
import { AuthRequest } from "../middleware/auth";
import mongoose from "mongoose";

export const createTeamMember: RequestHandler = async (
  req: AuthRequest,
  res,
) => {
  try {
    const { name, email, password } = req.body;
    const adminId = req.userId;

    if (!name || !email || !password) {
      return res.status(400).json({ error: "Missing required fields" });
    }

    const admin = await User.findById(adminId);
    if (!admin || admin.role !== "admin") {
      return res
        .status(403)
        .json({ error: "Only admins can create team members" });
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ error: "Email already registered" });
    }

    const hashedPassword = await hashPassword(password);

    const newUser = new User({
      name,
      email,
      password: hashedPassword,
      teamId: admin.teamId,
      role: "member",
      contacts: [adminId],
    });

    await newUser.save();

    const team = await Team.findById(admin.teamId);
    if (team) {
      team.members.push(newUser._id);
      await team.save();
    }

    admin.contacts.push(newUser._id);
    await admin.save();

    const groupsInTeam = await Group.find({ teamId: admin.teamId });
    for (const group of groupsInTeam) {
      group.members.push(newUser._id);
      await group.save();
    }

    const token = generateToken(newUser._id.toString(), email, "member");

    res.status(201).json({
      token,
      user: {
        id: newUser._id,
        name: newUser.name,
        email: newUser.email,
        role: newUser.role,
        teamId: newUser.teamId,
        contacts: newUser.contacts,
      },
    });
  } catch (error) {
    console.error("Create team member error:", error);
    res.status(500).json({ error: "Failed to create team member" });
  }
};

export const getTeamMembers: RequestHandler = async (req: AuthRequest, res) => {
  try {
    const userId = req.userId;

    const user = await User.findById(userId).populate("teamId");
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    const teamMembers = await User.find({ teamId: user.teamId }).select(
      "_id name email role",
    );

    res.json({ members: teamMembers });
  } catch (error) {
    console.error("Get team members error:", error);
    res.status(500).json({ error: "Failed to get team members" });
  }
};

export const createGroup: RequestHandler = async (req: AuthRequest, res) => {
  try {
    const { name } = req.body;
    const userId = req.userId;

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    const teamMembers = await User.find({ teamId: user.teamId }).select("_id");

    const group = new Group({
      teamId: user.teamId,
      name,
      members: teamMembers.map((m) => m._id),
    });

    await group.save();

    res.status(201).json({
      group: {
        id: group._id,
        name: group.name,
        members: group.members,
      },
    });
  } catch (error) {
    console.error("Create group error:", error);
    res.status(500).json({ error: "Failed to create group" });
  }
};

export const getTeamInfo: RequestHandler = async (req: AuthRequest, res) => {
  try {
    const userId = req.userId;

    const user = await User.findById(userId)
      .populate("teamId")
      .populate("contacts");
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    const team = await Team.findById(user.teamId).populate("members");

    // Get all team members as contacts
    const teamMembers = await User.find({ teamId: user.teamId })
      .select("_id name email role")
      .exec();

    // Filter out current user from team members
    const contactsList = teamMembers.filter(
      (member) => member._id.toString() !== userId,
    );

    res.json({
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
      team: {
        id: team?._id,
        name: team?.name,
        members: team?.members,
      },
      contacts: contactsList,
    });
  } catch (error) {
    console.error("Get team info error:", error);
    res.status(500).json({ error: "Failed to get team info" });
  }
};
