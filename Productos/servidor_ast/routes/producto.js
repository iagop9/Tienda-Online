//rutas para producto

const express = require('express');
const router = express.Router();
const Producto = require('../models/Producto')
const productController = require('../controllers/productoController');

//api productos
router.post('/', productController.createProduct);
router.get('/', productController.getProducts);

router.get('/search/byMarca', productController.searchProductsByMarca);
router.get('/search/byTipoGafa', productController.searchProductsByTipoGafa);

router.put('/:id', productController.updateProduct);
router.get('/:id', productController.getSingleProduct);
router.delete('/:id', productController.deleteProduct);
router.get('/:id', async (req, res) =>
{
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

module.exports  = router;