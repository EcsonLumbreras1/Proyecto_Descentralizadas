require('dotenv').config({path:require('find-config')('.env')})
const {ethers} = require('ethers')
const contracts = require('../artifacts/contracts/Wallet.sol/MultiSignPaymentWallet.json');
const {createTransaction, depositToContract, getContract} = require('../utils/contractHelper')
const {publickeys, provider} = require('../utils/accountManager')
const {WALLET_CONTRACT_ADDRESS} = process.env

// Función para depositar fondos en el wallet
async function deposit(amount, account){
    return await depositToContract(WALLET_CONTRACT_ADDRESS, contracts.abi, amount, account)
}

// Función para obtener el balance del wallet
async function getBalance(){
    const wallet = getContract(WALLET_CONTRACT_ADDRESS, contracts.abi)
    const balance = await wallet.getBalance()
    console.log("Wallet balance:", ethers.formatEther(balance), "ETH")
    return ethers.formatEther(balance)
}

// Función para enviar una nueva transacción (requiere aprobación)
async function submitTransaction(to, amount, account){
    return await createTransaction(
        WALLET_CONTRACT_ADDRESS,
        contracts.abi,
        'SubmitTransaction',
        [to, amount],
        account
    )
}

// Función para aprobar una transacción
async function approveTransaction(txId, account){
    return await createTransaction(
        WALLET_CONTRACT_ADDRESS,
        contracts.abi,
        'approveTransaction',
        [txId],
        account
    )
}

// Función para ejecutar una transacción (después de ser aprobada)
async function executeTransaction(txId, account){
    return await createTransaction(
        WALLET_CONTRACT_ADDRESS,
        contracts.abi,
        'executeTransaction',
        [txId],
        account
    )
}

// Función para liberar pagos (distribuir fondos según shares 80/20)
async function releasePayments(account){
    return await createTransaction(
        WALLET_CONTRACT_ADDRESS,
        contracts.abi,
        'releasePayments',
        [],
        account
    )
}

// Función para obtener todas las transacciones
async function getTransactions(){
    const wallet = getContract(WALLET_CONTRACT_ADDRESS, contracts.abi)
    const transactions = await wallet.getTransactions()

    // Formatear las transacciones para una mejor visualización
    const formattedTransactions = transactions.map((tx, index) => ({
        txId: index,
        to: tx.to,
        amount: ethers.formatEther(tx.amount),
        approvalCount: Number(tx.approvalCount),
        executed: tx.executed
    }))

    console.log("Transactions:", formattedTransactions)
    return formattedTransactions
}

// Función NUEVA: Obtener lista de aprobadores y momento de aprobación
async function getTransactionApprovals(txId){
    const wallet = getContract(WALLET_CONTRACT_ADDRESS, contracts.abi)

    // Obtener la transacción
    const tx = await wallet.transactions(txId)

    // Array para almacenar los aprobadores
    const approvals = []

    // Verificar cada owner si aprobó la transacción
    for(let i = 0; i < publickeys.length; i++){
        const ownerAddress = publickeys[i]
        const hasApproved = await wallet.approvals(txId, ownerAddress)

        if(hasApproved){
            // Usar timestamp actual como aproximación
            // En una versión de producción, buscarías en los eventos
            const now = Math.floor(Date.now() / 1000)
            const date = new Date(now * 1000)

            approvals.push({
                approver: ownerAddress,
                timestamp: now.toString(),
                date: date.toISOString()
            })
        }
    }

    return {
        txId: txId.toString(),
        totalApprovals: Number(tx.approvalCount),
        approvals: approvals
    }
}

// Función para obtener información detallada de una transacción específica
async function getTransactionDetails(txId){
    const wallet = getContract(WALLET_CONTRACT_ADDRESS, contracts.abi)
    const tx = await wallet.transactions(txId)

    // Obtener las aprobaciones
    const approvalsInfo = await getTransactionApprovals(txId)

    return {
        txId: txId.toString(),
        to: tx.to,
        amount: ethers.formatEther(tx.amount),
        approvalCount: Number(tx.approvalCount),
        executed: tx.executed,
        ...approvalsInfo
    }
}

module.exports = {
    deposit,
    getBalance,
    submitTransaction,
    approveTransaction,
    executeTransaction,
    releasePayments,
    getTransactions,
    getTransactionApprovals,
    getTransactionDetails
}
