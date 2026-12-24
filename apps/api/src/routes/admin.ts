/**
 * @module routes/admin
 * Admin-only routes for platform management.
 *
 * GET /users — list all users with pagination
 * GET /stats — platform-wide statistics
 */

import { Router, Request, Response } from 'express';
import { authMiddleware, supabaseAdmin } from '../middleware/auth';
import { adminGuard } from '../middleware/adminGuard';
import { PaginationSchema } from '../utils/validators';
import { logger } from '../utils/logger';
import type { ApiResponse, PaginatedResponse, PlatformStats, User } from '@hayalhanem/shared';

const router = Router();

// All admin routes require auth + admin role
router.use(authMiddleware, adminGuard);

// ─── GET /users — List Users ─────────────────────────────────────

/**
 * GET /admin/users
 * Returns a paginated list of all platform users.
 * Supports search by email or name via ?search= query param.
 */
router.get(
  '/users',
  async (req: Request, res: Response): Promise<void> => {
    try {
      const parsed = PaginationSchema.safeParse(req.query);
      if (!parsed.success) {
        res.status(400).json({
          success: false,
          error: parsed.error.issues.map((i) => i.message).join(', '),
        } satisfies ApiResponse);
        return;
      }

      const { page, limit } = parsed.data;
      const offset = (page - 1) * limit;
      const search = typeof req.query.search === 'string' ? req.query.search.trim() : '';

      let query = supabaseAdmin
        .from('users')
        .select('*', { count: 'exact' })
        .order('created_at', { ascending: false })
        .range(offset, offset + limit - 1);

      if (search) {
        query = query.or(
          `email.ilike.%${search}%,name.ilike.%${search}%`,
        );
      }

      const { data: users, count, error } = await query;

      if (error) {
        logger.error('Failed to list users', error);
        res.status(500).json({
          success: false,
          error: 'Kullanıcılar listelenirken bir hata oluştu.',
        } satisfies ApiResponse);
        return;
      }

      const total = count ?? 0;

      res.status(200).json({
        success: true,
        data: (users ?? []) as User[],
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      } satisfies PaginatedResponse<User>);
    } catch (err) {
      logger.error('Admin list users error', err);
      res.status(500).json({
        success: false,
        error: 'Kullanıcılar listelenirken beklenmeyen bir hata oluştu.',
      } satisfies ApiResponse);
    }
  },
);

// ─── GET /stats — Platform Statistics ────────────────────────────

/**
 * GET /admin/stats
 * Returns aggregate platform statistics for the admin dashboard.
 */
router.get(
  '/stats',
  async (_req: Request, res: Response): Promise<void> => {
    try {
      // Total users
      const { count: totalUsers } = await supabaseAdmin
        .from('users')
        .select('id', { count: 'exact', head: true });

      // Active users (logged in within last 30 days — approximate via updated_at)
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
      const { count: activeUsers } = await supabaseAdmin
        .from('users')
        .select('id', { count: 'exact', head: true })
        .gte('updated_at', thirtyDaysAgo.toISOString());

      // Total dreams
      const { count: totalDreams } = await supabaseAdmin
        .from('dreams')
        .select('id', { count: 'exact', head: true });

      // Fulfilled dreams
      const { count: fulfilledDreams } = await supabaseAdmin
        .from('dreams')
        .select('id', { count: 'exact', head: true })
        .eq('status', 'fulfilled');

      // Paid subscribers
      const { count: paidSubscribers } = await supabaseAdmin
        .from('subscriptions')
        .select('id', { count: 'exact', head: true })
        .eq('status', 'active');

      // Monthly revenue (sum of active subscriptions created this month)
      const firstOfMonth = new Date();
      firstOfMonth.setDate(1);
      firstOfMonth.setHours(0, 0, 0, 0);
      const { data: revenueData } = await supabaseAdmin
        .from('subscriptions')
        .select('amount')
        .eq('status', 'active')
        .gte('created_at', firstOfMonth.toISOString());

      const monthlyRevenue = (revenueData ?? []).reduce(
        (sum, s) => sum + (s.amount ?? 0),
        0,
      );

      // Top categories
      const { data: categoryData } = await supabaseAdmin
        .from('dreams')
        .select('category')
        .neq('status', 'abandoned');

      const categoryCounts = new Map<string, number>();
      for (const d of categoryData ?? []) {
        const cat = d.category as string;
        categoryCounts.set(cat, (categoryCounts.get(cat) ?? 0) + 1);
      }
      const topCategories = Array.from(categoryCounts.entries())
        .map(([category, count]) => ({ category, count }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 7);

      const stats: PlatformStats = {
        totalUsers: totalUsers ?? 0,
        activeUsers: activeUsers ?? 0,
        totalDreams: totalDreams ?? 0,
        fulfilledDreams: fulfilledDreams ?? 0,
        paidSubscribers: paidSubscribers ?? 0,
        monthlyRevenue,
        topCategories,
      };

      res.status(200).json({
        success: true,
        data: stats,
      } satisfies ApiResponse<PlatformStats>);
    } catch (err) {
      logger.error('Admin stats error', err);
      res.status(500).json({
        success: false,
        error: 'Platform istatistikleri alınırken bir hata oluştu.',
      } satisfies ApiResponse);
    }
  },
);

export default router;
