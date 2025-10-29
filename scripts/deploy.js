const { ethers } = require("hardhat")

async function main() {
    const Producto = await ethers.getContractFactory("Producto")
    const producto = await Producto.deploy()

    await producto.waitForDeployment()

    console.log("Contract deployed successfully!")
    console.log("Contract Address:", producto.target)
}

main().then(()=>process.exit(0)).catch((error)=>{
    console.error("Deployment failed:", error);
    process.exit(1)
})