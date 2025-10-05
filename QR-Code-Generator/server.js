const express = require('express');
const path = require('path');
const cors = require('cors');
const helmet = require('helmet');
const compression = require('compression');
const morgan = require('morgan');
const Database = require('./database/db');
const { initializeDatabase } = require('./database/init');

const app = express();
const PORT = process.env.PORT || 3001;

// Initialize database instance
const db = new Database();

// Initialize database on startup
async function initServer() {
    try {
        // Initialize database with schema and sample data
        await initializeDatabase();
        
        // Connect to database
        await db.connect();
        
        console.log('Database initialized and connected successfully');
    } catch (error) {
        console.error('Error initializing server:', error);
        process.exit(1);
    }
}

// Middleware de segurança
app.use(helmet({
    contentSecurityPolicy: {
        directives: {
            defaultSrc: ["'self'"],
            styleSrc: ["'self'", "'unsafe-inline'", "https://cdn.jsdelivr.net", "https://cdnjs.cloudflare.com"],
            scriptSrc: ["'self'", "'unsafe-inline'", "https://cdn.jsdelivr.net"],
            imgSrc: ["'self'", "data:", "https:"],
            fontSrc: ["'self'", "https://cdnjs.cloudflare.com"],
            connectSrc: ["'self'"]
        }
    }
}));

// Middleware básico
app.use(cors());
app.use(compression());
app.use(morgan('combined'));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Servir arquivos estáticos
app.use(express.static(path.join(__dirname, 'public')));
app.use('/assets', express.static(path.join(__dirname, 'assets')));

// API Routes for SQLite Database

// Get all QR items with optional filters
app.get('/api/qr-items', async (req, res) => {
    try {
        const filters = {
            category: req.query.category,
            status: req.query.status,
            company: req.query.company,
            search: req.query.search
        };

        // Remove undefined filters
        Object.keys(filters).forEach(key => {
            if (!filters[key]) {
                delete filters[key];
            }
        });

        const items = await db.getAllItems(filters);
        res.json(items);
    } catch (error) {
        console.error('Error fetching QR items:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// Get QR item by code
app.get('/api/qr-items/:qrCode', async (req, res) => {
    try {
        const { qrCode } = req.params;
        const item = await db.getItemByQRCode(qrCode);
        
        if (!item) {
            return res.status(404).json({ error: 'QR item not found' });
        }
        
        res.json(item);
    } catch (error) {
        console.error('Error fetching QR item:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// Create new QR item
app.post('/api/qr-items', async (req, res) => {
    try {
        const qrData = req.body;
        
        // Validate required fields
        if (!qrData.qr_code || !qrData.name || !qrData.category) {
            return res.status(400).json({ 
                error: 'Missing required fields: qr_code, name, category' 
            });
        }

        // Check if QR code already exists
        const existingItem = await db.getItemByQRCode(qrData.qr_code);
        if (existingItem) {
            return res.status(409).json({ 
                error: 'QR code already exists' 
            });
        }

        const result = await db.insertItem(qrData);
        res.status(201).json(result);
    } catch (error) {
        console.error('Error creating QR item:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// Update QR item
app.put('/api/qr-items/:qrCode', async (req, res) => {
    try {
        const { qrCode } = req.params;
        const updates = req.body;
        
        // Check if item exists
        const existingItem = await db.getItemByQRCode(qrCode);
        if (!existingItem) {
            return res.status(404).json({ error: 'QR item not found' });
        }

        const result = await db.updateItem(qrCode, updates);
        
        if (result.changes === 0) {
            return res.status(404).json({ error: 'QR item not found or no changes made' });
        }
        
        res.json({ message: 'QR item updated successfully', changes: result.changes });
    } catch (error) {
        console.error('Error updating QR item:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// Delete QR item
app.delete('/api/qr-items/:qrCode', async (req, res) => {
    try {
        const { qrCode } = req.params;
        
        // Check if item exists
        const existingItem = await db.getItemByQRCode(qrCode);
        if (!existingItem) {
            return res.status(404).json({ error: 'QR item not found' });
        }

        const result = await db.deleteItem(qrCode);
        
        if (result.changes === 0) {
            return res.status(404).json({ error: 'QR item not found' });
        }
        
        res.json({ message: 'QR item deleted successfully', changes: result.changes });
    } catch (error) {
        console.error('Error deleting QR item:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// Get statistics
app.get('/api/statistics', async (req, res) => {
    try {
        const stats = await db.getStatistics();
        res.json(stats);
    } catch (error) {
        console.error('Error fetching statistics:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// Rota principal - serve a página inicial
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Rotas para os diferentes geradores
app.get('/qr-generator', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'qr-generator-enhanced.html'));
});

app.get('/vehicles', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'qr-generator-vehicles.html'));
});

app.get('/computers', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'qr-generator-computers.html'));
});

app.get('/mobile', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'qr-generator-mobile.html'));
});

// Rota para visualizar patrimônio por ID
app.get('/patrimonio/:id', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'patrimonio-view.html'));
});

app.get('/vehicle/:id', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'vehicle-view.html'));
});

app.get('/computer/:id', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'computer-view.html'));
});

app.get('/mobile/:id', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'mobile-view.html'));
});

// Data view route
app.get('/data-view', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'data-view.html'));
});

// API endpoints para dados dos itens
app.get('/api/item/:id', (req, res) => {
    const itemId = req.params.id;
    
    // Simulação de dados - em produção viria de uma base de dados
    const mockData = {
        id: itemId,
        name: 'Item de Exemplo',
        type: 'general',
        company: 'Instituto AreLuna',
        location: 'Sala 101',
        status: 'active',
        value: 1000.00,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
    };
    
    res.json(mockData);
});

// API para salvar dados de itens
app.post('/api/item', (req, res) => {
    const itemData = req.body;
    
    // Validação básica
    if (!itemData.name || !itemData.company || !itemData.location) {
        return res.status(400).json({
            error: 'Campos obrigatórios em falta',
            required: ['name', 'company', 'location']
        });
    }
    
    // Simular salvamento - em produção salvaria na base de dados
    const savedItem = {
        id: generateId(),
        ...itemData,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
    };
    
    res.status(201).json(savedItem);
});

// Função auxiliar para gerar IDs
function generateId() {
    return Math.random().toString(36).substr(2, 9);
}

// Middleware de tratamento de erros
app.use((err, req, res, next) => {
    console.error('Error:', err.stack);
    res.status(500).json({
        error: 'Algo deu errado!',
        message: process.env.NODE_ENV === 'development' ? err.message : 'Erro interno do servidor'
    });
});

// Middleware para rotas não encontradas
app.use((req, res) => {
    res.status(404).json({
        error: 'Rota não encontrada',
        message: `A rota ${req.originalUrl} não existe`
    });
});

// Graceful shutdown
process.on('SIGINT', async () => {
    console.log('\nShutting down server...');
    try {
        await db.close();
        console.log('Database connection closed');
        process.exit(0);
    } catch (error) {
        console.error('Error during shutdown:', error);
        process.exit(1);
    }
});

// Inicializar servidor
initServer().then(() => {
    app.listen(PORT, () => {
        console.log(`🚀 Servidor rodando em http://localhost:${PORT}`);
        console.log(`📊 Data view disponível em: http://localhost:${PORT}/data-view`);
        console.log(`🔗 QR Generator disponível em: http://localhost:${PORT}/qr-generator`);
        console.log(`📱 Veículos: http://localhost:${PORT}/vehicles`);
        console.log(`💻 Computadores: http://localhost:${PORT}/computers`);
        console.log(`📱 Dispositivos móveis: http://localhost:${PORT}/mobile`);
    });
});

process.on('SIGTERM', () => {
    console.log('SIGTERM signal received: closing HTTP server');
    server.close(() => {
        console.log('HTTP server closed');
    });
});

module.exports = app;