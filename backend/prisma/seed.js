const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');
const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Iniciando seed...');

  // Admin
  const adminHash = await bcrypt.hash('admin123', 10);
  const admin = await prisma.usuario.upsert({
    where: { email: 'admin@unishop.co' },
    update: {},
    create: { nombre: 'Carlos Administrador', email: 'admin@unishop.co', password: adminHash, rol: 'ADMIN', telefono: '3001234567' },
  });

  // Cliente
  const clienteHash = await bcrypt.hash('cliente123', 10);
  await prisma.usuario.upsert({
    where: { email: 'laura@unishop.co' },
    update: {},
    create: { nombre: 'Laura Martínez', email: 'laura@unishop.co', password: clienteHash, rol: 'CLIENTE', telefono: '3109876543' },
  });

  // Tienda
  const tienda = await prisma.tienda.upsert({
    where: { adminId: admin.id },
    update: {},
    create: { nombre: 'Sazón Universitario', descripcion: 'Comida casera y bebidas naturales en el campus', ubicacion: 'Bloque 10, primer piso', adminId: admin.id },
  });

  // Productos
  const productos = [
    { nombre: 'Bandeja paisa', descripcion: 'Bandeja completa con arroz, frijoles y carne', precio: 14000, stock: 3, stockMinimo: 5, categoria: 'COMIDA' },
    { nombre: 'Jugo natural naranja', descripcion: 'Jugo fresco de naranja 350ml', precio: 4500, stock: 9, stockMinimo: 10, categoria: 'BEBIDAS' },
    { nombre: 'Café tinto', descripcion: 'Tinto negro o con leche', precio: 2000, stock: 20, stockMinimo: 5, categoria: 'BEBIDAS' },
    { nombre: 'Almuerzo del día', descripcion: 'Sopa + seco + jugo', precio: 12000, stock: 8, stockMinimo: 5, categoria: 'COMIDA' },
    { nombre: 'Empanada de pipián', descripcion: 'Empanada frita tradicional', precio: 2500, stock: 15, stockMinimo: 10, categoria: 'COMIDA' },
  ];

  for (const p of productos) {
    const prod = await prisma.producto.create({ data: { ...p, precio: p.precio, tiendaId: tienda.id } });
    await prisma.movimiento.create({
      data: { tipo: 'ENTRADA', cantidad: p.stock, descripcion: 'Stock inicial seed', productoId: prod.id },
    });
  }

  // Gastos del mes
  await prisma.gasto.createMany({
    data: [
      { concepto: 'Ingredientes semana', monto: 18000, categoria: 'INSUMOS', adminId: admin.id },
      { concepto: 'Domicilio moto', monto: 4000, categoria: 'TRANSPORTE', adminId: admin.id },
      { concepto: 'Empaques y bolsas', monto: 8000, categoria: 'MATERIALES', adminId: admin.id },
    ],
  });

  console.log('✅ Seed completado exitosamente');
  console.log('📧 Admin: admin@unishop.co / admin123');
  console.log('📧 Cliente: laura@unishop.co / cliente123');
}

main().catch(console.error).finally(() => prisma.$disconnect());
