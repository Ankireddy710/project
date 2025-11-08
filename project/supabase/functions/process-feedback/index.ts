import { createClient } from 'npm:@supabase/supabase-js@2.57.4';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Client-Info, Apikey',
};

interface FeedbackPayload {
  parent_name: string;
  parent_email: string;
  student_name: string;
  student_id: string;
  category_id: string;
  subject: string;
  message: string;
}

function analyzeSentiment(text: string): { sentiment: string; score: number; priority: string } {
  const lowerText = text.toLowerCase();
  
  const urgentKeywords = ['urgent', 'emergency', 'immediate', 'critical', 'danger', 'safety', 'harassment', 'bullying'];
  const negativeKeywords = ['problem', 'issue', 'concerned', 'worried', 'disappointed', 'frustrated', 'angry', 'upset', 'poor', 'bad', 'terrible', 'unacceptable'];
  const positiveKeywords = ['excellent', 'great', 'wonderful', 'thank', 'appreciate', 'happy', 'satisfied', 'impressed', 'amazing', 'fantastic'];
  
  let sentiment = 'neutral';
  let score = 0.5;
  let priority = 'medium';
  
  const urgentCount = urgentKeywords.filter(keyword => lowerText.includes(keyword)).length;
  const negativeCount = negativeKeywords.filter(keyword => lowerText.includes(keyword)).length;
  const positiveCount = positiveKeywords.filter(keyword => lowerText.includes(keyword)).length;
  
  if (urgentCount > 0) {
    priority = 'urgent';
    sentiment = 'negative';
    score = 0.1;
  } else if (negativeCount > positiveCount) {
    sentiment = 'negative';
    score = Math.max(0.1, 0.5 - (negativeCount * 0.1));
    priority = negativeCount >= 3 ? 'high' : 'medium';
  } else if (positiveCount > negativeCount) {
    sentiment = 'positive';
    score = Math.min(0.9, 0.5 + (positiveCount * 0.1));
    priority = 'low';
  }
  
  return { sentiment, score, priority };
}

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, {
      status: 200,
      headers: corsHeaders,
    });
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    const payload: FeedbackPayload = await req.json();
    
    const combinedText = `${payload.subject} ${payload.message}`;
    const analysis = analyzeSentiment(combinedText);
    
    const { data: category } = await supabase
      .from('feedback_categories')
      .select('department_id')
      .eq('id', payload.category_id)
      .maybeSingle();
    
    const { data: feedback, error: insertError } = await supabase
      .from('feedback')
      .insert({
        parent_name: payload.parent_name,
        parent_email: payload.parent_email,
        student_name: payload.student_name,
        student_id: payload.student_id,
        category_id: payload.category_id,
        subject: payload.subject,
        message: payload.message,
        sentiment: analysis.sentiment,
        sentiment_score: analysis.score,
        priority: analysis.priority,
        routed_to_department: category?.department_id || null,
      })
      .select()
      .single();

    if (insertError) {
      throw insertError;
    }

    return new Response(
      JSON.stringify({
        success: true,
        feedback,
        analysis,
      }),
      {
        status: 200,
        headers: {
          ...corsHeaders,
          'Content-Type': 'application/json',
        },
      }
    );
  } catch (error) {
    return new Response(
      JSON.stringify({
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      }),
      {
        status: 400,
        headers: {
          ...corsHeaders,
          'Content-Type': 'application/json',
        },
      }
    );
  }
});