import express from 'express';
import multer from 'multer';
import path from 'path';
import { fileURLToPath } from 'url';
import { JSONFilePreset } from 'lowdb/node';
import { v4 as uuidv4 } from 'uuid'; 
import crypto from 'crypto';       
import cron from 'node-cron';
import fs from 'fs';

const app = express();
// Render provides a port automatically; otherwise, use 3000 for local testing
const PORT = process.env.PORT || 3000;
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const defaultData = { files: [] };
const db = await JSONFilePreset(path.join(__dirname, 'data/db.json'), defaultData);

const storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, 'uploads/'),
    filename: (req, file, cb) => cb(null, Date.now() + path.extname(file.originalname))
});
const upload = multer({ 
    storage: storage,
    limits: { fileSize: 10 * 1024 * 1024 } // This sets the 10MB limit
});

app.use(express.static('public'));
app.use(express.urlencoded({ extended: true })); 

// --- ROUTE 1: UPLOAD (FIXED TO SEND ONLY THE LINK) ---
// --- ROUTE 1: SAFE UPLOAD ---
app.post('/upload', (req, res) => {
    upload.single('myFile')(req, res, async (err) => {
        // Check if Multer threw a "File too large" error
        if (err instanceof multer.MulterError && err.code === 'LIMIT_FILE_SIZE') {
            return res.status(400).send('Error: File is too large! Max limit is 10MB.');
        } else if (err) {
            return res.status(500).send('Server Error during upload.');
        }

        // If upload is successful, proceed with your existing logic
        if (!req.file) return res.status(400).send('No file uploaded.');

        const { password, expiry } = req.body;
        const secretId = uuidv4();
        const expiryDate = new Date();
        expiryDate.setHours(expiryDate.getHours() + parseInt(expiry));
        const hashedPassword = password ? crypto.createHash('sha256').update(password).digest('hex') : null;

        const newFileRecord = {
            id: secretId,
            originalName: req.file.originalname,
            savedName: req.file.filename,
            password: hashedPassword,
            expiryTime: expiryDate.toISOString(),
            uploadDate: new Date().toISOString()
        };

        db.data.files.push(newFileRecord);
        await db.write();

// This automatically uses 'localhost' when local and your 'render.com' URL when live
const shareLink = `${req.protocol}://${req.get('host')}/download/${secretId}`;        res.send(shareLink); 
    });
});
// --- ROUTE 2: THE DOWNLOAD GATEKEEPER (FIXED LOGIC) ---
app.get('/download/:id', async (req, res) => {
    const { id } = req.params;
    const fileRecord = db.data.files.find(f => f.id === id);

    if (!fileRecord) {
        return res.status(404).send('<h1>404: Link Expired or Invalid</h1>');
    }

    if (new Date() > new Date(fileRecord.expiryTime)) {
        return res.status(410).send('<h1>This link has expired!</h1>');
    }

    if (!fileRecord.password) {
        return res.download(path.join(__dirname, 'uploads', fileRecord.savedName), fileRecord.originalName);
    }

    // Show the password entry form
    res.send(`
        <div style="text-align: center; margin-top: 50px; font-family: sans-serif;">
            <h2>This file is protected</h2>
            <form action="/verify/${id}" method="POST">
                <input type="password" name="enteredPassword" placeholder="Enter Password" required style="padding:10px;">
                <button type="submit" style="padding:10px; cursor:pointer;">Unlock & Download</button>
            </form>
        </div>
    `);
});

// --- ROUTE 3: PASSWORD VERIFIER (FIXED REDIRECT) ---
app.post('/verify/:id', async (req, res) => {
    const { id } = req.params;
    const { enteredPassword } = req.body;
    const fileRecord = db.data.files.find(f => f.id === id);
    
    const enteredHash = crypto.createHash('sha256').update(enteredPassword).digest('hex');

    if (enteredHash === fileRecord.password) {
        res.download(path.join(__dirname, 'uploads', fileRecord.savedName), fileRecord.originalName);
    } else {
        res.send("<script>alert('Wrong password!'); window.history.back();</script>");
    }
});

cron.schedule('* * * * *', async () => {
    console.log('Janitor: Checking for expired files...');
    const now = new Date();
    const expiredFiles = db.data.files.filter(f => now > new Date(f.expiryTime));

    for (const file of expiredFiles) {
        const filePath = path.join(__dirname, 'uploads', file.savedName);
        if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
        db.data.files = db.data.files.filter(f => f.id !== file.id);
        console.log(`Janitor: Permanently deleted ${file.originalName}`);
    }
    await db.write();
});

app.listen(PORT, () => console.log(`Server running at http://localhost:${PORT}`));