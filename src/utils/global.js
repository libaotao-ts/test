// 将action字符串转成对象
export const parseActionParams = (url) => {
    const params = { action: '' };
    const actionMatch = url.match(/^aichat:\/\/([^\/?#]+)/);
    if (actionMatch) {
        params.action = decodeURIComponent(actionMatch[1]);
    }
    const regex = /[?&]([^&=]+)=([^&]*)/g;
    let match;
    while ((match = regex.exec(url)) !== null) {
        const key = decodeURIComponent(match[1].replace(/\+/g, ' '));
        const value = decodeURIComponent(match[2].replace(/\+/g, ' '));
        params[key] = value;
    }
    return params;
};

