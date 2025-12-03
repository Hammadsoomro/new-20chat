import mongoose, { Schema, Document } from "mongoose";

export interface IGroup extends Document {
  teamId: mongoose.Types.ObjectId;
  name: string;
  members: mongoose.Types.ObjectId[];
  createdAt: Date;
  updatedAt: Date;
}

const groupSchema = new Schema<IGroup>(
  {
    teamId: { type: Schema.Types.ObjectId, ref: "Team", required: true },
    name: { type: String, required: true },
    members: [{ type: Schema.Types.ObjectId, ref: "User" }],
  },
  { timestamps: true },
);

export const Group = mongoose.model<IGroup>("Group", groupSchema);
