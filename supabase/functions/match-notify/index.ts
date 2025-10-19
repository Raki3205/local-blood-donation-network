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

async function sendFCMNotification(fcmToken: string, payload: any): Promise<boolean> {
  const fcmServerKey = Deno.env.get('FIREBASE_SERVER_KEY');
  
  if (!fcmServerKey) {
    console.log('FCM server key not configured');
    return false;
  }

  try {
    const response = await fetch('https://fcm.googleapis.com/fcm/send', {
      method: 'POST',
      headers: {
        'Authorization': `key=${fcmServerKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        to: fcmToken,
        notification: payload,
        priority: 'high',
      }),
    });

    return response.ok;
  } catch (error) {
    console.error('FCM send error:', error);
    return false;
  }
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

    const body = await req.json();
    const { request_id } = body;

    if (!request_id) {
      return new Response(
        JSON.stringify({ error: 'request_id is required' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const { data: request, error: reqError } = await supabase
      .from('requests')
      .select('*')
      .eq('id', request_id)
      .single();

    if (reqError || !request) {
      return new Response(
        JSON.stringify({ error: 'Request not found' }),
        { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    let query = supabase
      .from('donors')
      .select('*')
      .eq('availability', true);

    const compatibleGroups = [request.blood_group_needed];
    if (request.urgency === 'high') {
      if (request.blood_group_needed.endsWith('+')) {
        compatibleGroups.push('O-', 'O+');
      } else {
        compatibleGroups.push('O-');
      }
    }

    query = query.in('blood_group', compatibleGroups);

    const { data: donors, error: donorError } = await query;

    if (donorError) {
      return new Response(
        JSON.stringify({ error: donorError.message }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const radius = 15;
    const donorsWithDistance = (donors || [])
      .filter(d => d.latitude && d.longitude && request.latitude && request.longitude)
      .map(d => ({
        ...d,
        distance: haversineDistance(request.latitude, request.longitude, d.latitude, d.longitude)
      }))
      .filter(d => d.distance <= radius)
      .sort((a, b) => a.distance - b.distance)
      .slice(0, 5);

    const notificationResults = [];

    for (const donor of donorsWithDistance) {
      let status = 'sent';
      let channel = 'fcm';

      if (donor.fcm_token) {
        const payload = {
          title: `Urgent: ${request.blood_group_needed} Blood Needed`,
          body: `${request.hospital_name} needs ${request.units} units. You are ${donor.distance.toFixed(1)} km away.`,
        };

        const sent = await sendFCMNotification(donor.fcm_token, payload);
        status = sent ? 'sent' : 'failed';
      } else {
        status = 'no_token';
      }

      await supabase
        .from('notifications')
        .insert({
          request_id: request.id,
          donor_id: donor.id,
          channel,
          status,
        });

      notificationResults.push({
        donor_id: donor.id,
        distance: donor.distance.toFixed(2),
        status,
      });
    }

    return new Response(
      JSON.stringify({
        contacted: donorsWithDistance.length,
        donors: notificationResults,
      }),
      { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (error) {
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});