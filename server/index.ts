import "dotenv/config";
import express from "express";
import cors from "cors";
import { createServer as createHttpServer } from "http";
import { Server as SocketIOServer } from "socket.io";
import { connectDB } from "./lib/db";
import { authMiddleware, AuthRequest } from "./middleware/auth";
import { signup, login, createTeam, initializeTeam } from "./routes/auth";
import {
  createTeamMember,
  getTeamMembers,
  createGroup,
  getTeamInfo,
} from "./routes/team";
import { User } from "./models/User";
import { Message } from "./models/Message";
import { handleDemo } from "./routes/demo";

export function createServer() {
  const app = express();
  const httpServer = createHttpServer(app);
  const io = new SocketIOServer(httpServer, {
    cors: {
      origin: "*",
      methods: ["GET", "POST"],
    },
  });

  connectDB().catch(console.error);

  app.use(cors());
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  const userSockets: { [userId: string]: string } = {};

  io.on("connection", (socket) => {
    console.log("New socket connection:", socket.id);

    socket.on("user_online", async (userId: string) => {
      userSockets[userId] = socket.id;
      socket.join(`user_${userId}`);

      const user = await User.findById(userId).populate("contacts");
      if (user) {
        socket.emit("contacts_loaded", user.contacts);
      }
    });

    socket.on("send_message", async (data) => {
      try {
        const { senderId, receiverId, groupId, content } = data;

        const sender = await User.findById(senderId);
        const senderName = sender?.name || "Unknown";

        const message = new Message({
          senderId,
          receiverId: receiverId || null,
          groupId: groupId || null,
          content,
          read: false,
        });

        await message.save();

        if (receiverId) {
          const receiverSocketId = userSockets[receiverId];
          if (receiverSocketId) {
            io.to(receiverSocketId).emit("new_message", {
              id: message._id,
              senderId,
              senderName,
              receiverId,
              content,
              timestamp: message.createdAt,
            });
          }
        } else if (groupId) {
          io.to(`group_${groupId}`).emit("group_message", {
            id: message._id,
            senderId,
            senderName,
            groupId,
            content,
            timestamp: message.createdAt,
          });
        }
      } catch (error) {
        console.error("Send message error:", error);
        socket.emit("message_error", "Failed to send message");
      }
    });

    socket.on("mark_read", async (messageId: string) => {
      try {
        await Message.findByIdAndUpdate(messageId, { read: true });
      } catch (error) {
        console.error("Mark read error:", error);
      }
    });

    socket.on("join_group", (groupId: string) => {
      socket.join(`group_${groupId}`);
    });

    socket.on("disconnect", () => {
      for (const [userId, socketId] of Object.entries(userSockets)) {
        if (socketId === socket.id) {
          delete userSockets[userId];
          break;
        }
      }
      console.log("Socket disconnected:", socket.id);
    });
  });

  app.get("/api/ping", (_req, res) => {
    const ping = process.env.PING_MESSAGE ?? "ping";
    res.json({ message: ping });
  });

  app.get("/api/demo", handleDemo);

  app.post("/api/auth/signup", signup);
  app.post("/api/auth/login", login);
  app.post("/api/auth/initialize", initializeTeam);
  app.post("/api/auth/create-team", authMiddleware, createTeam);

  app.post("/api/team/create-member", authMiddleware, createTeamMember);
  app.get("/api/team/members", authMiddleware, getTeamMembers);
  app.get("/api/team/info", authMiddleware, getTeamInfo);
  app.post("/api/team/create-group", authMiddleware, createGroup);

  return { httpServer, app, io };
}
