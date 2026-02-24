import fs from 'fs';
import path from 'path';

const settingsPath = path.join(process.cwd(), 'data', 'settings.json');

export interface AppSettings {
  stripeSecretKey: string;
  stripePriceId: string;
  stripeWebhookSecret: string;
  proPrice: number;
  freeGenerations: number;
}

const defaultSettings: AppSettings = {
  stripeSecretKey: process.env.STRIPE_SECRET_KEY || '',
  stripePriceId: process.env.STRIPE_PRO_PRICE_ID || '',
  stripeWebhookSecret: process.env.STRIPE_WEBHOOK_SECRET || '',
  proPrice: 9,
  freeGenerations: 3,
};

export function getSettings(): AppSettings {
  if (!fs.existsSync(settingsPath)) {
    if (!fs.existsSync(path.dirname(settingsPath))) {
      fs.mkdirSync(path.dirname(settingsPath), { recursive: true });
    }
    fs.writeFileSync(settingsPath, JSON.stringify(defaultSettings, null, 2));
    return defaultSettings;
  }
  try {
    const data = fs.readFileSync(settingsPath, 'utf-8');
    return { ...defaultSettings, ...JSON.parse(data) };
  } catch (e) {
    return defaultSettings;
  }
}

export function updateSettings(newSettings: Partial<AppSettings>) {
  const current = getSettings();
  const updated = { ...current, ...newSettings };
  if (!fs.existsSync(path.dirname(settingsPath))) {
    fs.mkdirSync(path.dirname(settingsPath), { recursive: true });
  }
  fs.writeFileSync(settingsPath, JSON.stringify(updated, null, 2));
  return updated;
}
