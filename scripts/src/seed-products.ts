/**
 * Brisk Subscription Products Seed Script
 *
 * Creates Starter and Professional plans in Stripe.
 * Idempotent — safe to run multiple times.
 *
 * Run with:
 *   pnpm --filter @workspace/scripts exec tsx src/seed-products.ts
 */
import { getUncachableStripeClient } from './stripeClient';

async function createProducts() {
  const stripe = await getUncachableStripeClient();
  console.log('🔍 Checking existing Brisk plans...');

  // ── Starter Plan ───────────────────────────────────────────────
  const existingStarter = await stripe.products.search({ query: "name:'Brisk Starter' AND active:'true'" });
  let starterProductId: string;

  if (existingStarter.data.length > 0) {
    starterProductId = existingStarter.data[0].id;
    console.log(`✓ Starter plan already exists (${starterProductId})`);
  } else {
    const starterProduct = await stripe.products.create({
      name: 'Brisk Starter',
      description: 'For freelancers and individuals. Up to 5 projects, basic task management.',
      metadata: { plan: 'starter' },
    });
    starterProductId = starterProduct.id;
    console.log(`✓ Created Starter product: ${starterProductId}`);

    await stripe.prices.create({
      product: starterProductId,
      unit_amount: 1200,
      currency: 'usd',
      recurring: { interval: 'month' },
      nickname: 'Starter Monthly',
    });
    await stripe.prices.create({
      product: starterProductId,
      unit_amount: 10800,
      currency: 'usd',
      recurring: { interval: 'year' },
      nickname: 'Starter Yearly',
    });
    console.log('  → Created monthly ($12) and yearly ($108) prices');
  }

  // ── Professional Plan ───────────────────────────────────────────
  const existingPro = await stripe.products.search({ query: "name:'Brisk Professional' AND active:'true'" });
  let proProductId: string;

  if (existingPro.data.length > 0) {
    proProductId = existingPro.data[0].id;
    console.log(`✓ Professional plan already exists (${proProductId})`);
  } else {
    const proProduct = await stripe.products.create({
      name: 'Brisk Professional',
      description: 'For teams and growing businesses. Unlimited projects, advanced analytics, and more.',
      metadata: { plan: 'professional' },
    });
    proProductId = proProduct.id;
    console.log(`✓ Created Professional product: ${proProductId}`);

    await stripe.prices.create({
      product: proProductId,
      unit_amount: 2900,
      currency: 'usd',
      recurring: { interval: 'month' },
      nickname: 'Professional Monthly',
    });
    await stripe.prices.create({
      product: proProductId,
      unit_amount: 28800,
      currency: 'usd',
      recurring: { interval: 'year' },
      nickname: 'Professional Yearly',
    });
    console.log('  → Created monthly ($29) and yearly ($288) prices');
  }

  console.log('\n✅ Done! Stripe products seeded. Webhooks will sync data to the database.');
}

createProducts().catch(err => {
  console.error('Error seeding products:', err.message);
  process.exit(1);
});
