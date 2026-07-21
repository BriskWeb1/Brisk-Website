import { eq } from 'drizzle-orm';
import { db, profilesTable } from '@workspace/db';

export class StripeStorage {
  // Profile (user) queries
  async getProfileByClerkId(clerkId: string) {
    const [profile] = await db.select().from(profilesTable).where(eq(profilesTable.clerkId, clerkId));
    return profile ?? null;
  }

  async getProfileByStripeCustomerId(customerId: string) {
    const [profile] = await db.select().from(profilesTable).where(eq(profilesTable.stripeCustomerId, customerId));
    return profile ?? null;
  }

  async updateProfileStripeInfo(clerkId: string, info: { stripeCustomerId?: string; stripeSubscriptionId?: string | undefined; plan?: string }) {
    const [updated] = await db.update(profilesTable)
      .set({ ...info, stripeSubscriptionId: info.stripeSubscriptionId ?? null })
      .where(eq(profilesTable.clerkId, clerkId))
      .returning();
    return updated;
  }

  async updateProfileByStripeCustomerId(customerId: string, info: { stripeSubscriptionId?: string | undefined; plan?: string }) {
    const [updated] = await db.update(profilesTable)
      .set({ ...info, stripeSubscriptionId: info.stripeSubscriptionId ?? null })
      .where(eq(profilesTable.stripeCustomerId, customerId))
      .returning();
    return updated;
  }
}

export const stripeStorage = new StripeStorage();
