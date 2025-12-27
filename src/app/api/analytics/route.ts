import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest) {
  try {
    const { userAgent, ip, timestamp, page } = await req.json();
    
    const botToken = process.env.TELEGRAM_BOT_TOKEN;
    const chatId = process.env.TELEGRAM_CHAT_ID;
    
    console.log('Bot Token:', botToken ? 'Present' : 'Missing');
    console.log('Chat ID:', chatId);
    
    if (!botToken || !chatId) {
      console.log('Telegram credentials not configured');
      return NextResponse.json({ success: false, error: 'Telegram not configured' });
    }

    // Test bot token first
    const testUrl = `https://api.telegram.org/bot${botToken}/getMe`;
    const testResponse = await fetch(testUrl);
    const testData = await testResponse.json();
    
    if (!testData.ok) {
      console.error('Bot token test failed:', testData);
      return NextResponse.json({ success: false, error: 'Invalid bot token' });
    }
    
    console.log('Bot info:', testData.result);

    // Get location info from IP (optional)
    let locationInfo = '';
    try {
      const locationResponse = await fetch(`http://ip-api.com/json/${ip}`);
      const locationData = await locationResponse.json();
      if (locationData.status === 'success') {
        locationInfo = `\n📍 ${locationData.city}, ${locationData.country}`;
      }
    } catch (error) {
      console.log('Could not fetch location:', error);
    }

    // Format the message
    const message = `🔥 CODE CREMATOR VISITOR 🔥

👤 New visitor on the site!
🌐 Page: ${page}
🕐 Time: ${new Date(timestamp).toLocaleString()}
💻 Device: ${userAgent}
🌍 IP: ${ip}${locationInfo}

🎯 Someone's about to get their code roasted! 💀`;

    // Send to Telegram
    const telegramUrl = `https://api.telegram.org/bot${botToken}/sendMessage`;
    console.log('Sending to:', telegramUrl);
    console.log('Chat ID:', chatId);
    
    const telegramResponse = await fetch(telegramUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        chat_id: chatId,
        text: message,
      }),
    });

    const responseData = await telegramResponse.json();
    console.log('Telegram response:', responseData);

    if (telegramResponse.ok) {
      return NextResponse.json({ success: true });
    } else {
      console.error('Telegram API error:', responseData);
      return NextResponse.json({ success: false, error: 'Telegram API error', details: responseData });
    }
  } catch (error) {
    console.error('Analytics error:', error);
    return NextResponse.json({ success: false, error: 'Internal server error' });
  }
}