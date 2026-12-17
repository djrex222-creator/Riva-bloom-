const Razorpay = require('razorpay');
const P = require('../products.json');
module.exports = async (req, res) => {
  if (req.method !== 'POST') return res.status(405).end();
  const { cart, customer: c } = req.body || {};
  let total = 0, items = [];
  for (const i of cart || []) {
    const p = P.find(x => x.id === i.id);
    const q = Math.min(Math.max(parseInt(i.qty) || 1, 1), 10);
    if (!p) return res.status(400).json({ error: 'bad item' });
    total += p.price * q;
    items.push(`${p.name} ${i.size} x${q}`);
  }
  if (!total || !c) return res.status(400).json({ error: 'empty' });
  const rz = new Razorpay({ key_id: process.env.RAZORPAY_KEY_ID, key_secret: process.env.RAZORPAY_KEY_SECRET });
  try {
    const o = await rz.orders.create({
      amount: total * 100, currency: 'INR', receipt: 'rb_' + Date.now(),
      notes: {
        name: c.name, phone: c.phone, email: c.email,
        address: `${c.address}, ${c.city}, ${c.state} ${c.pincode}`.slice(0, 250),
        items: items.join('; ').slice(0, 250)
      }
    });
    res.json({ id: o.id, amount: o.amount, key: process.env.RAZORPAY_KEY_ID });
  } catch (e) { res.status(500).json({ error: 'order failed' }); }
};
