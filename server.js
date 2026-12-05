const express = require('express');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// Middlewares
app.use(cors());
app.use(express.json());
// Servir los archivos estáticos de la carpeta 'Public'
app.use(express.static(path.join(__dirname, 'Public')));

// Base de datos simulada en memoria
let productos = [
    {
        id: 1,
        nombre: "Smartphone Galaxy S26",
        categoria: "Smartphones",
        precio: 16899,
        stock: 8,
        specs: "6.8\" AMOLED 120Hz • 256GB • Cámara 200MP",
        imagen: "http://localhost:3000/galaxy-s26.avif"

    },
    {
        id: 2,
        nombre: "Audífonos Studio ANC",
        categoria: "Audio",
        precio: 4200,
        stock: 12,
        specs: "Cancelación Activa de Ruido • 40h Batería",
        imagen: "http://localhost:3000/audifonos-anc.jpg"
    },
    {
        id: 3,
        nombre: "Teclado Mecánico RGB",
        categoria: "Accesorios",
        precio: 1850,
        stock: 15,
        specs: "Switches Red • Aluminio • Inalámbrico",
        imagen: "http://localhost:3000/teclado-rgb.avif"
    },
    // --- LAPTOPS LENOVO ---
    {
        id: 4,
        nombre: "Lenovo ThinkPad E14 Gen 6",
        categoria: "Laptops",
        precio: 16800,
        stock: 7,
        specs: "AMD Ryzen 7 • 16GB RAM • 512GB SSD • 14\" FHD",
        imagen: "http://localhost:3000/thinkpad-e14.jpg"
    },
    {
        id: 5,
        nombre: "Lenovo Legion Slim 5",
        categoria: "Laptops",
        precio: 27900,
        stock: 4,
        specs: "Ryzen 7 • 16GB RAM • 1TB SSD • RTX 4060 • 165Hz",
        imagen: "http://localhost:3000/legion-slim5.avif"
    },
    // --- IMPRESORAS EPSON ---
    {
    id: 6,
    nombre: "Epson EcoTank L3250",
    categoria: "Impresoras",
    precio: 4350,
    stock: 10,
    specs: "Multifuncional • Sistema de Tinta Continua • Wi-Fi",
    imagen: "http://localhost:3000/epson-l3250.jpg.webp ",
    },  
    {
        id: 7,
        nombre: "Epson EcoTank L5590",
        categoria: "Impresoras",
        precio: 7200,
        stock: 6,
        specs: "ADF • Impresión Dúplex • Wi-Fi • Ethernet • Fax",
        imagen: "http://localhost:3000/epson-l5590.png"
    },
    // --- MONITORES LENOVO ---
    {
        id: 8,
        nombre: "Lenovo L24i-4A 24\"",
        categoria: "Monitores",
        precio: 2890,
        stock: 9,
        specs: "23.8\" IPS FHD • 100Hz • 1ms • HDMI / VGA",
        imagen: "http://localhost:3000/monitor-l24i.avif"
    },
];

const cupones = {
    "TECH10": 0.10,
    "BIENVENIDO20": 0.20
};

let ordenes = [];

// RUTA 1: Obtener todos los productos (con filtro opcional)
app.get('/api/productos', (req, res) => {
    const { categoria, buscar } = req.query;
    let resultado = [...productos];

    if (categoria && categoria !== 'Todas') {
        resultado = resultado.filter(p => p.categoria === categoria);
    }
    if (buscar) {
        const termino = buscar.toLowerCase();
        resultado = resultado.filter(p => 
            p.nombre.toLowerCase().includes(termino) || 
            p.specs.toLowerCase().includes(termino)
        );
    }
    res.json(resultado);
});

// RUTA 2: Validar cupón de descuento
app.post('/api/cupon', (req, res) => {
    const { codigo } = req.body;
    const descuento = cupones[codigo?.toUpperCase()];
    
    if (descuento) {
        res.json({ valido: true, descuento });
    } else {
        res.status(400).json({ valido: false, mensaje: "Cupón no válido" });
    }
});

// RUTA 3: Procesar compra (Checkout) y actualizar stock
app.post('/api/checkout', (req, res) => {
    const { cliente, carrito, total } = req.body;

    if (!carrito || carrito.length === 0) {
        return res.status(400).json({ error: "El carrito está vacío" });
    }

    // Verificar y descontar stock
    for (let item of carrito) {
        const prodDB = productos.find(p => p.id === item.id);
        if (!prodDB || prodDB.stock < item.cantidad) {
            return res.status(400).json({ 
                error: `Stock insuficiente para ${item.nombre}` 
            });
        }
    }

    carrito.forEach(item => {
        const prodDB = productos.find(p => p.id === item.id);
        prodDB.stock -= item.cantidad;
    });

    const nuevaOrden = {
        ordenId: `ORD-${Date.now()}`,
        fecha: new Date().toISOString(),
        cliente,
        items: carrito,
        total
    };

    ordenes.push(nuevaOrden);
    console.log("Nueva orden registrada:", nuevaOrden);

    res.status(201).json({
        mensaje: "Compra procesada con éxito",
        orden: nuevaOrden
    });
});

app.listen(PORT, () => {
    console.log(`Servidor corriendo en http://localhost:${PORT}`);
});