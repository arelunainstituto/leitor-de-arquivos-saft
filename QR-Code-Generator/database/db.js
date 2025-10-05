const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.join(__dirname, 'qr_generator.db');

class Database {
    constructor() {
        this.db = null;
    }

    connect() {
        return new Promise((resolve, reject) => {
            this.db = new sqlite3.Database(dbPath, (err) => {
                if (err) {
                    console.error('Error connecting to database:', err.message);
                    reject(err);
                } else {
                    console.log('Connected to SQLite database');
                    resolve();
                }
            });
        });
    }

    close() {
        return new Promise((resolve, reject) => {
            if (this.db) {
                this.db.close((err) => {
                    if (err) {
                        console.error('Error closing database:', err.message);
                        reject(err);
                    } else {
                        console.log('Database connection closed');
                        resolve();
                    }
                });
            } else {
                resolve();
            }
        });
    }

    // Get all QR items with optional filters
    async getAllItems(filters = {}) {
        return new Promise((resolve, reject) => {
            let query = 'SELECT * FROM qr_items WHERE 1=1';
            const params = [];

            // Apply filters
            if (filters.category) {
                query += ' AND category = ?';
                params.push(filters.category);
            }
            if (filters.status) {
                query += ' AND status = ?';
                params.push(filters.status);
            }
            if (filters.company) {
                query += ' AND company = ?';
                params.push(filters.company);
            }
            if (filters.search) {
                query += ' AND (name LIKE ? OR description LIKE ? OR qr_code LIKE ?)';
                const searchTerm = `%${filters.search}%`;
                params.push(searchTerm, searchTerm, searchTerm);
            }

            query += ' ORDER BY created_at DESC';

            this.db.all(query, params, (err, rows) => {
                if (err) {
                    console.error('Error fetching items:', err.message);
                    reject(err);
                } else {
                    resolve(rows);
                }
            });
        });
    }

    // Get item by QR code
    async getItemByQRCode(qrCode) {
        return new Promise((resolve, reject) => {
            const query = 'SELECT * FROM qr_items WHERE qr_code = ?';
            this.db.get(query, [qrCode], (err, row) => {
                if (err) {
                    console.error('Error fetching item by QR code:', err.message);
                    reject(err);
                } else {
                    resolve(row);
                }
            });
        });
    }

    // Insert new QR item
    async insertItem(item) {
        return new Promise((resolve, reject) => {
            const query = `
                INSERT INTO qr_items (
                    qr_code, name, description, category, status, location, responsible,
                    company, department, acquisition_date, warranty_expiry, maintenance_date,
                    value, supplier, serial_number, model, brand, observations
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            `;

            const params = [
                item.qr_code, item.name, item.description, item.category, item.status || 'active',
                item.location, item.responsible, item.company, item.department,
                item.acquisition_date, item.warranty_expiry, item.maintenance_date,
                item.value, item.supplier, item.serial_number, item.model, item.brand,
                item.observations
            ];

            this.db.run(query, params, function(err) {
                if (err) {
                    console.error('Error inserting item:', err.message);
                    reject(err);
                } else {
                    resolve({ id: this.lastID, qr_code: item.qr_code });
                }
            });
        });
    }

    // Update QR item
    async updateItem(qrCode, updates) {
        return new Promise((resolve, reject) => {
            const fields = [];
            const params = [];

            // Build dynamic update query
            Object.keys(updates).forEach(key => {
                if (updates[key] !== undefined && key !== 'qr_code') {
                    fields.push(`${key} = ?`);
                    params.push(updates[key]);
                }
            });

            if (fields.length === 0) {
                resolve({ changes: 0 });
                return;
            }

            // Add updated_at timestamp
            fields.push('updated_at = CURRENT_TIMESTAMP');
            params.push(qrCode);

            const query = `UPDATE qr_items SET ${fields.join(', ')} WHERE qr_code = ?`;

            this.db.run(query, params, function(err) {
                if (err) {
                    console.error('Error updating item:', err.message);
                    reject(err);
                } else {
                    resolve({ changes: this.changes });
                }
            });
        });
    }

    // Delete QR item
    async deleteItem(qrCode) {
        return new Promise((resolve, reject) => {
            const query = 'DELETE FROM qr_items WHERE qr_code = ?';
            this.db.run(query, [qrCode], function(err) {
                if (err) {
                    console.error('Error deleting item:', err.message);
                    reject(err);
                } else {
                    resolve({ changes: this.changes });
                }
            });
        });
    }

    // Get statistics
    async getStatistics() {
        return new Promise((resolve, reject) => {
            const queries = {
                total: 'SELECT COUNT(*) as count FROM qr_items',
                active: 'SELECT COUNT(*) as count FROM qr_items WHERE status = "active"',
                maintenance: 'SELECT COUNT(*) as count FROM qr_items WHERE status = "maintenance"',
                inactive: 'SELECT COUNT(*) as count FROM qr_items WHERE status = "inactive"',
                categories: 'SELECT category, COUNT(*) as count FROM qr_items GROUP BY category',
                companies: 'SELECT company, COUNT(*) as count FROM qr_items GROUP BY company'
            };

            const stats = {};
            let completed = 0;
            const total = Object.keys(queries).length;

            Object.keys(queries).forEach(key => {
                if (key === 'categories' || key === 'companies') {
                    this.db.all(queries[key], (err, rows) => {
                        if (err) {
                            console.error(`Error fetching ${key}:`, err.message);
                            reject(err);
                        } else {
                            stats[key] = rows;
                            completed++;
                            if (completed === total) {
                                resolve(stats);
                            }
                        }
                    });
                } else {
                    this.db.get(queries[key], (err, row) => {
                        if (err) {
                            console.error(`Error fetching ${key}:`, err.message);
                            reject(err);
                        } else {
                            stats[key] = row.count;
                            completed++;
                            if (completed === total) {
                                resolve(stats);
                            }
                        }
                    });
                }
            });
        });
    }
}

module.exports = Database;