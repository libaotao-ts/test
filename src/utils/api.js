import http from "./http";

// 开发用户id
const userid = 'b408ce75-5783-4409-bfe7-2e1db994ef4c'

// 获取首页数据
export const getHomeData = (params) => {
    return http.get('/v3/ai/characters' , {
        page: params.page,
        userId: userid,
    })
}

// 获取category character首页数据
export const getCategoryCharacter = (params) => {
    return http.get('/v3/ai/category' , {
        page: params.page,
        userId: userid,
        type: params.type
    })
}

// 获取explore character首页数据
export const getExploreCharacter = (params) => {
    return http.get('/v3/ai/explore' , {
        page: params.page,
        userId: userid,
    })
}

// 查询角色数据
export const queryCharacter = (params) => {
    return http.post('/v3/ai/characterGroups', {
        characterId: params, // 数组
    })
}

// 用户与角色对话
export const userChat = (params) => {
    return http.post('/v3/ai/chat' , {
        userId: userid,
        ...params
    })
}

// 获取模型列表
export const getModel = () => {
    return http.get('/v3/ai/models')
}

// 获取sku列表
export const getSku = () => {
    return http.post('/v3/ai/getProductSkus' , {
        userId: userid,
        ts: new Date().getTime()
    })
}

// 获取任务中心列表
export const getTask = () => {
    return http.post('/v3/ai/taskList' , {
        userId: userid,
    })
}

// 获取购买项配置
export const getStoreSetting = () => {
    return http.post('/v3/ai/remoteconfig')
}


