import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { 
  insertBookingSchema, 
  insertUserSchema, 
  insertCustomerProfileSchema,
  insertPhotographerProfileSchema,
  insertReviewSchema,
  insertNotificationSchema,
  insertMessageSchema,
  insertPortfolioItemSchema,
  insertFavoriteSchema
} from "@shared/schema";
import { z } from "zod";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import Stripe from "stripe";
import { authenticate, login, register, type AuthRequest } from './auth';
import { findMatchingPhotographers, broadcastBooking, calculateSurgePricing } from './matching';
import { createPaymentIntent, capturePayment, cancelPayment, processRefund, createProSubscription, getPhotographerEarnings } from './payment';
import { uploadBookingPhotos, getBookingGallery, uploadPortfolioItem, generateDownloadLink, initializeMediaStorage } from './media';
import { db } from "./db";
import { bookings, bookingRequests, payouts } from "@shared/schema";
import { eq, desc, and, asc, lte } from 'drizzle-orm';

// Initialize media storage
initializeMediaStorage();

// Stripe configuration
const stripe = process.env.STRIPE_SECRET_KEY ? new Stripe(process.env.STRIPE_SECRET_KEY, {
  apiVersion: "2025-07-30.basil",
}) : null;

// Use auth middleware from auth module
const authenticateToken = authenticate;

export async function registerRoutes(app: Express): Promise<Server> {
  // ===== AUTH ROUTES =====
  
  // Register
  app.post("/api/auth/register", async (req, res) => {
    try {
      const result = await register(req.body);
      if (!result.success) {
        return res.status(400).json({ message: result.message });
      }
      res.json(result);
    } catch (error: any) {
      console.error("Registration error:", error);
      res.status(500).json({ message: "Registration failed" });
    }
  });

  // Login
  app.post("/api/auth/login", async (req, res) => {
    try {
      const result = await login(req.body.email, req.body.password);
      if (!result.success) {
        return res.status(401).json({ message: result.message });
      }
      res.json(result);
    } catch (error: any) {
      console.error("Login error:", error);
      res.status(500).json({ message: "Login failed" });
    }
  });

  // Get current user
  app.get("/api/auth/me", authenticateToken, async (req: any, res) => {
    try {
      let userWithProfile;
      
      if (req.user.role === 'customer') {
        userWithProfile = await storage.getCustomerWithProfile(req.user.id);
      } else if (req.user.role === 'photographer') {
        userWithProfile = await storage.getPhotographerWithProfile(req.user.id);
      } else {
        userWithProfile = req.user;
      }

      res.json({ success: true, user: userWithProfile });
    } catch (error: any) {
      console.error("Get user error:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // ===== BOOKING ROUTES =====
  
  // Create a new booking
  app.post("/api/bookings", authenticateToken, async (req: any, res) => {
    try {
      const bookingData = {
        ...req.body,
        customerId: req.user.id
      };
      
      const validatedData = insertBookingSchema.parse(bookingData);
      const booking = await storage.createBooking(validatedData);
      
      // Create notification for available photographers
      const photographers = await storage.getVerifiedPhotographers();
      photographers.forEach(async (photographer) => {
        await storage.createNotification({
          userId: photographer.id,
          type: 'booking_request',
          title: 'New Booking Request',
          message: `New ${booking.type} booking request in ${booking.location}`,
          data: { bookingId: booking.id }
        });
      });

      res.json({ success: true, booking });
    } catch (error: any) {
      console.error("Error creating booking:", error);
      res.status(400).json({ 
        success: false, 
        message: error.message || "Failed to create booking" 
      });
    }
  });

  // Get booking by ID
  app.get("/api/bookings/:id", authenticateToken, async (req, res) => {
    try {
      const { id } = req.params;
      const booking = await storage.getBooking(id);
      
      if (!booking) {
        return res.status(404).json({ 
          success: false, 
          message: "Booking not found" 
        });
      }
      
      res.json({ success: true, booking });
    } catch (error: any) {
      console.error("Error fetching booking:", error);
      res.status(500).json({ 
        success: false, 
        message: "Failed to fetch booking" 
      });
    }
  });

  // Get user's bookings
  app.get("/api/bookings", authenticateToken, async (req: any, res) => {
    try {
      let bookings;
      
      if (req.user.role === 'customer') {
        bookings = await storage.getBookingsByCustomer(req.user.id);
      } else if (req.user.role === 'photographer') {
        bookings = await storage.getBookingsByPhotographer(req.user.id);
      }

      res.json({ success: true, bookings });
    } catch (error: any) {
      console.error("Error fetching bookings:", error);
      res.status(500).json({ 
        success: false, 
        message: "Failed to fetch bookings" 
      });
    }
  });

  // Accept booking (photographer only)
  app.post("/api/bookings/:id/accept", authenticateToken, async (req: any, res) => {
    try {
      if (req.user.role !== 'photographer') {
        return res.status(403).json({ message: "Only photographers can accept bookings" });
      }

      const booking = await storage.assignPhotographerToBooking(req.params.id, req.user.id);
      
      // Notify customer
      await storage.createNotification({
        userId: booking.customerId,
        type: 'booking_accepted',
        title: 'Booking Accepted',
        message: 'Your booking has been accepted by a photographer',
        data: { bookingId: booking.id }
      });

      res.json({ success: true, booking });
    } catch (error: any) {
      console.error("Error accepting booking:", error);
      res.status(500).json({ message: "Failed to accept booking" });
    }
  });

  // Update booking status
  app.patch("/api/bookings/:id/status", authenticateToken, async (req: any, res) => {
    try {
      const { status } = req.body;
      const booking = await storage.updateBookingStatus(req.params.id, status);
      res.json({ success: true, booking });
    } catch (error: any) {
      console.error("Error updating booking status:", error);
      res.status(500).json({ message: "Failed to update booking status" });
    }
  });

  // ===== PHOTOGRAPHER ROUTES =====
  
  // Get verified photographers
  app.get("/api/photographers", async (req, res) => {
    try {
      const { lat, lng, radius, search, isOnline, isVerified } = req.query;
      
      let photographers;
      if (search) {
        photographers = await storage.searchPhotographers(
          search as string, 
          lat ? parseFloat(lat as string) : undefined,
          lng ? parseFloat(lng as string) : undefined
        );
      } else if (isOnline !== undefined || isVerified !== undefined) {
        photographers = await storage.getAllPhotographers({
          isOnline: isOnline === 'true',
          isVerified: isVerified === 'true'
        });
      } else {
        photographers = await storage.getVerifiedPhotographers(
          lat ? parseFloat(lat as string) : undefined,
          lng ? parseFloat(lng as string) : undefined,
          radius ? parseInt(radius as string) : undefined
        );
      }
      
      res.json({ success: true, photographers });
    } catch (error: any) {
      console.error("Error fetching photographers:", error);
      res.status(500).json({ 
        success: false, 
        message: "Failed to fetch photographers" 
      });
    }
  });

  // Get photographer profile
  app.get("/api/photographers/:id", async (req, res) => {
    try {
      const photographer = await storage.getPhotographerWithProfile(req.params.id);
      if (!photographer) {
        return res.status(404).json({ message: "Photographer not found" });
      }
      res.json({ success: true, photographer });
    } catch (error: any) {
      console.error("Error fetching photographer:", error);
      res.status(500).json({ message: "Failed to fetch photographer" });
    }
  });

  // Update photographer profile
  app.put("/api/photographers/profile", authenticateToken, async (req: any, res) => {
    try {
      if (req.user.role !== 'photographer') {
        return res.status(403).json({ message: "Only photographers can update photographer profile" });
      }

      const profile = await storage.updatePhotographerProfile(req.user.id, req.body);
      res.json({ success: true, profile });
    } catch (error: any) {
      console.error("Error updating photographer profile:", error);
      res.status(500).json({ message: "Failed to update profile" });
    }
  });
  
  // Update photographer online status
  app.post("/api/photographers/online-status", authenticateToken, async (req: any, res) => {
    try {
      if (req.user.role !== 'photographer') {
        return res.status(403).json({ message: "Only photographers can update online status" });
      }
      
      const { isOnline } = req.body;
      await storage.updatePhotographerOnlineStatus(req.user.id, isOnline);
      res.json({ success: true, isOnline });
    } catch (error: any) {
      console.error("Error updating online status:", error);
      res.status(500).json({ message: "Failed to update online status" });
    }
  });
  
  // Get photographer statistics
  app.get("/api/photographers/:id/stats", authenticateToken, async (req: any, res) => {
    try {
      const stats = await storage.getPhotographerStats(req.params.id);
      const payouts = await storage.getPhotographerPayouts(req.params.id);
      const mediaStats = await storage.getMediaStorageStats(req.params.id);
      
      res.json({ 
        success: true, 
        stats: {
          ...stats,
          totalEarnings: payouts.reduce((sum, p) => sum + parseFloat(p.amount), 0),
          pendingPayouts: payouts.filter(p => p.status === 'pending').length,
          ...mediaStats
        }
      });
    } catch (error: any) {
      console.error("Error fetching photographer stats:", error);
      res.status(500).json({ message: "Failed to fetch statistics" });
    }
  });

  // ===== PORTFOLIO ROUTES =====
  
  // Add portfolio item
  app.post("/api/portfolio", authenticateToken, async (req: any, res) => {
    try {
      if (req.user.role !== 'photographer') {
        return res.status(403).json({ message: "Only photographers can add portfolio items" });
      }

      const portfolioData = {
        ...req.body,
        photographerId: req.user.id
      };

      const item = await storage.createPortfolioItem(portfolioData);
      res.json({ success: true, item });
    } catch (error: any) {
      console.error("Error adding portfolio item:", error);
      res.status(500).json({ message: "Failed to add portfolio item" });
    }
  });

  // Get portfolio
  app.get("/api/portfolio/:photographerId", async (req, res) => {
    try {
      const portfolio = await storage.getPortfolioByPhotographer(req.params.photographerId);
      res.json({ success: true, portfolio });
    } catch (error: any) {
      console.error("Error fetching portfolio:", error);
      res.status(500).json({ message: "Failed to fetch portfolio" });
    }
  });

  // ===== REVIEW ROUTES =====
  
  // Create review
  app.post("/api/reviews", authenticateToken, async (req: any, res) => {
    try {
      const reviewData = {
        ...req.body,
        reviewerId: req.user.id
      };

      const review = await storage.createReview(reviewData);
      res.json({ success: true, review });
    } catch (error: any) {
      console.error("Error creating review:", error);
      res.status(500).json({ message: "Failed to create review" });
    }
  });

  // Get reviews for photographer
  app.get("/api/reviews/photographer/:id", async (req, res) => {
    try {
      const reviews = await storage.getReviewsByPhotographer(req.params.id);
      res.json({ success: true, reviews });
    } catch (error: any) {
      console.error("Error fetching reviews:", error);
      res.status(500).json({ message: "Failed to fetch reviews" });
    }
  });

  // ===== FAVORITE ROUTES =====
  
  // Add favorite
  app.post("/api/favorites", authenticateToken, async (req: any, res) => {
    try {
      if (req.user.role !== 'customer') {
        return res.status(403).json({ message: "Only customers can add favorites" });
      }

      const favorite = await storage.addFavorite({
        customerId: req.user.id,
        photographerId: req.body.photographerId
      });

      res.json({ success: true, favorite });
    } catch (error: any) {
      console.error("Error adding favorite:", error);
      res.status(500).json({ message: "Failed to add favorite" });
    }
  });

  // Remove favorite
  app.delete("/api/favorites/:photographerId", authenticateToken, async (req: any, res) => {
    try {
      if (req.user.role !== 'customer') {
        return res.status(403).json({ message: "Only customers can remove favorites" });
      }

      await storage.removeFavorite(req.user.id, req.params.photographerId);
      res.json({ success: true });
    } catch (error: any) {
      console.error("Error removing favorite:", error);
      res.status(500).json({ message: "Failed to remove favorite" });
    }
  });

  // Get user's favorites
  app.get("/api/favorites", authenticateToken, async (req: any, res) => {
    try {
      if (req.user.role !== 'customer') {
        return res.status(403).json({ message: "Only customers can view favorites" });
      }

      const favorites = await storage.getFavoritesByCustomer(req.user.id);
      res.json({ success: true, favorites });
    } catch (error: any) {
      console.error("Error fetching favorites:", error);
      res.status(500).json({ message: "Failed to fetch favorites" });
    }
  });

  // ===== AVAILABILITY ROUTES =====
  
  // Set photographer availability
  app.post("/api/availability", authenticateToken, async (req: any, res) => {
    try {
      if (req.user.role !== 'photographer') {
        return res.status(403).json({ message: "Only photographers can set availability" });
      }
      
      const availabilityData = {
        photographerId: req.user.id,
        date: new Date(req.body.date),
        isAvailable: req.body.isAvailable,
        timeSlots: req.body.timeSlots || []
      };
      
      const availability = await storage.setPhotographerAvailability(availabilityData);
      res.json({ success: true, availability });
    } catch (error: any) {
      console.error("Error setting availability:", error);
      res.status(500).json({ message: "Failed to set availability" });
    }
  });
  
  // Get photographer availability
  app.get("/api/photographers/:id/availability", async (req, res) => {
    try {
      const { startDate, endDate } = req.query;
      
      const availability = await storage.getPhotographerAvailability(
        req.params.id,
        new Date(startDate as string),
        new Date(endDate as string)
      );
      
      res.json({ success: true, availability });
    } catch (error: any) {
      console.error("Error fetching availability:", error);
      res.status(500).json({ message: "Failed to fetch availability" });
    }
  });
  
  // Check photographer availability for a specific date
  app.get("/api/photographers/:id/check-availability", async (req, res) => {
    try {
      const { date } = req.query;
      const isAvailable = await storage.checkPhotographerAvailability(
        req.params.id,
        new Date(date as string)
      );
      
      res.json({ success: true, isAvailable });
    } catch (error: any) {
      console.error("Error checking availability:", error);
      res.status(500).json({ message: "Failed to check availability" });
    }
  });
  
  // ===== BOOKING REQUEST ROUTES =====
  
  // Get pending booking requests for photographer
  app.get("/api/booking-requests", authenticateToken, async (req: any, res) => {
    try {
      if (req.user.role !== 'photographer') {
        return res.status(403).json({ message: "Only photographers can view booking requests" });
      }
      
      const requests = await db
        .select({
          request: bookingRequests,
          booking: bookings
        })
        .from(bookingRequests)
        .innerJoin(bookings, eq(bookingRequests.bookingId, bookings.id))
        .where(and(
          eq(bookingRequests.photographerId, req.user.id),
          eq(bookingRequests.status, 'pending')
        ))
        .orderBy(desc(bookingRequests.createdAt));
      
      res.json({ success: true, requests });
    } catch (error: any) {
      console.error("Error fetching booking requests:", error);
      res.status(500).json({ message: "Failed to fetch booking requests" });
    }
  });
  
  // Respond to booking request
  app.post("/api/booking-requests/:id/respond", authenticateToken, async (req: any, res) => {
    try {
      const { accepted } = req.body;
      
      await db
        .update(bookingRequests)
        .set({ 
          status: accepted ? 'accepted' : 'rejected',
          respondedAt: new Date()
        })
        .where(eq(bookingRequests.id, req.params.id));
      
      if (accepted) {
        // Get the booking request
        const [request] = await db
          .select()
          .from(bookingRequests)
          .where(eq(bookingRequests.id, req.params.id));
        
        if (request) {
          // Assign photographer to booking
          await storage.assignPhotographerToBooking(request.bookingId, request.photographerId);
        }
      }
      
      res.json({ success: true });
    } catch (error: any) {
      console.error("Error responding to booking request:", error);
      res.status(500).json({ message: "Failed to respond to booking request" });
    }
  });
  
  // ===== PAYOUT ROUTES =====
  
  // Get photographer payouts
  app.get("/api/payouts", authenticateToken, async (req: any, res) => {
    try {
      if (req.user.role !== 'photographer') {
        return res.status(403).json({ message: "Only photographers can view payouts" });
      }
      
      const payouts = await storage.getPhotographerPayouts(req.user.id);
      const pending = await storage.getPendingPayouts(req.user.id);
      
      res.json({ 
        success: true, 
        payouts,
        pendingPayouts: pending,
        totalEarnings: payouts.reduce((sum, p) => sum + parseFloat(p.amount), 0),
        pendingAmount: pending.reduce((sum, p) => sum + parseFloat(p.amount), 0)
      });
    } catch (error: any) {
      console.error("Error fetching payouts:", error);
      res.status(500).json({ message: "Failed to fetch payouts" });
    }
  });
  
  // Request payout
  app.post("/api/payouts/request", authenticateToken, async (req: any, res) => {
    try {
      if (req.user.role !== 'photographer') {
        return res.status(403).json({ message: "Only photographers can request payouts" });
      }
      
      // Get pending payouts
      const pendingPayouts = await storage.getPendingPayouts(req.user.id);
      
      if (pendingPayouts.length === 0) {
        return res.status(400).json({ message: "No pending payouts to request" });
      }
      
      // Process payout (simplified - in production would integrate with payment processor)
      for (const payout of pendingPayouts) {
        await db
          .update(payouts)
          .set({ 
            status: 'processing',
            processedDate: new Date()
          })
          .where(eq(payouts.id, payout.id));
      }
      
      res.json({ 
        success: true, 
        message: "Payout request submitted",
        amount: pendingPayouts.reduce((sum, p) => sum + parseFloat(p.amount), 0)
      });
    } catch (error: any) {
      console.error("Error requesting payout:", error);
      res.status(500).json({ message: "Failed to request payout" });
    }
  });
  
  // ===== ANALYTICS ROUTES =====
  
  // Get platform statistics (admin only - for now open)
  app.get("/api/analytics/platform", authenticateToken, async (req: any, res) => {
    try {
      const activeBookings = await storage.getActiveBookingsInArea(0, 0, 10000, new Date());
      const availablePhotographers = await storage.getAvailablePhotographersCount(0, 0, 10000, new Date());
      const mediaStats = await storage.getMediaStorageStats();
      
      res.json({ 
        success: true,
        stats: {
          activeBookings: activeBookings.length,
          availablePhotographers,
          ...mediaStats
        }
      });
    } catch (error: any) {
      console.error("Error fetching platform analytics:", error);
      res.status(500).json({ message: "Failed to fetch analytics" });
    }
  });
  
  // Get customer statistics
  app.get("/api/analytics/customer", authenticateToken, async (req: any, res) => {
    try {
      if (req.user.role !== 'customer') {
        return res.status(403).json({ message: "Only customers can view customer analytics" });
      }
      
      const bookings = await storage.getBookingsByCustomer(req.user.id);
      const favorites = await storage.getFavoritesByCustomer(req.user.id);
      
      res.json({ 
        success: true,
        stats: {
          totalBookings: bookings.length,
          completedBookings: bookings.filter(b => b.status === 'completed').length,
          upcomingBookings: bookings.filter(b => ['pending', 'accepted'].includes(b.status)).length,
          totalSpent: bookings
            .filter(b => b.status === 'completed')
            .reduce((sum, b) => sum + parseFloat(b.amount), 0),
          favoritePhotographers: favorites.length
        }
      });
    } catch (error: any) {
      console.error("Error fetching customer analytics:", error);
      res.status(500).json({ message: "Failed to fetch analytics" });
    }
  });
  
  // ===== MEDIA MANAGEMENT ROUTES =====
  
  // Clean expired media galleries
  app.post("/api/media/cleanup", authenticateToken, async (req: any, res) => {
    try {
      // This would typically be a scheduled job
      const expiredGalleries = await storage.getExpiredMediaGalleries();
      
      for (const gallery of expiredGalleries) {
        // Delete media items for expired galleries
        const media = await storage.getBookingMedia(gallery.bookingId);
        for (const item of media) {
          if (item.type === 'proof') {
            await storage.deleteMediaItem(item.id);
          }
        }
      }
      
      // Clean expired download tokens
      await storage.deleteExpiredDownloadTokens();
      
      res.json({ 
        success: true, 
        message: `Cleaned ${expiredGalleries.length} expired galleries`
      });
    } catch (error: any) {
      console.error("Error cleaning media:", error);
      res.status(500).json({ message: "Failed to clean media" });
    }
  });
  
  // ===== NOTIFICATION ROUTES =====
  
  // Get notifications
  app.get("/api/notifications", authenticateToken, async (req: any, res) => {
    try {
      const limit = req.query.limit ? parseInt(req.query.limit as string) : 50;
      const notifications = await storage.getNotificationsByUser(req.user.id, limit);
      res.json({ success: true, notifications });
    } catch (error: any) {
      console.error("Error fetching notifications:", error);
      res.status(500).json({ message: "Failed to fetch notifications" });
    }
  });

  // Mark notification as read
  app.patch("/api/notifications/:id/read", authenticateToken, async (req, res) => {
    try {
      const notification = await storage.markNotificationAsRead(req.params.id);
      res.json({ success: true, notification });
    } catch (error: any) {
      console.error("Error marking notification as read:", error);
      res.status(500).json({ message: "Failed to mark notification as read" });
    }
  });

  // ===== PAYMENT ROUTES =====
  
  // Create payment intent with business logic
  app.post("/api/create-payment-intent", authenticateToken, async (req: any, res) => {
    try {
      const { bookingId } = req.body;
      const booking = await storage.getBooking(bookingId);
      if (!booking) {
        return res.status(404).json({ message: "Booking not found" });
      }
      
      const paymentDetails = {
        amount: parseFloat(booking.amount),
        customerId: booking.customerId,
        photographerId: booking.photographerId || '',
        bookingId: booking.id,
        description: `Photography service - ${booking.serviceType}`
      };
      
      const result = await createPaymentIntent(paymentDetails);
      res.json({ success: true, clientSecret: result.client_secret });
    } catch (error: any) {
      console.error("Error creating payment intent:", error);
      res.status(500).json({ message: error.message });
    }
  });
  
  // Capture payment
  app.post("/api/payments/:bookingId/capture", authenticateToken, async (req: any, res) => {
    try {
      const result = await capturePayment(req.params.bookingId);
      res.json(result);
    } catch (error: any) {
      console.error("Error capturing payment:", error);
      res.status(500).json({ message: error.message });
    }
  });
  
  // Process refund
  app.post("/api/payments/:bookingId/refund", authenticateToken, async (req: any, res) => {
    try {
      const result = await processRefund(req.params.bookingId, req.body.reason);
      res.json(result);
    } catch (error: any) {
      console.error("Error processing refund:", error);
      res.status(500).json({ message: error.message });
    }
  });
  
  // Get photographer earnings
  app.get("/api/photographers/:id/earnings", authenticateToken, async (req: any, res) => {
    try {
      const earnings = await getPhotographerEarnings(req.params.id);
      res.json({ success: true, earnings });
    } catch (error: any) {
      console.error("Error fetching earnings:", error);
      res.status(500).json({ message: error.message });
    }
  });
  
  // Create Pro subscription
  app.post("/api/photographers/subscribe", authenticateToken, async (req: any, res) => {
    try {
      const result = await createProSubscription(req.user.id);
      res.json(result);
    } catch (error: any) {
      console.error("Error creating subscription:", error);
      res.status(500).json({ message: error.message });
    }
  });

  // ===== MESSAGE ROUTES =====
  
  // Send message
  app.post("/api/messages", authenticateToken, async (req: any, res) => {
    try {
      const messageData = {
        ...req.body,
        senderId: req.user.id
      };

      const message = await storage.createMessage(messageData);
      res.json({ success: true, message });
    } catch (error: any) {
      console.error("Error sending message:", error);
      res.status(500).json({ message: "Failed to send message" });
    }
  });

  // Get messages for booking
  app.get("/api/messages/:bookingId", authenticateToken, async (req: any, res) => {
    try {
      const messages = await storage.getMessagesByBooking(req.params.bookingId);
      
      // Mark messages as read (if function exists in storage)
      // await storage.markMessagesAsRead(req.params.bookingId, req.user.id);
      
      res.json({ success: true, messages });
    } catch (error: any) {
      console.error("Error fetching messages:", error);
      res.status(500).json({ message: "Failed to fetch messages" });
    }
  });

  // ===== MATCHING ROUTES =====
  
  // Find matching photographers
  app.post("/api/bookings/:id/find-photographers", authenticateToken, async (req: any, res) => {
    try {
      const booking = await storage.getBooking(req.params.id);
      if (!booking) {
        return res.status(404).json({ message: "Booking not found" });
      }
      
      const criteria: any = {
        location: { 
          lat: parseFloat(booking.latitude), 
          lng: parseFloat(booking.longitude) 
        },
        serviceType: booking.serviceType,
        scheduledDate: booking.scheduledDate,
        requirements: booking.requirements ? JSON.parse(booking.requirements) : []
      };
      
      const photographers = await findMatchingPhotographers(criteria);
      res.json({ success: true, photographers });
    } catch (error: any) {
      console.error("Error finding photographers:", error);
      res.status(500).json({ message: error.message });
    }
  });
  
  // Broadcast booking to photographers
  app.post("/api/bookings/:id/broadcast", authenticateToken, async (req: any, res) => {
    try {
      const booking = await storage.getBooking(req.params.id);
      if (!booking) {
        return res.status(404).json({ message: "Booking not found" });
      }
      
      const result = await broadcastBooking(booking);
      res.json(result);
    } catch (error: any) {
      console.error("Error broadcasting booking:", error);
      res.status(500).json({ message: error.message });
    }
  });
  
  // Get surge pricing
  app.get("/api/pricing/surge", authenticateToken, async (req: any, res) => {
    try {
      const { lat, lng, serviceType } = req.query;
      const surgeMultiplier = await calculateSurgePricing(
        { lat: parseFloat(lat as string), lng: parseFloat(lng as string) },
        new Date(),
        serviceType as string
      );
      res.json({ success: true, surgeMultiplier });
    } catch (error: any) {
      console.error("Error calculating surge pricing:", error);
      res.status(500).json({ message: error.message });
    }
  });
  
  // ===== MEDIA ROUTES =====
  
  // Upload booking photos
  app.post("/api/bookings/:id/photos", authenticateToken, async (req: any, res) => {
    try {
      const mediaUpload = {
        bookingId: req.params.id,
        photographerId: req.user.id,
        files: req.body.photos || [],
        type: req.body.type || 'proof'
      };
      
      const result = await uploadBookingPhotos(mediaUpload);
      res.json(result);
    } catch (error: any) {
      console.error("Error uploading photos:", error);
      res.status(500).json({ message: error.message });
    }
  });
  
  // Get booking gallery
  app.get("/api/bookings/:id/gallery", authenticateToken, async (req: any, res) => {
    try {
      const gallery = await getBookingGallery(req.params.id, req.user.id);
      res.json({ success: true, gallery });
    } catch (error: any) {
      console.error("Error fetching gallery:", error);
      res.status(500).json({ message: error.message });
    }
  });
  
  // Upload portfolio item
  app.post("/api/portfolio", authenticateToken, async (req: any, res) => {
    try {
      const portfolioUpload = {
        photographerId: req.user.id,
        bookingId: '',
        files: req.body.files || [],
        type: 'portfolio' as const
      };
      
      const result = await uploadPortfolioItem(portfolioUpload);
      res.json(result);
    } catch (error: any) {
      console.error("Error uploading portfolio item:", error);
      res.status(500).json({ message: error.message });
    }
  });
  
  // Generate download link
  app.post("/api/media/:id/download", authenticateToken, async (req: any, res) => {
    try {
      const result = await generateDownloadLink(req.params.id, req.user.id);
      res.json(result);
    } catch (error: any) {
      console.error("Error generating download link:", error);
      res.status(500).json({ message: error.message });
    }
  });
  
  // Delete portfolio item
  app.delete("/api/portfolio/:id", authenticateToken, async (req: any, res) => {
    try {
      if (req.user.role !== 'photographer') {
        return res.status(403).json({ message: "Only photographers can delete portfolio items" });
      }
      
      await storage.deletePortfolioItem(req.params.id, req.user.id);
      res.json({ success: true });
    } catch (error: any) {
      console.error("Error deleting portfolio item:", error);
      res.status(500).json({ message: "Failed to delete portfolio item" });
    }
  });
  
  // ===== SUBSCRIPTION ROUTES =====
  
  // Create or get photographer subscription
  app.post("/api/subscription/pro", authenticateToken, async (req: any, res) => {
    try {
      if (req.user.role !== 'photographer') {
        return res.status(403).json({ message: "Only photographers can subscribe to Pro" });
      }
      
      const result = await createProSubscription(req.user.id);
      res.json(result);
    } catch (error: any) {
      console.error("Error creating subscription:", error);
      res.status(500).json({ message: error.message });
    }
  });
  
  // Check subscription status
  app.get("/api/subscription/status", authenticateToken, async (req: any, res) => {
    try {
      if (req.user.role !== 'photographer') {
        return res.status(403).json({ message: "Only photographers have subscriptions" });
      }
      
      const profile = await storage.getPhotographerProfile(req.user.id);
      res.json({ 
        success: true,
        isProSubscriber: profile?.isProSubscriber || false,
        subscriptionEndDate: profile?.subscriptionEndDate || null
      });
    } catch (error: any) {
      console.error("Error checking subscription:", error);
      res.status(500).json({ message: "Failed to check subscription status" });
    }
  });
  
  // ===== SEARCH ROUTES =====
  
  // Advanced photographer search
  app.post("/api/search/photographers", async (req, res) => {
    try {
      const { 
        query,
        location,
        serviceTypes,
        minRating,
        maxPrice,
        availability,
        equipment
      } = req.body;
      
      let photographers = await storage.searchPhotographers(
        query || '',
        location?.lat,
        location?.lng
      );
      
      // Apply additional filters
      if (serviceTypes && serviceTypes.length > 0) {
        photographers = photographers.filter(p => 
          p.profile?.specializations?.some(s => serviceTypes.includes(s))
        );
      }
      
      if (minRating) {
        photographers = photographers.filter(p => 
          (p.profile?.rating || 0) >= minRating
        );
      }
      
      if (maxPrice) {
        photographers = photographers.filter(p => 
          parseFloat(p.profile?.basePrice || '0') <= maxPrice
        );
      }
      
      res.json({ success: true, photographers });
    } catch (error: any) {
      console.error("Error searching photographers:", error);
      res.status(500).json({ message: "Failed to search photographers" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
