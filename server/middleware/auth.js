import { supabaseForRequest } from '../supabase.js';

export function attachSupabase(req, res, next) {
    req.supabase = supabaseForRequest(req);
    next();
}

export async function requireAuth(req, res, next) {
    const authHeader = req.headers.authorization;
    const token = authHeader ? authHeader.replace('Bearer ', '') : null; 

    if (!token) {
        return res.status(401).json({ error: 'No authorization token provided' });
    }

    try {
        const { data, error } = await req.supabase.auth.getUser(token);
        if (error || !data.user) {
            throw error || new Error('No user');
        }
        req.user = data.user;
        next();
    } catch (error) {
        res.status(401).json({ error: 'Invalid or expired token' });
    }
}

// Token optional: sets req.user if one is sent : not logged in person can see reactions, as well as logged in poeple
export async function optionalAuth(req, res, next) {
  if (!req.headers.authorization) return next();
  return requireAuth(req, res, next);
}