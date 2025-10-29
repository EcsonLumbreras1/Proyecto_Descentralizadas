// SPDX-License-Identifier: MIT
pragma solidity >=0.8.0 <0.9.0;

import "@openzeppelin/contracts/token/ERC721/ERC721.sol";
import "@openzeppelin/contracts/utils/Counters.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

contract NFTClase is ERC721, Ownable {
    using Counters for Counters.Counter;
    Counters.Counter private _tokenIds;

    mapping(uint256 => string) private _tokenURIs;
    string private _baseURIextended;

    constructor() ERC721("NFTaco", "NFTaco") {}

    function setBaseURI(string memory baseUri) external onlyOwner {
        _baseURIextended = baseUri;
    }

    function _setTokenURI(uint256 tokenId, string memory tokenURI_) internal virtual {
        require(_ownerOf(tokenId) != address(0), "ERC721META: URI set of nonexistent token");
        _tokenURIs[tokenId] = tokenURI_;
    }

    function _baseURI() internal view virtual override returns (string memory) {
        return _baseURIextended;
    }

    function tokenURI(uint256 tokenId) public view virtual override returns (string memory) {
        require(_ownerOf(tokenId) != address(0), "ERC721META: URI query for nonexistent token");

        string memory tokenURI_ = _tokenURIs[tokenId];
        string memory base = _baseURI();

        if (bytes(base).length == 0) {
            return tokenURI_;
        }
        if (bytes(tokenURI_).length > 0) {
            return string(abi.encodePacked(base, tokenURI_));
        }
        return string(abi.encodePacked(base, Strings.toString(tokenId)));
    }

    function mintNFT(address recipient, string memory tokenURI_) public onlyOwner returns (uint256) {
        _tokenIds.increment();
        uint256 newItemId = _tokenIds.current();
        _mint(recipient, newItemId);
        _setTokenURI(newItemId, tokenURI_);
        return newItemId;
    }
}
