require('dotenv').config({path:require('find-config')('.env')})
const { ethers } = require("hardhat")

async function deployPagos(){
    console.log("Deploying Pagos contract...")
    const publicKeys = process.env.PUBLIC_KEYS.split(',')
    const payees = [publicKeys[0], publicKeys[1]]
    const shares = [80, 20]

    const Pagos = await ethers.getContractFactory("Pagos")
    const pagos = await Pagos.deploy(payees, shares)
    await pagos.waitForDeployment()

    console.log("Pagos desplegado:", pagos.target)
    console.log("Gas:", (await pagos.deploymentTransaction().wait()).gasUsed.toString())
    return pagos.target
}

async function deployWallet(){
    console.log("\nDeploying Wallet contract...")
    const [signer] = await ethers.getSigners()
    const publicKeys = process.env.PUBLIC_KEYS.split(',')

    const owners = [signer.address]
    const requiredApprovals = 1
    const payees = [publicKeys[0], publicKeys[1]]
    const shares = [80, 20]

    const Wallet = await ethers.getContractFactory("MultiSignPaymentWallet")
    const wallet = await Wallet.deploy(owners, requiredApprovals, payees, shares)
    await wallet.waitForDeployment()

    console.log("Wallet desplegado:", wallet.target)
    console.log("Gas:", (await wallet.deploymentTransaction().wait()).gasUsed.toString())
    return wallet.target
}

async function main(){
    const pagosAddr = await deployPagos()
    const walletAddr = await deployWallet()

    console.log("\n=== RESUMEN ===")
    console.log("PAGOS_CONTRACT_ADDRESS=" + pagosAddr)
    console.log("WALLET_CONTRACT_ADDRESS=" + walletAddr)
}

main().then(()=>process.exit(0)).catch((error)=>{
    console.error("Error:", error)
    process.exit(1)
})
