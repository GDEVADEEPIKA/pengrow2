export interface MockFirebaseUser {
  uid: string;
  email: string;
  displayName: string;
}

interface StoredUser extends MockFirebaseUser {
  password: string;
}

const USERS_KEY = 'pengrow.mock.firebase.users.v1';
const SESSION_KEY = 'pengrow.mock.firebase.session.v1';

// Pre-seeded demo account for quick testing without having to register first
const DEFAULT_DEMO_USER: StoredUser = {
  uid: 'demo-user-001',
  email: 'demo@pengrow.com',
  displayName: 'Pengrow',
  password: 'Password@123',
};

function readUsers(): StoredUser[] {
  try {
    const raw = localStorage.getItem(USERS_KEY);
    if (!raw) {
      return [DEFAULT_DEMO_USER];
    }
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed;
    }
  } catch {
    // Ignore corrupt local storage entries
  }
  return [DEFAULT_DEMO_USER];
}

function writeUsers(users: StoredUser[]): void {
  try {
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
  } catch {
    // Ignore quota errors
  }
}

function simulateNetworkDelay(ms = 380): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function capitalizeFirst(value: string): string {
  if (!value) return value;
  return value.charAt(0).toUpperCase() + value.slice(1);
}

/**
 * Drop-in browser mock for com.google.firebase.auth.FirebaseAuth.
 * Persists registered users and active session in localStorage so the full
 * Sign Up -> Sign In -> Forgot Password -> Welcome -> Sign Out flow works offline.
 */
class MockFirebaseAuth {
  get currentUser(): MockFirebaseUser | null {
    try {
      const raw = localStorage.getItem(SESSION_KEY);
      return raw ? (JSON.parse(raw) as MockFirebaseUser) : null;
    } catch {
      return null;
    }
  }

  async createUserWithEmailAndPassword(
    email: string,
    password: string
  ): Promise<{ user: MockFirebaseUser }> {
    await simulateNetworkDelay();
    const normalizedEmail = email.trim().toLowerCase();
    const users = readUsers();
    if (users.some((u) => u.email.toLowerCase() === normalizedEmail)) {
      throw new Error('The email address is already in use by another account.');
    }
    const fallbackName = capitalizeFirst(normalizedEmail.split('@')[0] || 'User');
    const newUser: StoredUser = {
      uid: `mock-${Date.now()}`,
      email: normalizedEmail,
      displayName: fallbackName,
      password,
    };
    writeUsers([...users, newUser]);
    const publicUser: MockFirebaseUser = {
      uid: newUser.uid,
      email: newUser.email,
      displayName: newUser.displayName,
    };
    localStorage.setItem(SESSION_KEY, JSON.stringify(publicUser));
    return { user: publicUser };
  }

  async updateProfile(user: MockFirebaseUser, updates: { displayName?: string }): Promise<void> {
    const newName = updates.displayName?.trim();
    if (!newName) return;
    const users = readUsers().map((u) =>
      u.uid === user.uid || u.email.toLowerCase() === user.email.toLowerCase()
        ? { ...u, displayName: newName }
        : u
    );
    writeUsers(users);
    if (this.currentUser?.uid === user.uid) {
      localStorage.setItem(
        SESSION_KEY,
        JSON.stringify({ ...user, displayName: newName })
      );
    }
  }

  async signInWithEmailAndPassword(
    email: string,
    password: string
  ): Promise<{ user: MockFirebaseUser }> {
    await simulateNetworkDelay();
    const normalizedEmail = email.trim().toLowerCase();
    const users = readUsers();
    const found = users.find((u) => u.email.toLowerCase() === normalizedEmail);
    if (!found || found.password !== password) {
      throw new Error('Invalid email or password. Please check your credentials.');
    }
    const publicUser: MockFirebaseUser = {
      uid: found.uid,
      email: found.email,
      displayName: found.displayName,
    };
    localStorage.setItem(SESSION_KEY, JSON.stringify(publicUser));
    return { user: publicUser };
  }

  async sendPasswordResetEmail(email: string): Promise<void> {
    await simulateNetworkDelay(300);
    if (!email.trim()) {
      throw new Error('Please enter a valid email address.');
    }
  }

  async signInWithProvider(
    provider: 'google' | 'apple' | 'microsoft' | 'guest'
  ): Promise<{ user: MockFirebaseUser }> {
    await simulateNetworkDelay(320);
    const profiles: Record<
      'google' | 'apple' | 'microsoft' | 'guest',
      MockFirebaseUser
    > = {
      google: {
        uid: 'mock-google-001',
        email: 'operator.google@pengrow.com',
        displayName: 'Google User',
      },
      apple: {
        uid: 'mock-apple-001',
        email: 'operator.apple@pengrow.com',
        displayName: 'Apple User',
      },
      microsoft: {
        uid: 'mock-microsoft-001',
        email: 'operator.ms@pengrow.com',
        displayName: 'Microsoft User',
      },
      guest: {
        uid: DEFAULT_DEMO_USER.uid,
        email: DEFAULT_DEMO_USER.email,
        displayName: DEFAULT_DEMO_USER.displayName,
      },
    };
    const publicUser = profiles[provider];
    try {
      localStorage.setItem(SESSION_KEY, JSON.stringify(publicUser));
    } catch {
      // Ignore storage errors
    }
    return { user: publicUser };
  }

  signOut(): void {
    try {
      localStorage.removeItem(SESSION_KEY);
    } catch {
      // Ignore storage errors
    }
  }
}

export const firebaseAuth = new MockFirebaseAuth();

export function isValidEmail(email: string): boolean {
  // Mirrors Android Patterns.EMAIL_ADDRESS behavior closely
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim());
}

export function getDisplayNameFallback(name: string, email: string): string {
  const base = name.trim() || email.split('@')[0] || 'User';
  return capitalizeFirst(base);
}
