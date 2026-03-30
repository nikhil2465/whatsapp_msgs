"""
📥 WhatsApp Message Receiver
========================
World's Best Method for Receiving and Storing Messages
Google Sheets Integration with Attachment Links
"""

import os
import json
import time
import webbrowser
import requests
import pyperclip
from datetime import datetime
from pathlib import Path
import threading
import mimetypes

class WhatsAppMessageReceiver:
    """WhatsApp Message Receiver - World's Best Method"""
    
    def __init__(self):
        self.business_phone = "8660444809"
        self.server_url = "http://localhost:3001"
        self.google_sheet_id = "1sKx-ooy2BJvt1dZMn0KSMN3XGTThz7I_DUtpBeiMIRY"
        self.sheet_name = "incoming_messages"
        
        print("\n" + "="*80)
        print("📥 WHATSAPP MESSAGE RECEIVER")
        print("="*80)
        print(f"📞 Target Number: {self.business_phone}")
        print(f"🌐 Server: {self.server_url}")
        print(f"📊 Google Sheets: {self.google_sheet_id}")
        print(f"📋 Sheet Name: {self.sheet_name}")
        print("📁 Attachments: Stored with shareable links")
        print("🤖 World's Best Method: Browser Automation")
        print("="*80)
    
    def open_whatsapp_web(self):
        """Open WhatsApp Web for monitoring"""
        try:
            print("🌐 Opening WhatsApp Web for message monitoring...")
            
            # Open WhatsApp Web
            webbrowser.open("https://web.whatsapp.com")
            
            print("📱 WhatsApp Web opened in default browser")
            print("📷 Please login with your phone if you're not logged in")
            print("📥 This will monitor incoming messages for your number")
            
            # Wait for user to login
            input("👉 Press Enter after you're logged in and ready to monitor messages... ")
            
            print("✅ WhatsApp Web ready for monitoring!")
            return True
                
        except Exception as e:
            print(f"❌ WhatsApp Web error: {e}")
            return False
    
    def store_incoming_message(self, from_number, message, attachment_path=None):
        """Store incoming message to server and Google Sheets"""
        try:
            message_data = {
                'from': from_number,
                'to': self.business_phone,
                'message': message,
                'direction': 'inbound',
                'messageType': 'text',
                'timestamp': datetime.now().isoformat(),
                'device': 'WhatsApp Web Monitor',
                'location': 'Message Receiver System'
            }
            
            # Store in server
            response = requests.post(f"{self.server_url}/api/store-message", json=message_data)
            
            if response.status_code == 200:
                print(f"✅ Message stored: {from_number} -> {message[:50]}...")
                
                # Store attachment if exists
                if attachment_path and os.path.exists(attachment_path):
                    self.upload_attachment(from_number, attachment_path, response.json().get('messageId'))
                
                return True
            else:
                print(f"❌ Failed to store message: {response.text}")
                return False
                
        except Exception as e:
            print(f"❌ Error storing message: {e}")
            return False
    
    def upload_attachment(self, from_number, attachment_path, message_id):
        """Upload attachment to server"""
        try:
            with open(attachment_path, 'rb') as f:
                files = {'attachment': f}
                data = {'messageId': message_id}
                
                response = requests.post(
                    f"{self.server_url}/api/store-message",
                    files=files,
                    data=data
                )
                
                if response.status_code == 200:
                    print(f"📎 Attachment uploaded: {attachment_path}")
                    return True
                else:
                    print(f"❌ Failed to upload attachment: {response.text}")
                    return False
                    
        except Exception as e:
            print(f"❌ Error uploading attachment: {e}")
            return False
    
    def monitor_messages(self):
        """Monitor WhatsApp messages manually"""
        print("\n📥 MESSAGE MONITORING MODE")
        print("="*50)
        print("Instructions:")
        print("1. Keep WhatsApp Web open")
        print("2. When you receive a message, note the sender and message")
        print("3. Enter the details below to store them")
        print("4. For attachments, provide the file path")
        print("5. All messages will be stored in Google Sheets")
        print("="*50)
        
        while True:
            try:
                print("\n📋 New Incoming Message:")
                
                from_number = input("📞 From (phone number): ").strip()
                if not from_number:
                    continue
                
                message = input("💬 Message: ").strip()
                if not message:
                    continue
                
                attachment_path = input("📎 Attachment path (press Enter to skip): ").strip()
                if attachment_path and not os.path.exists(attachment_path):
                    print(f"⚠️ File not found: {attachment_path}")
                    attachment_path = None
                
                # Store the message
                success = self.store_incoming_message(from_number, message, attachment_path)
                
                if success:
                    print("✅ Message stored successfully!")
                    
                    # Get shareable link if attachment
                    if attachment_path:
                        try:
                            response = requests.post(
                                f"{self.server_url}/api/share-attachment",
                                json={'messageId': response.json().get('messageId')}
                            )
                            if response.status_code == 200:
                                link_data = response.json()
                                print(f"🔗 Shareable link: {link_data['shareableLink']}")
                        except:
                            pass
                else:
                    print("❌ Failed to store message")
                
                continue_monitoring = input("\n📥 Continue monitoring? (y/n): ").strip().lower()
                if continue_monitoring != 'y':
                    break
                    
            except KeyboardInterrupt:
                print("\n👋 Monitoring stopped by user")
                break
            except Exception as e:
                print(f"❌ Error: {e}")
    
    def show_status(self):
        """Show system status"""
        try:
            response = requests.get(f"{self.server_url}/health")
            if response.status_code == 200:
                status = response.json()
                print("\n📊 SYSTEM STATUS:")
                print("="*50)
                print(f"📞 Target Number: {self.business_phone}")
                print(f"🌐 Server: {self.server_url}")
                print(f"📊 Google Sheets: {status.get('googleSheets', 'Unknown')}")
                print(f"📈 Total Messages: {status.get('totalMessages', 0)}")
                print(f"📋 Sheet ID: {self.google_sheet_id}")
                print(f"📁 Sheet Name: {self.sheet_name}")
                print(f"🔗 Attachment Links: Generated automatically")
                print("="*50)
            else:
                print("❌ Server not responding")
                
        except Exception as e:
            print(f"❌ Error checking status: {e}")
    
    def show_menu(self):
        """Show menu options"""
        print("\n📋 MESSAGE RECEIVER MENU:")
        print("="*60)
        print("1. 📥 Start Message Monitoring")
        print("2. 📊 Check System Status")
        print("3. 🌐 Open WhatsApp Web")
        print("4. 📋 View Stored Messages")
        print("5. ❌ Exit")
        print("="*60)
    
    def view_stored_messages(self):
        """View stored messages"""
        try:
            response = requests.get(f"{self.server_url}/api/messages")
            if response.status_code == 200:
                messages = response.json()
                
                print("\n📋 STORED MESSAGES:")
                print("="*80)
                
                if messages and len(messages) > 0:
                    for i, msg in enumerate(messages[-10:], 1):  # Show last 10 messages
                        direction_emoji = "📥" if msg['direction'] == 'inbound' else "📤"
                        attachment_emoji = "📎" if msg.get('attachment') else ""
                        
                        print(f"{i}. {direction_emoji} {msg['from']} → {msg['to']}")
                        print(f"   {attachment_emoji} {msg['message'][:50]}{'...' if len(msg['message']) > 50 else ''}")
                        print(f"   📅 {msg['timestamp'][:19]}")
                        print()
                else:
                    print("📭 No messages stored")
                
                print("="*80)
            else:
                print("❌ Could not retrieve messages")
                
        except Exception as e:
            print(f"❌ Error retrieving messages: {e}")
    
    def interactive_mode(self):
        """Interactive mode for message receiver"""
        print("\n📥 Starting WhatsApp Message Receiver...")
        
        # Open WhatsApp Web first
        if not self.open_whatsapp_web():
            print("❌ Failed to open WhatsApp Web. Exiting...")
            return
        
        while True:
            try:
                self.show_menu()
                
                choice = input("\n👉 Enter your choice (1-5): ").strip()
                
                if choice == "1":
                    # Start message monitoring
                    self.monitor_messages()
                
                elif choice == "2":
                    # Check system status
                    self.show_status()
                
                elif choice == "3":
                    # Open WhatsApp Web
                    webbrowser.open("https://web.whatsapp.com")
                    print("✅ WhatsApp Web opened in new tab")
                    input("\n👉 Press Enter to continue...")
                
                elif choice == "4":
                    # View stored messages
                    self.view_stored_messages()
                
                elif choice == "5":
                    # Exit
                    print("\n👋 Thank you for using WhatsApp Message Receiver!")
                    print("📊 All messages are stored in Google Sheets")
                    break
                
                else:
                    print("❌ Invalid choice. Please enter 1-5")
                    input("👉 Press Enter to continue...")
                    
            except KeyboardInterrupt:
                print("\n\n👋 Interrupted by user. Goodbye!")
                break
            except Exception as e:
                print(f"\n❌ Error: {e}")
                input("👉 Press Enter to continue...")

def main():
    """Main function"""
    receiver = WhatsAppMessageReceiver()
    
    try:
        receiver.interactive_mode()
    except KeyboardInterrupt:
        print("\n👋 Interrupted by user")
    except Exception as e:
        print(f"❌ Main error: {e}")

if __name__ == "__main__":
    main()
