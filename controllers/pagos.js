require('dotenv').config({path:require('find-config')('.env')})
const {ethers} = require('ethers')
const contracts = require('../artifacts/contracts/Pagos.sol/Pagos.json');
const {createTransaction,depositToContract,getContract} = require('../utils/contractHelper')
const {PAGOS_CONTRACT_ADDRESS} = process.env
 
async function deposit(amount,account){
    return await depositToContract(PAGOS_CONTRACT_ADDRESS,contracts.abi,amount,account)
}
async function release(account)
{
    return await createTransaction(PAGOS_CONTRACT_ADDRESS,contracts.abi,'release',[],account)
}
async function getBalance()
{
    const pagos = getContract(PAGOS_CONTRACT_ADDRESS,contracts.abi)
    const balance = await pagos.getBalance()
    console.log("contract balance:",ethers.formatEther(balance))
    return balance
}
module.exports=
{
    deposit,release,getBalance
}