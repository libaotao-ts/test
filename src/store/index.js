import { createPinia } from "pinia";
import localForage from 'localforage';

const pinia = createPinia();

// 部分持久化到indexDB
// const createSpecificPersistencePlugin = (storeIds = []) => {
//     return ({ store }) => {
//         if (!storeIds.includes(store.$id)) {
//             return;
//         }

//         let isStateLoaded = false;

//         localForage.getItem(store.$id).then((data) => {
//             if (data) {
//                 const state = JSON.parse(data);
//                 Object.assign(store.$state, state);
//             }
//             isStateLoaded = true;
//         }).catch((error) => {
//             console.error(`Error loading state for store ${store.$id}:`, error);
//         });

//         store.$subscribe((mutation, state) => {
//             if (isStateLoaded) {
//                 localForage.setItem(store.$id, JSON.stringify(state)).catch((error) => {
//                     console.error(`Error saving state for store ${store.$id}:`, error);
//                 });
//             }
//         });
//     };
// };

const createSpecificPersistencePlugin = (storeIds = []) => {
    return ({ store }) => {
        if (!storeIds.includes(store.$id)) return;

        // 增加加载状态标识[3](@ref)
        store.$isHydrated = false;
        const hydratePromise = localForage.getItem(store.$id)
            .then(data => {
                if (data) store.$patch(JSON.parse(data));
                store.$isHydrated = true;
            })
            .catch(error => {
                console.error(`加载 ${store.$id} 失败:`, error);
                store.$isHydrated = true; // 确保流程继续
            });

        // 暴露 hydration 状态[6](@ref)
        store.$hydrate = () => hydratePromise;

        // 增强订阅逻辑[7](@ref)
        let pendingUpdate = null;
        store.$subscribe((mutation, state) => {
            if (!store.$isHydrated) {
                pendingUpdate = state;
                return;
            }

            localForage.setItem(store.$id, JSON.stringify(state))
                .catch(error => console.error(`保存 ${store.$id} 失败:`, error));
        });

        // 处理初始化时的待更新状态
        hydratePromise.then(() => {
            if (pendingUpdate) {
                localForage.setItem(store.$id, JSON.stringify(pendingUpdate));
            }
        });
    };
};

const partialPersistencePlugin = createSpecificPersistencePlugin(['main', 'info']);
pinia.use(partialPersistencePlugin);

export default pinia;
