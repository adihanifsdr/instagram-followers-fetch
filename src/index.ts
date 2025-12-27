import axios from 'axios';
import * as XLSX from 'xlsx-js-style';
import * as fs from 'fs';
import * as path from 'path';
import { Config, InstagramFollowersResponse, InstagramUser, ShowManyResponse, FriendshipStatus } from './types';

class InstagramFollowersFetcher {
  private config: Config;
  private allFollowers: InstagramUser[] = [];
  private friendshipStatuses: Map<string, FriendshipStatus> = new Map();

  constructor(config: Config) {
    this.config = config;
  }

  async fetchFollowers(maxId?: string): Promise<void> {
    try {
      const url = `https://www.instagram.com/api/v1/friendships/${this.config.userId}/followers/`;
      const params: any = {
        count: this.config.count || 12,
        search_surface: 'follow_list_page'
      };

      if (maxId) {
        params.max_id = maxId;
      }

      const response = await axios.get<InstagramFollowersResponse>(url, {
        params,
        headers: {
          'sec-ch-ua-full-version-list': '"Google Chrome";v="143.0.7499.170", "Chromium";v="143.0.7499.170", "Not A(Brand";v="24.0.0.0"',
          'sec-ch-ua-platform': '"macOS"',
          'sec-ch-ua': '"Google Chrome";v="143", "Chromium";v="143", "Not A(Brand";v="24"',
          'sec-ch-ua-model': '""',
          'sec-ch-ua-mobile': '?0',
          'X-IG-App-ID': '936619743392459',
          'X-Requested-With': 'XMLHttpRequest',
          'Accept': '*/*',
          'X-CSRFToken': this.config.csrfToken,
          'X-Web-Session-ID': this.config.sessionId,
          'Referer': 'https://www.instagram.com/',
          'X-ASBD-ID': '359341',
          'sec-ch-prefers-color-scheme': 'dark',
          'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36',
          'X-IG-WWW-Claim': this.config.wwwClaim,
          'sec-ch-ua-platform-version': '"14.5.0"',
          'Cookie': this.config.cookies
        }
      });

      if (response.data && response.data.users) {
        this.allFollowers.push(...response.data.users);
        console.log(`Fetched ${response.data.users.length} followers. Total: ${this.allFollowers.length}`);

        // If there's a next page, fetch it
        if (response.data.next_max_id) {
          console.log('Fetching next page...');
          // Add a small delay to avoid rate limiting
          await this.sleep(1000);
          await this.fetchFollowers(response.data.next_max_id);
        } else {
          console.log('All followers fetched!');
        }
      }
    } catch (error) {
      if (axios.isAxiosError(error)) {
        console.error('Error fetching followers:', error.response?.status, error.response?.statusText);
        console.error('Response data:', error.response?.data);
      } else {
        console.error('Error fetching followers:', error);
      }
      throw error;
    }
  }

  private sleep(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  async checkFriendshipStatus(): Promise<void> {
    if (this.allFollowers.length === 0) {
      console.log('No followers to check friendship status for');
      return;
    }

    console.log('\n🔍 Checking friendship status...');
    
    // Instagram API accepts up to ~12 user IDs per request
    const batchSize = 12;
    const userIds = this.allFollowers.map(user => user.pk);
    
    for (let i = 0; i < userIds.length; i += batchSize) {
      const batch = userIds.slice(i, i + batchSize);
      const userIdsParam = batch.join(',');
      
      try {
        const url = 'https://www.instagram.com/api/v1/friendships/show_many/';
        
        // Create form data
        const formData = new URLSearchParams();
        formData.append('user_ids', userIdsParam);
        formData.append('jazoest', '22700');
        
        const response = await axios.post<ShowManyResponse>(url, formData.toString(), {
          headers: {
            'accept': '*/*',
            'accept-language': 'en,en-US;q=0.9,ms;q=0.8,id;q=0.7,ru;q=0.6',
            'content-type': 'application/x-www-form-urlencoded',
            'origin': 'https://www.instagram.com',
            'priority': 'u=1, i',
            'referer': 'https://www.instagram.com/',
            'sec-ch-prefers-color-scheme': 'dark',
            'sec-ch-ua': '"Google Chrome";v="143", "Chromium";v="143", "Not A(Brand";v="24"',
            'sec-ch-ua-full-version-list': '"Google Chrome";v="143.0.7499.170", "Chromium";v="143.0.7499.170", "Not A(Brand";v="24.0.0.0"',
            'sec-ch-ua-mobile': '?0',
            'sec-ch-ua-model': '""',
            'sec-ch-ua-platform': '"macOS"',
            'sec-ch-ua-platform-version': '"14.5.0"',
            'sec-fetch-dest': 'empty',
            'sec-fetch-mode': 'cors',
            'sec-fetch-site': 'same-origin',
            'user-agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36',
            'x-asbd-id': '359341',
            'x-csrftoken': this.config.csrfToken,
            'x-ig-app-id': '936619743392459',
            'x-ig-www-claim': this.config.wwwClaim,
            'x-instagram-ajax': '1031487521',
            'x-requested-with': 'XMLHttpRequest',
            'x-web-session-id': this.config.sessionId,
            'Cookie': this.config.cookies
          }
        });

        if (response.data && response.data.friendship_statuses) {
          // Store friendship statuses
          for (const [userId, status] of Object.entries(response.data.friendship_statuses)) {
            this.friendshipStatuses.set(userId, status);
          }
          console.log(`✓ Checked ${batch.length} users. Total checked: ${this.friendshipStatuses.size}`);
        }

        // Add a delay to avoid rate limiting
        if (i + batchSize < userIds.length) {
          await this.sleep(1000);
        }
      } catch (error) {
        if (axios.isAxiosError(error)) {
          console.error('Error checking friendship status:', error.response?.status, error.response?.statusText);
          console.error('Response data:', error.response?.data);
        } else {
          console.error('Error checking friendship status:', error);
        }
        // Continue with next batch even if one fails
      }
    }
    
    console.log(`✅ Friendship status check complete! Checked ${this.friendshipStatuses.size} users`);
  }

  exportToXLSX(filename: string = 'instagram_followers.xlsx'): void {
    if (this.allFollowers.length === 0) {
      console.log('No followers to export');
      return;
    }

    console.log('\n📊 Preparing Excel export...');

    // Prepare data for Excel
    const data = this.allFollowers.map((user, index) => {
      const friendshipStatus = this.friendshipStatuses.get(user.pk);
      
      return {
        'No': index + 1,
        'Username': user.username,
        'Full Name': user.full_name,
        'User ID': user.pk,
        'Is Verified': user.is_verified ? 'Yes' : 'No',
        'Is Private': user.is_private ? 'Yes' : 'No',
        'You Follow Back': friendshipStatus ? (friendshipStatus.following ? 'Yes' : 'No') : 'Unknown',
        'Is Bestie': friendshipStatus ? (friendshipStatus.is_bestie ? 'Yes' : 'No') : 'Unknown',
        'Is Feed Favorite': friendshipStatus ? (friendshipStatus.is_feed_favorite ? 'Yes' : 'No') : 'Unknown',
        'Profile Picture URL': user.profile_pic_url,
        'Has Anonymous Profile Picture': user.has_anonymous_profile_picture ? 'Yes' : 'No'
      };
    });

    // Create workbook and worksheet
    const workbook = XLSX.utils.book_new();
    const worksheet = XLSX.utils.json_to_sheet(data);

    // Define color styles
    const yesStyle = {
      fill: { fgColor: { rgb: "C6EFCE" } }, // Light green
      font: { color: { rgb: "006100" }, bold: true }, // Dark green text
      alignment: { horizontal: "center", vertical: "center" }
    };

    const noStyle = {
      fill: { fgColor: { rgb: "FFC7CE" } }, // Light red
      font: { color: { rgb: "9C0006" }, bold: true }, // Dark red text
      alignment: { horizontal: "center", vertical: "center" }
    };

    const unknownStyle = {
      fill: { fgColor: { rgb: "FFEB9C" } }, // Light yellow
      font: { color: { rgb: "9C6500" } }, // Dark yellow text
      alignment: { horizontal: "center", vertical: "center" }
    };

    const headerStyle = {
      fill: { fgColor: { rgb: "4472C4" } }, // Blue
      font: { color: { rgb: "FFFFFF" }, bold: true }, // White text
      alignment: { horizontal: "center", vertical: "center" }
    };

    // Apply header styling (row 1)
    const headers = ['No', 'Username', 'Full Name', 'User ID', 'Is Verified', 'Is Private', 'You Follow Back', 'Is Bestie', 'Is Feed Favorite', 'Profile Picture URL', 'Has Anonymous Profile Picture'];
    headers.forEach((_, colIndex) => {
      const cellAddress = XLSX.utils.encode_cell({ r: 0, c: colIndex });
      if (!worksheet[cellAddress]) return;
      worksheet[cellAddress].s = headerStyle;
    });

    // Apply styling to data rows
    data.forEach((row, rowIndex) => {
      const excelRow = rowIndex + 1; // +1 because row 0 is header

      // Style "You Follow Back" column (column 6, index F)
      const followBackCell = XLSX.utils.encode_cell({ r: excelRow, c: 6 });
      if (worksheet[followBackCell]) {
        const value = row['You Follow Back'];
        worksheet[followBackCell].s = value === 'Yes' ? yesStyle : value === 'No' ? noStyle : unknownStyle;
      }

      // Style "Is Bestie" column (column 7, index G)
      const bestieCell = XLSX.utils.encode_cell({ r: excelRow, c: 7 });
      if (worksheet[bestieCell]) {
        const value = row['Is Bestie'];
        worksheet[bestieCell].s = value === 'Yes' ? yesStyle : value === 'No' ? noStyle : unknownStyle;
      }

      // Style "Is Feed Favorite" column (column 8, index H)
      const feedFavCell = XLSX.utils.encode_cell({ r: excelRow, c: 8 });
      if (worksheet[feedFavCell]) {
        const value = row['Is Feed Favorite'];
        worksheet[feedFavCell].s = value === 'Yes' ? yesStyle : value === 'No' ? noStyle : unknownStyle;
      }

      // Add center alignment to "Is Verified" and "Is Private"
      const verifiedCell = XLSX.utils.encode_cell({ r: excelRow, c: 4 });
      if (worksheet[verifiedCell]) {
        worksheet[verifiedCell].s = {
          alignment: { horizontal: "center", vertical: "center" }
        };
      }

      const privateCell = XLSX.utils.encode_cell({ r: excelRow, c: 5 });
      if (worksheet[privateCell]) {
        worksheet[privateCell].s = {
          alignment: { horizontal: "center", vertical: "center" }
        };
      }
    });

    // Set column widths
    worksheet['!cols'] = [
      { wch: 5 },  // No
      { wch: 25 }, // Username
      { wch: 30 }, // Full Name
      { wch: 15 }, // User ID
      { wch: 12 }, // Is Verified
      { wch: 12 }, // Is Private
      { wch: 15 }, // You Follow Back
      { wch: 12 }, // Is Bestie
      { wch: 15 }, // Is Feed Favorite
      { wch: 50 }, // Profile Picture URL
      { wch: 30 }  // Has Anonymous Profile Picture
    ];

    // Add worksheet to workbook
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Followers');

    // Create summary statistics
    const totalFollowers = this.allFollowers.length;
    const followingBack = data.filter(d => d['You Follow Back'] === 'Yes').length;
    const notFollowingBack = data.filter(d => d['You Follow Back'] === 'No').length;
    const verifiedFollowers = data.filter(d => d['Is Verified'] === 'Yes').length;
    const privateFollowers = data.filter(d => d['Is Private'] === 'Yes').length;
    const besties = data.filter(d => d['Is Bestie'] === 'Yes').length;
    const feedFavorites = data.filter(d => d['Is Feed Favorite'] === 'Yes').length;

    const summaryData = [
      { 'Metric': 'Total Followers', 'Count': totalFollowers },
      { 'Metric': 'You Follow Back', 'Count': followingBack },
      { 'Metric': 'You Don\'t Follow Back', 'Count': notFollowingBack },
      { 'Metric': 'Verified Followers', 'Count': verifiedFollowers },
      { 'Metric': 'Private Accounts', 'Count': privateFollowers },
      { 'Metric': 'Besties', 'Count': besties },
      { 'Metric': 'Feed Favorites', 'Count': feedFavorites }
    ];

    const summaryWorksheet = XLSX.utils.json_to_sheet(summaryData);

    // Style summary sheet headers
    ['A1', 'B1'].forEach(cell => {
      if (summaryWorksheet[cell]) {
        summaryWorksheet[cell].s = headerStyle;
      }
    });

    // Style summary sheet data
    summaryData.forEach((row, index) => {
      const rowNum = index + 1;
      const metricCell = `A${rowNum + 1}`;
      const countCell = `B${rowNum + 1}`;
      
      if (summaryWorksheet[metricCell]) {
        summaryWorksheet[metricCell].s = {
          font: { bold: true },
          alignment: { horizontal: "left", vertical: "center" }
        };
      }
      
      if (summaryWorksheet[countCell]) {
        summaryWorksheet[countCell].s = {
          font: { bold: true },
          alignment: { horizontal: "center", vertical: "center" },
          fill: { fgColor: { rgb: "E7E6E6" } } // Light gray
        };
      }
    });

    summaryWorksheet['!cols'] = [
      { wch: 30 }, // Metric
      { wch: 10 }  // Count
    ];

    XLSX.utils.book_append_sheet(workbook, summaryWorksheet, 'Summary');

    // Write file
    const outputPath = path.join(process.cwd(), filename);
    XLSX.writeFile(workbook, outputPath);
    
    console.log(`\n✅ Excel file saved: ${outputPath}`);
    console.log(`\n📈 Summary:`);
    console.log(`   Total Followers: ${totalFollowers}`);
    console.log(`   You Follow Back: ${followingBack} (${((followingBack/totalFollowers)*100).toFixed(1)}%)`);
    console.log(`   You Don't Follow Back: ${notFollowingBack} (${((notFollowingBack/totalFollowers)*100).toFixed(1)}%)`);
    console.log(`   Verified: ${verifiedFollowers}`);
    console.log(`   Private: ${privateFollowers}`);
    console.log(`   Besties: ${besties}`);
    console.log(`   Feed Favorites: ${feedFavorites}`);
  }

  getFollowers(): InstagramUser[] {
    return this.allFollowers;
  }
}

async function main() {
  // Load config
  const configPath = path.join(process.cwd(), 'config.json');
  
  if (!fs.existsSync(configPath)) {
    console.error('❌ Config file not found. Please create config.json with your Instagram credentials.');
    console.error('See config.example.json for reference.');
    process.exit(1);
  }

  const config: Config = JSON.parse(fs.readFileSync(configPath, 'utf-8'));

  // Validate required fields
  if (!config.userId || !config.csrfToken || !config.sessionId || !config.wwwClaim || !config.cookies) {
    console.error('❌ Missing required fields in config.json');
    console.error('Required: userId, csrfToken, sessionId, wwwClaim, cookies');
    process.exit(1);
  }

  console.log('🚀 Starting Instagram followers fetch...');
  console.log(`📱 User ID: ${config.userId}`);

  const fetcher = new InstagramFollowersFetcher(config);
  
  try {
    await fetcher.fetchFollowers();
    await fetcher.checkFriendshipStatus();
    fetcher.exportToXLSX();
  } catch (error) {
    console.error('❌ Failed to fetch followers:', error);
    process.exit(1);
  }
}

main();

