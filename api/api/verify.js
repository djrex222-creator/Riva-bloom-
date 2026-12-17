const crypto = require('crypto');
module.exports = (req, res) => {
  const { razorpay_order_id: o, razorpay_payment_id: p, razorpay_signature: s } = req.body || {};
  const e = crypto.createHmac('sha256', process.env.RAZORPAY_KEY_SECRET).update(o + '|' + p).digest('hex');
  res.status(e === s ? 200 : 400).json({ success: e === s });
};
