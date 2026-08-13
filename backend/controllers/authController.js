import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { User } from '../models/index.js';

const signToken = (user) =>
  jwt.sign(
    {
      userId: String(user._id),
      username: user.username,
      role: user.role,
      baseId: user.base_id ? String(user.base_id) : null,
    },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '24h' }
  );

export const login = async (req, res) => {
  try {
    const { username, password } = req.body;
    if (!username || !password) {
      return res.status(400).json({ message: 'Username and password are required.' });
    }

    const user = await User.findOne({ username }).populate('base_id', 'name');
    if (!user) {
      return res.status(401).json({ message: 'Invalid credentials.' });
    }

    const valid = await bcrypt.compare(password, user.password_hash);
    if (!valid) {
      return res.status(401).json({ message: 'Invalid credentials.' });
    }

    const token = signToken(user);
    return res.status(200).json({
      token,
      user: {
        id: String(user._id),
        username: user.username,
        role: user.role,
        baseId: user.base_id ? String(user.base_id._id || user.base_id) : null,
        baseName: user.base_id?.name || null,
      },
    });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
};

export const me = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).populate('base_id', 'name');
    if (!user) {
      return res.status(404).json({ message: 'User not found.' });
    }
    return res.status(200).json({
      id: String(user._id),
      username: user.username,
      role: user.role,
      baseId: user.base_id ? String(user.base_id._id || user.base_id) : null,
      baseName: user.base_id?.name || null,
    });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
};
