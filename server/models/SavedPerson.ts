import { Schema, model, models, type Model, type Types } from "mongoose";

export type SavedPersonDoc = {
  userId: Types.ObjectId;
  personId: number; // TMDB person id
  name: string;
  profilePath: string | null;
  department: string;
  savedAt: Date;
};

const savedPersonSchema = new Schema<SavedPersonDoc>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    personId: { type: Number, required: true },
    name: { type: String, required: true, maxlength: 200 },
    profilePath: { type: String, default: null },
    department: { type: String, default: "Other", maxlength: 60 },
  },
  { timestamps: { createdAt: "savedAt", updatedAt: false } },
);

// One saved entry per user per person
savedPersonSchema.index({ userId: 1, personId: 1 }, { unique: true });
savedPersonSchema.index({ userId: 1, savedAt: -1 });
savedPersonSchema.index({ userId: 1, name: 1 });

export const SavedPerson: Model<SavedPersonDoc> =
  (models.SavedPerson as Model<SavedPersonDoc>) ??
  model<SavedPersonDoc>("SavedPerson", savedPersonSchema);
