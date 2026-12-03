'use strict';

const router = require('express').Router();

router.use('/v1', require('./v1'));

router.get('/', (req, res) => {
  res.json({ name: 'Silver Jewelry API', version: 'v1', status: 'running' });
});

module.exports = router;
