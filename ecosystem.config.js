module.exports = {
  apps: [
    {
      name: 'premium-ecommerce',
      script: 'backend/src/server.js',
      instances: 'max', // Scale to max CPU cores
      exec_mode: 'cluster', // Enables clustering
      watch: false,
      max_memory_restart: '1G',
      env: {
        NODE_ENV: 'development',
      },
      env_production: {
        NODE_ENV: 'production',
        PORT: 5000,
      },
      log_date_format: 'YYYY-MM-DD HH:mm Z',
      error_file: 'logs/err.log',
      out_file: 'logs/out.log',
      merge_logs: true,
      time: true,
    },
  ],
};
