const { pool } = require('../db-config');

const User = {
  async findByEmail(email) {
    try {
      const [rows] = await pool.query(
        'SELECT * FROM users WHERE email = ?', 
        [email]
      );
      return rows[0] || null;
    } catch (error) {
      console.error('Error finding user by email:', error);
      throw error;
    }
  },

  async verifyPassword(email, password) {
    try {
      const user = await this.findByEmail(email);
      if (!user) return false;
      
      const bcrypt = require('bcrypt');
      return await bcrypt.compare(password, user.password);
    } catch (error) {
      console.error('Error verifying password:', error);
      throw error;
    }
  },

  async create(userData) {
    try {
      const { username, email, password, first_name, last_name, phone, address } = userData;
      const bcrypt = require('bcrypt');
      const hashedPassword = await bcrypt.hash(password, 10);
      
      const [result] = await pool.query(
        `INSERT INTO users 
        (username, email, password, first_name, last_name, phone, address)
        VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [username, email, hashedPassword, first_name, last_name, phone, address]
      );
      
      return result.insertId;
    } catch (error) {
      console.error('Error creating user:', error);
      throw error;
    }
  }
};

module.exports = User;