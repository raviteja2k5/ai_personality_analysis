import mongoose, { Document, Schema } from 'mongoose';

export interface IDocument extends Document {
  userId: mongoose.Types.ObjectId;
  filename: string;
  status: 'processing' | 'completed' | 'failed';
  qdrantCollectionName: string;
  createdAt: Date;
  updatedAt: Date;
}

const DocumentSchema: Schema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    filename: { type: String, required: true },
    status: { type: String, enum: ['processing', 'completed', 'failed'], default: 'processing' },
    qdrantCollectionName: { type: String, required: true },
  },
  { timestamps: true }
);

export default mongoose.model<IDocument>('Document', DocumentSchema);
