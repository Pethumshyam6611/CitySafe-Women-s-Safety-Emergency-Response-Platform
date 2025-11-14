import { Response } from 'express';
import { Incident, LocationLog } from '../models';
import { AuthRequest } from '../types';
import notificationService from '../services/notificationService';

export const createSOS = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { location, description, type } = req.body;
    const userId = req.user?.userId;

    if (!location || !location.lat || !location.lng) {
      res.status(400).json({
        success: false,
        error: 'Location coordinates are required'
      });
      return;
    }

    // Create incident
    const incident = await Incident.create({
      userId,
      type: type || 'sos',
      description,
      location,
      status: 'active',
      severity: 'critical',
      timestamp: new Date()
    });

    // Log location
    await LocationLog.create({
      userId,
      location,
      timestamp: new Date(),
      incidentId: incident._id
    });

    // Send alerts
    await notificationService.sendSOSAlert(userId!, incident._id, location);

    res.status(201).json({
      success: true,
      message: 'SOS alert created and notifications sent',
      data: { incident }
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to create SOS alert'
    });
  }
};

export const createIncident = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { type, description, location, severity } = req.body;
    const userId = req.user?.userId;

    if (!location || !location.lat || !location.lng) {
      res.status(400).json({
        success: false,
        error: 'Location coordinates are required'
      });
      return;
    }

    const incident = await Incident.create({
      userId,
      type,
      description,
      location,
      severity: severity || 'medium',
      status: 'active',
      timestamp: new Date()
    });

    // Notify nearby users if severity is high
    if (severity === 'high' || severity === 'critical') {
      await notificationService.notifyNearbyUsers(location, {
        type: 'incident_nearby',
        title: `${type} reported nearby`,
        message: description || `A ${type} incident has been reported in your area.`,
        priority: severity === 'critical' ? 'critical' : 'high',
        data: { incidentId: incident._id }
      });
    }

    res.status(201).json({
      success: true,
      message: 'Incident reported successfully',
      data: { incident }
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to create incident'
    });
  }
};

export const getIncidents = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { page = 1, limit = 20, status, type, severity } = req.query;
    const skip = (Number(page) - 1) * Number(limit);

    const query: any = {};
    if (status) query.status = status;
    if (type) query.type = type;
    if (severity) query.severity = severity;

    const [incidents, total] = await Promise.all([
      Incident.find(query)
        .populate('userId', 'name email')
        .sort({ timestamp: -1 })
        .skip(skip)
        .limit(Number(limit))
        .lean(),
      Incident.countDocuments(query)
    ]);

    res.status(200).json({
      success: true,
      data: incidents,
      pagination: {
        total,
        page: Number(page),
        limit: Number(limit),
        totalPages: Math.ceil(total / Number(limit)),
        hasNextPage: Number(page) * Number(limit) < total,
        hasPrevPage: Number(page) > 1
      }
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to get incidents'
    });
  }
};

export const getMyIncidents = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?.userId;
    const { page = 1, limit = 20 } = req.query;
    const skip = (Number(page) - 1) * Number(limit);

    const [incidents, total] = await Promise.all([
      Incident.find({ userId })
        .sort({ timestamp: -1 })
        .skip(skip)
        .limit(Number(limit))
        .lean(),
      Incident.countDocuments({ userId })
    ]);

    res.status(200).json({
      success: true,
      data: incidents,
      pagination: {
        total,
        page: Number(page),
        limit: Number(limit),
        totalPages: Math.ceil(total / Number(limit))
      }
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to get incidents'
    });
  }
};

export const getNearbyIncidents = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { lat, lng, radius = 5000 } = req.query;

    if (!lat || !lng) {
      res.status(400).json({
        success: false,
        error: 'Latitude and longitude are required'
      });
      return;
    }

    const incidents = await Incident.find({
      location: {
        $near: {
          $geometry: {
            type: 'Point',
            coordinates: [Number(lng), Number(lat)]
          },
          $maxDistance: Number(radius)
        }
      },
      status: 'active',
      timestamp: {
        $gte: new Date(Date.now() - 24 * 60 * 60 * 1000) // Last 24 hours
      }
    })
      .select('type severity location timestamp')
      .limit(50)
      .lean();

    res.status(200).json({
      success: true,
      data: incidents
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to get nearby incidents'
    });
  }
};

export const updateIncident = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const { status, resolvedBy } = req.body;
    const userId = req.user?.userId;

    const incident = await Incident.findById(id);
    if (!incident) {
      res.status(404).json({
        success: false,
        error: 'Incident not found'
      });
      return;
    }

    // Check authorization
    if (incident.userId.toString() !== userId && req.user?.role !== 'admin') {
      res.status(403).json({
        success: false,
        error: 'Not authorized to update this incident'
      });
      return;
    }

    // Update incident
    const updates: any = {};
    if (status) {
      updates.status = status;
      if (status === 'resolved') {
        updates.resolvedAt = new Date();
        updates.resolvedBy = resolvedBy || userId;
      }
    }

    const updatedIncident = await Incident.findByIdAndUpdate(
      id,
      updates,
      { new: true }
    );

    res.status(200).json({
      success: true,
      message: 'Incident updated successfully',
      data: { incident: updatedIncident }
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to update incident'
    });
  }
};

export const deleteIncident = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const userId = req.user?.userId;

    const incident = await Incident.findById(id);
    if (!incident) {
      res.status(404).json({
        success: false,
        error: 'Incident not found'
      });
      return;
    }

    // Check authorization (only admin or incident owner can delete)
    if (incident.userId.toString() !== userId && req.user?.role !== 'admin') {
      res.status(403).json({
        success: false,
        error: 'Not authorized to delete this incident'
      });
      return;
    }

    await Incident.findByIdAndDelete(id);

    res.status(200).json({
      success: true,
      message: 'Incident deleted successfully'
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to delete incident'
    });
  }
};
