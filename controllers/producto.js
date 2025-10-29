require('dotenv').config({path:require('find-config')('.env')})
const {ethers} = require('ethers')
const contracts = require('../artifacts/contracts/Producto.sol/Producto.json');
const {createTransaction,getContract} = require('../utils/contractHelper')
const {PRODUCTO_CONTRACT_ADDRESS} = process.env

async function addProduct(name, price, account) {
    return await createTransaction(PRODUCTO_CONTRACT_ADDRESS, contracts.abi, 'addProduct', [name, price], account)
}

async function buyProduct(productId, price, account) {
    const etherInterface = new ethers.Interface(contracts.abi)
    const {provider, getWallet, getPublicKey} = require('../utils/accountManager')
    const wallet = getWallet(account)
    const publickeys = getPublicKey(account)
    const nonce = await provider.getTransactionCount(publickeys, 'latest')
    const gasPrice = (await provider.getFeeData()).gasPrice
    const network = await provider.getNetwork()
    const tx = {
        from: publickeys,
        to: PRODUCTO_CONTRACT_ADDRESS,
        nonce: nonce,
        gasPrice,
        chainId: network.chainId,
        value: ethers.parseEther(price.toString()),
        data: etherInterface.encodeFunctionData('buyProduct', [productId])
    }
    tx.gasLimit = await provider.estimateGas(tx)
    const signTx = await wallet.signTransaction(tx)
    const receipt = await provider.broadcastTransaction(signTx)
    await receipt.wait()
    return receipt
}

async function disableProduct(productId, account) {
    return await createTransaction(PRODUCTO_CONTRACT_ADDRESS, contracts.abi, 'disableProduct', [productId], account)
}

async function getAllProducts() {
    const producto = getContract(PRODUCTO_CONTRACT_ADDRESS, contracts.abi)
    const products = await producto.getAllProducts()
    return products.map(p => ({
        id: p.id.toString(),
        name: p.name,
        price: p.price.toString(),
        seller: p.seller,
        active: p.active
    }))
}

module.exports = {
    addProduct,
    buyProduct,
    disableProduct,
    getAllProducts
}
