from twilio.rest import Client
import os
from dotenv import load_dotenv

load_dotenv()

class SMSService:
    def __init__(self):
        # For demo purposes, we'll simulate SMS
        # In production, use actual Twilio credentials
        self.twilio_sid = os.getenv('TWILIO_ACCOUNT_SID', 'demo_sid')
        self.twilio_token = os.getenv('TWILIO_AUTH_TOKEN', 'demo_token')
        self.twilio_phone = os.getenv('TWILIO_PHONE_NUMBER', '+1234567890')
        
        # Initialize Twilio client if credentials are provided
        if self.twilio_sid != 'demo_sid':
            self.client = Client(self.twilio_sid, self.twilio_token)
        else:
            self.client = None
    
    def send_sms(self, to_phone, message):
        """
        Send SMS to a phone number
        """
        try:
            if self.client:
                # Send actual SMS using Twilio
                sms = self.client.messages.create(
                    body=message,
                    from_=self.twilio_phone,
                    to=to_phone
                )
                print(f"SMS sent to {to_phone}: {sms.sid}")
                return True
            else:
                # Simulate SMS sending for demo
                print(f"📱 SIMULATED SMS to {to_phone}: {message}")
                return True
                
        except Exception as e:
            print(f"Failed to send SMS: {str(e)}")
            return False
    
    def send_bulk_sms(self, phone_numbers, message):
        """
        Send SMS to multiple phone numbers
        """
        results = []
        for phone in phone_numbers:
            result = self.send_sms(phone, message)
            results.append({
                'phone': phone,
                'success': result
            })
        return results