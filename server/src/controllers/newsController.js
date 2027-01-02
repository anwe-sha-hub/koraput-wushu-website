import { findNewsByIdentifier, listNews } from '../services/newsService.js';

export async function getNewsList(req, res) {
  try {
    res.json(await listNews(req.query.category));
  } catch (error) {
    if (error.status === 400) {
      res.status(400).json({ error: { message: error.message } });
      return;
    }
    console.error('Unexpected error while loading news:', error);
    res.status(500).json({ error: { message: 'Unable to load news.' } });
  }
}

export async function getNewsDetail(req, res) {
  try {
    const result = await findNewsByIdentifier(req.params.identifier);
    if (!result) {
      res.status(404).json({ error: { message: 'News article not found.' } });
      return;
    }
    res.json(result);
  } catch (error) {
    console.error('Unexpected error while loading a news article:', error);
    res.status(500).json({ error: { message: 'Unable to load news article.' } });
  }
}
