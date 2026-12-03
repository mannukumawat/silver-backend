'use strict';

const BaseRepository = require('./base.repository');
const { Order } = require('../models/order.model');

class OrderRepository extends BaseRepository {
  constructor() {
    super(Order);
  }

  findByUser(userId, paginationOptions = {}) {
    return this.paginate(
      { user: userId },
      {
        ...paginationOptions,
        sort: { createdAt: -1 },
        populate: [{ path: 'items.product', select: 'name images slug' }],
      }
    );
  }

  findByOrderNumber(orderNumber) {
    return Order.findOne({ orderNumber })
      .populate('user', 'name email phone')
      .populate('items.product', 'name images slug')
      .lean();
  }

  updateStatus(orderId, status, timelineEntry) {
    return Order.findByIdAndUpdate(
      orderId,
      {
        orderStatus: status,
        $push: { timeline: timelineEntry },
      },
      { new: true }
    ).lean();
  }

  getRevenueSummary(startDate, endDate) {
    return Order.aggregate([
      {
        $match: {
          paymentStatus: 'paid',
          createdAt: { $gte: startDate, $lte: endDate },
        },
      },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
          revenue: { $sum: '$amounts.total' },
          orders: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]);
  }

  getDashboardStats() {
    return Order.aggregate([
      {
        $facet: {
          totalRevenue: [
            { $match: { paymentStatus: 'paid' } },
            { $group: { _id: null, total: { $sum: '$amounts.total' } } },
          ],
          byStatus: [
            { $group: { _id: '$orderStatus', count: { $sum: 1 } } },
          ],
          todayOrders: [
            {
              $match: {
                createdAt: { $gte: new Date(new Date().setHours(0, 0, 0, 0)) },
              },
            },
            { $count: 'count' },
          ],
        },
      },
    ]);
  }
}

module.exports = new OrderRepository();
