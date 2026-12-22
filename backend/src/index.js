'use strict';

const { createApp } = require('./app');

const { app } = createApp();

if (require.main === module) {
  const port = process.env.PORT || 3000;
  app.listen(port, () => {
    console.log(`India Road Accidents API listening on port ${port}`);
  });
}

module.exports = app;
