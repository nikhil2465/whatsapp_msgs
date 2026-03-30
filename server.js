require('dotenv').config();
const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const path = require('path');
const fs = require('fs');
const { google } = require('googleapis');
const cors = require('cors');
const multer = require('multer');
const { v4: uuidv4 } = require('uuid');

class WhatsAppMessageReceiver {
    constructor() {
        this.app = express();
        this.server = http.createServer(this.app);
        this.io = socketIo(this.server, {
            cors: {
                origin: "*",
                methods: ["GET", "POST"]
            }
        });
        
        // Configuration
        this.businessPhone = process.env.BUSINESS_PHONE || '8660444809';
        this.sheetId = process.env.GOOGLE_SHEET_ID || '1sKx-ooy2BJvt1dZMn0KSMN3XGTThz7I_DUtpBeiMIRY';
        this.sheetName = process.env.GOOGLE_SHEET_NAME || 'incoming_messages';
        this.port = process.env.PORT || 3001;
        
        // Google Sheets setup
        this.sheetsService = null;
        this.googleEnabled = false;
        
        // Message storage
        this.messages = [];
        this.messageFile = 'messages.json';
        
        // File upload setup
        this.upload = multer({ 
            dest: 'uploads/',
            limits: { fileSize: 10 * 1024 * 1024 }, // 10MB limit
            fileFilter: this.fileFilter.bind(this)
        });
        
        this.setupMiddleware();
        this.setupRoutes();
        this.setupGoogleSheets();
        this.loadExistingMessages();
    }
    
    fileFilter(req, file, cb) {
        // Allow all file types for incoming messages
        cb(null, true);
    }
    
    setupMiddleware() {
        this.app.use(cors());
        this.app.use(express.json());
        this.app.use(express.urlencoded({ extended: true }));
        this.app.use(express.static(path.join(__dirname, 'public')));
    }
    
    setupRoutes() {
        // Serve dashboard
        this.app.get('/', (req, res) => {
            res.sendFile(path.join(__dirname, 'public', 'dashboard.html'));
        });
        
        // Health check
        this.app.get('/health', (req, res) => {
            res.json({
                status: 'healthy',
                timestamp: new Date().toISOString(),
                googleSheets: this.googleEnabled,
                totalMessages: this.messages.length
            });
        });
        
        // Store incoming message
        this.app.post('/api/store-message', this.upload.single('attachment'), async (req, res) => {
            try {
                const { from, to, message, direction, messageType, timestamp } = req.body;
                
                // Create message object
                const messageData = {
                    id: uuidv4(),
                    from: from || 'Unknown',
                    to: to || this.businessPhone,
                    message: message || '',
                    direction: direction || 'inbound',
                    messageType: messageType || 'text',
                    timestamp: timestamp || new Date().toISOString(),
                    attachment: req.file ? {
                        originalName: req.file.originalname,
                        filename: req.file.filename,
                        path: req.file.path,
                        size: req.file.size,
                        mimetype: req.file.mimetype
                    } : null,
                    device: 'WhatsApp Web',
                    location: 'Message Receiver'
                };
                
                // Store locally
                this.messages.push(messageData);
                this.saveMessagesToFile();
                
                // Store in Google Sheets
                if (this.googleEnabled) {
                    await this.storeMessageInGoogleSheets(messageData);
                }
                
                // Emit to dashboard
                this.io.emit('new-message', messageData);
                
                console.log(`📥 New message from ${from}: ${message.substring(0, 50)}...`);
                
                res.json({ 
                    success: true, 
                    messageId: messageData.id,
                    stored: true 
                });
                
            } catch (error) {
                console.error('❌ Error storing message:', error);
                res.status(500).json({ 
                    success: false, 
                    error: error.message 
                });
            }
        });
        
        // Get all messages
        this.app.get('/api/messages', (req, res) => {
            res.json(this.messages);
        });
        
        // Get attachment
        this.app.get('/api/attachment/:filename', (req, res) => {
            const filename = req.params.filename;
            const filePath = path.join(__dirname, 'uploads', filename);
            
            if (fs.existsSync(filePath)) {
                res.download(filePath);
            } else {
                res.status(404).json({ error: 'Attachment not found' });
            }
        });
        
        // Create shareable attachment link
        this.app.post('/api/share-attachment', (req, res) => {
            try {
                const { messageId } = req.body;
                const message = this.messages.find(m => m.id === messageId);
                
                if (!message || !message.attachment) {
                    return res.status(404).json({ error: 'Message or attachment not found' });
                }
                
                // Create shareable link
                const shareableLink = `${req.protocol}://${req.get('host')}/api/attachment/${message.attachment.filename}`;
                
                res.json({
                    success: true,
                    shareableLink: shareableLink,
                    filename: message.attachment.originalName,
                    size: message.attachment.size,
                    messageId: messageId
                });
                
            } catch (error) {
                res.status(500).json({ error: error.message });
            }
        });
    }
    
    async setupGoogleSheets() {
        try {
            // Load Google credentials
            const credentialsPath = path.join(__dirname, 'google-credentials.json');
            
            if (fs.existsSync(credentialsPath)) {
                const credentials = JSON.parse(fs.readFileSync(credentialsPath, 'utf8'));
                
                const auth = new google.auth.GoogleAuth({
                    credentials: credentials,
                    scopes: ['https://www.googleapis.com/auth/spreadsheets']
                });
                
                this.sheetsService = google.sheets({ version: 'v4', auth });
                this.googleEnabled = true;
                
                // Initialize Google Sheet
                await this.initializeGoogleSheet();
                
                console.log('✅ Google Sheets integration enabled');
            } else {
                console.log('⚠️ Google credentials not found, using local storage only');
                this.googleEnabled = false;
            }
            
        } catch (error) {
            console.error('❌ Google Sheets setup error:', error);
            this.googleEnabled = false;
        }
    }
    
    async initializeGoogleSheet() {
        try {
            // Check if sheet exists, create if not
            const response = await this.sheetsService.spreadsheets.get({
                spreadsheetId: this.sheetId
            });
            
            const sheetExists = response.data.sheets.some(sheet => 
                sheet.properties.title === this.sheetName
            );
            
            if (!sheetExists) {
                // Create new sheet
                await this.sheetsService.spreadsheets.batchUpdate({
                    spreadsheetId: this.sheetId,
                    requestBody: {
                        requests: [{
                            addSheet: {
                                properties: {
                                    title: this.sheetName,
                                    gridProperties: {
                                        rowCount: 1000,
                                        columnCount: 10
                                    }
                                }
                            }
                        }]
                    }
                });
                
                // Add headers
                await this.addSheetHeaders();
                console.log(`✅ Created sheet: ${this.sheetName}`);
            } else {
                console.log(`✅ Sheet exists: ${this.sheetName}`);
            }
            
        } catch (error) {
            console.error('❌ Error initializing Google Sheet:', error);
        }
    }
    
    async addSheetHeaders() {
        try {
            const headers = [
                'Message ID',
                'From',
                'To',
                'Message',
                'Direction',
                'Message Type',
                'Timestamp',
                'Attachment Name',
                'Attachment Link',
                'Device',
                'Location'
            ];
            
            await this.sheetsService.spreadsheets.values.append({
                spreadsheetId: this.sheetId,
                range: `${this.sheetName}!A1:J1`,
                valueInputOption: 'USER_ENTERED',
                requestBody: {
                    values: [headers]
                }
            });
            
        } catch (error) {
            console.error('❌ Error adding headers:', error);
        }
    }
    
    async storeMessageInGoogleSheets(messageData) {
        try {
            let attachmentLink = '';
            if (messageData.attachment) {
                attachmentLink = `http://localhost:${this.port}/api/attachment/${messageData.attachment.filename}`;
            }
            
            const row = [
                messageData.id,
                messageData.from,
                messageData.to,
                messageData.message,
                messageData.direction,
                messageData.messageType,
                messageData.timestamp,
                messageData.attachment ? messageData.attachment.originalName : '',
                attachmentLink,
                messageData.device,
                messageData.location
            ];
            
            await this.sheetsService.spreadsheets.values.append({
                spreadsheetId: this.sheetId,
                range: `${this.sheetName}!A:J`,
                valueInputOption: 'USER_ENTERED',
                requestBody: {
                    values: [row]
                }
            });
            
            console.log(`✅ Message stored in Google Sheets: ${messageData.from}`);
            
        } catch (error) {
            console.error('❌ Error storing in Google Sheets:', error);
        }
    }
    
    loadExistingMessages() {
        try {
            if (fs.existsSync(this.messageFile)) {
                const data = fs.readFileSync(this.messageFile, 'utf8');
                this.messages = JSON.parse(data);
                console.log(`📊 Loaded ${this.messages.length} existing messages`);
            }
        } catch (error) {
            console.error('❌ Error loading messages:', error);
            this.messages = [];
        }
    }
    
    saveMessagesToFile() {
        try {
            fs.writeFileSync(this.messageFile, JSON.stringify(this.messages, null, 2));
        } catch (error) {
            console.error('❌ Error saving messages:', error);
        }
    }
    
    setupSocketIO() {
        this.io.on('connection', (socket) => {
            console.log('🔌 Dashboard connected');
            
            // Send existing messages
            socket.emit('existing-messages', this.messages);
            
            socket.on('disconnect', () => {
                console.log('🔌 Dashboard disconnected');
            });
        });
    }
    
    start() {
        this.setupSocketIO();
        
        this.server.listen(this.port, () => {
            console.log('\n' + '='*80);
            console.log('📥 WHATSAPP MESSAGE RECEIVER');
            console.log('='*80);
            console.log(`📞 Target Number: ${this.businessPhone}`);
            console.log(`🌐 Server: http://localhost:${this.port}`);
            console.log(`📊 Google Sheets: ${this.googleEnabled ? 'Enabled' : 'Disabled'}`);
            console.log(`📈 Sheet ID: ${this.sheetId}`);
            console.log(`📋 Sheet Name: ${this.sheetName}`);
            console.log(`📁 Uploads: ./uploads/`);
            console.log('='*80);
        });
    }
}

// Start the server
const receiver = new WhatsAppMessageReceiver();
receiver.start();
