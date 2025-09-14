import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://kzqbvilnoxkulcampknb.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imt6cWJ2aWxub3hrdWxjYW1wa25iIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTcwOTQ4NzksImV4cCI6MjA3MjY3MDg3OX0.CuRW8fmIfo_ekGEMpofkKpmsQjkQIPGvC2QsC3aDhK0';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);