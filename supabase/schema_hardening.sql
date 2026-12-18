-- تقوية الخصوصية: الملفات الشخصية (فيها الواتساب) للمسجلين فقط
drop policy if exists "profiles read" on public.profiles;
create policy "profiles read authenticated" on public.profiles for select using (auth.role() = 'authenticated');
