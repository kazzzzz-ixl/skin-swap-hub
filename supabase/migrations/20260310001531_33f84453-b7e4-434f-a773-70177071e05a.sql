-- Add ban fields to profiles
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS banned_until timestamp with time zone DEFAULT NULL;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS ban_reason text DEFAULT NULL;

-- Site settings table for deposit bonus etc
CREATE TABLE IF NOT EXISTS site_settings (
  key text PRIMARY KEY,
  value text NOT NULL,
  updated_at timestamp with time zone NOT NULL DEFAULT now()
);

ALTER TABLE site_settings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can read site settings" ON site_settings FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins can update site settings" ON site_settings FOR UPDATE TO authenticated USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins can insert site settings" ON site_settings FOR INSERT TO authenticated WITH CHECK (public.has_role(auth.uid(), 'admin'));

INSERT INTO site_settings (key, value) VALUES ('deposit_bonus_percent', '15') ON CONFLICT (key) DO NOTHING;
INSERT INTO site_settings (key, value) VALUES ('site_skins_enabled', 'true') ON CONFLICT (key) DO NOTHING;