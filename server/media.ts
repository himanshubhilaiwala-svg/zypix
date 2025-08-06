import { storage } from './storage';
import crypto from 'crypto';
import { promises as fs } from 'fs';
import path from 'path';

interface MediaUpload {
  bookingId: string;
  photographerId: string;
  files: Array<{
    filename: string;
    mimetype: string;
    size: number;
    buffer: Buffer;
  }>;
  type: 'proof' | 'final' | 'portfolio';
}

interface MediaGallery {
  bookingId: string;
  items: MediaItem[];
  createdAt: Date;
  expiresAt?: Date;
}

interface MediaItem {
  id: string;
  filename: string;
  url: string;
  thumbnailUrl?: string;
  size: number;
  mimetype: string;
  uploadedAt: Date;
  type: 'proof' | 'final';
  metadata?: {
    width?: number;
    height?: number;
    camera?: string;
    lens?: string;
    settings?: string;
  };
}

// Configure upload directories
const UPLOAD_BASE_PATH = process.env.UPLOAD_PATH || './uploads';
const ALLOWED_MIMETYPES = [
  'image/jpeg',
  'image/jpg', 
  'image/png',
  'image/webp',
  'image/tiff'
];
const MAX_FILE_SIZE = 50 * 1024 * 1024; // 50MB

// Initialize upload directories
export async function initializeMediaStorage() {
  const dirs = [
    path.join(UPLOAD_BASE_PATH, 'bookings'),
    path.join(UPLOAD_BASE_PATH, 'portfolios'),
    path.join(UPLOAD_BASE_PATH, 'thumbnails'),
    path.join(UPLOAD_BASE_PATH, 'temp')
  ];

  for (const dir of dirs) {
    await fs.mkdir(dir, { recursive: true });
  }
}

// Generate secure filename
function generateSecureFilename(originalName: string): string {
  const ext = path.extname(originalName);
  const hash = crypto.randomBytes(16).toString('hex');
  const timestamp = Date.now();
  return `${timestamp}-${hash}${ext}`;
}

// Validate uploaded file
function validateFile(file: { mimetype: string; size: number }): { 
  valid: boolean; 
  error?: string 
} {
  if (!ALLOWED_MIMETYPES.includes(file.mimetype)) {
    return { 
      valid: false, 
      error: 'Invalid file type. Only JPEG, PNG, WebP, and TIFF images are allowed.' 
    };
  }

  if (file.size > MAX_FILE_SIZE) {
    return { 
      valid: false, 
      error: `File too large. Maximum size is ${MAX_FILE_SIZE / 1024 / 1024}MB.` 
    };
  }

  return { valid: true };
}

// Upload photos for a booking
export async function uploadBookingPhotos(upload: MediaUpload): Promise<MediaGallery> {
  const booking = await storage.getBooking(upload.bookingId);
  
  if (!booking) {
    throw new Error('Booking not found');
  }

  if (booking.photographerId !== upload.photographerId) {
    throw new Error('Unauthorized: You are not assigned to this booking');
  }

  const uploadedItems: MediaItem[] = [];

  for (const file of upload.files) {
    // Validate file
    const validation = validateFile(file);
    if (!validation.valid) {
      throw new Error(validation.error);
    }

    // Generate secure filename and paths
    const secureFilename = generateSecureFilename(file.filename);
    const uploadDir = path.join(UPLOAD_BASE_PATH, 'bookings', upload.bookingId);
    const filePath = path.join(uploadDir, secureFilename);
    
    // Create directory if it doesn't exist
    await fs.mkdir(uploadDir, { recursive: true });
    
    // Save file
    await fs.writeFile(filePath, file.buffer);

    // Generate thumbnail (in production, use image processing library)
    const thumbnailPath = path.join(
      UPLOAD_BASE_PATH, 
      'thumbnails', 
      upload.bookingId,
      `thumb-${secureFilename}`
    );

    // Create media item record
    const mediaItem: MediaItem = {
      id: crypto.randomUUID(),
      filename: file.filename,
      url: `/media/bookings/${upload.bookingId}/${secureFilename}`,
      thumbnailUrl: `/media/thumbnails/${upload.bookingId}/thumb-${secureFilename}`,
      size: file.size,
      mimetype: file.mimetype,
      uploadedAt: new Date(),
      type: upload.type === 'proof' ? 'proof' : 'final'
    };

    uploadedItems.push(mediaItem);

    // Store media record in database
    await storage.createMediaItem({
      bookingId: upload.bookingId,
      photographerId: upload.photographerId,
      filename: secureFilename,
      originalFilename: file.filename,
      mimetype: file.mimetype,
      size: file.size,
      type: upload.type,
      path: filePath,
      url: mediaItem.url,
      thumbnailUrl: mediaItem.thumbnailUrl
    });
  }

  // Update booking status if final photos uploaded
  if (upload.type === 'final') {
    await storage.updateBookingStatus(upload.bookingId, 'delivered');
    
    // Notify customer
    await storage.createNotification({
      userId: booking.customerId,
      type: 'photos_delivered',
      title: 'Your photos are ready!',
      message: 'The photographer has delivered your final photos.',
      relatedId: upload.bookingId,
      relatedType: 'booking'
    });
  }

  const gallery: MediaGallery = {
    bookingId: upload.bookingId,
    items: uploadedItems,
    createdAt: new Date(),
    expiresAt: upload.type === 'proof' 
      ? new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) // 7 days for proofs
      : undefined
  };

  return gallery;
}

// Get media gallery for a booking
export async function getBookingGallery(
  bookingId: string,
  userId: string
): Promise<MediaGallery> {
  const booking = await storage.getBooking(bookingId);
  
  if (!booking) {
    throw new Error('Booking not found');
  }

  // Check authorization
  if (booking.customerId !== userId && booking.photographerId !== userId) {
    throw new Error('Unauthorized access to gallery');
  }

  const mediaItems = await storage.getBookingMedia(bookingId);
  
  const items: MediaItem[] = mediaItems.map(item => ({
    id: item.id,
    filename: item.originalFilename,
    url: item.url,
    thumbnailUrl: item.thumbnailUrl,
    size: item.size,
    mimetype: item.mimetype,
    uploadedAt: item.createdAt,
    type: item.type as 'proof' | 'final'
  }));

  return {
    bookingId,
    items,
    createdAt: new Date(),
    expiresAt: undefined
  };
}

// Upload portfolio item
export async function uploadPortfolioItem(
  photographerId: string,
  file: {
    filename: string;
    mimetype: string;
    size: number;
    buffer: Buffer;
  },
  metadata: {
    title: string;
    description?: string;
    category: string;
    tags?: string[];
    camera?: string;
    lens?: string;
    settings?: string;
  }
): Promise<{ success: boolean; portfolioItem: any }> {
  // Validate file
  const validation = validateFile(file);
  if (!validation.valid) {
    throw new Error(validation.error);
  }

  // Generate secure filename and save
  const secureFilename = generateSecureFilename(file.filename);
  const uploadDir = path.join(UPLOAD_BASE_PATH, 'portfolios', photographerId);
  const filePath = path.join(uploadDir, secureFilename);
  
  await fs.mkdir(uploadDir, { recursive: true });
  await fs.writeFile(filePath, file.buffer);

  // Create portfolio item
  const portfolioItem = await storage.addPortfolioItem({
    photographerId,
    title: metadata.title,
    description: metadata.description,
    category: metadata.category,
    imageUrl: `/media/portfolios/${photographerId}/${secureFilename}`,
    tags: metadata.tags || [],
    metadata: {
      camera: metadata.camera,
      lens: metadata.lens,
      settings: metadata.settings
    }
  });

  return {
    success: true,
    portfolioItem
  };
}

// Generate secure download link
export async function generateDownloadLink(
  bookingId: string,
  userId: string,
  expiresIn: number = 24 * 60 * 60 * 1000 // 24 hours
): Promise<string> {
  const booking = await storage.getBooking(bookingId);
  
  if (!booking) {
    throw new Error('Booking not found');
  }

  // Check authorization
  if (booking.customerId !== userId) {
    throw new Error('Unauthorized');
  }

  // Generate secure token
  const token = crypto.randomBytes(32).toString('hex');
  const expiresAt = new Date(Date.now() + expiresIn);

  // Store download token
  await storage.createDownloadToken({
    token,
    bookingId,
    userId,
    expiresAt
  });

  return `/api/media/download/${token}`;
}

// Clean up expired media
export async function cleanupExpiredMedia() {
  try {
    // Get expired proof galleries
    const expiredProofs = await storage.getExpiredMediaGalleries();
    
    for (const gallery of expiredProofs) {
      const mediaItems = await storage.getBookingMedia(gallery.bookingId);
      
      for (const item of mediaItems) {
        if (item.type === 'proof') {
          // Delete physical file
          try {
            await fs.unlink(item.path);
          } catch (error) {
            console.error(`Failed to delete file: ${item.path}`, error);
          }
          
          // Delete database record
          await storage.deleteMediaItem(item.id);
        }
      }
    }

    // Clean up expired download tokens
    await storage.deleteExpiredDownloadTokens();
    
    console.log(`Cleaned up ${expiredProofs.length} expired galleries`);
  } catch (error) {
    console.error('Error during media cleanup:', error);
  }
}

// Get storage statistics
export async function getStorageStats(photographerId?: string) {
  const stats = await storage.getMediaStorageStats(photographerId);
  
  return {
    totalStorage: stats.totalSize,
    totalFiles: stats.fileCount,
    storageByType: stats.byType,
    storageLimit: photographerId 
      ? await getPhotographerStorageLimit(photographerId)
      : undefined
  };
}

// Get photographer storage limit based on subscription
async function getPhotographerStorageLimit(photographerId: string): Promise<number> {
  const profile = await storage.getPhotographerProfile(photographerId);
  
  // Storage limits in bytes
  const limits = {
    free: 5 * 1024 * 1024 * 1024, // 5GB
    pro: 50 * 1024 * 1024 * 1024, // 50GB
    enterprise: 500 * 1024 * 1024 * 1024 // 500GB
  };
  
  return limits[profile?.subscriptionType || 'free'];
}