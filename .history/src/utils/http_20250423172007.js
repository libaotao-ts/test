import axios from 'axios';
import dialogService from '@/hook/dialogService';
import { useSettingStore } from '@/store/notPresist/index.js';

const service = axios.create({
    // baseURL: 'http://devs.aiplus2.com:8800', // 测试域名
    baseURL: 'https://talk.aichat100.com', // 正式域名
    timeout: 60000,
});

// 获取当前时区偏移量
const timezoneOffset = new Date().getTimezoneOffset();

// 请求拦截器
service.interceptors.request.use(
    (config) => {
        // 添加自定义请求头
        // config.headers['x-uuid'] = 'your-uuid';
        config.headers['x-client-time'] = new Date().toISOString();
        config.headers['x-build-type'] = 'web-debug';
        config.headers['x-app-version'] = '1.10.0';
        config.headers['x-bundle-id'] = 'com.aismart.chat';
        config.headers['x-timezone'] = timezoneOffset;

        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

service.interceptors.response.use(
    async (response) => {
        try {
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
    async (error) => {
        // const res = dialogService({
        //     title: 'Something Went Wrong',
        //     message: 'There is a problem with the network, please refresh the page or click again',
        //     type: 'fail',
        //     confirmText: 'OK',
        // })

        // res.then(() => {
        //     window.location.reload(true);
        // })

        const originalRequest = error.config;

        // 1. 判断是否为超时错误（关键特征）
        const isTimeout = error.code === 'ECONNABORTED' &&
            error.message.includes('timeout');

        // 2. 配置重试策略（默认全局参数）
        const maxRetry = originalRequest.retry || 3; // 最大重试次数[2,4](@ref)
        const retryDelay = originalRequest.retryDelay || 1000; // 重试间隔(ms)
        originalRequest.__retryCount = originalRequest.__retryCount || 0;

        // 3. 满足条件时触发重试
        if (isTimeout && originalRequest.__retryCount < maxRetry) {
            originalRequest.__retryCount += 1;

            // 延迟重试（避免瞬时压力）
            await new Promise(resolve => setTimeout(resolve, retryDelay));

            return service(originalRequest); // 重新发起原始请求[6](@ref)
        }

        // 4. 最终失败处理
        const res = await dialogService({
            title: 'Something Went Wrong',
            message: 'Network error, please refresh or try again',
            type: 'fail',
            confirmText: 'OK'
        });

        res.then(() => window.location.reload(true));
        return Promise.reject(error);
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