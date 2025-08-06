import { storage } from './storage';
import type { Booking, PhotographerProfile, User } from '@shared/schema';

interface MatchingCriteria {
  location: { lat: number; lng: number };
  serviceType: string;
  radius?: number;
  scheduledDate?: Date;
  requirements?: string[];
  equipment?: string[];
  minRating?: number;
}

interface ScoredPhotographer {
  photographer: User & { profile: PhotographerProfile };
  score: number;
  distance: number;
  matchDetails: {
    skillMatch: number;
    reputationScore: number;
    acceptanceRate: number;
    equipmentMatch: number;
    availability: boolean;
  };
}

// Calculate distance between two points using Haversine formula
function calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371; // Earth radius in kilometers
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = 
    Math.sin(dLat/2) * Math.sin(dLat/2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLon/2) * Math.sin(dLon/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  return R * c;
}

// Calculate skill match score
function calculateSkillMatch(
  requestedType: string, 
  photographerSpecializations: string[]
): number {
  if (!photographerSpecializations || photographerSpecializations.length === 0) {
    return 0.5; // Default score if no specializations
  }
  
  // Exact match gets full score
  if (photographerSpecializations.includes(requestedType)) {
    return 1.0;
  }
  
  // Related skills get partial score
  const relatedSkills: Record<string, string[]> = {
    'wedding': ['engagement', 'event', 'portrait'],
    'business': ['corporate', 'headshot', 'product'],
    'portrait': ['fashion', 'headshot', 'family'],
    'event': ['wedding', 'corporate', 'birthday'],
    'product': ['business', 'fashion', 'food'],
    'food': ['product', 'commercial'],
    'architecture': ['real_estate', 'interior'],
    'fashion': ['portrait', 'commercial', 'editorial']
  };
  
  const related = relatedSkills[requestedType] || [];
  const matchCount = photographerSpecializations.filter(spec => 
    related.includes(spec)
  ).length;
  
  return matchCount > 0 ? 0.7 : 0.3;
}

// Calculate equipment match score
function calculateEquipmentMatch(
  requiredEquipment: string[],
  photographerEquipment: string[]
): number {
  if (!requiredEquipment || requiredEquipment.length === 0) {
    return 1.0; // No specific equipment required
  }
  
  if (!photographerEquipment || photographerEquipment.length === 0) {
    return 0;
  }
  
  const matchCount = requiredEquipment.filter(req => 
    photographerEquipment.includes(req)
  ).length;
  
  return matchCount / requiredEquipment.length;
}

// Main matching algorithm
export async function findMatchingPhotographers(
  criteria: MatchingCriteria,
  isInstantBooking: boolean = false
): Promise<ScoredPhotographer[]> {
  // Get all available photographers
  const photographers = await storage.getAllPhotographers({
    isOnline: isInstantBooking ? true : undefined,
    isVerified: true
  });
  
  // Score and filter photographers
  const scoredPhotographers: ScoredPhotographer[] = [];
  
  for (const photographer of photographers) {
    if (!photographer.profile) continue;
    
    // Calculate distance
    const distance = calculateDistance(
      criteria.location.lat,
      criteria.location.lng,
      photographer.profile.location.lat,
      photographer.profile.location.lng
    );
    
    // For instant bookings, filter by radius
    if (isInstantBooking && criteria.radius && distance > criteria.radius) {
      continue;
    }
    
    // Check availability for scheduled bookings
    let isAvailable = true;
    if (criteria.scheduledDate && !isInstantBooking) {
      // Check photographer's availability
      const availability = await storage.checkPhotographerAvailability(
        photographer.id,
        criteria.scheduledDate
      );
      isAvailable = availability;
    }
    
    // Calculate individual scores
    const skillMatch = calculateSkillMatch(
      criteria.serviceType,
      photographer.profile.specializations
    );
    
    const reputationScore = photographer.profile.rating / 5;
    
    // Get acceptance rate from photographer stats
    const stats = await storage.getPhotographerStats(photographer.id);
    const acceptanceRate = stats.totalBookings > 0 
      ? stats.acceptedBookings / stats.totalBookings 
      : 0.8; // Default for new photographers
    
    const equipmentMatch = calculateEquipmentMatch(
      criteria.equipment || [],
      photographer.profile.equipment || []
    );
    
    // Calculate weighted total score
    const weights = {
      skill: isInstantBooking ? 0.25 : 0.35,
      reputation: 0.30,
      acceptance: isInstantBooking ? 0.25 : 0.15,
      equipment: 0.10,
      distance: isInstantBooking ? 0.10 : 0.10
    };
    
    const distanceScore = Math.max(0, 1 - (distance / 50)); // 50km max range
    
    const totalScore = 
      (skillMatch * weights.skill) +
      (reputationScore * weights.reputation) +
      (acceptanceRate * weights.acceptance) +
      (equipmentMatch * weights.equipment) +
      (distanceScore * weights.distance);
    
    scoredPhotographers.push({
      photographer: { ...photographer, profile: photographer.profile },
      score: totalScore,
      distance,
      matchDetails: {
        skillMatch,
        reputationScore,
        acceptanceRate,
        equipmentMatch,
        availability: isAvailable
      }
    });
  }
  
  // Sort by score (highest first)
  scoredPhotographers.sort((a, b) => b.score - a.score);
  
  // For instant bookings, return top 5
  if (isInstantBooking) {
    return scoredPhotographers.slice(0, 5);
  }
  
  // For scheduled bookings, return all matches above threshold
  return scoredPhotographers.filter(sp => 
    sp.score >= 0.5 && sp.matchDetails.availability
  );
}

// Broadcast booking to photographers
export async function broadcastBooking(
  booking: Booking,
  photographers: ScoredPhotographer[]
): Promise<void> {
  // For instant bookings, send sequentially to top matches
  if (booking.type === 'instant') {
    for (const match of photographers) {
      await storage.createNotification({
        userId: match.photographer.id,
        type: 'instant_booking_request',
        title: 'Urgent Photography Request!',
        message: `New ${booking.serviceType} request - ${match.distance.toFixed(1)}km away`,
        relatedId: booking.id,
        relatedType: 'booking',
        metadata: {
          score: match.score,
          distance: match.distance,
          expiresIn: 120 // 2 minutes to respond
        }
      });
      
      // Add to pending requests
      await storage.addPendingBookingRequest(booking.id, match.photographer.id);
    }
  } else {
    // For scheduled bookings, notify all matches
    for (const match of photographers) {
      await storage.createNotification({
        userId: match.photographer.id,
        type: 'booking_request',
        title: 'New Photography Opportunity',
        message: `${booking.serviceType} request for ${new Date(booking.scheduledDate).toLocaleDateString()}`,
        relatedId: booking.id,
        relatedType: 'booking',
        metadata: {
          score: match.score,
          distance: match.distance
        }
      });
      
      // Allow photographers to submit quotes
      await storage.addPendingBookingRequest(booking.id, match.photographer.id);
    }
  }
}

// Apply surge pricing based on demand
export async function calculateSurgePricing(
  basePrice: number,
  location: { lat: number; lng: number },
  serviceType: string,
  scheduledDate: Date
): Promise<{ 
  finalPrice: number; 
  surgeMultiplier: number; 
  reason?: string 
}> {
  // Check current demand in the area
  const activeBookings = await storage.getActiveBookingsInArea(
    location.lat,
    location.lng,
    10, // 10km radius
    scheduledDate
  );
  
  // Check available photographers
  const availablePhotographers = await storage.getAvailablePhotographersCount(
    location.lat,
    location.lng,
    10,
    scheduledDate
  );
  
  // Calculate demand/supply ratio
  const demandSupplyRatio = activeBookings.length / Math.max(availablePhotographers, 1);
  
  // Check if it's peak time (weekends, evenings)
  const hour = scheduledDate.getHours();
  const dayOfWeek = scheduledDate.getDay();
  const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;
  const isPeakHour = hour >= 17 && hour <= 21; // 5PM-9PM
  
  // Check if it's a holiday
  const holidays = ['2024-12-25', '2024-12-31', '2024-01-01']; // Add more holidays
  const dateStr = scheduledDate.toISOString().split('T')[0];
  const isHoliday = holidays.includes(dateStr);
  
  // Calculate surge multiplier
  let surgeMultiplier = 1.0;
  let reason = '';
  
  if (demandSupplyRatio > 3) {
    surgeMultiplier = 1.5;
    reason = 'High demand in your area';
  } else if (demandSupplyRatio > 2) {
    surgeMultiplier = 1.3;
    reason = 'Moderate demand';
  }
  
  if (isWeekend && surgeMultiplier < 1.3) {
    surgeMultiplier = 1.3;
    reason = 'Weekend pricing';
  }
  
  if (isPeakHour && surgeMultiplier < 1.2) {
    surgeMultiplier = 1.2;
    reason = 'Peak hour pricing';
  }
  
  if (isHoliday) {
    surgeMultiplier = Math.max(surgeMultiplier, 1.5);
    reason = 'Holiday pricing';
  }
  
  // Cap surge at 2x
  surgeMultiplier = Math.min(surgeMultiplier, 2.0);
  
  return {
    finalPrice: basePrice * surgeMultiplier,
    surgeMultiplier,
    reason: surgeMultiplier > 1 ? reason : undefined
  };
}