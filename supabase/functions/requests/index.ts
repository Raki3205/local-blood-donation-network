import { createClient } from 'npm:@supabase/supabase-js@2.57.4';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Client-Info, Apikey',
};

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
      const { hospital_name, contact_phone, blood_group_needed, units, urgency, latitude, longitude } = body;

      if (!hospital_name || !contact_phone || !blood_group_needed || !units) {
        return new Response(
          JSON.stringify({ error: 'hospital_name, contact_phone, blood_group_needed, and units are required' }),
          { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      const { data: request, error } = await supabase
        .from('requests')
        .insert({ hospital_name, contact_phone, blood_group_needed, units, urgency: urgency || 'medium', latitude, longitude })
        .select()
        .single();

      if (error) {
        return new Response(
          JSON.stringify({ error: error.message }),
          { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      const matchUrl = `${Deno.env.get('SUPABASE_URL')}/functions/v1/match-notify`;
      const matchHeaders = {
        'Authorization': `Bearer ${Deno.env.get('SUPABASE_ANON_KEY')}`,
        'Content-Type': 'application/json',
      };

      try {
        const matchResponse = await fetch(matchUrl, {
          method: 'POST',
          headers: matchHeaders,
          body: JSON.stringify({ request_id: request.id })
        });
        const matchResult = await matchResponse.json();
        
        return new Response(
          JSON.stringify({ request, matching: matchResult }),
          { status: 201, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      } catch (matchError) {
        return new Response(
          JSON.stringify({ request, matching: { error: 'Match service unavailable' } }),
          { status: 201, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }
    }

    if (req.method === 'GET') {
      const url = new URL(req.url);
      const pathParts = url.pathname.split('/');
      const requestId = pathParts[pathParts.length - 1];

      if (requestId && requestId !== 'requests') {
        const { data: request, error: reqError } = await supabase
          .from('requests')
          .select('*')
          .eq('id', requestId)
          .maybeSingle();

        if (reqError || !request) {
          return new Response(
            JSON.stringify({ error: 'Request not found' }),
            { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        }

        const { data: notifications } = await supabase
          .from('notifications')
          .select('*, donors(*)')
          .eq('request_id', requestId);

        return new Response(
          JSON.stringify({ request, notifications }),
          { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      const { data: requests, error } = await supabase
        .from('requests')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) {
        return new Response(
          JSON.stringify({ error: error.message }),
          { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      return new Response(
        JSON.stringify(requests),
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