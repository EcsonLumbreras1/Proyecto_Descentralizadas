const { ethers } = require("hardhat");
require('dotenv').config();

async function main() {
    const contractAddress = process.env.PAGOS_CONTRACT_ADDRESS;

    if (!contractAddress) {
        console.error("Error: PAGOS_CONTRACT_ADDRESS no configurado");
        process.exit(1);
    }

    console.log("===========================================");
    console.log("FLUJO COMPLETO - CONTRATO PAGOS");
    console.log("===========================================\n");

    const Pagos = await ethers.getContractFactory("Pagos");
    const pagos = Pagos.attach(contractAddress);
    const [signer] = await ethers.getSigners();

    console.log("Contrato:", contractAddress);

    const cuentaA = await pagos.payees(0);
    const cuentaB = await pagos.payees(1);
    const shareA = await pagos.shares(cuentaA);
    const shareB = await pagos.shares(cuentaB);

    console.log("\nCuenta A:", cuentaA, "-", shareA.toString() + "%");
    console.log("Cuenta B:", cuentaB, "-", shareB.toString() + "%");

    console.log("\n=== BALANCE INICIAL ===");
    const balanceInicial = await pagos.getBalance();
    console.log("Balance del contrato:", ethers.formatEther(balanceInicial), "ETH");

    console.log("\n=== DEPOSITO 1 ===");
    const depositAmount1 = ethers.parseEther("0.01");
    console.log("Depositando", ethers.formatEther(depositAmount1), "ETH...");
    const depositTx1 = await pagos.connect(signer).deposit({ value: depositAmount1 });
    const depositReceipt1 = await depositTx1.wait();

    const depositEvent1 = depositReceipt1.logs.find(log => {
        try {
            const parsed = pagos.interface.parseLog(log);
            return parsed.name === 'Deposit';
        } catch {
            return false;
        }
    });

    if (depositEvent1) {
        const parsed = pagos.interface.parseLog(depositEvent1);
        console.log("Deposit ID:", parsed.args.depositId.toString());
        console.log("From:", parsed.args.sender);
        console.log("Amount:", ethers.formatEther(parsed.args.amount), "ETH");
    }
    console.log("TX:", depositTx1.hash);

    console.log("\n=== BALANCE DESPUES DEPOSITO 1 ===");
    const balanceDespues1 = await pagos.getBalance();
    console.log("Balance:", ethers.formatEther(balanceDespues1), "ETH");

    console.log("\n=== DEPOSITO 2 ===");
    const depositAmount2 = ethers.parseEther("0.005");
    console.log("Depositando", ethers.formatEther(depositAmount2), "ETH...");
    const depositTx2 = await pagos.connect(signer).deposit({ value: depositAmount2 });
    const depositReceipt2 = await depositTx2.wait();

    const depositEvent2 = depositReceipt2.logs.find(log => {
        try {
            const parsed = pagos.interface.parseLog(log);
            return parsed.name === 'Deposit';
        } catch {
            return false;
        }
    });

    if (depositEvent2) {
        const parsed = pagos.interface.parseLog(depositEvent2);
        console.log("Deposit ID:", parsed.args.depositId.toString());
        console.log("From:", parsed.args.sender);
        console.log("Amount:", ethers.formatEther(parsed.args.amount), "ETH");
    }
    console.log("TX:", depositTx2.hash);

    console.log("\n=== BALANCE ANTES DEL RELEASE ===");
    const balanceAntesRelease = await pagos.getBalance();
    console.log("Balance:", ethers.formatEther(balanceAntesRelease), "ETH");

    console.log("\n=== RELEASE DE FONDOS ===");
    console.log("Liberando fondos...");
    const releaseTx = await pagos.connect(signer).release();
    const releaseReceipt = await releaseTx.wait();

    const releaseEvent = releaseReceipt.logs.find(log => {
        try {
            const parsed = pagos.interface.parseLog(log);
            return parsed.name === 'Release';
        } catch {
            return false;
        }
    });

    if (releaseEvent) {
        const parsed = pagos.interface.parseLog(releaseEvent);
        console.log("Release ID:", parsed.args.releaseId.toString());
        console.log("Amount liberado:", ethers.formatEther(parsed.args.amount), "ETH");
    }
    console.log("TX:", releaseTx.hash);

    const montoA = (balanceAntesRelease * shareA) / 100n;
    const montoB = (balanceAntesRelease * shareB) / 100n;

    console.log("\n=== DISTRIBUCION ===");
    console.log("Cuenta A recibe:", ethers.formatEther(montoA), "ETH (80%)");
    console.log("Cuenta B recibe:", ethers.formatEther(montoB), "ETH (20%)");

    console.log("\n=== BALANCE FINAL ===");
    const balanceFinal = await pagos.getBalance();
    console.log("Balance:", ethers.formatEther(balanceFinal), "ETH");

    console.log("\n===========================================");
}

main().then(() => process.exit(0)).catch((error) => {
    console.error(error);
    process.exit(1);
});
