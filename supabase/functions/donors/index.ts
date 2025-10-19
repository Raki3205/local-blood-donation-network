import { createClient } from 'npm:@supabase/supabase-js@2.57.4';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Client-Info, Apikey',
};

function haversineDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371;
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { status: 200, headers: corsHeaders });
  }

  try {
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_ANON_KEY')!
    );

    if (req.method === 'POST') {
      const body = await req.json();
      const { name, phone, email, blood_group, last_donation_date, availability, latitude, longitude, fcm_token } = body;

      if (!name || !phone || !blood_group) {
        return new Response(
          JSON.stringify({ error: 'name, phone, and blood_group are required' }),
          { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      const { data: existing } = await supabase
        .from('donors')
        .select('id')
        .eq('phone', phone)
        .maybeSingle();

      let result;
      if (existing) {
        const { data, error } = await supabase
          .from('donors')
          .update({ name, email, blood_group, last_donation_date, availability, latitude, longitude, fcm_token })
          .eq('phone', phone)
          .select()
          .single();
        result = { data, error };
      } else {
        const { data, error } = await supabase
          .from('donors')
          .insert({ name, phone, email, blood_group, last_donation_date, availability, latitude, longitude, fcm_token })
          .select()
          .single();
        result = { data, error };
      }

      if (result.error) {
        return new Response(
          JSON.stringify({ error: result.error.message }),
          { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      return new Response(
        JSON.stringify(result.data),
        { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    if (req.method === 'GET') {
      const url = new URL(req.url);
      const lat = parseFloat(url.searchParams.get('lat') || '0');
      const lon = parseFloat(url.searchParams.get('lon') || '0');
      const radius = parseFloat(url.searchParams.get('radius') || '15');
      const bloodGroup = url.searchParams.get('blood_group');

      let query = supabase
        .from('donors')
        .select('*')
        .eq('availability', true);

      if (bloodGroup) {
        query = query.eq('blood_group', bloodGroup);
      }

      const { data: donors, error } = await query;

      if (error) {
        return new Response(
          JSON.stringify({ error: error.message }),
          { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      const donorsWithDistance = donors
        .filter(d => d.latitude && d.longitude)
        .map(d => ({
          ...d,
          distance: haversineDistance(lat, lon, d.latitude, d.longitude)
        }))
        .filter(d => d.distance <= radius)
        .sort((a, b) => a.distance - b.distance);

      return new Response(
        JSON.stringify(donorsWithDistance),
        { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    return new Response(
      JSON.stringify({ error: 'Method not allowed' }),
      { status: 405, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (error) {
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});