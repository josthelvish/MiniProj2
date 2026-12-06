// Compatibilidade do Vue CLI 4 (webpack 4) com Node.js 17+ (OpenSSL 3).
// O webpack 4 usa o algoritmo "md4", que o OpenSSL 3 deixou de suportar
// (erro ERR_OSSL_EVP_UNSUPPORTED). Os pedidos de "md4" passam a usar "sha256".
// Funciona em macOS, Linux e Windows, sem variáveis de ambiente.
const crypto = require("crypto");
const originalCreateHash = crypto.createHash;
crypto.createHash = (algorithm, options) =>
  originalCreateHash(algorithm === "md4" ? "sha256" : algorithm, options);

module.exports = {
  devServer: {
    // A API corre na 8080; o front-end fica fixo na 8081.
    port: 8081,
    // Servidor e recarregamento automático (sockjs) em localhost, em vez do IP da rede
    // local, que muda quando o computador muda de rede.
    host: "localhost"
  }
};
