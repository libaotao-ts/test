import axios from 'axios';
import CryptoJS from 'crypto-js';
import dialogService from '@/hook/dialogService';
import { useSettingStore } from '@/store/notPresist/index.js';

// 加密密钥和 IV
const AICHAT_CRYPTO_KEY = 'df8h67b19e1d102c';
const AICHAT_CRYPTO_IV = 'dc8f671e91k10el2';

// AES 加密函数
const encryptData = (data) => {
    let dataToEncrypt;
    if (typeof data === 'string') {
        dataToEncrypt = data;
    } else {
        dataToEncrypt = JSON.stringify(data);
    }
    const encrypted = CryptoJS.AES.encrypt(
        dataToEncrypt,
        CryptoJS.enc.Utf8.parse(AICHAT_CRYPTO_KEY),
        {
            iv: CryptoJS.enc.Utf8.parse(AICHAT_CRYPTO_IV),
            mode: CryptoJS.mode.CBC,
            padding: CryptoJS.pad.Pkcs7,
        }
    );
    return encrypted.toString();
};

// AES 解密函数
const decryptData = (encryptedText) => {
    const decrypted = CryptoJS.AES.decrypt(
        encryptedText,
        CryptoJS.enc.Utf8.parse(AICHAT_CRYPTO_KEY),
        {
            iv: CryptoJS.enc.Utf8.parse(AICHAT_CRYPTO_IV),
            mode: CryptoJS.mode.CBC,
            padding: CryptoJS.pad.Pkcs7,
        }
    );
    return JSON.parse(decrypted.toString(CryptoJS.enc.Utf8));
};


const service = axios.create({
    // https://talk.aichat100.com // 正式域名
    baseURL: 'http://devs.aiplus2.com:8800', // 测试域名
    timeout: 10000,
});

// 请求拦截器
service.interceptors.request.use(
    (config) => {
        // 添加自定义请求头
        // config.headers['x-uuid'] = 'your-uuid';
        config.headers['x-client-time'] = new Date().toISOString();
        config.headers['x-build-type'] = 'web-debug';
        config.headers['x-app-version'] = '1.11';
        config.headers['x-bundle-id'] = 'com.aismart.chat';

        // 对 POST 请求的 data 进行加密
        // if (config.method === 'post' && config.data) {
        //     config.data = encryptData(config.data);
        //     config.headers['Content-Type'] = 'text/plain';
        // }

        // 对 GET 请求的 params 进行加密
        // if (config.method === 'get' && config.params) {
        //     config.params = Object.keys(config.params).reduce((acc, key) => {
        //         acc[key] = encryptData(config.params[key]);
        //         return acc;
        //     }, {});
        // }

        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

// 响应拦截器
// service.interceptors.response.use(
//     (response) => {
//         对响应数据进行解密
//         if (typeof response.data === 'string') {
//             response.data = decryptData(response.data);
//         }
//         return response;
//     },
//     (error) => {
//         return Promise.reject(error);
//     }
// );

service.interceptors.response.use(
    async (response) => {
        try {
            // 启用解密逻辑
            // if (typeof response.data === 'string') {
            //     response.data = decryptData(response.data);
            // }
            return response;
        } catch (e) {
            dialogService({
                title: 'Something Went Wrong',
                message: 'There is a problem with the network, please refresh the page or click again',
                type: 'fail',
                confirmText: 'OK',
            })
            return Promise.reject(e);
        }
    },
    (error) => {
        console.log(1111);
        const setStore = useSettingStore();
        console.log(setStore.hasError);
        
        if (!setStore.hasError) {
            setStore.hasError = true;
            const res = dialogService({
                title: 'Something Went Wrong',
                message: 'There is a problem with the network, please refresh the page or click again',
                type: 'fail',
                confirmText: 'OK',
            })

            if (res) {
                setStore.hasError = false;
            }
        }
    }
);

const http = {
    get: (url, params) => {
        return new Promise((resolve, reject) => {
            service
                .get(url, { params })
                .then((response) => resolve(response.data))
                .catch((error) => reject(error));
        });
    },
    post: (url, data) => {
        return new Promise((resolve, reject) => {
            service
                .post(url, data)
                .then((response) => resolve(response.data))
                .catch((error) => reject(error));
        });
    },
    put: (url, data) => {
        return new Promise((resolve, reject) => {
            service
                .put(url, data)
                .then((response) => resolve(response.data))
                .catch((error) => reject(error));
        });
    },
    delete: (url, params) => {
        return new Promise((resolve, reject) => {
            service
                .delete(url, { params })
                .then((response) => resolve(response.data))
                .catch((error) => reject(error));
        });
    },
};

export default http;