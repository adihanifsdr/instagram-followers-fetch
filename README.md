# Instagram Followers Fetcher

A Node.js TypeScript application to fetch Instagram followers and export them to an Excel (XLSX) file.

## Features

- 📥 Fetch all followers from an Instagram account
- 🔍 Check friendship status (who you follow back)
- 📊 Export to Excel (XLSX) format with detailed statistics
- 🔄 Automatic pagination to fetch all followers
- 💾 Configurable via JSON config file
- ⚡ Built with TypeScript for type safety
- 📈 Summary statistics included in Excel export

## Prerequisites

- Node.js (v16 or higher)
- npm or yarn
- Instagram account credentials (cookies and tokens)

## Installation

1. Clone or download this repository

2. Install dependencies:
```bash
npm install
```

## Configuration

1. Copy `config.example.json` to `config.json`:
```bash
cp config.example.json config.json
```

2. Edit `config.json` with your Instagram credentials:

```json
{
  "userId": "203780770",
  "csrfToken": "YOUR_CSRF_TOKEN",
  "sessionId": "YOUR_SESSION_ID",
  "wwwClaim": "YOUR_WWW_CLAIM",
  "cookies": "YOUR_FULL_COOKIE_STRING",
  "count": 50
}
```

### How to Get Your Instagram Credentials

1. **Open Instagram in your browser** (Chrome recommended)
2. **Log in to your Instagram account**
3. **Navigate to someone's followers page** (e.g., `https://www.instagram.com/username/followers/`)
4. **Open Developer Tools** (F12 or Right-click → Inspect)
5. **Go to the Network tab**
6. **Filter by "Fetch/XHR"**
7. **Scroll down in the followers modal** to trigger an API request
8. **Find a request to** `friendships/.../followers/`
9. **Click on it and view the Request Headers:**
   - `X-CSRFToken` → Copy to `csrfToken`
   - `X-Web-Session-ID` → Copy to `sessionId`
   - `X-IG-WWW-Claim` → Copy to `wwwClaim`
   - `Cookie` → Copy the entire cookie string to `cookies`
10. **Get the User ID** from the URL: `friendships/{USER_ID}/followers/` → Copy to `userId`

### Config Parameters

- **userId**: The Instagram user ID whose followers you want to fetch
- **csrfToken**: CSRF token from request headers
- **sessionId**: Session ID from request headers
- **wwwClaim**: WWW Claim token from request headers
- **cookies**: Full cookie string from request headers
- **count** (optional): Number of followers to fetch per request (default: 50, max: 200)

## Usage

### Development Mode

Run with ts-node:
```bash
npm run dev
```

### Production Mode

1. Build the project:
```bash
npm run build
```

2. Run the compiled code:
```bash
npm start
```

## Output

The application will:
1. Fetch all followers from the specified Instagram account
2. Check friendship status for each follower (who you follow back)
3. Create an Excel file named `instagram_followers.xlsx` in the project root

### Excel File Contents

**Followers Sheet** - Contains detailed information:
   - No
   - Username
   - Full Name
   - User ID
   - Is Verified
   - Is Private
   - **You Follow Back** (Yes/No)
   - **Is Bestie** (Yes/No)
   - **Is Feed Favorite** (Yes/No)
   - Profile Picture URL
   - Has Anonymous Profile Picture

**Summary Sheet** - Contains statistics:
   - Total Followers
   - You Follow Back (count & percentage)
   - You Don't Follow Back (count & percentage)
   - Verified Followers
   - Private Accounts
   - Besties

## Example Output

```
🚀 Starting Instagram followers fetch...
📱 User ID: 203780770
Fetched 50 followers. Total: 50
Fetching next page...
Fetched 50 followers. Total: 100
Fetching next page...
Fetched 30 followers. Total: 130
All followers fetched!

🔍 Checking friendship status...
✓ Checked 12 users. Total checked: 12
✓ Checked 12 users. Total checked: 24
✓ Checked 12 users. Total checked: 36
...
✅ Friendship status check complete! Checked 130 users

📊 Preparing Excel export...

✅ Excel file saved: /path/to/instagram_followers.xlsx

📈 Summary:
   Total Followers: 130
   You Follow Back: 85 (65.4%)
   You Don't Follow Back: 45 (34.6%)
   Verified: 12
   Private: 68
   Besties: 3
```

## Important Notes

⚠️ **Rate Limiting**: Instagram has rate limits. The script includes a 1-second delay between requests to avoid hitting rate limits.

⚠️ **Authentication**: Your cookies and tokens will expire after some time. You'll need to update them in `config.json` when they expire.

⚠️ **Terms of Service**: Make sure you comply with Instagram's Terms of Service when using this tool.

⚠️ **Privacy**: The `config.json` file contains sensitive information. Never commit it to version control (it's already in `.gitignore`).

## Troubleshooting

### Error: 401 Unauthorized
- Your cookies or tokens have expired
- Re-capture the credentials following the steps above

### Error: 429 Too Many Requests
- You've hit Instagram's rate limit
- Wait a few minutes and try again
- Consider increasing the delay between requests

### Error: Config file not found
- Make sure you've created `config.json` from `config.example.json`
- Check that the file is in the project root directory

## Project Structure

```
instagram-followers-fetch/
├── src/
│   ├── index.ts          # Main application logic
│   └── types.ts          # TypeScript interfaces
├── dist/                 # Compiled JavaScript (generated)
├── config.json           # Your configuration (create this)
├── config.example.json   # Configuration template
├── package.json          # Node.js dependencies
├── tsconfig.json         # TypeScript configuration
├── .gitignore           # Git ignore rules
└── README.md            # This file
```

## License

MIT

## Disclaimer

This tool is for educational purposes only. Use responsibly and in accordance with Instagram's Terms of Service.

