import { Request, Response } from 'express';
import Document from '../models/Document';
import Analysis from '../models/Analysis';
import { queryRAG } from '../services/ai.service';
import { AuthRequest } from '../middleware/auth.middleware';

export const analyzeDocument = async (req: AuthRequest, res: Response) => {
  try {
    const { documentId, question } = req.body;

    if (!documentId || !question) {
      return res.status(400).json({ message: 'Document ID and Question are required' });
    }

    const document = await Document.findOne({ _id: documentId, userId: req.user?._id });
    if (!document) {
      return res.status(404).json({ message: 'Document not found' });
    }

    if (document.status !== 'completed') {
      return res.status(400).json({ message: 'Document processing is not yet completed' });
    }

    // Run Qdrant Vector Search + Gemini Analysis
    const resultText = await queryRAG(document.qdrantCollectionName, question);

    // Save to Analysis Collection
    const newAnalysis = await Analysis.create({
      userId: req.user?._id,
      documentId: document._id,
      question: question,
      result: resultText, // Saving raw text for now, frontend will render the markdown
    });

    res.status(201).json(newAnalysis);
  } catch (error) {
    console.error('Analyze Error:', error);
    res.status(500).json({ message: 'Server error during analysis' });
  }
};

export const getAnalyses = async (req: AuthRequest, res: Response) => {
  try {
    const documentId = req.query.documentId as string;
    const filter: any = { userId: req.user?._id };
    
    if (documentId) {
      filter.documentId = documentId;
    }

    const analyses = await Analysis.find(filter).sort({ createdAt: -1 });
    res.status(200).json(analyses);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

export const getAnalysisById = async (req: AuthRequest, res: Response) => {
  try {
    const analysis = await Analysis.findOne({ _id: req.params.id, userId: req.user?._id });
    if (!analysis) {
      return res.status(404).json({ message: 'Analysis not found' });
    }
    res.status(200).json(analysis);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};
