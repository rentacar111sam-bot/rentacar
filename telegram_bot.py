#!/usr/bin/env python3
import os
import requests
import time
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

BOT_TOKEN = os.getenv('TELEGRAM_BOT_TOKEN')
ADMIN_CHAT_ID = os.getenv('TELEGRAM_ADMIN_CHAT_ID')

if not BOT_TOKEN:
    print("❌ TELEGRAM_BOT_TOKEN not found in .env file")
    exit(1)

print(f"🤖 Starting Telegram bot...")
print(f"📱 Bot Token: {BOT_TOKEN[:20]}...")

def send_message(chat_id, text, parse_mode='Markdown'):
    """Send message to Telegram chat"""
    url = f"https://api.telegram.org/bot{BOT_TOKEN}/sendMessage"
    data = {
        'chat_id': chat_id,
        'text': text,
        'parse_mode': parse_mode
    }
    
    try:
        response = requests.post(url, data=data, timeout=10)
        return response.json()
    except Exception as e:
        print(f"❌ Error sending message: {e}")
        return None

def get_updates(offset=None):
    """Get updates from Telegram"""
    url = f"https://api.telegram.org/bot{BOT_TOKEN}/getUpdates"
    params = {'timeout': 30}
    if offset:
        params['offset'] = offset
    
    try:
        response = requests.get(url, params=params, timeout=35)
        return response.json()
    except Exception as e:
        print(f"❌ Error getting updates: {e}")
        return None

def handle_message(message):
    """Handle incoming message"""
    chat_id = message['chat']['id']
    text = message.get('text', '').strip()
    user = message['from']
    username = user.get('username', 'Unknown')
    first_name = user.get('first_name', 'User')
    
    print(f"📨 Message from @{username} ({first_name}): {text}")
    
    if text.lower() in ['/start', 'start']:
        welcome_text = f"""Assalomu aleykum {first_name}!

Samarqand RentCar'ga xush kelibsiz!

🚗 *Bizning xizmatlarimiz:*
• Avtomobil ijarasi
• Onlayn bron qilish
• 24/7 qo'llab-quvvatlash

🌐 *Saytimizga kirish:*
http://localhost:3000

Savollaringiz bo'lsa, biz bilan bog'laning!
Admin: @rentcarsamarkand 😊"""
        
        send_message(chat_id, welcome_text)
        
        # Save chat ID for admin notifications
        if ADMIN_CHAT_ID != str(chat_id):
            admin_text = f"""👤 *Yangi foydalanuvchi botga start berdi:*

👤 Ism: {first_name}
🆔 Username: @{username}
💬 Chat ID: `{chat_id}`
📅 Vaqt: {time.strftime('%d.%m.%Y %H:%M')}"""
            
            if ADMIN_CHAT_ID:
                send_message(ADMIN_CHAT_ID, admin_text)
    
    elif text.lower() in ['/help', 'help']:
        help_text = """📋 *Yordam*

🔹 *Mavjud buyruqlar:*
/start - Botni ishga tushirish
/help - Bu yordam xabari
/contact - Aloqa ma'lumotlari
/cars - Avtomobillar ro'yxati

🔹 *Saytdan foydalanish:*
• Saytga kiring: http://localhost:3000
• Avtomobillarni ko'ring
• Bron qiling
• Hujjatlaringizni yuklang

📞 *Qo'llab-quvvatlash:* 24/7 mavjud"""
        
        send_message(chat_id, help_text)
    
    elif text.lower() in ['/contact', 'contact']:
        contact_text = """📞 *Aloqa ma'lumotlari*

🏢 **RentCar**
📍 Toshkent shahar, Chilonzor tumani
📞 Telefon: +998 90 123 45 67
📧 Email: info@rentcar.uz
🌐 Sayt: http://localhost:3000

⏰ *Ish vaqti:*
Dushanba - Yakshanba: 24/7

🚗 *Xizmatlar:*
• Avtomobil ijarasi
• Onlayn bron qilish
• Hujjatlar bilan yordam
• Yetkazib berish"""
        
        send_message(chat_id, contact_text)
    
    elif text.lower() in ['/cars', 'cars']:
        cars_text = """🚗 *Avtomobillar*

🔹 *Kategoriyalar:*
• 💰 Ekonom sinf
• 🛋️ Komfort sinf  
• 💎 Premium sinf
• 🚙 SUV

🔹 *Mashhur modellar:*
• Toyota Camry
• Chevrolet Lacetti
• BMW X5
• Mercedes-Benz

📱 *Batafsil ko'rish:*
Saytga kiring: http://localhost:3000/cars

💡 *Bron qilish:*
http://localhost:3000/booking"""
        
        send_message(chat_id, cars_text)
    
    else:
        # Default response
        default_text = f"""👋 Salom, {first_name}!

Men RentCar yordamchi botiman. 

📋 Buyruqlar uchun /help yozing
🚗 Avtomobillar uchun /cars yozing
📞 Aloqa uchun /contact yozing

Yoki saytimizga kiring: http://localhost:3000"""
        
        send_message(chat_id, default_text)

def main():
    """Main bot loop"""
    print("✅ Bot ishga tushdi!")
    print("📱 /start buyrug'ini yuboring")
    print("⏹️  To'xtatish uchun Ctrl+C bosing")
    
    offset = None
    
    try:
        while True:
            updates = get_updates(offset)
            
            if updates and updates.get('ok'):
                for update in updates.get('result', []):
                    if 'message' in update:
                        handle_message(update['message'])
                    
                    # Update offset
                    offset = update['update_id'] + 1
            
            time.sleep(1)
    
    except KeyboardInterrupt:
        print("\n🛑 Bot to'xtatildi")
    except Exception as e:
        print(f"❌ Bot xatosi: {e}")

if __name__ == "__main__":
    main()