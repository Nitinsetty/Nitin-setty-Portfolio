addEventListener('fetch', event => {
  event.respondWith(handleRequest(event.request, event))
})

async function handleRequest(request, event) {
  // 1. CORS Headers configuration
  const corsHeaders = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Max-Age': '86400',
  }

  // Handle CORS preflight OPTIONS request
  if (request.method === 'OPTIONS') {
    return new Response(null, {
      status: 204,
      headers: corsHeaders
    })
  }

  // Only allow POST requests
  if (request.method !== 'POST') {
    return new Response(JSON.stringify({ success: false, error: 'Method Not Allowed' }), {
      status: 405,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    })
  }

  try {
    const data = await request.json()

    // 2. Server-side Validation
    const name = (data.name || '').trim()
    const email = (data.email || '').trim()
    const role = (data.role || 'N/A').trim()
    const message = (data.message || '').trim()
    const location = (data.location || 'Unknown').trim()
    const ip = (data.ip || 'Unknown').trim()

    if (!name || !email || !message) {
      return new Response(JSON.stringify({ success: false, error: 'Name, email, and message are required.' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      })
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(email)) {
      return new Response(JSON.stringify({ success: false, error: 'Invalid email address format.' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      })
    }

    // 3. Send Telegram Notification in background (Non-blocking for maximum speed)
    const telegramPromise = sendTelegramNotification({ name, email, role, message, location, ip }).catch(err => console.error('Telegram notification error:', err))
    if (event && typeof event.waitUntil === 'function') {
      event.waitUntil(telegramPromise)
    }

    // 4. Retrieve Google Apps Script Web App URL from Cloudflare Environment Variable
    // If not configured, APPS_SCRIPT_URL will be undefined
    const scriptUrl = typeof APPS_SCRIPT_URL !== 'undefined' ? APPS_SCRIPT_URL : ''
    if (!scriptUrl) {
      console.error('APPS_SCRIPT_URL variable is not configured in Cloudflare.')
      return new Response(JSON.stringify({ success: false, error: 'Server configuration error.' }), {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      })
    }

    // 5. Forward the payload securely to Google Apps Script
    // We send it using text/plain to completely avoid any redirect CORS issues
    const scriptResponse = await fetch(scriptUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({ name, email, role, message, location, ip })
    })

    if (!scriptResponse.ok) {
      throw new Error('Error communication with database script.')
    }

    const scriptResult = await scriptResponse.json()

    return new Response(JSON.stringify(scriptResult), {
      status: 200,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    })

  } catch (error) {
    console.error('Worker error:', error)
    return new Response(JSON.stringify({ success: false, error: error.message || 'Internal Server Error' }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    })
  }
}


// ======================
// Telegram Configuration
// ======================
const BOT_TOKEN = typeof TELEGRAM_BOT_TOKEN !== 'undefined' ? TELEGRAM_BOT_TOKEN : "";
const CHAT_ID = typeof TELEGRAM_CHAT_ID !== 'undefined' ? TELEGRAM_CHAT_ID : "";

async function sendTelegramNotification({ name, email, role, message, location, ip }) {
  if (!BOT_TOKEN || !CHAT_ID) {
    console.error("Telegram bot token or chat ID is not configured.");
    return;
  }
  const text = `📩 New Website Contact Form

👤 Name: ${name}
📧 Email: ${email}
🏷️ Role: ${role}
📍 Location: ${location || 'Unknown'}
🌐 IP: ${ip || 'Unknown'}

💬 Message:
${message}

🕒 ${new Date().toLocaleString("en-IN", {
    timeZone: "Asia/Kolkata",
  })}`;

  try {
    const response = await fetch(
      `https://api.telegram.org/bot${BOT_TOKEN}/sendMessage`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          chat_id: CHAT_ID,
          text: text,
        }),
      }
    );

    if (!response.ok) {
      const errText = await response.text();
      console.error("Telegram notification failed:", errText);
    }
  } catch (err) {
    console.error("Telegram Error:", err);
  }
}