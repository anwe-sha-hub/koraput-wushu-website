export function getNewsDetailPath(item) {
  const identifier = item?.slug || item?.newsId;
  return identifier ? `/news/${encodeURIComponent(identifier)}` : '/news';
}
