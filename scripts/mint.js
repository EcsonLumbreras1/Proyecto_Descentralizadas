const { ethers } = require("hardhat");
require('dotenv').config();

async function main() {
    if (!process.env.NFT_CONTRACT_ADDRESS) {
        console.error("Error: NFT_CONTRACT_ADDRESS no configurado");
        process.exit(1);
    }

    const NFT = await ethers.getContractFactory("NFTClase");
    const nft = NFT.attach(process.env.NFT_CONTRACT_ADDRESS);

    const recipient = process.env.PUBLIC_KEY;
    const tokenURI = "ipfs://TU_CID_AQUI/metadata.json";

    console.log("Minteando NFT...");
    console.log("Destinatario:", recipient);
    console.log("Token URI:", tokenURI);

    const tx = await nft.mintNFT(recipient, tokenURI);
    await tx.wait();

    console.log("NFT Minteado exitosamente!");
    console.log("Transaction hash:", tx.hash);
}

main().then(() => process.exit(0)).catch((error) => {
    console.error(error);
    process.exit(1);
});
