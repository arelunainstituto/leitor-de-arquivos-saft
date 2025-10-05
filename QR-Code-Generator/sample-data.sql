-- Dados Modelo para Teste do Sistema QR Code Generator
-- Execute este script no SQL Editor do Supabase

INSERT INTO qr_items (
  id, 
  name, 
  category, 
  company, 
  location, 
  status, 
  value, 
  brand, 
  model, 
  serial_number, 
  purchase_date, 
  warranty_date, 
  description, 
  created_at
) VALUES 

-- EQUIPAMENTOS GERAIS --
('550e8400-e29b-41d4-a716-446655440001', 'Notebook Dell Inspiron 15', 'Geral', 'Instituto AreLuna', 'Sala 101 - Administração', 'Ativo', 1299.99, 'Dell', 'Inspiron 15 3000', 'DL2024001', '2024-01-15', '2026-01-15', 'Notebook para uso administrativo com Windows 11', NOW()),

('550e8400-e29b-41d4-a716-446655440002', 'Impressora HP LaserJet Pro', 'Geral', 'ProStoral', 'Laboratório Principal', 'Ativo', 299.99, 'HP', 'LaserJet Pro M404n', 'HP2024002', '2024-02-10', '2025-02-10', 'Impressora laser monocromática para documentos', NOW()),

('550e8400-e29b-41d4-a716-446655440003', 'Mesa de Escritório Executiva', 'Geral', 'Pinklegion', 'Sala da Diretoria', 'Ativo', 599.99, 'Tok&Stok', 'Executive Pro', 'TS2024003', '2024-01-20', NULL, 'Mesa executiva em madeira com gavetas', NOW()),

('550e8400-e29b-41d4-a716-446655440013', 'Cadeira Ergonômica Herman Miller', 'Geral', 'Vespasian Ventures', 'Escritório CEO', 'Ativo', 1199.99, 'Herman Miller', 'Aeron Classic', 'HM2024013', '2024-03-10', '2034-03-10', 'Cadeira ergonômica premium para executivos', NOW()),

-- VEÍCULOS --
('550e8400-e29b-41d4-a716-446655440004', 'Volkswagen Polo 1.6', 'Veículo', 'Nuvens Autóctones', 'Garagem Sede', 'Ativo', 18500.00, 'Volkswagen', 'Polo', '12-AB-34', '2020-03-15', '2025-03-15', 'Veículo para deslocações comerciais', NOW()),

('550e8400-e29b-41d4-a716-446655440005', 'Ford Transit Van', 'Veículo', 'Papagaio Fotogénico', 'Estacionamento Externo', 'Manutenção', 25000.00, 'Ford', 'Transit Custom', '56-CD-78', '2019-07-22', '2024-07-22', 'Carrinha para transporte de equipamentos fotográficos', NOW()),

('550e8400-e29b-41d4-a716-446655440014', 'BMW X3 xDrive20d', 'Veículo', 'Instituto AreLuna', 'Garagem VIP', 'Ativo', 45000.00, 'BMW', 'X3 xDrive20d', '90-EF-12', '2023-06-20', '2026-06-20', 'SUV executivo para deslocações da direção', NOW()),

-- COMPUTADORES --
('550e8400-e29b-41d4-a716-446655440006', 'iMac 24" M1', 'Computador', 'Instituto AreLuna', 'Sala de Design', 'Ativo', 1599.99, 'Apple', 'iMac 24"', 'IMAC2024006', '2024-03-01', '2025-03-01', 'Computador para design gráfico e edição', NOW()),

('550e8400-e29b-41d4-a716-446655440007', 'PC Gaming Custom', 'Computador', 'Pinklegion', 'Sala de Desenvolvimento', 'Ativo', 2299.99, 'Custom Build', 'Gaming Rig Pro', 'PC2024007', '2024-02-28', '2026-02-28', 'PC para desenvolvimento e testes de jogos', NOW()),

('550e8400-e29b-41d4-a716-446655440015', 'MacBook Pro 16" M3 Max', 'Computador', 'Papagaio Fotogénico', 'Estúdio de Edição', 'Ativo', 3999.99, 'Apple', 'MacBook Pro 16"', 'MBP2024015', '2024-04-15', '2025-04-15', 'Laptop profissional para edição de vídeo 4K', NOW()),

-- DISPOSITIVOS MÓVEIS --
('550e8400-e29b-41d4-a716-446655440008', 'iPhone 15 Pro', 'Móvel', 'ProStoral', 'Direção Clínica', 'Ativo', 1199.99, 'Apple', 'iPhone 15 Pro', 'IP2024008', '2024-04-10', '2025-04-10', 'Smartphone para comunicações executivas', NOW()),

('550e8400-e29b-41d4-a716-446655440009', 'iPad Air 5ª Geração', 'Móvel', 'Nuvens Autóctones', 'Sala de Reuniões', 'Ativo', 699.99, 'Apple', 'iPad Air', 'IPAD2024009', '2024-03-20', '2025-03-20', 'Tablet para apresentações e reuniões', NOW()),

('550e8400-e29b-41d4-a716-446655440016', 'Samsung Galaxy S24 Ultra', 'Móvel', 'Vespasian Ventures', 'Departamento Financeiro', 'Ativo', 1399.99, 'Samsung', 'Galaxy S24 Ultra', 'SG2024016', '2024-02-25', '2026-02-25', 'Smartphone Android para aplicações empresariais', NOW()),

-- EQUIPAMENTOS EM MANUTENÇÃO --
('550e8400-e29b-41d4-a716-446655440010', 'Projetor Epson', 'Geral', 'Papagaio Fotogénico', 'Armazém', 'Manutenção', 899.99, 'Epson', 'EB-X41', 'EP2024010', '2023-11-15', '2024-11-15', 'Projetor para apresentações - em reparação', NOW()),

('550e8400-e29b-41d4-a716-446655440017', 'Ar Condicionado Daikin', 'Geral', 'ProStoral', 'Sala de Espera', 'Manutenção', 1299.99, 'Daikin', 'FTXS35K', 'DK2024017', '2023-05-10', '2028-05-10', 'Sistema de climatização - manutenção preventiva', NOW()),

-- EQUIPAMENTOS INATIVOS --
('550e8400-e29b-41d4-a716-446655440011', 'Servidor Dell PowerEdge', 'Computador', 'Instituto AreLuna', 'Sala de Servidores', 'Inativo', 3499.99, 'Dell', 'PowerEdge T340', 'SRV2024011', '2022-05-10', '2025-05-10', 'Servidor antigo - substituído por cloud', NOW()),

('550e8400-e29b-41d4-a716-446655440018', 'Fax Brother Antigo', 'Geral', 'Nuvens Autóctones', 'Arquivo Morto', 'Inativo', 199.99, 'Brother', 'FAX-2840', 'BR2024018', '2018-03-05', '2021-03-05', 'Equipamento obsoleto - substituído por email', NOW()),

-- EQUIPAMENTOS RECENTES (2024) --
('550e8400-e29b-41d4-a716-446655440012', 'Câmara Canon EOS R6', 'Geral', 'Papagaio Fotogénico', 'Estúdio Principal', 'Ativo', 2899.99, 'Canon', 'EOS R6 Mark II', 'CN2024012', '2024-04-25', '2026-04-25', 'Câmara profissional para sessões fotográficas', NOW()),

('550e8400-e29b-41d4-a716-446655440019', 'Monitor LG UltraWide 34"', 'Computador', 'Pinklegion', 'Sala de Design UX', 'Ativo', 599.99, 'LG', '34WN80C-B', 'LG2024019', '2024-05-01', '2027-05-01', 'Monitor ultrawide para design e desenvolvimento', NOW()),

('550e8400-e29b-41d4-a716-446655440020', 'Drone DJI Mavic 3', 'Geral', 'Papagaio Fotogénico', 'Equipamentos Especiais', 'Ativo', 1999.99, 'DJI', 'Mavic 3 Classic', 'DJI2024020', '2024-05-15', '2025-05-15', 'Drone profissional para fotografia aérea', NOW());

-- Verificar dados inseridos
SELECT 
  COUNT(*) as total_items,
  category,
  company,
  status
FROM qr_items 
GROUP BY category, company, status
ORDER BY company, category, status;