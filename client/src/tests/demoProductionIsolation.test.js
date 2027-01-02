import assert from 'node:assert/strict';
import test from 'node:test';

test('all list services return no demo records when demo mode is off', async () => {
  delete process.env.VITE_DEMO_DATA;
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async () =>
    new Response(
      JSON.stringify({
        data: {
          items: [],
          categories: ['All'],
          activeCategory: 'All',
          hasInvalidFilter: false,
        },
        meta: { total: 0 },
      }),
      { status: 200, headers: { 'content-type': 'application/json' } }
    );

  try {
    const { getNewsList } = await import('../api/newsService.js');
    const { getEventsList } = await import('../api/eventsService.js');
    const { getAchievementsList } = await import('../api/achievementsService.js');
    const { getRecognitionsList } = await import('../api/recognitionsService.js');
    const { getGalleryAlbumsList } = await import('../api/galleryService.js');
    const { getDojosList } = await import('../api/dojosService.js');
    const { getFaqsList } = await import('../api/faqsService.js');
    const { getAssociationMembers } = await import('../api/associationService.js');
    const { getContactChannelsList } = await import('../api/contactService.js');

    assert.equal((await getNewsList()).items.length, 0);
    assert.equal((await getEventsList()).items.length, 0);
    assert.equal((await getAchievementsList()).items.length, 0);
    assert.equal((await getRecognitionsList()).items.length, 0);
    assert.equal((await getGalleryAlbumsList()).items.length, 0);
    assert.equal((await getDojosList()).items.length, 0);
    assert.equal((await getFaqsList()).items.length, 0);
    assert.equal((await getAssociationMembers()).length, 0);
    assert.equal((await getContactChannelsList()).items.length, 0);
  } finally {
    globalThis.fetch = originalFetch;
  }
});
