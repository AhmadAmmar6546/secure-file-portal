# Secure File Distribution Portal
A secure, time-bound file sharing application built for a Final Year Project.

## 🚀 Core Features
*   **Time-Bound Links**: Files automatically expire after a set duration (1, 6, or 24 hours).
*   **Cryptographic Security**: Passwords are never stored in plain text; they are hashed using the **SHA-256**.
*   **Unguessable URLs**: Uses **UUID v4** (Universally Unique Identifiers) to generate 128-bit random strings for download links, preventing "ID guessing".
*   **The Janitor (Automated Cleanup)**: A background cron job runs every minute to permanently delete expired files and database records to save server space.
*   **Safety Limits**: Restricted file uploads to a maximum of **10MB** to prevent server storage abuse.

## 🛠️ Tech Stack
*   **Backend**: Node.js & Express
*   **Database**: LowDB (Local JSON database)
*   **File Handling**: Multer (with disk storage configuration)
*   **Security**: Crypto (Hashing) & UUID
*   **Frontend**: HTML5, CSS3, and Vanilla JavaScript (No external frameworks)

## 📋 Installation & Setup
1. **Install Dependencies**:
   ```bash
   npm install
   ```
2. **Start the Server**:
   ```bash
   npm run dev
   
```
3. **Access the Portal**: Open `http://localhost:3000` in your browser.

## 🔒 Security Implementations
*   **CSP (Content Security Policy)**: Implemented in the frontend to prevent Cross-Site Scripting (XSS) by disabling inline scripts[cite: 7, 8].
*   **Input Validation**: Server-side checks ensure that files are present and within size limits before processing[cite: 6].

---

### Final Project Status
Successfully built:
1.  **Block A**: The Foundation (Express & Multer)
2.  **Block B**: The Vault (Password Hashing & UUIDs)
3.  **Block C**: The Interface (Asynchronous UI & CSP)
4.  **Block D**: The Gatekeeper (Password Protected Downloads)
5.  **Block E**: The Janitor (Automated Cron Deletion)

