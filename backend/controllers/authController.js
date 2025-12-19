const User = require('../models/User');
const jwt = require('jsonwebtoken');
const { getIO } = require('../socket'); // TAMBAHAN

exports.register = async (req, res) => {
  try {
    const { username, email, password } = req.body;

    const existingUser = await User.findOne({ 
      where: { email } 
    });

    if (existingUser) {
      return res.status(400).json({ message: 'User already exists' });
    }

    const user = await User.create({
      username,
      email,
      password
    });

    const token = jwt.sign(
      { userId: user.id },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.status(201).json({
      message: 'User registered successfully',
      token,
      user: {
        id: user.id,
        username: user.username,
        email: user.email
      }
    });

    // NOTIFIKASI SOCKET.IO
    try {
      const io = getIO();
      io.emit('notification', {
        type: 'register',
        emoji: '🆕',
        message: `🆕 User baru terdaftar: ${user.username}`,
        data: { id: user.id, email: user.email },
        createdAt: new Date().toISOString()
      });
    } catch (e) {
      console.log('Socket emit error (register):', e.message);
    }

  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ where: { email } });

    if (!user) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }

    const isMatch = await user.comparePassword(password);

    if (!isMatch) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }

    const token = jwt.sign(
      { userId: user.id },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.json({
      message: 'Login successful',
      token,
      user: {
        id: user.id,
        username: user.username,
        email: user.email
      }
    });

    // NOTIFIKASI LOGIN
    try {
      const io = getIO();
      io.emit('notification', {
        type: 'login',
        emoji: '➡️',
        message: `➡️ User login: ${user.username}`,
        data: { id: user.id },
        createdAt: new Date().toISOString()
      });
    } catch (e) {
      console.log('Socket emit error (login):', e.message);
    }

  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};
