INSERT INTO public.user_roles (user_id, role)
VALUES ('fbc70288-d7a2-4865-ab12-e97cb65e3815', 'admin')
ON CONFLICT (user_id, role) DO NOTHING;