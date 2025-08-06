import Stripe from 'stripe';
import { storage } from './storage';

const stripe = process.env.STRIPE_SECRET_KEY 
  ? new Stripe(process.env.STRIPE_SECRET_KEY, { apiVersion: '2025-01-30' })
  : null;

interface PaymentDetails {
  amount: number;
  currency?: string;
  customerId: string;
  photographerId: string;
  bookingId: string;
  description: string;
}

interface CommissionStructure {
  baseRate: number;
  proSubscriptionDiscount: number;
  minimumCommission: number;
  maximumCommission: number;
}

const COMMISSION_STRUCTURE: CommissionStructure = {
  baseRate: 0.20, // 20% base commission
  proSubscriptionDiscount: 0.05, // 5% discount for pro subscribers
  minimumCommission: 5, // Minimum $5 commission
  maximumCommission: 200 // Maximum $200 commission per booking
};

// Pre-authorize payment when booking is created
export async function createPaymentIntent(details: PaymentDetails) {
  if (!stripe) {
    throw new Error('Stripe is not configured');
  }

  try {
    // Create payment intent with manual capture
    const paymentIntent = await stripe.paymentIntents.create({
      amount: Math.round(details.amount * 100), // Convert to cents
      currency: details.currency || 'usd',
      capture_method: 'manual', // Pre-authorization only
      metadata: {
        bookingId: details.bookingId,
        customerId: details.customerId,
        photographerId: details.photographerId
      },
      description: details.description
    });

    // Store payment intent ID in booking
    await storage.updateBookingPayment(details.bookingId, {
      paymentIntentId: paymentIntent.id,
      paymentStatus: 'authorized',
      amount: details.amount
    });

    return paymentIntent;
  } catch (error) {
    console.error('Error creating payment intent:', error);
    throw error;
  }
}

// Calculate platform commission
export async function calculateCommission(
  photographerId: string,
  bookingAmount: number
): Promise<{
  platformCommission: number;
  photographerPayout: number;
  commissionRate: number;
}> {
  // Check if photographer has pro subscription
  const photographer = await storage.getPhotographerProfile(photographerId);
  const isPro = photographer?.subscriptionType === 'pro';
  
  // Calculate commission rate
  let commissionRate = COMMISSION_STRUCTURE.baseRate;
  if (isPro) {
    commissionRate -= COMMISSION_STRUCTURE.proSubscriptionDiscount;
  }
  
  // Calculate commission amount
  let platformCommission = bookingAmount * commissionRate;
  
  // Apply min/max limits
  platformCommission = Math.max(
    COMMISSION_STRUCTURE.minimumCommission,
    Math.min(COMMISSION_STRUCTURE.maximumCommission, platformCommission)
  );
  
  const photographerPayout = bookingAmount - platformCommission;
  
  return {
    platformCommission,
    photographerPayout,
    commissionRate
  };
}

// Capture payment when booking is completed
export async function capturePayment(bookingId: string) {
  if (!stripe) {
    throw new Error('Stripe is not configured');
  }

  try {
    const booking = await storage.getBooking(bookingId);
    if (!booking || !booking.paymentIntentId) {
      throw new Error('Booking or payment intent not found');
    }

    // Capture the pre-authorized amount
    const paymentIntent = await stripe.paymentIntents.capture(
      booking.paymentIntentId
    );

    // Calculate commission and payout
    const { platformCommission, photographerPayout } = await calculateCommission(
      booking.photographerId!,
      booking.totalPrice
    );

    // Update booking with payment details
    await storage.updateBookingPayment(bookingId, {
      paymentStatus: 'captured',
      platformCommission,
      photographerPayout,
      capturedAt: new Date()
    });

    // Create payout record for photographer
    await storage.createPayout({
      photographerId: booking.photographerId!,
      bookingId,
      amount: photographerPayout,
      status: 'pending',
      scheduledDate: new Date(Date.now() + 48 * 60 * 60 * 1000) // 48 hours
    });

    return {
      success: true,
      paymentIntent,
      commission: platformCommission,
      payout: photographerPayout
    };
  } catch (error) {
    console.error('Error capturing payment:', error);
    throw error;
  }
}

// Cancel/void pre-authorized payment
export async function cancelPayment(bookingId: string, reason?: string) {
  if (!stripe) {
    throw new Error('Stripe is not configured');
  }

  try {
    const booking = await storage.getBooking(bookingId);
    if (!booking || !booking.paymentIntentId) {
      throw new Error('Booking or payment intent not found');
    }

    // Cancel the payment intent
    const paymentIntent = await stripe.paymentIntents.cancel(
      booking.paymentIntentId,
      { cancellation_reason: 'requested_by_customer' }
    );

    // Update booking payment status
    await storage.updateBookingPayment(bookingId, {
      paymentStatus: 'cancelled',
      cancelledAt: new Date(),
      cancellationReason: reason
    });

    return {
      success: true,
      paymentIntent
    };
  } catch (error) {
    console.error('Error cancelling payment:', error);
    throw error;
  }
}

// Process refund for completed booking
export async function processRefund(
  bookingId: string,
  amount?: number,
  reason?: string
) {
  if (!stripe) {
    throw new Error('Stripe is not configured');
  }

  try {
    const booking = await storage.getBooking(bookingId);
    if (!booking || !booking.paymentIntentId) {
      throw new Error('Booking or payment intent not found');
    }

    if (booking.paymentStatus !== 'captured') {
      throw new Error('Payment has not been captured');
    }

    // Create refund
    const refund = await stripe.refunds.create({
      payment_intent: booking.paymentIntentId,
      amount: amount ? Math.round(amount * 100) : undefined, // Partial or full refund
      reason: reason as Stripe.RefundCreateParams.Reason || 'requested_by_customer'
    });

    // Update booking with refund details
    await storage.updateBookingPayment(bookingId, {
      paymentStatus: 'refunded',
      refundAmount: refund.amount / 100,
      refundedAt: new Date(),
      refundReason: reason
    });

    // Adjust photographer payout if needed
    if (booking.photographerPayout) {
      const refundRatio = (refund.amount / 100) / booking.totalPrice;
      const payoutAdjustment = booking.photographerPayout * refundRatio;
      
      await storage.adjustPhotographerPayout(
        booking.photographerId!,
        bookingId,
        -payoutAdjustment,
        'Refund processed'
      );
    }

    return {
      success: true,
      refund,
      amount: refund.amount / 100
    };
  } catch (error) {
    console.error('Error processing refund:', error);
    throw error;
  }
}

// Create subscription for photographer
export async function createProSubscription(photographerId: string) {
  if (!stripe) {
    throw new Error('Stripe is not configured');
  }

  try {
    const photographer = await storage.getUser(photographerId);
    if (!photographer) {
      throw new Error('Photographer not found');
    }

    // Create or get Stripe customer
    let stripeCustomerId = photographer.stripeCustomerId;
    if (!stripeCustomerId) {
      const customer = await stripe.customers.create({
        email: photographer.email,
        name: `${photographer.firstName} ${photographer.lastName}`,
        metadata: {
          photographerId
        }
      });
      stripeCustomerId = customer.id;
      await storage.updateUserStripeCustomer(photographerId, stripeCustomerId);
    }

    // Create subscription
    const subscription = await stripe.subscriptions.create({
      customer: stripeCustomerId,
      items: [{
        price: process.env.STRIPE_PRO_PRICE_ID || 'price_pro_monthly' // Set this in env
      }],
      metadata: {
        photographerId
      }
    });

    // Update photographer profile
    await storage.updatePhotographerProfile(photographerId, {
      subscriptionType: 'pro',
      subscriptionId: subscription.id,
      subscriptionStartDate: new Date(),
      subscriptionStatus: subscription.status
    });

    return {
      success: true,
      subscription
    };
  } catch (error) {
    console.error('Error creating subscription:', error);
    throw error;
  }
}

// Handle Stripe webhooks
export async function handleStripeWebhook(event: Stripe.Event) {
  switch (event.type) {
    case 'payment_intent.succeeded':
      const paymentIntent = event.data.object as Stripe.PaymentIntent;
      const bookingId = paymentIntent.metadata.bookingId;
      if (bookingId) {
        await storage.updateBookingPayment(bookingId, {
          paymentStatus: 'succeeded'
        });
      }
      break;

    case 'payment_intent.payment_failed':
      const failedIntent = event.data.object as Stripe.PaymentIntent;
      const failedBookingId = failedIntent.metadata.bookingId;
      if (failedBookingId) {
        await storage.updateBookingPayment(failedBookingId, {
          paymentStatus: 'failed'
        });
      }
      break;

    case 'subscription.updated':
    case 'subscription.deleted':
      const subscription = event.data.object as Stripe.Subscription;
      const photographerId = subscription.metadata.photographerId;
      if (photographerId) {
        await storage.updatePhotographerProfile(photographerId, {
          subscriptionStatus: subscription.status,
          subscriptionType: subscription.status === 'active' ? 'pro' : 'free'
        });
      }
      break;
  }
}

// Get photographer earnings and payout history
export async function getPhotographerEarnings(photographerId: string) {
  const stats = await storage.getPhotographerStats(photographerId);
  const payouts = await storage.getPhotographerPayouts(photographerId);
  const pendingPayouts = await storage.getPendingPayouts(photographerId);

  const totalEarnings = payouts.reduce((sum, p) => sum + p.amount, 0);
  const pendingAmount = pendingPayouts.reduce((sum, p) => sum + p.amount, 0);

  return {
    totalEarnings,
    pendingAmount,
    completedPayouts: payouts.length,
    averageBookingValue: stats.totalBookings > 0 
      ? totalEarnings / stats.totalBookings 
      : 0,
    payoutHistory: payouts,
    pendingPayouts
  };
}