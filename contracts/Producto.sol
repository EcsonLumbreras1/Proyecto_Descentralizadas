pragma solidity ^0.8.0;

import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/security/ReentrancyGuard.sol";

contract Producto is Ownable, ReentrancyGuard {
    struct Product {
        uint id;
        string name;
        uint price;
        address seller;
        bool active;
    }

    uint public nextProductId;
    mapping(uint => Product) public products;
    mapping(address => uint[]) public purchases;

    event ProductAdded(uint id, string name, uint price, address seller);
    event ProductPurchased(uint id, address buyer, uint price);
    event Deposit(address indexed sender, uint amount);

    function addProduct(string memory _name, uint _price) external onlyOwner {
        require(_price > 0, "El precio debe ser mayor a 0");
        uint productId = nextProductId++;
        products[productId] = Product({
            id: productId,
            name: _name,
            price: _price,
            seller: msg.sender,
            active: true
        });
        emit ProductAdded(productId, _name, _price, msg.sender);
    }

    function buyProduct(uint _productId) external payable nonReentrant {
        Product storage product = products[_productId];
        require(product.active, "Producto no disponible");
        require(msg.value == product.price, "Monto incorrecto");

        emit Deposit(msg.sender, msg.value);

        purchases[msg.sender].push(_productId);
        emit ProductPurchased(_productId, msg.sender, product.price);
    }

    function disableProduct(uint _productId) external onlyOwner {
        products[_productId].active = false;
    }

    function getAllProducts() external view returns (Product[] memory) {
        Product[] memory all = new Product[](nextProductId);
        for (uint i = 0; i < nextProductId; i++) {
            all[i] = products[i];
        }
        return all;
    }

    function getProductById(uint _productId) external view returns (Product memory) {
        require(_productId < nextProductId, "Producto no existe");
        return products[_productId];
    }

    function buyMultipleProducts(uint[] memory _productIds) external payable nonReentrant {
        require(_productIds.length > 0, "Debe comprar al menos un producto");
        uint totalPrice = 0;
        for (uint i = 0; i < _productIds.length; i++) {
            Product storage product = products[_productIds[i]];
            require(product.active, "Producto no disponible");
            require(product.price > 0, "Producto no disponible o precio invalido");
            totalPrice += product.price;
        }
        require(msg.value == totalPrice, "Monto incorrecto");
        emit Deposit(msg.sender, msg.value);
        for (uint i = 0; i < _productIds.length; i++) {
            purchases[msg.sender].push(_productIds[i]);
            emit ProductPurchased(_productIds[i], msg.sender, products[_productIds[i]].price);
        }
    }
}
