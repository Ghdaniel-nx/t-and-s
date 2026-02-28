// T&S Data - localStorage Data Layer
// Simulates backend until Laravel APIs are implemented

export type UserTier = 'essential' | 'pro' | 'elite' | 'executive';
export type NetworkProvider = 'mtn' | 'airtel' | 'glo' | '9mobile';

export interface User {
  id: string;
  username: string;
  firstName?: string;
  lastName?: string;
  phone?: string;
  bvn?: string;
  email: string;
  password: string; // For demo only - never store plain passwords in production
  region: string;
  tier: UserTier;
  createdAt: string;
  avatarUrl?: string;
  transactionPin?: string;
  buyDataPin?: string;
  isDarkMode?: boolean;
  isActive: boolean; // For admin to deactivate/activate users
}

export interface Notification {
  id: string;
  userId: string;
  /**
   * Logical notification type used by features
   */
  type: 'gift_received' | 'friend_request' | 'tier_change' | 'general' | 'admin';
  /**
   * High-level category used for UI tags
   * - 'general'  => visible to all users
   * - 'user'     => targeted to a specific user
   */
  category: 'general' | 'user';
  title: string;
  message: string;
  isRead: boolean;
  createdAt: string;
  data?: Record<string, unknown>;
}

export interface UserSettings {
  transactionPin?: string;
  buyDataPin?: string;
  isDarkMode: boolean;
  profilePhoto?: string;
}

export interface WalletBalance {
  naira: number;
  data: number; // in GB
  uptimePoints: number;
  virtual_account?: {
    account_number: string;
    bank_name: string;
  } | null;
}

export interface DataBundle {
  id: string;
  name: string;
  size: number; // in GB
  price: number;
  validity: number; // in days
  voipMinutes: number;
  category: 'standard' | 'app-specific';
  appType?: 'whatsapp' | 'zoom' | 'remote-work' | 'creator';
  network?: NetworkProvider;
}

export interface DataPurchase {
  id: string;
  userId: string;
  bundleId: string;
  bundleName: string;
  size: number; // GB
  price: number;
  network: NetworkProvider;
  createdAt: string;
  isGift: boolean;
  recipientId?: string;
  recipientUsername?: string;
  isScheduled: boolean;
  scheduleConfig?: ScheduleConfig;
  deliveredAmount?: number; // For tracking scheduled delivery
}

export interface ScheduleConfig {
  dailyAmount: number; // GB per day (0.5, 1, 2, 3)
  totalDays: number;
  startDate: string;
  remainingDays: number;
}

export interface Transaction {
  id: string;
  type: 'data' | 'wallet' | 'call' | 'refund' | 'transfer' | 'gift';
  amount: number;
  description: string;
  status: 'completed' | 'pending' | 'failed';
  createdAt: string;
  network?: NetworkProvider;
  reference?: string; // Transaction reference from backend
  userId?: number | string; // User ID for admin views
  username?: string; // Username for admin views
}

export interface CallRecord {
  id: string;
  contactId: string;
  contactName: string;
  type: 'voice' | 'video';
  duration: number; // in seconds
  dataUsed: number; // in MB
  quality: 'excellent' | 'good' | 'fair' | 'poor';
  createdAt: string;
}

export interface FriendRequest {
  id: string;
  fromUserId: string;
  fromUsername: string;
  toUserId: string;
  toUsername: string;
  status: 'pending' | 'accepted' | 'rejected';
  createdAt: string;
}

export interface Friendship {
  id: string;
  user1Id: string;
  user2Id: string;
  createdAt: string;
}

export interface CallStreak {
  id: string;
  user1Id: string;
  user2Id: string;
  currentStreak: number;
  longestStreak: number;
  lastCallDate: string;
  totalCalls: number;
  audioCalls: number;
  videoCalls: number;
}

export interface TierHistory {
  tier: UserTier;
  changedAt: string;
  reason: string;
}

export interface Contact {
  id: string;
  username: string;
  region: string;
  isOnline: boolean;
  lastSeen?: string;
}

// Storage Keys
const KEYS = {
  USERS: 'ts_data_users',
  CURRENT_USER_ID: 'ts_data_current_user_id',
  AUTH_TOKEN: 'ts_data_auth_token',
  WALLETS: 'ts_data_wallets',
  TRANSACTIONS: 'ts_data_transactions',
  CALLS: 'ts_data_calls',
  BUNDLES: 'ts_data_bundles',
  FRIEND_REQUESTS: 'ts_data_friend_requests',
  FRIENDSHIPS: 'ts_data_friendships',
  CALL_STREAKS: 'ts_data_call_streaks',
  DATA_PURCHASES: 'ts_data_purchases',
  TIER_HISTORIES: 'ts_data_tier_histories',
  USER_SETTINGS: 'ts_data_user_settings',
  SELECTED_NETWORK: 'ts_data_selected_network',
  ADMIN_LOGGED_IN: 'ts_data_admin_logged_in',
  NOTIFICATIONS: 'ts_data_notifications',
};

// Helper functions
const getItem = <T>(key: string, defaultValue: T): T => {
  try {
    const item = localStorage.getItem(key);
    if (!item) return defaultValue;
    const parsed = JSON.parse(item);
    if (Array.isArray(defaultValue) && !Array.isArray(parsed)) return defaultValue;
    // Filter arrays for nulls
    if (Array.isArray(parsed)) {
      return (parsed as any[]).filter(v => v !== null && v !== undefined) as unknown as T;
    }
    return parsed;
  } catch {
    return defaultValue;
  }
};

const setItem = <T>(key: string, value: T): void => {
  localStorage.setItem(key, JSON.stringify(value));
};

// Auth Functions
export const storage = {
  // All Users Management
  getAllUsers: (): User[] => {
    const users = getItem<User[]>(KEYS.USERS, []);
    return Array.isArray(users) ? users.filter(u => u && u.id) : [];
  },

  setAllUsers: (users: User[]): void => setItem(KEYS.USERS, Array.isArray(users) ? users : []),

  getUserById: (id: string): User | null => {
    const users = storage.getAllUsers();
    return users.find(u => u.id === id) || null;
  },

  // Current User & Auth
  getUser: (): User | null => {
    const userId = localStorage.getItem(KEYS.CURRENT_USER_ID);
    if (!userId) return null;
    return storage.getUserById(userId);
  },

  setUser: (user: User): void => {
    const users = storage.getAllUsers();
    const index = users.findIndex(u => u.id === user.id);
    if (index >= 0) {
      users[index] = user;
    } else {
      users.push(user);
    }
    storage.setAllUsers(users);
    localStorage.setItem(KEYS.CURRENT_USER_ID, user.id);
  },

  clearUser: (): void => {
    localStorage.removeItem(KEYS.CURRENT_USER_ID);
    localStorage.removeItem(KEYS.AUTH_TOKEN);
    sessionStorage.removeItem("user_id");
    sessionStorage.removeItem("user_token");
  },

  isAuthenticated: (): boolean => {
    const hasToken = !!localStorage.getItem(KEYS.AUTH_TOKEN);
    const userId = localStorage.getItem(KEYS.CURRENT_USER_ID);
    if (!hasToken || !userId) return false;
    // Also ensure user object exists to avoid blank page
    return !!storage.getUserById(userId);
  },

  login: (email: string, password: string): User | null => {
    const users = storage.getAllUsers();
    const user = users.find(u => u.email === email && u.password === password);
    if (user) {
      // Check if user is deactivated
      if (user.isActive === false) {
        console.warn(`Login attempt for deactivated user: ${email}`);
        return null; // Return null for deactivated users
      }
      setItem(KEYS.AUTH_TOKEN, `token_${Date.now()}`);
      localStorage.setItem(KEYS.CURRENT_USER_ID, user.id);
      console.log(`User logged in: ${user.username} (${user.id})`);
      return user;
    }
    console.warn(`Login failed for email: ${email} - Invalid credentials.`);
    return null;
  },

  register: (username: string, email: string, password: string, region: string, firstName: string, lastName: string, phone: string, bvn: string): User => {
    const userId = `user_${Date.now()}`;
    const user: User = {
      id: userId,
      username,
      firstName,
      lastName,
      phone,
      bvn,
      email,
      password,
      region,
      tier: 'essential',
      createdAt: new Date().toISOString(),
      isActive: true,
    };

    const users = storage.getAllUsers();
    users.push(user);
    storage.setAllUsers(users);

    setItem(KEYS.AUTH_TOKEN, `token_${Date.now()}`);
    localStorage.setItem(KEYS.CURRENT_USER_ID, userId);

    // Initialize wallet for this user
    const wallets = getItem<Record<string, WalletBalance>>(KEYS.WALLETS, {});
    wallets[userId] = { naira: 0, data: 0, uptimePoints: 0 };
    setItem(KEYS.WALLETS, wallets);

    // Initialize tier history
    storage.addTierHistory(userId, 'essential', 'Initial registration');

    return user;
  },

  logout: (): void => {
    localStorage.removeItem(KEYS.AUTH_TOKEN);
    localStorage.removeItem(KEYS.CURRENT_USER_ID);
    sessionStorage.removeItem("user_token");
    sessionStorage.removeItem("user_id");
  },

  // Network Selection
  getSelectedNetwork: (): NetworkProvider | null => {
    return getItem<NetworkProvider | null>(KEYS.SELECTED_NETWORK, null);
  },

  setSelectedNetwork: (network: NetworkProvider): void => {
    setItem(KEYS.SELECTED_NETWORK, network);
  },

  clearSelectedNetwork: (): void => {
    localStorage.removeItem(KEYS.SELECTED_NETWORK);
  },

  // Wallet (per-user)
  getWallet: (): WalletBalance => {
    const userId = localStorage.getItem(KEYS.CURRENT_USER_ID);
    if (!userId) return { naira: 0, data: 0, uptimePoints: 0 };
    const wallets = getItem<Record<string, WalletBalance>>(KEYS.WALLETS, {});
    return wallets[userId] || { naira: 0, data: 0, uptimePoints: 0 };
  },

  getWalletByUserId: (userId: string): WalletBalance => {
    const wallets = getItem<Record<string, WalletBalance>>(KEYS.WALLETS, {});
    return wallets[userId] || { naira: 0, data: 0, uptimePoints: 0 };
  },

  setWallet: (wallet: WalletBalance): void => {
    const userId = localStorage.getItem(KEYS.CURRENT_USER_ID);
    if (!userId) return;
    const wallets = getItem<Record<string, WalletBalance>>(KEYS.WALLETS, {});
    wallets[userId] = wallet;
    setItem(KEYS.WALLETS, wallets);
  },

  setWalletByUserId: (userId: string, wallet: WalletBalance): void => {
    const wallets = getItem<Record<string, WalletBalance>>(KEYS.WALLETS, {});
    wallets[userId] = wallet;
    setItem(KEYS.WALLETS, wallets);
  },

  fundWallet: (amount: number): void => {
    const wallet = storage.getWallet();
    wallet.naira += amount;
    storage.setWallet(wallet);
    storage.addTransaction({
      id: `txn_${Date.now()}`,
      type: 'wallet',
      amount,
      description: 'Wallet funding',
      status: 'completed',
      createdAt: new Date().toISOString(),
    });
  },

  buyData: (bundle: DataBundle, network: NetworkProvider, isGift = false, recipientId?: string, scheduleConfig?: ScheduleConfig): boolean => {
    const wallet = storage.getWallet();
    if (wallet.naira < bundle.price) return false;

    wallet.naira -= bundle.price;

    const targetUserId = isGift && recipientId ? recipientId : localStorage.getItem(KEYS.CURRENT_USER_ID)!;
    const currentUserId = localStorage.getItem(KEYS.CURRENT_USER_ID)!;
    const currentUser = storage.getUser();

    // If not scheduled, add data immediately
    if (!scheduleConfig) {
      const targetWallet = storage.getWalletByUserId(targetUserId);
      targetWallet.data += bundle.size;
      storage.setWalletByUserId(targetUserId, targetWallet);
    }

    storage.setWallet(wallet);

    // Record purchase
    const purchase: DataPurchase = {
      id: `purchase_${Date.now()}`,
      userId: currentUserId,
      bundleId: bundle.id,
      bundleName: bundle.name,
      size: bundle.size,
      price: bundle.price,
      network,
      createdAt: new Date().toISOString(),
      isGift,
      recipientId: isGift ? recipientId : undefined,
      recipientUsername: isGift && recipientId ? storage.getUserById(recipientId)?.username : undefined,
      isScheduled: !!scheduleConfig,
      scheduleConfig,
      deliveredAmount: scheduleConfig ? 0 : bundle.size,
    };
    storage.addDataPurchase(purchase);

    const description = isGift
      ? `Gift: ${bundle.name} (${bundle.size}GB) to ${purchase.recipientUsername}${scheduleConfig ? ' (Scheduled)' : ''}`
      : `Purchased ${bundle.name} (${bundle.size}GB)${scheduleConfig ? ' (Scheduled)' : ''}`;

    storage.addTransaction({
      id: `txn_${Date.now()}`,
      type: isGift ? 'gift' : 'data',
      amount: bundle.price,
      description,
      status: 'completed',
      createdAt: new Date().toISOString(),
      network,
    });

    // Create notification for recipient if this is a gift
    if (isGift && recipientId) {
      storage.addNotification(recipientId, {
        type: 'gift_received',
        title: 'You received data!',
        message: `${currentUser?.username || 'Someone'} sent you ${bundle.size}GB${scheduleConfig ? ' (Scheduled)' : ''}`,
        data: { senderUsername: currentUser?.username, size: bundle.size, isScheduled: !!scheduleConfig },
      });
    }

    // Recalculate tier after purchase
    storage.recalculateTier();

    return true;
  },

  // Data Purchases
  getDataPurchases: (): DataPurchase[] => {
    return getItem<DataPurchase[]>(KEYS.DATA_PURCHASES, []);
  },

  getDataPurchasesByUserId: (userId: string): DataPurchase[] => {
    return storage.getDataPurchases().filter(p => p.userId === userId);
  },

  addDataPurchase: (purchase: DataPurchase): void => {
    const purchases = storage.getDataPurchases();
    purchases.unshift(purchase);
    setItem(KEYS.DATA_PURCHASES, purchases);
  },

  // Tier History
  getTierHistory: (userId: string): TierHistory[] => {
    const histories = getItem<Record<string, TierHistory[]>>(KEYS.TIER_HISTORIES, {});
    return histories[userId] || [];
  },

  addTierHistory: (userId: string, tier: UserTier, reason: string): void => {
    const histories = getItem<Record<string, TierHistory[]>>(KEYS.TIER_HISTORIES, {});
    if (!histories[userId]) histories[userId] = [];
    histories[userId].push({
      tier,
      changedAt: new Date().toISOString(),
      reason,
    });
    setItem(KEYS.TIER_HISTORIES, histories);
  },

  // Automatic Tier Calculation
  recalculateTier: (): void => {
    const userId = localStorage.getItem(KEYS.CURRENT_USER_ID);
    if (!userId) return;

    const user = storage.getUser();
    if (!user) return;

    const purchases = storage.getDataPurchasesByUserId(userId);
    const windowDays = 60;
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - windowDays);

    const recentPurchases = purchases.filter(p => new Date(p.createdAt) >= cutoffDate);

    const totalGB = recentPurchases.reduce((sum, p) => sum + p.size, 0);
    const purchaseCount = recentPurchases.length;
    const avgSize = purchaseCount > 0 ? totalGB / purchaseCount : 0;

    // Sort by date to check consistency
    const sortedPurchases = [...recentPurchases].sort(
      (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
    );

    // Check purchase frequency (days between purchases)
    let maxGapDays = 0;
    for (let i = 1; i < sortedPurchases.length; i++) {
      const gap = (new Date(sortedPurchases[i].createdAt).getTime() -
        new Date(sortedPurchases[i - 1].createdAt).getTime()) / (1000 * 60 * 60 * 24);
      maxGapDays = Math.max(maxGapDays, gap);
    }

    let newTier: UserTier = 'essential';
    let tierReason = '';

    // Executive qualification
    const hasSingleLargePurchase = recentPurchases.some(p => p.size >= 50);
    const hasHighTotal = totalGB >= 80;
    const hasConsistentElite = purchaseCount >= 4 && avgSize >= 15 && maxGapDays <= 20;

    if (hasSingleLargePurchase || hasHighTotal || hasConsistentElite) {
      newTier = 'executive';
      tierReason = hasSingleLargePurchase ? 'Single purchase ≥50GB' :
        hasHighTotal ? 'Total ≥80GB in window' : 'Consistent Elite behavior';
    }
    // Elite qualification
    else if (purchaseCount >= 2 &&
      recentPurchases.filter(p => p.size >= 15).length >= 2 &&
      totalGB >= 30 &&
      maxGapDays <= 15) {
      newTier = 'elite';
      tierReason = 'Multiple 15GB+ purchases, total ≥30GB';
    }
    // Pro qualification
    else if (purchaseCount >= 3 &&
      recentPurchases.filter(p => p.size >= 5).length >= 3 &&
      totalGB >= 10) {
      newTier = 'pro';
      tierReason = 'Multiple 5GB+ purchases, total ≥10GB';
    }
    // Essential (default)
    else {
      newTier = 'essential';
      tierReason = 'Default tier or insufficient purchase history';
    }

    // Handle downgrades (gradual only)
    const tierOrder: UserTier[] = ['essential', 'pro', 'elite', 'executive'];
    const currentIndex = tierOrder.indexOf(user.tier);
    const newIndex = tierOrder.indexOf(newTier);

    if (newIndex < currentIndex) {
      // Check for consecutive low purchases
      const last3Purchases = recentPurchases.slice(0, 3);
      const tierThresholds: Record<UserTier, number> = {
        executive: 15,
        elite: 10,
        pro: 5,
        essential: 0,
      };
      const threshold = tierThresholds[user.tier];
      const belowThreshold = last3Purchases.filter(p => p.size < threshold).length;

      if (belowThreshold >= 3) {
        // Downgrade by one level only
        newTier = tierOrder[currentIndex - 1];
        tierReason = '3 consecutive purchases below tier threshold';
      } else {
        // Keep current tier
        newTier = user.tier;
        tierReason = 'Maintained current tier';
      }
    }

    if (newTier !== user.tier) {
      user.tier = newTier;
      storage.setUser(user);
      storage.addTierHistory(userId, newTier, tierReason);
    }
  },

  // Transactions (per-user)
  getTransactions: (): Transaction[] => {
    const userId = localStorage.getItem(KEYS.CURRENT_USER_ID);
    if (!userId) return [];
    const allTxns = getItem<Record<string, Transaction[]>>(KEYS.TRANSACTIONS, {});
    return allTxns[userId] || [];
  },

  getAllTransactions: (): Transaction[] => {
    const allTxns = getItem<Record<string, Transaction[]>>(KEYS.TRANSACTIONS, {});
    return Object.values(allTxns).flat().sort((a, b) =>
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  },

  addTransaction: (transaction: Transaction): void => {
    const userId = localStorage.getItem(KEYS.CURRENT_USER_ID);
    if (!userId) return;
    const allTxns = getItem<Record<string, Transaction[]>>(KEYS.TRANSACTIONS, {});
    if (!allTxns[userId]) allTxns[userId] = [];
    allTxns[userId].unshift(transaction);
    setItem(KEYS.TRANSACTIONS, allTxns);
  },

  // Calls (per-user)
  getCalls: (): CallRecord[] => {
    const userId = localStorage.getItem(KEYS.CURRENT_USER_ID);
    if (!userId) return [];
    const allCalls = getItem<Record<string, CallRecord[]>>(KEYS.CALLS, {});
    return allCalls[userId] || [];
  },

  getAllCalls: (): CallRecord[] => {
    const allCalls = getItem<Record<string, CallRecord[]>>(KEYS.CALLS, {});
    return Object.values(allCalls).flat().sort((a, b) =>
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  },

  addCall: (call: CallRecord): void => {
    const userId = localStorage.getItem(KEYS.CURRENT_USER_ID);
    if (!userId) return;
    const allCalls = getItem<Record<string, CallRecord[]>>(KEYS.CALLS, {});
    if (!allCalls[userId]) allCalls[userId] = [];
    allCalls[userId].unshift(call);
    setItem(KEYS.CALLS, allCalls);

    // Update streak
    storage.updateCallStreak(call.contactId, call.type);
  },

  // Call Streaks
  getCallStreak: (friendId: string): CallStreak | null => {
    const userId = localStorage.getItem(KEYS.CURRENT_USER_ID);
    if (!userId) return null;

    const streaks = getItem<CallStreak[]>(KEYS.CALL_STREAKS, []);
    return streaks.find(s =>
      (s.user1Id === userId && s.user2Id === friendId) ||
      (s.user1Id === friendId && s.user2Id === userId)
    ) || null;
  },

  getAllCallStreaks: (): CallStreak[] => {
    return getItem<CallStreak[]>(KEYS.CALL_STREAKS, []);
  },

  updateCallStreak: (friendId: string, callType: 'voice' | 'video'): void => {
    const userId = localStorage.getItem(KEYS.CURRENT_USER_ID);
    if (!userId) return;

    const streaks = getItem<CallStreak[]>(KEYS.CALL_STREAKS, []);
    const today = new Date().toISOString().split('T')[0];

    let existingIndex = streaks.findIndex(s =>
      (s.user1Id === userId && s.user2Id === friendId) ||
      (s.user1Id === friendId && s.user2Id === userId)
    );

    if (existingIndex >= 0) {
      const streak = streaks[existingIndex];
      const lastCallDay = streak.lastCallDate.split('T')[0];
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      const yesterdayStr = yesterday.toISOString().split('T')[0];

      // Update stats
      streak.totalCalls++;
      if (callType === 'voice') streak.audioCalls++;
      else streak.videoCalls++;

      if (lastCallDay === today) {
        // Same day - no streak change
      } else if (lastCallDay === yesterdayStr) {
        // Consecutive day - increase streak
        streak.currentStreak++;
        streak.longestStreak = Math.max(streak.longestStreak, streak.currentStreak);
      } else {
        // Streak broken - reset
        streak.currentStreak = 1;
      }
      streak.lastCallDate = new Date().toISOString();
      streaks[existingIndex] = streak;
    } else {
      // New streak
      streaks.push({
        id: `streak_${Date.now()}`,
        user1Id: userId,
        user2Id: friendId,
        currentStreak: 1,
        longestStreak: 1,
        lastCallDate: new Date().toISOString(),
        totalCalls: 1,
        audioCalls: callType === 'voice' ? 1 : 0,
        videoCalls: callType === 'video' ? 1 : 0,
      });
    }

    setItem(KEYS.CALL_STREAKS, streaks);
  },

  // Friend Requests
  getFriendRequests: (): FriendRequest[] => {
    const userId = localStorage.getItem(KEYS.CURRENT_USER_ID);
    if (!userId) return [];
    const requests = getItem<FriendRequest[]>(KEYS.FRIEND_REQUESTS, []);
    return requests.filter(r => r.fromUserId === userId || r.toUserId === userId);
  },

  getSentRequests: (): FriendRequest[] => {
    const userId = localStorage.getItem(KEYS.CURRENT_USER_ID);
    if (!userId) return [];
    const requests = getItem<FriendRequest[]>(KEYS.FRIEND_REQUESTS, []);
    return requests.filter(r => r.fromUserId === userId && r.status === 'pending');
  },

  getReceivedRequests: (): FriendRequest[] => {
    const userId = localStorage.getItem(KEYS.CURRENT_USER_ID);
    if (!userId) return [];
    const requests = getItem<FriendRequest[]>(KEYS.FRIEND_REQUESTS, []);
    return requests.filter(r => r.toUserId === userId && r.status === 'pending');
  },

  sendFriendRequest: (toUserId: string): boolean => {
    const userId = localStorage.getItem(KEYS.CURRENT_USER_ID);
    const user = storage.getUser();
    const toUser = storage.getUserById(toUserId);

    if (!userId || !user || !toUser) return false;
    if (userId === toUserId) return false;

    // Check if already friends
    if (storage.areFriends(toUserId)) return false;

    // Check if request already exists
    const requests = getItem<FriendRequest[]>(KEYS.FRIEND_REQUESTS, []);
    const existing = requests.find(r =>
      (r.fromUserId === userId && r.toUserId === toUserId) ||
      (r.fromUserId === toUserId && r.toUserId === userId)
    );
    if (existing) return false;

    requests.push({
      id: `req_${Date.now()}`,
      fromUserId: userId,
      fromUsername: user.username,
      toUserId,
      toUsername: toUser.username,
      status: 'pending',
      createdAt: new Date().toISOString(),
    });
    setItem(KEYS.FRIEND_REQUESTS, requests);
    return true;
  },

  acceptFriendRequest: (requestId: string): boolean => {
    const requests = getItem<FriendRequest[]>(KEYS.FRIEND_REQUESTS, []);
    const index = requests.findIndex(r => r.id === requestId);
    if (index < 0) return false;

    const request = requests[index];
    request.status = 'accepted';
    requests[index] = request;
    setItem(KEYS.FRIEND_REQUESTS, requests);

    // Create friendship
    const friendships = getItem<Friendship[]>(KEYS.FRIENDSHIPS, []);
    friendships.push({
      id: `friend_${Date.now()}`,
      user1Id: request.fromUserId,
      user2Id: request.toUserId,
      createdAt: new Date().toISOString(),
    });
    setItem(KEYS.FRIENDSHIPS, friendships);
    return true;
  },

  rejectFriendRequest: (requestId: string): boolean => {
    const requests = getItem<FriendRequest[]>(KEYS.FRIEND_REQUESTS, []);
    const index = requests.findIndex(r => r.id === requestId);
    if (index < 0) return false;

    requests[index].status = 'rejected';
    setItem(KEYS.FRIEND_REQUESTS, requests);
    return true;
  },

  // Friendships
  getFriends: (): User[] => {
    const userId = localStorage.getItem(KEYS.CURRENT_USER_ID);
    if (!userId) return [];

    const friendships = getItem<Friendship[]>(KEYS.FRIENDSHIPS, []);
    const friendIds = friendships
      .filter(f => f.user1Id === userId || f.user2Id === userId)
      .map(f => f.user1Id === userId ? f.user2Id : f.user1Id);

    return storage.getAllUsers().filter(u => friendIds.includes(u.id));
  },

  areFriends: (otherUserId: string): boolean => {
    const userId = localStorage.getItem(KEYS.CURRENT_USER_ID);
    if (!userId) return false;

    const friendships = getItem<Friendship[]>(KEYS.FRIENDSHIPS, []);
    return friendships.some(f =>
      (f.user1Id === userId && f.user2Id === otherUserId) ||
      (f.user1Id === otherUserId && f.user2Id === userId)
    );
  },

  removeFriend: (friendId: string): void => {
    const userId = localStorage.getItem(KEYS.CURRENT_USER_ID);
    if (!userId) return;

    const friendships = getItem<Friendship[]>(KEYS.FRIENDSHIPS, []);
    const filtered = friendships.filter(f =>
      !((f.user1Id === userId && f.user2Id === friendId) ||
        (f.user1Id === friendId && f.user2Id === userId))
    );
    setItem(KEYS.FRIENDSHIPS, filtered);
  },

  // Discover users (all registered users except current)
  getDiscoverUsers: (): User[] => {
    const userId = localStorage.getItem(KEYS.CURRENT_USER_ID);
    return storage.getAllUsers().filter(u => u.id !== userId);
  },

  // User Settings
  getUserSettings: (): UserSettings => {
    const userId = localStorage.getItem(KEYS.CURRENT_USER_ID);
    if (!userId) return { isDarkMode: false };
    const settings = getItem<Record<string, UserSettings>>(KEYS.USER_SETTINGS, {});
    return settings[userId] || { isDarkMode: false };
  },

  setUserSettings: (settings: Partial<UserSettings>): void => {
    const userId = localStorage.getItem(KEYS.CURRENT_USER_ID);
    if (!userId) return;
    const allSettings = getItem<Record<string, UserSettings>>(KEYS.USER_SETTINGS, {});
    allSettings[userId] = { ...allSettings[userId], ...settings } as UserSettings;
    setItem(KEYS.USER_SETTINGS, allSettings);
  },

  // Bundles (for admin)
  getBundles: (): DataBundle[] => getItem<DataBundle[]>(KEYS.BUNDLES, getDefaultBundles()),

  setBundles: (bundles: DataBundle[]): void => setItem(KEYS.BUNDLES, bundles),

  // Admin
  isAdminLoggedIn: (): boolean => getItem<boolean>(KEYS.ADMIN_LOGGED_IN, false),

  adminLogin: (username: string, password: string): boolean => {
    if (username === 'admin' && password === 'admin') {
      setItem(KEYS.ADMIN_LOGGED_IN, true);
      return true;
    }
    return false;
  },

  adminLogout: (): void => {
    setItem(KEYS.ADMIN_LOGGED_IN, false);
  },

  setAdminLoggedIn: (isLoggedIn: boolean): void => {
    setItem(KEYS.ADMIN_LOGGED_IN, isLoggedIn);
  },

  // Admin user management
  toggleUserActive: (userId: string): boolean => {
    const users = storage.getAllUsers();
    const index = users.findIndex(u => u.id === userId);
    if (index < 0) return false;
    users[index].isActive = !users[index].isActive;
    storage.setAllUsers(users);
    return users[index].isActive;
  },

  // Notifications
  getNotifications: (): Notification[] => {
    const userId = localStorage.getItem(KEYS.CURRENT_USER_ID);
    if (!userId) return [];
    const allNotifs = getItem<Record<string, Notification[]>>(KEYS.NOTIFICATIONS, {});
    return allNotifs[userId] || [];
  },

  getUnreadNotificationCount: (): number => {
    return storage.getNotifications().filter(n => !n.isRead).length;
  },

  addNotification: (userId: string, notification: Omit<Notification, 'id' | 'userId' | 'isRead' | 'createdAt'>): void => {
    const allNotifs = getItem<Record<string, Notification[]>>(KEYS.NOTIFICATIONS, {});
    if (!allNotifs[userId]) allNotifs[userId] = [];
    allNotifs[userId].unshift({
      id: `notif_${Date.now()}`,
      userId,
      isRead: false,
      createdAt: new Date().toISOString(),
      ...notification,
    });
    setItem(KEYS.NOTIFICATIONS, allNotifs);
  },

  markNotificationRead: (notificationId: string): void => {
    const userId = localStorage.getItem(KEYS.CURRENT_USER_ID);
    if (!userId) return;
    const allNotifs = getItem<Record<string, Notification[]>>(KEYS.NOTIFICATIONS, {});
    if (!allNotifs[userId]) return;
    const index = allNotifs[userId].findIndex(n => n.id === notificationId);
    if (index >= 0) {
      allNotifs[userId][index].isRead = true;
      setItem(KEYS.NOTIFICATIONS, allNotifs);
    }
  },

  markAllNotificationsRead: (): void => {
    const userId = localStorage.getItem(KEYS.CURRENT_USER_ID);
    if (!userId) return;
    const allNotifs = getItem<Record<string, Notification[]>>(KEYS.NOTIFICATIONS, {});
    if (!allNotifs[userId]) return;
    allNotifs[userId] = allNotifs[userId].map(n => ({ ...n, isRead: true }));
    setItem(KEYS.NOTIFICATIONS, allNotifs);
  },

  // Admin data getters
  getAdminStats: () => {
    const users = storage.getAllUsers();
    const transactions = storage.getAllTransactions();
    const purchases = storage.getDataPurchases();
    const calls = storage.getAllCalls();
    const wallets = getItem<Record<string, WalletBalance>>(KEYS.WALLETS, {});

    const totalRevenue = transactions
      .filter(t => t.type === 'data' || t.type === 'gift')
      .reduce((sum, t) => sum + t.amount, 0);

    const tierDistribution = {
      essential: users.filter(u => u.tier === 'essential').length,
      pro: users.filter(u => u.tier === 'pro').length,
      elite: users.filter(u => u.tier === 'elite').length,
      executive: users.filter(u => u.tier === 'executive').length,
    };

    const totalDataSold = purchases.reduce((sum, p) => sum + p.size, 0);

    return {
      totalUsers: users.length,
      activeUsers: users.filter(u => u.isActive !== false).length,
      totalRevenue,
      totalDataSold,
      tierDistribution,
      totalCalls: calls.length,
      wallets,
    };
  },
};

// Default data bundles
function getDefaultBundles(): DataBundle[] {
  return [
    { id: 'b1', name: 'Starter', size: 1, price: 500, validity: 30, voipMinutes: 60, category: 'standard' },
    { id: 'b2', name: 'Basic', size: 2.5, price: 1200, validity: 30, voipMinutes: 150, category: 'standard' },
    { id: 'b3', name: 'Standard', size: 5, price: 2200, validity: 30, voipMinutes: 300, category: 'standard' },
    { id: 'b4', name: 'Pro', size: 10, price: 4000, validity: 30, voipMinutes: 600, category: 'standard' },
    { id: 'b5', name: 'Premium', size: 15, price: 5500, validity: 30, voipMinutes: 900, category: 'standard' },
    { id: 'b6', name: 'Elite', size: 25, price: 9000, validity: 30, voipMinutes: 1500, category: 'standard' },
    { id: 'b7', name: 'Executive', size: 50, price: 16000, validity: 30, voipMinutes: 3000, category: 'standard' },
    { id: 'b8', name: 'Enterprise', size: 100, price: 30000, validity: 30, voipMinutes: 6000, category: 'standard' },
    { id: 'b9', name: 'WhatsApp Pro', size: 3, price: 1500, validity: 30, voipMinutes: 500, category: 'app-specific', appType: 'whatsapp' },
    { id: 'b10', name: 'Zoom Meetings', size: 5, price: 2500, validity: 30, voipMinutes: 300, category: 'app-specific', appType: 'zoom' },
    { id: 'b11', name: 'Remote Work', size: 15, price: 6500, validity: 30, voipMinutes: 900, category: 'app-specific', appType: 'remote-work' },
    { id: 'b12', name: 'Creator Mode', size: 50, price: 18000, validity: 30, voipMinutes: 3000, category: 'app-specific', appType: 'creator' },
  ];
}

// Initialize default bundles if not present
if (!localStorage.getItem(KEYS.BUNDLES)) {
  storage.setBundles(getDefaultBundles());
}

export default storage;
