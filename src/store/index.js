import { createPinia } from "pinia";
import piniaPluginPersistedstate from 'pinia-plugin-persistedstate';
import localForage from 'localforage';

const pinia = createPinia();
// pinia.use(piniaPluginPersistedstate);

// 使用indexDB持久化存储
pinia.use(({ store }) => {
    store.$subscribe((mutation, state) => {
        localForage.setItem(store.$id, JSON.stringify(state));
    });

    localForage.getItem(store.$id).then((data) => {
        if (data) {
            Object.assign(store.$state, JSON.parse(data));
        }
    });
})
export default pinia;