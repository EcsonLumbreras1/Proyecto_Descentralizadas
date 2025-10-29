require('dotenv').config({path:require('find-config')('.env')})
const { ethers } = require("hardhat")

async function main(){
    console.log("Deploying Pagos contract con distribucion 80/20...")

    const publicKeys = process.env.PUBLIC_KEYS.split(',')
    const cuentaA = publicKeys[0]
    const cuentaB = publicKeys[1]

    const payees = [cuentaA, cuentaB]
    const shares = [80, 20]

    console.log("\nConfiguracion:")
    console.log("Cuenta A:", cuentaA, "- 80%")
    console.log("Cuenta B:", cuentaB, "- 20%")

    const Pagos = await ethers.getContractFactory("Pagos")
    const pagos = await Pagos.deploy(payees, shares)

    await pagos.waitForDeployment()

    const deployTx = pagos.deploymentTransaction()
    const receipt = await deployTx.wait()

    console.log("\nContrato desplegado exitosamente!")
    console.log("Direccion del contrato:", pagos.target)
    console.log("Gas utilizado:", receipt.gasUsed.toString())
    console.log("\nAgrega esto a tu .env:")
    console.log(`PAGOS_CONTRACT_ADDRESS=${pagos.target}`)
}

main().then(()=>process.exit(0)).catch((error)=>{
    console.error("Error:", error)
    process.exit(1)
})