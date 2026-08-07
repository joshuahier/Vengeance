import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';

const router = express.Router();
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

let botClient = null;

export function setDashboardBot(client) {
  botClient = client;
}

// Serve website index
router.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, '../website/index.html'));
});

// Serve old dashboard for backwards compatibility
router.get('/commands', (req, res) => {
  res.sendFile(path.join(__dirname, 'dashboard.html'));
});

router.get('/api/commands', (req, res) => {
  if (!botClient) {
    return res.status(503).json({ error: 'Bot client not available' });
  }

  try {
    const commands = Array.from(botClient.commands.values()).map(cmd => ({
      name: cmd.data?.name || cmd.name || 'unknown',
      description: cmd.data?.description || cmd.description || 'No description',
      category: cmd.category || 'Misc',
      usage: cmd.usage || '',
    })).sort((a, b) => a.name.localeCompare(b.name));

    const categories = [...new Set(commands.map(c => c.category))];

    res.json({
      commands,
      categories,
      totalCommands: commands.length,
      totalCategories: categories.length,
    });
  } catch (error) {
    console.error('Error fetching commands:', error);
    res.status(500).json({ error: 'Failed to fetch commands' });
  }
});

export default router;

