const { createProxyMiddleware } = require('http-proxy-middleware');

module.exports = function(app) {
  app.use(
    '/api',
    createProxyMiddleware({
      target: 'https://front-mission.bigs.or.kr',
      changeOrigin: true,
      pathRewrite: {
        '^/api': '', // remove /api prefix when forwarding
      },
      onProxyReq: (proxyReq, req, res) => {
        // Add CORS headers to the response
        proxyReq.setHeader('Origin', 'https://front-mission.bigs.or.kr');
      },
    })
  );
};