const mongoose = require('mongoose');
const createIndex = mongoose.Collection.prototype.createIndex;

mongoose.Collection.prototype.createIndex = function (...args) {
  // Existing unit tests import models offline; integration tests import them after connecting.
  if (this.collectionName === 'undos' && mongoose.connection.readyState !== 1) {
    return Promise.resolve('tokenHash_1');
  }
  return createIndex.apply(this, args);
};
