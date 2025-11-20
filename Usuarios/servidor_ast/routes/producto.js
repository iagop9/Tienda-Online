const express = require('express');
const router = express.Router();
const Producto = require('../models/Producto');
const productController = require('../controllers/productoController');
const Usuario = require('../models/Usuario');

// API productos
router.post('/', productController.createUsuario); 

router.get('/rol/:userId', productController.getUsuarios);

//router.get('/rol/:id', productController.answerUserType);

//router.get('/search/byMarca', productController.searchProductsByMarca);
router.get('/search/byRol', productController.searchProductsByRol);

router.delete('/:id', productController.deleteUsuario);

// Obtener un usuario por su ID
router.get('/usuarios/:id', async (req, res) => {
  try {
    const usuario = await Usuario.findById(req.params.id);
    if (!usuario) {
      return res.status(404).json({ message: 'Usuario no encontrado' });
    }
    res.json(usuario);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Ruta para obtener el rol del usuario
router.get('/usuarios/rol/:id', async (req, res) => {
    try {
      const usuario = await Usuario.findById(req.params.id);
      if (!usuario) return res.status(404).json({ message: 'Usuario no encontrado' });
      res.json({ rol: usuario.rol }); // Enviar solo el rol
    } catch (error) {
      res.status(500).json({ message: error.message });
    }
  });

//Al arrancar

router.get('/', productController.getInitialList);
  

module.exports = router;
