var request = require('./request');

module.exports = {
  homestayApi: {
    list: function(params) { return request.get('/homestay/list', params); },
    detail: function(id) { return request.get('/homestay/detail/' + id); },
    filterOptions: function() { return request.get('/filter-options'); },
    reviews: function(homestayId, page) { return request.get('/homestay/' + homestayId + '/reviews', { page: page || 1, pageSize: 20 }); }
  },
  bookApi: {
    preview: function(data) { return request.post('/booking/preview', data); },
    submit: function(data) { return request.post('/booking/submit', data); }
  },
  collectApi: {
    add: function(userId, homestayId) { return request.post('/collect', { userId: userId, homestayId: homestayId }); },
    remove: function(userId, homestayId) { return request.del('/collect/' + homestayId, { userId: userId }); },
    list: function(userId, page) { return request.get('/collect/list', { userId: userId, page: page || 1, pageSize: 50 }); }
  },
  reviewApi: {
    publish: function(data) { return request.post('/review', data); }
  }
};
