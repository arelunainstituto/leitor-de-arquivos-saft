const sqlite3 = require('sqlite3').verbose();
const path = require('path');

// Database file path
const dbPath = path.join(__dirname, 'qr_generator.db');

// Create and initialize database
function initializeDatabase() {
    return new Promise((resolve, reject) => {
        const db = new sqlite3.Database(dbPath, (err) => {
            if (err) {
                console.error('Error opening database:', err.message);
                reject(err);
                return;
            }
            console.log('Connected to SQLite database');
        });

        // Create qr_items table
        const createTableSQL = `
            CREATE TABLE IF NOT EXISTS qr_items (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                qr_code TEXT UNIQUE NOT NULL,
                name TEXT NOT NULL,
                description TEXT,
                category TEXT NOT NULL,
                status TEXT NOT NULL DEFAULT 'active',
                location TEXT,
                responsible TEXT,
                company TEXT,
                department TEXT,
                acquisition_date DATE,
                warranty_expiry DATE,
                maintenance_date DATE,
                value DECIMAL(10,2),
                supplier TEXT,
                serial_number TEXT,
                model TEXT,
                brand TEXT,
                observations TEXT,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
            )
        `;

        db.run(createTableSQL, (err) => {
            if (err) {
                console.error('Error creating table:', err.message);
                reject(err);
                return;
            }
            console.log('Table qr_items created successfully');

            // Insert sample data
            insertSampleData(db)
                .then(() => {
                    db.close((err) => {
                        if (err) {
                            console.error('Error closing database:', err.message);
                            reject(err);
                        } else {
                            console.log('Database initialized successfully');
                            resolve();
                        }
                    });
                })
                .catch(reject);
        });
    });
}

// Insert sample data
function insertSampleData(db) {
    return new Promise((resolve, reject) => {
        const sampleData = [
            {
                qr_code: 'QR001',
                name: 'Computador Desktop Dell',
                description: 'Computador para uso administrativo',
                category: 'Informática',
                status: 'active',
                location: 'Sala 101',
                responsible: 'João Silva',
                company: 'Instituto AreLuna',
                department: 'TI',
                acquisition_date: '2023-01-15',
                warranty_expiry: '2026-01-15',
                value: 2500.00,
                supplier: 'Dell Brasil',
                serial_number: 'DL123456789',
                model: 'OptiPlex 3090',
                brand: 'Dell'
            },
            {
                qr_code: 'QR002',
                name: 'Impressora HP LaserJet',
                description: 'Impressora laser monocromática',
                category: 'Equipamento',
                status: 'active',
                location: 'Recepção',
                responsible: 'Maria Santos',
                company: 'Pinklegion',
                department: 'Administrativo',
                acquisition_date: '2023-03-20',
                warranty_expiry: '2025-03-20',
                value: 800.00,
                supplier: 'HP Brasil',
                serial_number: 'HP987654321',
                model: 'LaserJet Pro M404n',
                brand: 'HP'
            },
            {
                qr_code: 'QR003',
                name: 'Veículo Fiat Uno',
                description: 'Veículo para transporte interno',
                category: 'Veículo',
                status: 'active',
                location: 'Garagem',
                responsible: 'Carlos Oliveira',
                company: 'Vespasian Ventures',
                department: 'Logística',
                acquisition_date: '2022-06-10',
                maintenance_date: '2024-01-15',
                value: 45000.00,
                supplier: 'Fiat Concessionária',
                serial_number: 'FIAT2022001',
                model: 'Uno Way 1.0',
                brand: 'Fiat'
            },
            {
                qr_code: 'QR004',
                name: 'Notebook Lenovo ThinkPad',
                description: 'Notebook para trabalho remoto',
                category: 'Informática',
                status: 'active',
                location: 'Home Office',
                responsible: 'Ana Costa',
                company: 'Papagaio Fotogénico',
                department: 'Marketing',
                acquisition_date: '2023-08-05',
                warranty_expiry: '2026-08-05',
                value: 3200.00,
                supplier: 'Lenovo Brasil',
                serial_number: 'LN456789123',
                model: 'ThinkPad E14',
                brand: 'Lenovo'
            },
            {
                qr_code: 'QR005',
                name: 'Mesa de Escritório',
                description: 'Mesa executiva em madeira',
                category: 'Mobiliário',
                status: 'active',
                location: 'Sala Diretoria',
                responsible: 'Roberto Lima',
                company: 'Nuvens Autóctones',
                department: 'Diretoria',
                acquisition_date: '2023-02-28',
                value: 1200.00,
                supplier: 'Móveis Executivos Ltda',
                serial_number: 'ME789456123',
                model: 'Executive Premium',
                brand: 'MóveisExec'
            },
            {
                qr_code: 'QR006',
                name: 'Smartphone Samsung Galaxy',
                description: 'Celular corporativo',
                category: 'Dispositivo Móvel',
                status: 'active',
                location: 'Portátil',
                responsible: 'Fernanda Rocha',
                company: 'ProStoral',
                department: 'Vendas',
                acquisition_date: '2023-11-12',
                warranty_expiry: '2025-11-12',
                value: 1800.00,
                supplier: 'Samsung Brasil',
                serial_number: 'SM321654987',
                model: 'Galaxy A54',
                brand: 'Samsung'
            },
            {
                qr_code: 'QR007',
                name: 'Projetor Epson',
                description: 'Projetor para apresentações',
                category: 'Equipamento',
                status: 'maintenance',
                location: 'Sala de Reuniões',
                responsible: 'Paulo Mendes',
                company: 'Instituto AreLuna',
                department: 'Treinamento',
                acquisition_date: '2022-09-15',
                maintenance_date: '2024-01-20',
                value: 2200.00,
                supplier: 'Epson Brasil',
                serial_number: 'EP147258369',
                model: 'PowerLite X41+',
                brand: 'Epson'
            },
            {
                qr_code: 'QR008',
                name: 'Ar Condicionado Split',
                description: 'Sistema de climatização',
                category: 'Equipamento',
                status: 'active',
                location: 'Sala Principal',
                responsible: 'Técnico HVAC',
                company: 'Pinklegion',
                department: 'Manutenção',
                acquisition_date: '2023-04-10',
                warranty_expiry: '2028-04-10',
                maintenance_date: '2024-01-10',
                value: 1500.00,
                supplier: 'Clima Frio Ltda',
                serial_number: 'AC963852741',
                model: 'Split Inverter 12000 BTUs',
                brand: 'Midea'
            },
            {
                qr_code: 'QR009',
                name: 'Cadeira Ergonômica',
                description: 'Cadeira de escritório ergonômica',
                category: 'Mobiliário',
                status: 'active',
                location: 'Estação de Trabalho 5',
                responsible: 'Equipe RH',
                company: 'Vespasian Ventures',
                department: 'Recursos Humanos',
                acquisition_date: '2023-07-22',
                value: 650.00,
                supplier: 'Ergonomia Plus',
                serial_number: 'ER741852963',
                model: 'Comfort Pro',
                brand: 'ErgoChair'
            },
            {
                qr_code: 'QR010',
                name: 'Tablet iPad Air',
                description: 'Tablet para apresentações móveis',
                category: 'Dispositivo Móvel',
                status: 'active',
                location: 'Portátil',
                responsible: 'Equipe Comercial',
                company: 'Papagaio Fotogénico',
                department: 'Comercial',
                acquisition_date: '2023-10-05',
                warranty_expiry: '2025-10-05',
                value: 2800.00,
                supplier: 'Apple Brasil',
                serial_number: 'IP852741963',
                model: 'iPad Air 5ª Geração',
                brand: 'Apple'
            }
        ];

        const insertSQL = `
            INSERT OR IGNORE INTO qr_items (
                qr_code, name, description, category, status, location, responsible,
                company, department, acquisition_date, warranty_expiry, maintenance_date,
                value, supplier, serial_number, model, brand
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `;

        let completed = 0;
        const total = sampleData.length;

        sampleData.forEach((item) => {
            db.run(insertSQL, [
                item.qr_code, item.name, item.description, item.category, item.status,
                item.location, item.responsible, item.company, item.department,
                item.acquisition_date, item.warranty_expiry, item.maintenance_date,
                item.value, item.supplier, item.serial_number, item.model, item.brand
            ], (err) => {
                if (err) {
                    console.error('Error inserting sample data:', err.message);
                } else {
                    completed++;
                    if (completed === total) {
                        console.log(`${total} sample records inserted successfully`);
                        resolve();
                    }
                }
            });
        });
    });
}

module.exports = { initializeDatabase, dbPath };