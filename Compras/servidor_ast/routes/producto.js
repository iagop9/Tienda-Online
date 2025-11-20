const express = require('express');
const router = express.Router();
const Producto = require('../models/Producto');
const Pedido = require('../models/Pedido');
const productController = require('../controllers/productoController');
const mongoose = require('mongoose');

const USERS_API = 'http://localhost:6002/api/users';

// API de pedidos
router.get('/pedidos/cliente/:idCliente', async (req, res) => {

  const { idCliente } = req.params;
  const userId = req.query.userId || idCliente;
  if (!userId) {
    return res.status(400).json({ msg: 'Falta userId en query string' });
  }

  try {
    // 1) Consultar rol en microservicio usuarios
    const url = `${USERS_API}/usuarios/rol/${encodeURIComponent(userId)}`;
    const resp = await fetch(url);
    if (!resp.ok) return res.status(500).json({ msg: 'Error al consultar rol de usuario' });

    const data = await resp.json();
    if (data.rol !== 'Cliente') {
      return res.status(403).json({ msg: 'No autorizado' });
    }

    // 2) Obtengo solo los pedidos de este cliente + lookup a Producto
    const pedidos = await Pedido.aggregate([
      // FILTRO por idCliente
      {
        $match: {
          idCliente: new mongoose.Types.ObjectId(idCliente)
        }
      },
      // JOIN con la colección de productos
      {
        $lookup: {
          from: 'Producto',           // nombre de la colección en Mongo
          localField: 'idProducto',   // campo en Pedido
          foreignField: '_id',        // campo en Producto
          as: 'productoInfo'
        }
      },
      { $unwind: {
        path: '$productoInfo',
        preserveNullAndEmptyArrays: true
      } },  // desenrollar array
      // SÓLO expongo los campos que me interesan
      {
        $project: {
          _id: 1,
          idCliente: 1,
          nombreComprador: 1,
          cantidadCompra: 1,
          direccion: 1,
          fecha: 1,
          marca:       '$productoInfo.marca',
          tipoGafa:    '$productoInfo.tipoGafa',
        }
      }
    ]);

    return res.json(pedidos);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: error.message });
  }
});


router.get('/pedidos/search/byNombre', productController.searchProductsByNombre);
router.get('/pedidos', productController.getPedidos);
router.post('/pedidos', productController.buyProduct);
router.put('/pedidos/:id', productController.updatePedido);
router.delete('/pedidos/:id', productController.deletePedido);

// Búsquedas de productos
router.get('/search/byMarca', productController.searchProductsByMarca);
router.get('/search/byTipoGafa', productController.searchProductsByTipoGafa);



// CRUD de productos
router.post('/', productController.createProduct);
router.get('/', productController.getProducts);
router.put('/:id', productController.updateProduct);
router.delete('/:id', productController.deleteProduct);

router.get('/:id', async (req, res) => {
  try {
    const product = await Producto.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ message: 'Producto no encontrado' });
    }
    res.json(product);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
