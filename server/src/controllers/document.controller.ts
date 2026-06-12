import { Request, Response } from 'express';
import fs from 'fs';
import pdfParse from 'pdf-parse';
import Document from '../models/Document';
import { storeChunksInQdrant } from '../services/ai.service';
import { AuthRequest } from '../middleware/auth.middleware';

const chunkText = (text: string, chunkSize: number = 1000) => {
  const chunks = [];
  for (let i = 0; i < text.length; i += chunkSize) {
    chunks.push(text.substring(i, i + chunkSize));
  }
  return chunks;
};

export const uploadDocument = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' });
    }

    const filePath = req.file.path;
    let text = '';

    if (req.file.mimetype === 'application/pdf') {
      const dataBuffer = fs.readFileSync(filePath);
      const data = await pdfParse(dataBuffer);
      text = data.text;
    } else {
      text = fs.readFileSync(filePath, 'utf-8');
    }

    if (!text) {
      return res.status(400).json({ message: 'Could not extract text from file' });
    }

    const chunks = chunkText(text);

    // Create MongoDB Document Entry first
    const qdrantCollectionName = `user_${req.user?._id}_doc_${Date.now()}`;
    const newDoc = await Document.create({
      userId: req.user?._id,
      filename: req.file.originalname,
      status: 'processing',
      qdrantCollectionName,
    });

    // Run Qdrant upsert async
    storeChunksInQdrant(qdrantCollectionName, chunks)
      .then(async () => {
        newDoc.status = 'completed';
        await newDoc.save();
        // Remove temp file
        fs.unlinkSync(filePath);
      })
      .catch(async (error) => {
        console.error('Qdrant Store Error:', error);
        newDoc.status = 'failed';
        await newDoc.save();
      });

    res.status(201).json({
      message: 'Document uploaded and processing started',
      document: newDoc,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error during upload' });
  }
};

export const getDocuments = async (req: AuthRequest, res: Response) => {
  try {
    const documents = await Document.find({ userId: req.user?._id }).sort({ createdAt: -1 });
    res.status(200).json(documents);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

export const getDocument = async (req: AuthRequest, res: Response) => {
  try {
    const document = await Document.findOne({ _id: req.params.id, userId: req.user?._id });
    if (!document) {
      return res.status(404).json({ message: 'Document not found' });
    }
    res.status(200).json(document);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};
