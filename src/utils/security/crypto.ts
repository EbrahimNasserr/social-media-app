import CryptoJS from "crypto-js";

const encrypt = (text: string , secretKey: string) => {
  return CryptoJS.AES.encrypt(text, secretKey).toString();
};

const decrypt = (text: string , secretKey: string) => {
  return CryptoJS.AES.decrypt(text, secretKey).toString(CryptoJS.enc.Utf8);
};

export { encrypt, decrypt };