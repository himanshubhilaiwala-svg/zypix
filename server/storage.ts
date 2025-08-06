import { 
  bookings, 
  users, 
  customerProfiles,
  photographerProfiles,
  reviews,
  notifications,
  messages,
  portfolioItems,
  favorites,
  photographerAvailability,
  payouts,
  mediaItems,
  bookingRequests,
  downloadTokens,
  type User, 
  type InsertUser, 
  type Booking, 
  type InsertBooking,
  type CustomerProfile,
  type InsertCustomerProfile,
  type PhotographerProfile,
  type InsertPhotographerProfile,
  type Review,
  type InsertReview,
  type Notification,
  type InsertNotification,
  type Message,
  type InsertMessage,
  type PortfolioItem,
  type InsertPortfolioItem,
  type Favorite,
  type InsertFavorite,
  type PhotographerAvailability,
  type InsertPhotographerAvailability,
  type Payout,
  type InsertPayout,
  type MediaItem,
  type InsertMediaItem,
  type BookingRequest,
  type InsertBookingRequest,
  type DownloadToken,
  type InsertDownloadToken,
  type BookingWithDetails,
  type PhotographerWithProfile,
  type CustomerWithProfile
} from "@shared/schema";
import { db } from "./db";
import { eq, and, desc, asc, like, sql } from "drizzle-orm";

export interface IStorage {
  // User operations
  getUser(id: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: string, updates: Partial<User>): Promise<User>;
  
  // Customer profile operations
  getCustomerProfile(userId: string): Promise<CustomerProfile | undefined>;
  createCustomerProfile(profile: InsertCustomerProfile): Promise<CustomerProfile>;
  updateCustomerProfile(userId: string, updates: Partial<CustomerProfile>): Promise<CustomerProfile>;
  getCustomerWithProfile(userId: string): Promise<CustomerWithProfile | undefined>;
  
  // Photographer profile operations
  getPhotographerProfile(userId: string): Promise<PhotographerProfile | undefined>;
  createPhotographerProfile(profile: InsertPhotographerProfile): Promise<PhotographerProfile>;
  updatePhotographerProfile(userId: string, updates: Partial<PhotographerProfile>): Promise<PhotographerProfile>;
  getPhotographerWithProfile(userId: string): Promise<PhotographerWithProfile | undefined>;
  getVerifiedPhotographers(lat?: number, lng?: number, radius?: number): Promise<PhotographerWithProfile[]>;
  searchPhotographers(query: string, lat?: number, lng?: number): Promise<PhotographerWithProfile[]>;
  
  // Booking operations
  createBooking(booking: InsertBooking): Promise<Booking>;
  getBooking(id: string): Promise<BookingWithDetails | undefined>;
  getBookingsByCustomer(customerId: string): Promise<BookingWithDetails[]>;
  getBookingsByPhotographer(photographerId: string): Promise<BookingWithDetails[]>;
  updateBookingStatus(id: string, status: string, updates?: Partial<Booking>): Promise<Booking>;
  assignPhotographerToBooking(bookingId: string, photographerId: string): Promise<Booking>;
  
  // Review operations
  createReview(review: InsertReview): Promise<Review>;
  getReviewsByPhotographer(photographerId: string): Promise<Review[]>;
  getReviewsByCustomer(customerId: string): Promise<Review[]>;
  getBookingReview(bookingId: string): Promise<Review | undefined>;
  
  // Notification operations
  createNotification(notification: InsertNotification): Promise<Notification>;
  getNotificationsByUser(userId: string, limit?: number): Promise<Notification[]>;
  markNotificationAsRead(notificationId: string): Promise<Notification>;
  markAllNotificationsAsRead(userId: string): Promise<void>;
  
  // Message operations
  createMessage(message: InsertMessage): Promise<Message>;
  getMessagesByBooking(bookingId: string): Promise<Message[]>;
  markMessagesAsRead(bookingId: string, userId: string): Promise<void>;
  
  // Portfolio operations
  createPortfolioItem(item: InsertPortfolioItem): Promise<PortfolioItem>;
  getPortfolioByPhotographer(photographerId: string): Promise<PortfolioItem[]>;
  updatePortfolioItem(id: string, updates: Partial<PortfolioItem>): Promise<PortfolioItem>;
  deletePortfolioItem(id: string): Promise<void>;
  
  // Favorite operations
  addFavorite(favorite: InsertFavorite): Promise<Favorite>;
  removeFavorite(customerId: string, photographerId: string): Promise<void>;
  getFavoritesByCustomer(customerId: string): Promise<PhotographerWithProfile[]>;
  isFavorite(customerId: string, photographerId: string): Promise<boolean>;
  
  // Availability operations
  setPhotographerAvailability(availability: InsertPhotographerAvailability): Promise<PhotographerAvailability>;
  getPhotographerAvailability(photographerId: string, startDate: Date, endDate: Date): Promise<PhotographerAvailability[]>;
  updatePhotographerOnlineStatus(photographerId: string, isOnline: boolean): Promise<void>;
  
  // Business logic operations - Matching
  getAllPhotographers(filters?: { isOnline?: boolean; isVerified?: boolean }): Promise<PhotographerWithProfile[]>;
  checkPhotographerAvailability(photographerId: string, date: Date): Promise<boolean>;
  getPhotographerStats(photographerId: string): Promise<{ totalBookings: number; acceptedBookings: number }>;
  addPendingBookingRequest(bookingId: string, photographerId: string): Promise<void>;
  getActiveBookingsInArea(lat: number, lng: number, radius: number, date: Date): Promise<Booking[]>;
  getAvailablePhotographersCount(lat: number, lng: number, radius: number, date: Date): Promise<number>;
  
  // Business logic operations - Payment
  updateBookingPayment(bookingId: string, updates: Partial<Booking>): Promise<void>;
  createPayout(payout: InsertPayout): Promise<Payout>;
  getPhotographerPayouts(photographerId: string): Promise<Payout[]>;
  getPendingPayouts(photographerId: string): Promise<Payout[]>;
  updateUserStripeCustomer(userId: string, stripeCustomerId: string): Promise<void>;
  adjustPhotographerPayout(photographerId: string, bookingId: string, amount: number, reason: string): Promise<void>;
  
  // Business logic operations - Media
  createMediaItem(item: InsertMediaItem): Promise<MediaItem>;
  getBookingMedia(bookingId: string): Promise<MediaItem[]>;
  deleteMediaItem(id: string): Promise<void>;
  createDownloadToken(token: InsertDownloadToken): Promise<DownloadToken>;
  getExpiredMediaGalleries(): Promise<{ bookingId: string }[]>;
  deleteExpiredDownloadTokens(): Promise<void>;
  getMediaStorageStats(photographerId?: string): Promise<{ totalSize: number; fileCount: number; byType: any }>;
  addPortfolioItem(item: InsertPortfolioItem): Promise<PortfolioItem>;
}

export class DatabaseStorage implements IStorage {
  // User operations
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user || undefined;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(insertUser)
      .returning();
    return user;
  }

  async updateUser(id: string, updates: Partial<User>): Promise<User> {
    const [user] = await db
      .update(users)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(users.id, id))
      .returning();
    return user;
  }

  // Customer profile operations
  async getCustomerProfile(userId: string): Promise<CustomerProfile | undefined> {
    const [profile] = await db.select().from(customerProfiles).where(eq(customerProfiles.userId, userId));
    return profile || undefined;
  }

  async createCustomerProfile(profile: InsertCustomerProfile): Promise<CustomerProfile> {
    const [newProfile] = await db
      .insert(customerProfiles)
      .values(profile)
      .returning();
    return newProfile;
  }

  async updateCustomerProfile(userId: string, updates: Partial<CustomerProfile>): Promise<CustomerProfile> {
    const [profile] = await db
      .update(customerProfiles)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(customerProfiles.userId, userId))
      .returning();
    return profile;
  }

  async getCustomerWithProfile(userId: string): Promise<CustomerWithProfile | undefined> {
    const [result] = await db
      .select()
      .from(users)
      .leftJoin(customerProfiles, eq(users.id, customerProfiles.userId))
      .where(eq(users.id, userId));

    if (!result.users) return undefined;

    return {
      ...result.users,
      profile: result.customer_profiles || null
    } as CustomerWithProfile;
  }

  // Photographer profile operations
  async getPhotographerProfile(userId: string): Promise<PhotographerProfile | undefined> {
    const [profile] = await db.select().from(photographerProfiles).where(eq(photographerProfiles.userId, userId));
    return profile || undefined;
  }

  async createPhotographerProfile(profile: InsertPhotographerProfile): Promise<PhotographerProfile> {
    const [newProfile] = await db
      .insert(photographerProfiles)
      .values(profile)
      .returning();
    return newProfile;
  }

  async updatePhotographerProfile(userId: string, updates: Partial<PhotographerProfile>): Promise<PhotographerProfile> {
    const [profile] = await db
      .update(photographerProfiles)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(photographerProfiles.userId, userId))
      .returning();
    return profile;
  }

  async getPhotographerWithProfile(userId: string): Promise<PhotographerWithProfile | undefined> {
    const [result] = await db
      .select()
      .from(users)
      .leftJoin(photographerProfiles, eq(users.id, photographerProfiles.userId))
      .where(eq(users.id, userId));

    if (!result.users) return undefined;

    const portfolioItems = await this.getPortfolioByPhotographer(userId);
    const reviews = await this.getReviewsByPhotographer(userId);

    return {
      ...result.users,
      profile: result.photographer_profiles!,
      portfolioItems,
      reviews
    } as PhotographerWithProfile;
  }

  async getVerifiedPhotographers(lat?: number, lng?: number, radius?: number): Promise<PhotographerWithProfile[]> {
    let query = db
      .select()
      .from(users)
      .innerJoin(photographerProfiles, eq(users.id, photographerProfiles.userId))
      .where(eq(photographerProfiles.isVerified, true));

    const results = await query;

    return Promise.all(results.map(async (result) => {
      const portfolioItems = await this.getPortfolioByPhotographer(result.users.id);
      const reviews = await this.getReviewsByPhotographer(result.users.id);

      return {
        ...result.users,
        profile: result.photographer_profiles,
        portfolioItems,
        reviews
      } as PhotographerWithProfile;
    }));
  }

  async searchPhotographers(query: string, lat?: number, lng?: number): Promise<PhotographerWithProfile[]> {
    const results = await db
      .select()
      .from(users)
      .innerJoin(photographerProfiles, eq(users.id, photographerProfiles.userId))
      .where(
        and(
          eq(photographerProfiles.isVerified, true),
          like(photographerProfiles.businessName, `%${query}%`)
        )
      );

    return Promise.all(results.map(async (result) => {
      const portfolioItems = await this.getPortfolioByPhotographer(result.users.id);
      const reviews = await this.getReviewsByPhotographer(result.users.id);

      return {
        ...result.users,
        profile: result.photographer_profiles,
        portfolioItems,
        reviews
      } as PhotographerWithProfile;
    }));
  }

  // Booking operations
  async createBooking(booking: InsertBooking): Promise<Booking> {
    const [newBooking] = await db
      .insert(bookings)
      .values(booking)
      .returning();
    return newBooking;
  }

  async getBooking(id: string): Promise<BookingWithDetails | undefined> {
    const [result] = await db
      .select()
      .from(bookings)
      .leftJoin(users, eq(bookings.customerId, users.id))
      .leftJoin(photographerProfiles, eq(bookings.photographerId, photographerProfiles.userId))
      .where(eq(bookings.id, id));

    if (!result.bookings) return undefined;

    return {
      ...result.bookings,
      customer: result.users!,
      photographer: result.photographer_profiles ? {
        ...result.users!,
        profile: result.photographer_profiles
      } : undefined
    } as BookingWithDetails;
  }

  async getBookingsByCustomer(customerId: string): Promise<BookingWithDetails[]> {
    const results = await db
      .select()
      .from(bookings)
      .leftJoin(users, eq(bookings.customerId, users.id))
      .leftJoin(photographerProfiles, eq(bookings.photographerId, photographerProfiles.userId))
      .where(eq(bookings.customerId, customerId))
      .orderBy(desc(bookings.createdAt));

    return results.map(result => ({
      ...result.bookings,
      customer: result.users!,
      photographer: result.photographer_profiles ? {
        ...result.users!,
        profile: result.photographer_profiles
      } : undefined
    })) as BookingWithDetails[];
  }

  async getBookingsByPhotographer(photographerId: string): Promise<BookingWithDetails[]> {
    const results = await db
      .select()
      .from(bookings)
      .leftJoin(users, eq(bookings.customerId, users.id))
      .leftJoin(photographerProfiles, eq(bookings.photographerId, photographerProfiles.userId))
      .where(eq(bookings.photographerId, photographerId))
      .orderBy(desc(bookings.createdAt));

    return results.map(result => ({
      ...result.bookings,
      customer: result.users!,
      photographer: result.photographer_profiles ? {
        ...result.users!,
        profile: result.photographer_profiles
      } : undefined
    })) as BookingWithDetails[];
  }

  async updateBookingStatus(id: string, status: string, updates?: Partial<Booking>): Promise<Booking> {
    const [booking] = await db
      .update(bookings)
      .set({ 
        status, 
        ...updates,
        updatedAt: new Date(),
        ...(status === 'completed' ? { completedAt: new Date() } : {})
      })
      .where(eq(bookings.id, id))
      .returning();
    return booking;
  }

  async assignPhotographerToBooking(bookingId: string, photographerId: string): Promise<Booking> {
    const [booking] = await db
      .update(bookings)
      .set({ 
        photographerId,
        status: 'accepted',
        updatedAt: new Date()
      })
      .where(eq(bookings.id, bookingId))
      .returning();
    return booking;
  }

  // Review operations
  async createReview(review: InsertReview): Promise<Review> {
    const [newReview] = await db
      .insert(reviews)
      .values(review)
      .returning();

    // Update photographer's rating
    const photographerReviews = await this.getReviewsByPhotographer(review.revieweeId);
    const averageRating = photographerReviews.length > 0 
      ? photographerReviews.reduce((sum, r) => sum + r.rating, 0) / photographerReviews.length
      : 0;
    
    await db
      .update(photographerProfiles)
      .set({ 
        rating: averageRating.toFixed(2),
        totalReviews: photographerReviews.length 
      })
      .where(eq(photographerProfiles.userId, review.revieweeId));

    return newReview;
  }

  async getReviewsByPhotographer(photographerId: string): Promise<Review[]> {
    return await db
      .select()
      .from(reviews)
      .where(eq(reviews.revieweeId, photographerId))
      .orderBy(desc(reviews.createdAt));
  }

  async getReviewsByCustomer(customerId: string): Promise<Review[]> {
    return await db
      .select()
      .from(reviews)
      .where(eq(reviews.reviewerId, customerId))
      .orderBy(desc(reviews.createdAt));
  }

  async getBookingReview(bookingId: string): Promise<Review | undefined> {
    const [review] = await db
      .select()
      .from(reviews)
      .where(eq(reviews.bookingId, bookingId));
    return review || undefined;
  }

  // Notification operations
  async createNotification(notification: InsertNotification): Promise<Notification> {
    const [newNotification] = await db
      .insert(notifications)
      .values(notification)
      .returning();
    return newNotification;
  }

  async getNotificationsByUser(userId: string, limit: number = 50): Promise<Notification[]> {
    return await db
      .select()
      .from(notifications)
      .where(eq(notifications.userId, userId))
      .orderBy(desc(notifications.createdAt))
      .limit(limit);
  }

  async markNotificationAsRead(notificationId: string): Promise<Notification> {
    const [notification] = await db
      .update(notifications)
      .set({ isRead: true })
      .where(eq(notifications.id, notificationId))
      .returning();
    return notification;
  }

  async markAllNotificationsAsRead(userId: string): Promise<void> {
    await db
      .update(notifications)
      .set({ isRead: true })
      .where(eq(notifications.userId, userId));
  }

  // Message operations
  async createMessage(message: InsertMessage): Promise<Message> {
    const [newMessage] = await db
      .insert(messages)
      .values(message)
      .returning();
    return newMessage;
  }

  async getMessagesByBooking(bookingId: string): Promise<Message[]> {
    return await db
      .select()
      .from(messages)
      .where(eq(messages.bookingId, bookingId))
      .orderBy(asc(messages.createdAt));
  }

  async markMessagesAsRead(bookingId: string, userId: string): Promise<void> {
    await db
      .update(messages)
      .set({ isRead: true })
      .where(
        and(
          eq(messages.bookingId, bookingId),
          eq(messages.receiverId, userId)
        )
      );
  }

  // Portfolio operations
  async createPortfolioItem(item: InsertPortfolioItem): Promise<PortfolioItem> {
    const [newItem] = await db
      .insert(portfolioItems)
      .values(item)
      .returning();
    return newItem;
  }

  async getPortfolioByPhotographer(photographerId: string): Promise<PortfolioItem[]> {
    return await db
      .select()
      .from(portfolioItems)
      .where(
        and(
          eq(portfolioItems.photographerId, photographerId),
          eq(portfolioItems.isPublic, true)
        )
      )
      .orderBy(asc(portfolioItems.orderIndex), desc(portfolioItems.createdAt));
  }

  async updatePortfolioItem(id: string, updates: Partial<PortfolioItem>): Promise<PortfolioItem> {
    const [item] = await db
      .update(portfolioItems)
      .set(updates)
      .where(eq(portfolioItems.id, id))
      .returning();
    return item;
  }

  async deletePortfolioItem(id: string): Promise<void> {
    await db.delete(portfolioItems).where(eq(portfolioItems.id, id));
  }

  // Favorite operations
  async addFavorite(favorite: InsertFavorite): Promise<Favorite> {
    const [newFavorite] = await db
      .insert(favorites)
      .values(favorite)
      .returning();
    return newFavorite;
  }

  async removeFavorite(customerId: string, photographerId: string): Promise<void> {
    await db
      .delete(favorites)
      .where(
        and(
          eq(favorites.customerId, customerId),
          eq(favorites.photographerId, photographerId)
        )
      );
  }

  async getFavoritesByCustomer(customerId: string): Promise<PhotographerWithProfile[]> {
    const results = await db
      .select()
      .from(favorites)
      .innerJoin(users, eq(favorites.photographerId, users.id))
      .innerJoin(photographerProfiles, eq(users.id, photographerProfiles.userId))
      .where(eq(favorites.customerId, customerId))
      .orderBy(desc(favorites.createdAt));

    return Promise.all(results.map(async (result) => {
      const portfolioItems = await this.getPortfolioByPhotographer(result.users.id);
      const reviews = await this.getReviewsByPhotographer(result.users.id);

      return {
        ...result.users,
        profile: result.photographer_profiles,
        portfolioItems,
        reviews
      } as PhotographerWithProfile;
    }));
  }

  async isFavorite(customerId: string, photographerId: string): Promise<boolean> {
    const [result] = await db
      .select()
      .from(favorites)
      .where(
        and(
          eq(favorites.customerId, customerId),
          eq(favorites.photographerId, photographerId)
        )
      );
    return !!result;
  }

  // Availability operations
  async setPhotographerAvailability(availability: InsertPhotographerAvailability): Promise<PhotographerAvailability> {
    const [newAvailability] = await db
      .insert(photographerAvailability)
      .values(availability)
      .returning();
    return newAvailability;
  }

  async getPhotographerAvailability(photographerId: string, startDate: Date, endDate: Date): Promise<PhotographerAvailability[]> {
    return await db
      .select()
      .from(photographerAvailability)
      .where(
        and(
          eq(photographerAvailability.photographerId, photographerId),
          sql`${photographerAvailability.date} >= ${startDate}`,
          sql`${photographerAvailability.date} <= ${endDate}`
        )
      )
      .orderBy(asc(photographerAvailability.date));
  }

  async updatePhotographerOnlineStatus(photographerId: string, isOnline: boolean): Promise<void> {
    await db
      .update(photographerProfiles)
      .set({ 
        isOnline,
        lastActiveAt: new Date()
      })
      .where(eq(photographerProfiles.userId, photographerId));
  }
  
  // Business logic operations - Matching
  async getAllPhotographers(filters?: { isOnline?: boolean; isVerified?: boolean }): Promise<PhotographerWithProfile[]> {
    let query = db
      .select({
        user: users,
        profile: photographerProfiles
      })
      .from(users)
      .innerJoin(photographerProfiles, eq(users.id, photographerProfiles.userId))
      .where(eq(users.role, 'photographer'));
    
    const conditions = [];
    if (filters?.isOnline !== undefined) {
      conditions.push(eq(photographerProfiles.isOnline, filters.isOnline));
    }
    if (filters?.isVerified !== undefined) {
      conditions.push(eq(photographerProfiles.isVerified, filters.isVerified));
    }
    
    if (conditions.length > 0) {
      query = query.where(and(...conditions));
    }
    
    const results = await query;
    return results.map(r => ({ ...r.user, profile: r.profile }));
  }
  
  async checkPhotographerAvailability(photographerId: string, date: Date): Promise<boolean> {
    const availability = await db
      .select()
      .from(photographerAvailability)
      .where(and(
        eq(photographerAvailability.photographerId, photographerId),
        eq(photographerAvailability.date, date)
      ));
    
    // If no specific availability record, assume available
    if (availability.length === 0) return true;
    
    return availability[0].isAvailable;
  }
  
  async getPhotographerStats(photographerId: string): Promise<{ totalBookings: number; acceptedBookings: number }> {
    const profile = await this.getPhotographerProfile(photographerId);
    return {
      totalBookings: profile?.totalBookings || 0,
      acceptedBookings: profile?.acceptedBookings || 0
    };
  }
  
  async addPendingBookingRequest(bookingId: string, photographerId: string): Promise<void> {
    await db.insert(bookingRequests).values({
      bookingId,
      photographerId,
      status: 'pending',
      expiresAt: new Date(Date.now() + 2 * 60 * 60 * 1000) // 2 hours
    });
  }
  
  async getActiveBookingsInArea(lat: number, lng: number, radius: number, date: Date): Promise<Booking[]> {
    // Using raw SQL for distance calculation
    const result = await db.execute(sql`
      SELECT * FROM ${bookings}
      WHERE status IN ('pending', 'accepted', 'in_progress')
      AND DATE(scheduled_date) = DATE(${date})
      AND (
        6371 * acos(
          cos(radians(${lat})) * cos(radians(CAST(latitude AS FLOAT))) * 
          cos(radians(CAST(longitude AS FLOAT)) - radians(${lng})) + 
          sin(radians(${lat})) * sin(radians(CAST(latitude AS FLOAT)))
        )
      ) <= ${radius}
    `);
    
    return result.rows as Booking[];
  }
  
  async getAvailablePhotographersCount(lat: number, lng: number, radius: number, date: Date): Promise<number> {
    const result = await db.execute(sql`
      SELECT COUNT(*) as count FROM ${photographerProfiles}
      WHERE is_online = true
      AND is_verified = true
      AND (
        6371 * acos(
          cos(radians(${lat})) * cos(radians(CAST(latitude AS FLOAT))) * 
          cos(radians(CAST(longitude AS FLOAT)) - radians(${lng})) + 
          sin(radians(${lat})) * sin(radians(CAST(latitude AS FLOAT)))
        )
      ) <= ${radius}
    `);
    
    return Number(result.rows[0]?.count || 0);
  }
  
  // Business logic operations - Payment
  async updateBookingPayment(bookingId: string, updates: Partial<Booking>): Promise<void> {
    await db
      .update(bookings)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(bookings.id, bookingId));
  }
  
  async createPayout(payout: InsertPayout): Promise<Payout> {
    const [newPayout] = await db
      .insert(payouts)
      .values(payout)
      .returning();
    return newPayout;
  }
  
  async getPhotographerPayouts(photographerId: string): Promise<Payout[]> {
    return await db
      .select()
      .from(payouts)
      .where(eq(payouts.photographerId, photographerId))
      .orderBy(desc(payouts.createdAt));
  }
  
  async getPendingPayouts(photographerId: string): Promise<Payout[]> {
    return await db
      .select()
      .from(payouts)
      .where(and(
        eq(payouts.photographerId, photographerId),
        eq(payouts.status, 'pending')
      ))
      .orderBy(asc(payouts.scheduledDate));
  }
  
  async updateUserStripeCustomer(userId: string, stripeCustomerId: string): Promise<void> {
    await db
      .update(users)
      .set({ stripeCustomerId })
      .where(eq(users.id, userId));
  }
  
  async adjustPhotographerPayout(photographerId: string, bookingId: string, amount: number, reason: string): Promise<void> {
    // Create adjustment payout record
    await this.createPayout({
      photographerId,
      bookingId,
      amount,
      status: 'pending',
      scheduledDate: new Date(Date.now() + 48 * 60 * 60 * 1000),
      notes: reason
    });
  }
  
  // Business logic operations - Media
  async createMediaItem(item: InsertMediaItem): Promise<MediaItem> {
    const [newItem] = await db
      .insert(mediaItems)
      .values(item)
      .returning();
    return newItem;
  }
  
  async getBookingMedia(bookingId: string): Promise<MediaItem[]> {
    return await db
      .select()
      .from(mediaItems)
      .where(eq(mediaItems.bookingId, bookingId))
      .orderBy(desc(mediaItems.createdAt));
  }
  
  async deleteMediaItem(id: string): Promise<void> {
    await db.delete(mediaItems).where(eq(mediaItems.id, id));
  }
  
  async createDownloadToken(token: InsertDownloadToken): Promise<DownloadToken> {
    const [newToken] = await db
      .insert(downloadTokens)
      .values(token)
      .returning();
    return newToken;
  }
  
  async getExpiredMediaGalleries(): Promise<{ bookingId: string }[]> {
    const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    const result = await db
      .selectDistinct({ bookingId: mediaItems.bookingId })
      .from(mediaItems)
      .where(and(
        eq(mediaItems.type, 'proof'),
        lte(mediaItems.createdAt, sevenDaysAgo)
      ));
    return result;
  }
  
  async deleteExpiredDownloadTokens(): Promise<void> {
    await db
      .delete(downloadTokens)
      .where(lte(downloadTokens.expiresAt, new Date()));
  }
  
  async getMediaStorageStats(photographerId?: string): Promise<{ totalSize: number; fileCount: number; byType: any }> {
    let query = db
      .select({
        totalSize: sql<number>`COALESCE(SUM(size), 0)`,
        fileCount: sql<number>`COUNT(*)`,
        type: mediaItems.type
      })
      .from(mediaItems);
    
    if (photographerId) {
      query = query.where(eq(mediaItems.photographerId, photographerId));
    }
    
    const results = await query.groupBy(mediaItems.type);
    
    const byType = results.reduce((acc, r) => {
      acc[r.type] = {
        size: Number(r.totalSize),
        count: Number(r.fileCount)
      };
      return acc;
    }, {} as Record<string, { size: number; count: number }>);
    
    const totalSize = results.reduce((sum, r) => sum + Number(r.totalSize), 0);
    const fileCount = results.reduce((sum, r) => sum + Number(r.fileCount), 0);
    
    return { totalSize, fileCount, byType };
  }
  
  async addPortfolioItem(item: InsertPortfolioItem): Promise<PortfolioItem> {
    return await this.createPortfolioItem(item);
  }
}

export const storage = new DatabaseStorage();
