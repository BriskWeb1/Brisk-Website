import { Router, type IRouter } from 'express';
import { eq } from 'drizzle-orm';
import { db, profilesTable } from '@workspace/db';
import { requireAuth, type AuthRequest } from '../middlewares/auth';
import { stripeStorage } from '../stripeStorage';
import { getUncachableStripeClient } from '../stripeClient';
import { computeTrialInfo, TRIAL_DAYS, PLAN_LIMITS } from './usage';

const router: IRouter = Router();

// Get available prices — fetched live from Stripe API
router.get('/billing/prices', async (_req, res): Promise<void> => {
  try {
    const stripe = await getUncachableStripeClient();

    const [productsResp, pricesResp] = await Promise.all([
      stripe.products.list({ active: true, limit: 20 }),
      stripe.prices.list({ active: true, limit: 50 }),
    ]);

    const pricesByProduct = new Map<string, any[]>();
    for (const price of pricesResp.data) {
      const productId = typeof price.product === 'string' ? price.product : price.product.id;
      if (!pricesByProduct.has(productId)) pricesByProduct.set(productId, []);
      pricesByProduct.get(productId)!.push({
        id: price.id,
        unitAmount: price.unit_amount,
        currency: price.currency,
        recurring: price.recurring,
      });
    }

    const data = productsResp.data.map(product => ({
      id: product.id,
      name: product.name,
      description: product.description,
      prices: pricesByProduct.get(product.id) ?? [],
    }));

    res.json({ data });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Get user subscription + trial status
router.get('/billing/subscription', requireAuth, async (req, res): Promise<void> => {
  try {
    const { userId } = req as AuthRequest;
    const [profile] = await db
      .select()
      .from(profilesTable)
      .where(eq(profilesTable.clerkId, userId));

    if (!profile) {
      res.status(404).json({ error: 'Profile not found' });
      return;
    }

    const { isOnTrial, isTrialExpired, trialDaysLeft, trialEndsAt, tier } =
      computeTrialInfo(profile);

    const limits = PLAN_LIMITS[tier];

    // Base response (no Stripe subscription)
    if (!profile.stripeSubscriptionId) {
      res.json({
        subscription: null,
        plan: profile.plan,
        isOnTrial,
        isTrialExpired,
        trialDaysLeft,
        trialDays: TRIAL_DAYS,
        trialEndsAt: trialEndsAt.toISOString(),
        limits,
      });
      return;
    }

    const stripe = await getUncachableStripeClient();
    const subscription = await stripe.subscriptions.retrieve(profile.stripeSubscriptionId);

    res.json({
      subscription,
      plan: profile.plan,
      isOnTrial: false,
      isTrialExpired: false,
      trialDaysLeft: 0,
      trialDays: TRIAL_DAYS,
      trialEndsAt: trialEndsAt.toISOString(),
      limits,
    });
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
      cancel_url:  `${host}${basePath}/dashboard/billing?canceled=1`,
      metadata: { clerkId: userId },
    });

    res.json({ url: session.url });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Create customer portal session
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
