import { eq, sql } from 'drizzle-orm';
import { db, profilesTable } from '@workspace/db';

export class StripeStorage {
  // Stripe schema queries
  async getProduct(productId: string) {
    const result = await db.execute(sql`SELECT * FROM stripe.products WHERE id = ${productId}`);
    return result.rows[0] || null;
  }

  async listProductsWithPrices(active = true) {
    const result = await db.execute(sql`
      WITH paginated_products AS (
        SELECT id, name, description, metadata, active
        FROM stripe.products WHERE active = ${active} ORDER BY id
      )
      SELECT
        p.id as product_id, p.name as product_name,
        p.description as product_description, p.active as product_active,
        pr.id as price_id, pr.unit_amount, pr.currency,
        pr.recurring, pr.active as price_active
      FROM paginated_products p
      LEFT JOIN stripe.prices pr ON pr.product = p.id AND pr.active = true
      ORDER BY p.id, pr.unit_amount
    `);
    return result.rows;
  }

  async listPrices(active = true) {
    const result = await db.execute(sql`SELECT * FROM stripe.prices WHERE active = ${active} ORDER BY unit_amount`);
    return result.rows;
  }

  async getSubscription(subscriptionId: string) {
    const result = await db.execute(sql`SELECT * FROM stripe.subscriptions WHERE id = ${subscriptionId}`);
    return result.rows[0] || null;
  }

  // Profile (user) queries
  async getProfileByClerkId(clerkId: string) {
    const [profile] = await db.select().from(profilesTable).where(eq(profilesTable.clerkId, clerkId));
    return profile ?? null;
  }

  async updateProfileStripeInfo(clerkId: string, info: { stripeCustomerId?: string; stripeSubscriptionId?: string; plan?: string }) {
    const [updated] = await db.update(profilesTable).set(info).where(eq(profilesTable.clerkId, clerkId)).returning();
    return updated;
  }
}

export const stripeStorage = new StripeStorage();
