const express = require('express');
const router = express.Router();
const productoController = require('../controllers/producto');

router.post('/add', async (req, res) => {
    try {
        const { name, price, account } = req.body;
        const receipt = await productoController.addProduct(name, price, account);
        res.json({ success: true, receipt });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

router.post('/buy', async (req, res) => {
    try {
        const { productId, price, account } = req.body;
        const receipt = await productoController.buyProduct(productId, price, account);
        res.json({ success: true, receipt });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

router.post('/disable', async (req, res) => {
    try {
        const { productId, account } = req.body;
        const receipt = await productoController.disableProduct(productId, account);
        res.json({ success: true, receipt });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

router.get('/', async (req, res) => {
    try {
        const products = await productoController.getAllProducts();
        res.json({ success: true, products });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;
