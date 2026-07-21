import { Router, type IRouter } from 'express';
import { requireAuth, type AuthRequest } from '../middlewares/auth';
import { stripeStorage } from '../stripeStorage';
import { getUncachableStripeClient } from '../stripeClient';

const router: IRouter = Router();

// Get available prices (public — used in Pricing/Billing pages)
router.get('/billing/prices', async (_req, res): Promise<void> => {
  try {
    const rows = await stripeStorage.listProductsWithPrices();
    // Group prices by product
    const map = new Map<string, { id: string; name: string; description: string; prices: any[] }>();
    for (const row of rows as any[]) {
      if (!map.has(row.product_id)) {
        map.set(row.product_id, {
          id: row.product_id,
          name: row.product_name,
          description: row.product_description,
          prices: [],
        });
      }
      if (row.price_id) {
        map.get(row.product_id)!.prices.push({
          id: row.price_id,
          unitAmount: row.unit_amount,
          currency: row.currency,
          recurring: row.recurring,
        });
      }
    }
    res.json({ data: Array.from(map.values()) });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Get user subscription status
router.get('/billing/subscription', requireAuth, async (req, res): Promise<void> => {
  try {
    const { userId } = req as AuthRequest;
    const profile = await stripeStorage.getProfileByClerkId(userId);
    if (!profile?.stripeSubscriptionId) {
      res.json({ subscription: null, plan: profile?.plan ?? 'starter' });
      return;
    }
    const subscription = await stripeStorage.getSubscription(profile.stripeSubscriptionId);
    res.json({ subscription, plan: profile.plan });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Create checkout session
router.post('/billing/checkout', requireAuth, async (req, res): Promise<void> => {
  try {
    const { userId } = req as AuthRequest;
    const { priceId } = req.body as { priceId: string };

    if (!priceId) {
      res.status(400).json({ error: 'priceId is required' });
      return;
    }

    const profile = await stripeStorage.getProfileByClerkId(userId);
    if (!profile) {
      res.status(404).json({ error: 'Profile not found' });
      return;
    }

    const stripe = await getUncachableStripeClient();

    // Create or reuse Stripe customer
    let customerId = profile.stripeCustomerId;
    if (!customerId) {
      const customer = await stripe.customers.create({
        email: profile.email,
        metadata: { clerkId: userId },
      });
      await stripeStorage.updateProfileStripeInfo(userId, { stripeCustomerId: customer.id });
      customerId = customer.id;
    }

    const host = `${req.protocol}://${req.get('host')}`;
    const basePath = process.env.BASE_PATH ?? '';

    const session = await stripe.checkout.sessions.create({
      customer: customerId,
      payment_method_types: ['card'],
      line_items: [{ price: priceId, quantity: 1 }],
      mode: 'subscription',
      success_url: `${host}${basePath}/dashboard/billing?success=1`,
      cancel_url: `${host}${basePath}/dashboard/billing?canceled=1`,
    });

    res.json({ url: session.url });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Create customer portal session (manage existing subscription)
router.post('/billing/portal', requireAuth, async (req, res): Promise<void> => {
  try {
    const { userId } = req as AuthRequest;
    const profile = await stripeStorage.getProfileByClerkId(userId);

    if (!profile?.stripeCustomerId) {
      res.status(400).json({ error: 'No Stripe customer found. Please subscribe first.' });
      return;
    }

    const stripe = await getUncachableStripeClient();
    const host = `${req.protocol}://${req.get('host')}`;
    const basePath = process.env.BASE_PATH ?? '';

    const portalSession = await stripe.billingPortal.sessions.create({
      customer: profile.stripeCustomerId,
      return_url: `${host}${basePath}/dashboard/billing`,
    });

    res.json({ url: portalSession.url });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
