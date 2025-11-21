import { supabase } from "../config/supabaseClient.js";

export const AuthController = {
  async login(req, res) {
    const { email, password } = req.body || {};

    if (!email || !password) {
      return res.status(400).json({ error: "email and password are required" });
    }

    const {
      data: signInData,
      error: signInError,
    } = await supabase.auth.signInWithPassword({ email, password });

    if (signInError) {
      return res.status(401).json({ error: signInError.message });
    }

    return res.json({
      access_token: signInData?.session?.access_token ?? null,
      expires_at: signInData?.session?.expires_at ?? null,
      user: signInData?.user ?? null,
    });
  },
  async verify(req, res) {
    try {
      const auth = req.headers?.authorization;
      const token = auth && auth.startsWith("Bearer ") ? auth.split(" ")[1] : null;
      if (!token) {
        return res.status(400).json({ error: "Missing token" });
      }

      const { data, error } = await supabase.auth.getUser(token);
      if (error || !data?.user) {
        return res.status(401).json({ error: error?.message || "Invalid token" });
      }

      return res.json({ user: data.user });
    } catch (err) {
      return res.status(500).json({ error: err.message });
    }
  },
  async updateProfile(req, res) {
    try {
      const auth = req.headers?.authorization;
      const token = auth && auth.startsWith("Bearer ") ? auth.split(" ")[1] : null;
      if (!token) return res.status(401).json({ error: "Missing token" });

      const { data: userData, error: userErr } = await supabase.auth.getUser(token);
      if (userErr || !userData?.user) return res.status(401).json({ error: userErr?.message || "Invalid token" });

      const userId = userData.user.id;
      const { full_name, avatar_url } = req.body || {};

      const updates = {};
      if (full_name !== undefined) updates.user_metadata = { ...(userData.user.user_metadata || {}), full_name };
      if (avatar_url !== undefined) updates.user_metadata = { ...(updates.user_metadata || userData.user.user_metadata || {}), avatar_url };

      if (Object.keys(updates).length === 0) {
        return res.status(400).json({ error: "No profile fields provided" });
      }

      // Use the service role client to update the user's metadata
      const { data: updated, error: updateErr } = await supabase.auth.admin.updateUserById(userId, {
        user_metadata: updates.user_metadata,
      });

      if (updateErr) return res.status(500).json({ error: updateErr.message });

      return res.json({ user: updated });
    } catch (err) {
      return res.status(500).json({ error: err.message });
    }
  },
};
