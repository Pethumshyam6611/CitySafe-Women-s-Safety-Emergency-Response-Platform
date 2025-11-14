import { Response } from 'express';
import { AuthRequest } from '../types';
import geminiService from '../services/geminiService';
import { AIPrediction } from '../models';

export const predictDangerZone = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { lat, lng, timeOfDay, dayOfWeek } = req.body;

    if (!lat || !lng) {
      res.status(400).json({
        success: false,
        error: 'Latitude and longitude are required'
      });
      return;
    }

    const prediction = await geminiService.predictDangerZone({
      location: { lat, lng },
      timeOfDay,
      dayOfWeek
    });

    // Save prediction to database
    const saved = await AIPrediction.create({
      type: 'danger_zone',
      location: { lat, lng },
      value: prediction.riskScore,
      confidence: prediction.confidence,
      factors: prediction.factors,
      description: prediction.recommendations.join('. '),
      validUntil: new Date(Date.now() + 24 * 60 * 60 * 1000), // Valid for 24 hours
      generatedAt: new Date()
    });

    res.status(200).json({
      success: true,
      data: {
        prediction: saved,
        recommendations: prediction.recommendations
      }
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to predict danger zone'
    });
  }
};

export const analyzeRouteSafety = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { waypoints } = req.body;

    if (!waypoints || !Array.isArray(waypoints) || waypoints.length < 2) {
      res.status(400).json({
        success: false,
        error: 'At least 2 waypoints are required'
      });
      return;
    }

    const analysis = await geminiService.analyzeRouteSafety(waypoints);

    res.status(200).json({
      success: true,
      data: analysis
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to analyze route safety'
    });
  }
};

export const getHotspots = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { lat, lng, radius = 10000 } = req.query;

    if (!lat || !lng) {
      res.status(400).json({
        success: false,
        error: 'Latitude and longitude are required'
      });
      return;
    }

    const predictions = await AIPrediction.find({
      type: 'danger_zone',
      location: {
        $near: {
          $geometry: {
            type: 'Point',
            coordinates: [Number(lng), Number(lat)]
          },
          $maxDistance: Number(radius)
        }
      },
      validUntil: { $gte: new Date() }
    })
      .sort({ value: -1 })
      .limit(50)
      .lean();

    res.status(200).json({
      success: true,
      data: predictions
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to get hotspots'
    });
  }
};

export const detectPatterns = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { timeRange = 30 } = req.query;

    const patterns = await geminiService.detectIncidentPatterns(Number(timeRange));

    res.status(200).json({
      success: true,
      data: patterns
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to detect patterns'
    });
  }
};

export const getPredictionHistory = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { type, days = 7 } = req.query;
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - Number(days));

    const query: any = {
      generatedAt: { $gte: startDate }
    };

    if (type) {
      query.type = type;
    }

    const predictions = await AIPrediction.find(query)
      .sort({ generatedAt: -1 })
      .limit(100)
      .lean();

    res.status(200).json({
      success: true,
      data: predictions
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to get prediction history'
    });
  }
};
