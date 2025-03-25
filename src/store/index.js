import { createPinia } from "pinia";
import localForage from 'localforage';

const pinia = createPinia();

// 部分持久化
const createSpecificPersistencePlugin = (storeIds = []) => {
    return ({ store }) => {
        if (!storeIds.includes(store.$id)) {
            return;
        }

        let isStateLoaded = false;

        localForage.getItem(store.$id).then((data) => {
            if (data) {
                const state = JSON.parse(data);
                Object.assign(store.$state, state);
            }
            isStateLoaded = true;
        }).catch((error) => {
            console.error(`Error loading state for store ${store.$id}:`, error);
        });

        store.$subscribe((mutation, state) => {
            if (isStateLoaded) {
                localForage.setItem(store.$id, JSON.stringify(state)).catch((error) => {
                    console.error(`Error saving state for store ${store.$id}:`, error);
                });
            }
        });
    };
};

const partialPersistencePlugin = createSpecificPersistencePlugin(['main', 'info']);

pinia.use(partialPersistencePlugin);

export default pinia;