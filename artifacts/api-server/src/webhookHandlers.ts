import { getUncachableStripeClient } from './stripeClient';
import { stripeStorage } from './stripeStorage';
import { logger } from './lib/logger';

// Map Stripe price intervals to plan names
function planFromPrice(price: { recurring?: { interval?: string } | null; unit_amount?: number | null }): string {
  // Professional = higher price tier
  const amount = price.unit_amount ?? 0;
  return amount >= 2400 ? 'professional' : 'starter';
}

export class WebhookHandlers {
  static async processWebhook(payload: Buffer, signature: string): Promise<void> {
    if (!Buffer.isBuffer(payload)) {
      throw new Error(
        'STRIPE WEBHOOK ERROR: Payload must be a Buffer. ' +
        'Ensure webhook route is registered BEFORE app.use(express.json()).'
      );
    }

    const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
    if (!webhookSecret) {
      logger.warn('STRIPE_WEBHOOK_SECRET not set — skipping webhook verification');
      return;
    }

    const stripe = await getUncachableStripeClient();
    const event = stripe.webhooks.constructEvent(payload, signature, webhookSecret);

    logger.info({ type: event.type }, 'Stripe webhook received');

    switch (event.type) {
      case 'checkout.session.completed': {
        const session = event.data.object as any;
        if (session.mode !== 'subscription') break;

        const customerId = session.customer as string;
        const subscriptionId = session.subscription as string;

        // Find profile by customer ID or metadata
        const clerkId = session.metadata?.clerkId ?? session.client_reference_id;

        if (clerkId) {
          const subscription = await stripe.subscriptions.retrieve(subscriptionId, {
            expand: ['items.data.price'],
          });
          const price = (subscription.items.data[0]?.price) as any;
          const plan = planFromPrice(price);
          await stripeStorage.updateProfileStripeInfo(clerkId, {
            stripeCustomerId: customerId,
            stripeSubscriptionId: subscriptionId,
            plan,
          });
          logger.info({ clerkId, plan }, 'Profile updated after checkout');
        } else {
          // Fallback: find by stripe customer ID
          const profile = await stripeStorage.getProfileByStripeCustomerId(customerId);
          if (profile) {
            const subscription = await stripe.subscriptions.retrieve(subscriptionId, {
              expand: ['items.data.price'],
            });
            const price = (subscription.items.data[0]?.price) as any;
            const plan = planFromPrice(price);
            await stripeStorage.updateProfileByStripeCustomerId(customerId, {
              stripeSubscriptionId: subscriptionId,
              plan,
            });
            logger.info({ customerId, plan }, 'Profile updated after checkout (by customer ID)');
          }
        }
        break;
      }

      case 'customer.subscription.updated': {
        const subscription = event.data.object as any;
        const customerId = subscription.customer as string;
        const price = subscription.items?.data?.[0]?.price;
        const plan = price ? planFromPrice(price) : 'starter';
        await stripeStorage.updateProfileByStripeCustomerId(customerId, {
          stripeSubscriptionId: subscription.id,
          plan,
        });
        logger.info({ customerId, plan }, 'Subscription updated');
        break;
      }

      case 'customer.subscription.deleted': {
        const subscription = event.data.object as any;
        const customerId = subscription.customer as string;
        await stripeStorage.updateProfileByStripeCustomerId(customerId, {
          stripeSubscriptionId: undefined,
          plan: 'starter',
        });
        logger.info({ customerId }, 'Subscription cancelled — downgraded to starter');
        break;
      }

      default:
        logger.info({ type: event.type }, 'Unhandled Stripe event type');
    }
  }
}
