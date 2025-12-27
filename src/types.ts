export interface InstagramUser {
  pk: string;
  pk_id: string;
  id: string;
  full_name: string;
  fbid_v2: string;
  third_party_downloads_enabled: number;
  strong_id__: string;
  profile_pic_id?: string;
  profile_pic_url: string;
  is_verified: boolean;
  username: string;
  is_private: boolean;
  has_anonymous_profile_picture: boolean;
  reel_media_seen_timestamp?: number;
  account_badges: any[];
  latest_reel_media: number;
}

export interface InstagramFollowersResponse {
  users: InstagramUser[];
  big_list: boolean;
  page_size: number;
  next_max_id?: string;
  status: string;
}

export interface FriendshipStatus {
  following: boolean;
  incoming_request: boolean;
  is_bestie: boolean;
  is_private: boolean;
  is_restricted: boolean;
  outgoing_request: boolean;
  is_feed_favorite: boolean;
}

export interface ShowManyResponse {
  friendship_statuses: {
    [userId: string]: FriendshipStatus;
  };
  status: string;
}

export interface Config {
  userId: string;
  csrfToken: string;
  sessionId: string;
  wwwClaim: string;
  cookies: string;
  count?: number;
}

