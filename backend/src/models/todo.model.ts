import mongoose, { Document, Schema } from 'mongoose';

export type Priority = 'low' | 'medium' | 'high';
export type Status = 'pending' | 'in-progress' | 'completed';

export interface ITodo extends Document {
  title: string;
  description: string;
  priority: Priority;
  status: Status;
  dueDate?: Date;
  tags: string[];
  userId: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const TodoSchema = new Schema<ITodo>(
  {
    title: { type: String, required: true, trim: true, maxlength: 100 },
    description: { type: String, default: '', maxlength: 500 },
    priority: { type: String, enum: ['low', 'medium', 'high'], default: 'medium' },
    status: { type: String, enum: ['pending', 'in-progress', 'completed'], default: 'pending' },
    dueDate: { type: Date },
    tags: [{ type: String, trim: true }],
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: true }
);

// Index for faster queries
TodoSchema.index({ userId: 1, status: 1, priority: 1 });
TodoSchema.index({ userId: 1, createdAt: -1 });

export default mongoose.model<ITodo>('Todo', TodoSchema);
