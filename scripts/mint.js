const { ethers } = require("hardhat");
require('dotenv').config();

async function main() {
    const walletAddress = process.env.WALLET_CONTRACT_ADDRESS;

    if (!walletAddress) {
        console.error("Error: WALLET_CONTRACT_ADDRESS no configurado");
        process.exit(1);
    }

    console.log("===========================================");
    console.log("EJERCICIO EXTRA - COMPRA MULTIPLE");
    console.log("===========================================\n");

    const Wallet = await ethers.getContractFactory("MultiSignPaymentWallet");
    const wallet = Wallet.attach(walletAddress);
    const [signer] = await ethers.getSigners();

    console.log("Contrato Wallet:", walletAddress);
    console.log("Comprador:", signer.address);

    const nextProductId = await wallet.nextProductId();
    console.log("\nProductos existentes:", nextProductId.toString());

    if (nextProductId == 0n) {
        console.log("\n=== AGREGANDO PRODUCTOS ===");

        const tx1 = await wallet.addProduct("Laptop", ethers.parseEther("0.001"));
        await tx1.wait();
        console.log("Producto 1: Laptop - 0.001 ETH");

        const tx2 = await wallet.addProduct("Mouse", ethers.parseEther("0.0005"));
        await tx2.wait();
        console.log("Producto 2: Mouse - 0.0005 ETH");

        const tx3 = await wallet.addProduct("Teclado", ethers.parseEther("0.0008"));
        await tx3.wait();
        console.log("Producto 3: Teclado - 0.0008 ETH");
    }

    console.log("\n=== PRODUCTOS DISPONIBLES ===");
    const productos = await wallet.getAllProducts();
    for(let i = 0; i < productos.length; i++) {
        console.log(`ID ${i}: ${productos[i].name} - ${ethers.formatEther(productos[i].price)} ETH - Activo: ${productos[i].active}`);
    }

    console.log("\n=== COMPRA MULTIPLE ===");
    const productIds = [0, 1, 2];
    const totalPrice = ethers.parseEther("0.0023");

    console.log("Comprando productos:", productIds);
    console.log("Total a pagar:", ethers.formatEther(totalPrice), "ETH");

    const buyTx = await wallet.buyMultipleProducts(productIds, { value: totalPrice });
    const buyReceipt = await buyTx.wait();

    console.log("\n=== RESULTADO ===");
    console.log("TX:", buyTx.hash);

    let purchaseCount = 0;
    for (const log of buyReceipt.logs) {
        try {
            const parsed = wallet.interface.parseLog(log);
            if (parsed.name === 'ProductPurchased') {
                purchaseCount++;
                console.log(`Compra ${purchaseCount}: Producto ID ${parsed.args.id} por ${ethers.formatEther(parsed.args.price)} ETH`);
            }
        } catch {}
    }

    console.log("\nTotal productos comprados:", purchaseCount);
    console.log("\n===========================================");
}

main().then(() => process.exit(0)).catch((error) => {
    console.error(error);
    process.exit(1);
});
