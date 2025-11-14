import { Notification, User, TrustedContact } from '../models';
import { INotification } from '../types';

export class NotificationService {
  async createNotification(data: Partial<INotification>): Promise<INotification> {
    try {
      const notification = await Notification.create(data);

      // TODO: Integrate with push notification service (Firebase, OneSignal, etc.)
      // this.sendPushNotification(notification);

      return notification;
    } catch (error) {
      console.error('Error creating notification:', error);
      throw error;
    }
  }

  async sendSOSAlert(userId: string, incidentId: string, location: { lat: number; lng: number }) {
    try {
      const user = await User.findById(userId).populate('trustedContacts');
      if (!user) {
        throw new Error('User not found');
      }

      // Notify the user
      await this.createNotification({
        userId: user._id,
        type: 'sos_alert',
        title: 'SOS Alert Activated',
        message: 'Your emergency alert has been sent to your trusted contacts and authorities.',
        priority: 'critical',
        data: { incidentId, location }
      });

      // Notify trusted contacts
      if (user.emergencyPreferences.notifyContacts) {
        for (const contactId of user.trustedContacts) {
          const contact = await TrustedContact.findById(contactId);
          if (contact && contact.isActive) {
            // Send SMS/Email to trusted contact
            // TODO: Integrate with SMS/Email service
            console.log(`SOS Alert sent to: ${contact.name} (${contact.phone})`);
          }
        }
      }

      // Notify nearby users
      await this.notifyNearbyUsers(location, {
        type: 'incident_nearby',
        title: 'Emergency Alert Nearby',
        message: 'An emergency has been reported in your area. Stay alert.',
        priority: 'high',
        data: { incidentId, location }
      });

      return { success: true, message: 'SOS alerts sent successfully' };
    } catch (error) {
      console.error('Error sending SOS alert:', error);
      throw error;
    }
  }

  async notifyNearbyUsers(
    location: { lat: number; lng: number },
    notificationData: Partial<INotification>,
    radiusMeters: number = 5000
  ) {
    try {
      // Find users within radius
      const nearbyUsers = await User.find({
        'lastLocation.lat': {
          $gte: location.lat - 0.05,
          $lte: location.lat + 0.05
        },
        'lastLocation.lng': {
          $gte: location.lng - 0.05,
          $lte: location.lng + 0.05
        },
        isActive: true
      });

      // Create notifications for nearby users
      const notifications = nearbyUsers.map(user => ({
        ...notificationData,
        userId: user._id
      }));

      if (notifications.length > 0) {
        await Notification.insertMany(notifications);
      }

      return notifications.length;
    } catch (error) {
      console.error('Error notifying nearby users:', error);
      throw error;
    }
  }

  async sendDangerZoneAlert(userId: string, prediction: any) {
    try {
      await this.createNotification({
        userId,
        type: 'danger_zone',
        title: 'Entering High-Risk Area',
        message: `Risk level: ${prediction.value}/100. ${prediction.description || 'Stay alert.'}`,
        priority: prediction.value > 70 ? 'high' : 'medium',
        data: { prediction }
      });
    } catch (error) {
      console.error('Error sending danger zone alert:', error);
      throw error;
    }
  }

  async markAsRead(notificationId: string, userId: string): Promise<INotification | null> {
    try {
      const notification = await Notification.findOneAndUpdate(
        { _id: notificationId, userId },
        { read: true, readAt: new Date() },
        { new: true }
      );
      return notification;
    } catch (error) {
      console.error('Error marking notification as read:', error);
      throw error;
    }
  }

  async getUserNotifications(
    userId: string,
    options: { page?: number; limit?: number; unreadOnly?: boolean } = {}
  ) {
    try {
      const { page = 1, limit = 20, unreadOnly = false } = options;
      const skip = (page - 1) * limit;

      const query: any = { userId };
      if (unreadOnly) {
        query.read = false;
      }

      const [notifications, total] = await Promise.all([
        Notification.find(query)
          .sort({ createdAt: -1 })
          .skip(skip)
          .limit(limit)
          .lean(),
        Notification.countDocuments(query)
      ]);

      return {
        notifications,
        pagination: {
          total,
          page,
          limit,
          totalPages: Math.ceil(total / limit),
          hasNextPage: page * limit < total,
          hasPrevPage: page > 1
        }
      };
    } catch (error) {
      console.error('Error getting user notifications:', error);
      throw error;
    }
  }

  async getUnreadCount(userId: string): Promise<number> {
    try {
      return await Notification.countDocuments({ userId, read: false });
    } catch (error) {
      console.error('Error getting unread count:', error);
      throw error;
    }
  }

  private async sendPushNotification(notification: INotification) {
    // TODO: Implement push notification integration
    // Example with Firebase Cloud Messaging:
    // - Get user's FCM token from User model
    // - Send push notification via FCM
    console.log('Push notification would be sent:', notification.title);
  }
}

export default new NotificationService();
