// /config.js だけ Worker で返して、APIキーを GitHub に置かないようにする
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === '/config.js') {
      const key = env.MAPS_API_KEY || '';
      return new Response(`window.MAPS_API_KEY=${JSON.stringify(key)};`, {
        headers: {
          'content-type': 'application/javascript; charset=utf-8',
          'cache-control': 'no-store',
        },
      });
    }
    return env.ASSETS.fetch(request);
  },
};
