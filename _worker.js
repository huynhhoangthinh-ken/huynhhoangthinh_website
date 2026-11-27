import slugMap from './data/slug_map.json';

const LEGACY_SLUG_REDIRECTS = {
  '/article/nhan-dinh-thi-truong-villa-trung-tam-tp-ho-chi-minh-xu-huong-dau-tu-bat-dong-san-sieu-sang':
    '/article/villa-trung-tam-tp-ho-chi-minh-xu-huong-khong-the-thay/',
  '/article/nhung-bat-dong-san-dinh-hinh-gu-song-moi-saigon-farm-resort-tien-phong-mo-hinh-resort-sinh-thai':
    '/article/saigon-farm-resort-tuyet-tac-dien-trang-ban-sac-viet-duong-dai/',
  '/article/gioi-thieu-huynh-hoang-thinh-nguoi-giam-tuyen-xa-xi-hang-dau-viet-nam':
    '/article/ve-huynh-hoang-thinh-dai-chung-properties-nguoi-giam-tuyen-bat-dong/',
  '/article/lien-he-va-tu-van-danh-muc-xa-xi-cung-huynh-hoang-thinh':
    '/article/lien-he-huynh-hoang-thinh-dai-chung-properties-ket-noi-voi-chuyen/'
};

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const pathname = url.pathname;

    // 0. Force canonical non-www host (301 permanent redirect)
    if (url.hostname === 'www.huynhhoangthinh.com') {
      url.hostname = 'huynhhoangthinh.com';
      url.protocol = 'https:';
      return new Response(null, {
        status: 301,
        headers: {
          'Location': url.toString(),
          'Cache-Control': 'public, max-age=86400'
        }
      });
    }

    // 1. Handle /article, /article/, /article.html with or without ?id=
    if (pathname === '/article' || pathname === '/article/' || pathname === '/article.html') {
      const id = url.searchParams.get('id');
      if (id) {
        if (slugMap[id]) {
          return new Response(null, {
            status: 301,
            headers: {
              'Location': `/article/${slugMap[id]}/`,
              'Cache-Control': 'public, max-age=86400'
            }
          });
        } else {
          return new Response('Không tìm thấy bài viết (Article Not Found)', {
            status: 404,
            headers: { 'Content-Type': 'text/plain; charset=utf-8' }
          });
        }
      }
      // Bare /article or /article.html without ?id= -> 301 redirect to homepage
      return new Response(null, {
        status: 301,
        headers: {
          'Location': '/',
          'Cache-Control': 'public, max-age=86400'
        }
      });
    }

    // 2. Handle /article/:id or /article/:id/
    const matchId = pathname.match(/^\/article\/(\d+)\/?$/);
    if (matchId) {
      const id = matchId[1];
      if (slugMap[id]) {
        return new Response(null, {
          status: 301,
          headers: {
            'Location': `/article/${slugMap[id]}/`,
            'Cache-Control': 'public, max-age=86400'
          }
        });
      } else {
        return new Response('Không tìm thấy bài viết (Article Not Found)', {
          status: 404,
          headers: { 'Content-Type': 'text/plain; charset=utf-8' }
        });
      }
    }

    // 3. Handle legacy broken slugs -> 301 redirect to canonical article URL
    const normalizedPath = pathname.replace(/\/+$/, '');
    if (LEGACY_SLUG_REDIRECTS[normalizedPath]) {
      return new Response(null, {
        status: 301,
        headers: {
          'Location': LEGACY_SLUG_REDIRECTS[normalizedPath],
          'Cache-Control': 'public, max-age=86400'
        }
      });
    }

    return env.ASSETS.fetch(request);
  }
};
