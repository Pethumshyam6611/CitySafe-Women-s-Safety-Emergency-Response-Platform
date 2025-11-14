import { Response } from 'express';
import { TrustedContact, User } from '../models';
import { AuthRequest } from '../types';

export const addTrustedContact = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { name, phone, email, relationship, priority } = req.body;
    const userId = req.user?.userId;

    const contact = await TrustedContact.create({
      userId,
      name,
      phone,
      email,
      relationship,
      priority: priority || 1
    });

    // Add to user's trusted contacts array
    await User.findByIdAndUpdate(userId, {
      $push: { trustedContacts: contact._id }
    });

    res.status(201).json({
      success: true,
      message: 'Trusted contact added successfully',
      data: { contact }
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to add trusted contact'
    });
  }
};

export const getTrustedContacts = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?.userId;

    const contacts = await TrustedContact.find({ userId, isActive: true })
      .sort({ priority: 1 })
      .lean();

    res.status(200).json({
      success: true,
      data: contacts
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to get trusted contacts'
    });
  }
};

export const updateTrustedContact = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const userId = req.user?.userId;
    const updates = req.body;

    const contact = await TrustedContact.findOne({ _id: id, userId });
    if (!contact) {
      res.status(404).json({
        success: false,
        error: 'Trusted contact not found'
      });
      return;
    }

    const updatedContact = await TrustedContact.findByIdAndUpdate(
      id,
      updates,
      { new: true, runValidators: true }
    );

    res.status(200).json({
      success: true,
      message: 'Trusted contact updated successfully',
      data: { contact: updatedContact }
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to update trusted contact'
    });
  }
};

export const deleteTrustedContact = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const userId = req.user?.userId;

    const contact = await TrustedContact.findOne({ _id: id, userId });
    if (!contact) {
      res.status(404).json({
        success: false,
        error: 'Trusted contact not found'
      });
      return;
    }

    await TrustedContact.findByIdAndDelete(id);

    // Remove from user's trusted contacts array
    await User.findByIdAndUpdate(userId, {
      $pull: { trustedContacts: id }
    });

    res.status(200).json({
      success: true,
      message: 'Trusted contact deleted successfully'
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to delete trusted contact'
    });
  }
};
