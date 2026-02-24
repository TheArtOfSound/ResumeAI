import fs from 'fs';
import path from 'path';

export interface UserData {
  id: string;
  generationsToday: number;
  lastGenerationDate: string;
  isPro: boolean;
  stripeCustomerId?: string;
}

const dataFilePath = path.join(process.cwd(), 'data', 'users.json');

export function getUsers(): Record<string, UserData> {
  try {
    if (!fs.existsSync(dataFilePath)) {
      fs.writeFileSync(dataFilePath, '{}', 'utf8');
    }
    const data = fs.readFileSync(dataFilePath, 'utf8');
    return JSON.parse(data);
  } catch (error) {
    console.error('Error reading users.json:', error);
    return {};
  }
}

export function saveUsers(users: Record<string, UserData>) {
  try {
    fs.writeFileSync(dataFilePath, JSON.stringify(users, null, 2), 'utf8');
  } catch (error) {
    console.error('Error writing users.json:', error);
  }
}

export function getUser(userId: string): UserData {
  const users = getUsers();
  const today = new Date().toISOString().split('T')[0];
  
  let user = users[userId];
  
  if (!user) {
    user = {
      id: userId,
      generationsToday: 0,
      lastGenerationDate: today,
      isPro: false,
    };
    users[userId] = user;
    saveUsers(users);
  } else {
    // Reset daily limit if it's a new day
    if (user.lastGenerationDate !== today) {
      user.generationsToday = 0;
      user.lastGenerationDate = today;
      users[userId] = user;
      saveUsers(users);
    }
  }
  
  return user;
}

export function updateUser(userId: string, updates: Partial<UserData>) {
  const users = getUsers();
  if (users[userId]) {
    users[userId] = { ...users[userId], ...updates };
    saveUsers(users);
  }
}
